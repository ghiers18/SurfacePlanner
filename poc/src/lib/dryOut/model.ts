// Surface dry-out read — pure reference implementation (no I/O, deterministic).
//
// This is the CANONICAL source of truth the native iOS (Swift) / Android (Kotlin)
// teams port from. Every formula here is copied verbatim from the verified research
// doc (docs/surface-dry-out-read.md §2.2, worked example §5, sketch §6). Do not
// "improve" the math — port it 1:1, then verify against the golden vectors below.
//
// No fetch / network / file I/O anywhere in this file. All inputs are passed in.

import type {
  DataSource,
  DryOutConfidence,
  DryOutInputs,
  DryOutRead,
  DryOutReason,
  DryOutVerdict,
  Forecast,
  SurfaceType,
  WeatherSnapshot,
} from "./types.ts";

// ---------------------------------------------------------------------------
// Closed-form atmospheric formulas (FAO-56 / Magnus). Research doc §2.2.
// ---------------------------------------------------------------------------

/**
 * Saturation vapor pressure (Magnus/Tetens, FAO-56 Eq. 11).
 *   es(T) = 0.6108 * exp(17.27*T / (T + 237.3))   [kPa]
 */
export function saturationVaporPressure(tC: number): number {
  return 0.6108 * Math.exp((17.27 * tC) / (tC + 237.3));
}

/**
 * Actual vapor pressure from RH and a precomputed es.
 *   ea = (RH/100) * es   [kPa]
 */
export function actualVaporPressure(es: number, rhPct: number): number {
  return (rhPct / 100) * es;
}

/**
 * Dew point from T and RH (inverted Magnus form, FAO-56 §3).
 *   alpha = ln(RH/100) + 17.27*T/(237.3+T)
 *   Tdew  = 237.3*alpha / (17.27 - alpha)   [°C]
 */
export function dewPoint(tC: number, rhPct: number): number {
  const alpha = Math.log(rhPct / 100) + (17.27 * tC) / (237.3 + tC);
  return (237.3 * alpha) / (17.27 - alpha);
}

/**
 * Slope of the saturation-vapor-pressure curve (FAO-56 Eq. 13).
 *   delta = 4098 * es / (T + 237.3)^2   [kPa/°C]
 * es is passed in to avoid recomputing it.
 */
export function svpSlope(tC: number, es: number): number {
  return (4098 * es) / (tC + 237.3) ** 2;
}

/**
 * Psychrometric constant (FAO-56 Eq. 8).
 *   gamma = 0.665e-3 * P   [kPa/°C]   (P = pressure in kPa)
 */
export function psychrometricConstant(pKpa: number): number {
  return 0.665e-3 * pKpa;
}

// ---------------------------------------------------------------------------
// Reference evapotranspiration → drying rate. Research doc §2.1 / §6.
// ---------------------------------------------------------------------------

/** Inputs to the Penman-Monteith ET₀ computation (the routine weather-API set). */
export interface ReferenceEt0Inputs {
  /** Air temperature at 2 m, °C. */
  tC: number;
  /** Relative humidity, percent. */
  rhPct: number;
  /** Wind speed at 2 m, m/s. */
  windMs: number;
  /** Net radiation Rn, MJ·m⁻²·d⁻¹. */
  rnMJ: number;
  /** Pressure, kPa. */
  pressureKpa: number;
}

/**
 * FAO-56 reference evapotranspiration (mm/day). Ground heat flux G ≈ 0 over a day.
 *   ET0 = (0.408*delta*Rn + gamma*(900/(T+273))*u2*vpd)
 *         / (delta + gamma*(1 + 0.34*u2))
 */
export function referenceEt0(inputs: ReferenceEt0Inputs): number {
  const { tC, rhPct, windMs, rnMJ, pressureKpa } = inputs;
  const es = saturationVaporPressure(tC);
  const ea = actualVaporPressure(es, rhPct);
  const vpd = es - ea;
  const delta = svpSlope(tC, es);
  const gamma = psychrometricConstant(pressureKpa);

  const numerator = 0.408 * delta * rnMJ + gamma * (900 / (tC + 273)) * windMs * vpd;
  const denominator = delta + gamma * (1 + 0.34 * windMs);
  return numerator / denominator;
}

/**
 * Open-water hourly daytime drying rate from reference ET₀.
 *   ratePerHr = (ET0 * OPEN_WATER_FACTOR) / DAYLIGHT_HOURS
 * Research doc §6 / step 4: open water runs ~1.2× reference, concentrated over ~10 sun-hours.
 */
export const OPEN_WATER_FACTOR = 1.2;
const DAYLIGHT_HOURS = 10;

export function openWaterRatePerHr(et0: number): number {
  return (et0 * OPEN_WATER_FACTOR) / DAYLIGHT_HOURS;
}

/**
 * First-order drying time (hr) = residual film depth / hourly rate.
 * An already-dry film (≤ 0 mm) is 0 h regardless of rate. Otherwise a non-positive rate
 * (no evaporation → effectively never dries) returns Infinity, which the gate reads as
 * "still wet".
 */
export function dryingHours(filmMm: number, ratePerHr: number): number {
  if (filmMm <= 0) return 0;
  if (ratePerHr <= 0) return Number.POSITIVE_INFINITY;
  return filmMm / ratePerHr;
}

// ---------------------------------------------------------------------------
// Surface parameters. Keyed by surfaceType.
// ---------------------------------------------------------------------------

/** Per-surface tuning. `porous` flips on the first-order-model caveat (research §2.4). */
export interface SurfaceParams {
  /**
   * Default residual film depth, mm, used when the caller gives no override.
   *
   * ⚠️ ILLUSTRATIVE / UNSOURCED. Per research doc §5 + open question #4, post-runoff
   * residual film depth is the model's single largest unsourced input. ~1 mm "general
   * wetness" is the doc's own worked-example value for a non-porous court; porous
   * surfaces hold more standing/pore water, so we seed them higher. Replace with
   * measured values before relying on absolute dry-times.
   */
  defaultResidualFilmMm: number;
  /** True for infiltrating surfaces where the film model under-reads true dryness. */
  porous: boolean;
}

export const SURFACE_PARAMS: Record<SurfaceType, SurfaceParams> = {
  // Non-porous acrylic over asphalt/concrete — the model's good case (research §2.4).
  hard: { defaultResidualFilmMm: 1.0, porous: false },
  // Porous surfaces: more retained water + the film model is optimistic about dryness.
  clay: { defaultResidualFilmMm: 2.0, porous: true },
  field: { defaultResidualFilmMm: 2.0, porous: true },
  track: { defaultResidualFilmMm: 1.5, porous: true },
} as const;

// ---------------------------------------------------------------------------
// Coating gate thresholds (manufacturer specs + coatings practice). Research §3.
// ---------------------------------------------------------------------------

/** The coating-gate thresholds. Swappable per coating profile (see `profiles.ts`). */
export interface GateConfig {
  minTempC: number;
  maxTempC: number;
  dewPointMarginC: number;
  precipThresholdMm: number;
  dryWithinHours: number;
}

export const DEFAULT_GATES: GateConfig = {
  /**
   * Min air temp to coat: ≥ 50 °F (10 °C) and rising. Phase 1 models the ≥10 °C
   * threshold only; the "and rising" trend and SportMaster's "≥24 h after" are an
   * adapter/product concern not yet enforced (documented assumption in the handoff doc).
   */
  minTempC: 10,
  /** Max surface temp: < 140 °F (60 °C). */
  maxTempC: 60,
  /** Surface must be ≥ this many °C above dew point (ISO 8502-4 / SSPC practice; ~3 °C). */
  dewPointMarginC: 3,
  /** Precip strictly above this (mm) counts as rain. 0 = block on any forecast/observed precip. */
  precipThresholdMm: 0,
  /**
   * A non-porous surface estimated to dry within this many hours reads as "workable"
   * (research §5: an open court is touch-dry within ~1–2 h of good sun/wind → the doc's
   * "GO"). Tunable; longer dry-times fall through to "marginal".
   */
  dryWithinHours: 2,
};

// ---------------------------------------------------------------------------
// Top-level entry point.
// ---------------------------------------------------------------------------

/**
 * Evaluate the surface dry-out read for a single site/snapshot.
 *
 * Computes humidity terms, ET₀, hourly rate, drying time, dew point, and VPD, then
 * runs the coating gate (precipitation, rain-in-window, temp, dew-point margin) and
 * the dry-out check to produce a verdict + machine-readable reasons.
 */
export function evaluateDryOut(
  inputs: DryOutInputs,
  gates: GateConfig = DEFAULT_GATES
): DryOutRead {
  const { surfaceType, weather, forecast } = inputs;
  const dataSource = inputs.dataSource ?? "live";
  const params = SURFACE_PARAMS[surfaceType];

  // Guard unusable inputs → "unknown" rather than NaN-laden numbers. `weather` may be
  // absent at runtime on a degraded backend payload despite the non-null type, so we
  // null-check it and fall back to an empty `asOf` rather than throwing.
  if (dataSource === "unavailable" || !weather || !isFiniteWeather(weather)) {
    return {
      verdict: "unknown",
      dryHoursEstimate: null,
      dewPointC: 0,
      vpdKpa: 0,
      notPrecipitating: false,
      noRainInWindow: false,
      tempOk: false,
      dewPointOk: false,
      surfaceDry: false,
      reasons: ["data_unavailable"],
      asOf: weather?.asOf ?? "",
      dataSource: "unavailable" as const,
      confidence: "unavailable" as const,
    };
  }

  // --- Physics -------------------------------------------------------------
  const es = saturationVaporPressure(weather.tempC);
  const ea = actualVaporPressure(es, weather.rhPct);
  const vpdKpa = es - ea;
  const dewPointC = dewPoint(weather.tempC, weather.rhPct);

  const et0 = referenceEt0({
    tC: weather.tempC,
    rhPct: weather.rhPct,
    windMs: weather.windMs,
    rnMJ: weather.radiationMJ,
    pressureKpa: weather.pressureKpa,
  });
  const ratePerHr = openWaterRatePerHr(et0);
  const filmMm = inputs.residualFilmMm ?? params.defaultResidualFilmMm;
  const rawDryHours =
    inputs.dryHoursOverride === undefined
      ? dryingHours(filmMm, ratePerHr)
      : (inputs.dryHoursOverride ?? Number.POSITIVE_INFINITY);
  // Porous surfaces: the first-order film model is physically invalid (research §2.4),
  // so we publish no dry-time number. Non-porous: null only if it never dries (rate ≤ 0).
  const dryHoursEstimate: number | null = params.porous
    ? null
    : Number.isFinite(rawDryHours)
      ? rawDryHours
      : null;

  // --- Gates ---------------------------------------------------------------
  const notPrecipitating = weather.precipNowMm <= gates.precipThresholdMm;
  const noRainInWindow = !rainExpectedInWindow(forecast, weather.asOf, gates.precipThresholdMm);
  const tempOk = weather.tempC >= gates.minTempC && weather.tempC < gates.maxTempC;
  const dewPointOk = weather.tempC - dewPointC >= gates.dewPointMarginC;
  // A non-porous surface drying within the workable horizon reads as dry. Porous surfaces
  // are never asserted dry — we cannot estimate them, so this stays false for them.
  const surfaceDry =
    !params.porous && Number.isFinite(rawDryHours) && rawDryHours <= gates.dryWithinHours;

  const reasons: DryOutReason[] = [];
  if (!notPrecipitating) reasons.push("precipitating");
  if (!noRainInWindow) reasons.push("rain_forecast_in_window");
  if (!tempOk) reasons.push(weather.tempC < gates.minTempC ?"too_cold" : "too_hot");
  if (!dewPointOk) reasons.push("dew_point_margin");
  if (params.porous) reasons.push("porous_surface");
  else if (!surfaceDry) reasons.push("surface_wet");

  // --- Verdict -------------------------------------------------------------
  // Hard gates (rain/temp/dew-point) block outright → not_workable. Otherwise: a porous
  // surface can't be trusted dry → marginal; a non-porous surface within the dry horizon
  // → workable; a non-porous surface still drying past the horizon → marginal.
  const hardBlocked = !notPrecipitating || !noRainInWindow || !tempOk || !dewPointOk;
  let verdict: DryOutVerdict;
  if (hardBlocked) {
    verdict = "not_workable";
  } else if (params.porous) {
    verdict = "marginal";
  } else if (surfaceDry) {
    verdict = "workable";
  } else {
    verdict = "marginal";
  }

  return {
    verdict,
    dryHoursEstimate,
    dewPointC,
    vpdKpa,
    notPrecipitating,
    noRainInWindow,
    tempOk,
    dewPointOk,
    surfaceDry,
    reasons,
    asOf: weather.asOf,
    dataSource,
    confidence: deriveConfidence(dataSource, params.porous),
  };
}

// ---------------------------------------------------------------------------
// Helpers (module-private).
// ---------------------------------------------------------------------------

/**
 * True if any hourly bucket inside the no-rain window forecasts precip.
 *
 * Buckets are filtered by timestamp against the snapshot's `asOf`, so a provider that
 * returns past hours (e.g. Open-Meteo with `past_days`) cannot pollute the forward window.
 * Falls back to an index slice (assume hourly cadence starting "now") only when timestamps
 * are unparseable. `Date.parse` of a fixed ISO string is deterministic — no clock is read.
 */
function rainExpectedInWindow(forecast: Forecast, asOf: string, thresholdMm: number): boolean {
  const windowHours = Math.max(0, forecast.noRainWindowHours);
  const startMs = Date.parse(asOf);
  if (Number.isFinite(startMs)) {
    const endMs = startMs + windowHours * 3600000;
    return forecast.hourly.some((h) => {
      const t = Date.parse(h.time);
      return Number.isFinite(t) && t >= startMs && t < endMs && h.precipMm > thresholdMm;
    });
  }
  return forecast.hourly.slice(0, windowHours).some((h) => h.precipMm > thresholdMm);
}

/**
 * Reject NaN/Infinity weather (and out-of-range RH) so the model degrades to "unknown"
 * instead of producing NaN. RH must be in (0, 100]: rhPct ≤ 0 would make dewPoint's
 * ln(RH/100) diverge, so it is treated as unusable input.
 */
function isFiniteWeather(w: WeatherSnapshot): boolean {
  return (
    Number.isFinite(w.tempC) &&
    Number.isFinite(w.rhPct) &&
    w.rhPct > 0 &&
    w.rhPct <= 100 &&
    Number.isFinite(w.windMs) &&
    Number.isFinite(w.pressureKpa) &&
    Number.isFinite(w.precipNowMm) &&
    Number.isFinite(w.radiationMJ)
  );
}

/**
 * Confidence is a function of provenance + surface trust:
 * - live/manual on a non-porous surface → "high" (the model's good case).
 * - porous surface → at most "medium" (first-order film model under-reads dryness).
 * - cached data → one notch down.
 */
function deriveConfidence(dataSource: DataSource, porous: boolean): DryOutConfidence {
  if (dataSource === "unavailable") return "unavailable";
  if (porous) return dataSource === "cached" ? "low" : "medium";
  return dataSource === "cached" ? "medium" : "high";
}
