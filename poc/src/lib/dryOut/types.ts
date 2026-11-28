// Surface dry-out read — domain types / DTOs (the JSON contract, expressed as TS types).
//
// These shapes are the language-agnostic handoff contract: native iOS (Swift) and
// Android (Kotlin) teams port from them. Everything here is plain, JSON-serializable
// data — NO Date objects (use ISO-8601 strings for `asOf`), NO enums
// (`erasableSyntaxOnly` forbids them; we use string-union types + `as const` records).
//
// Science / derivation lives in docs/surface-dry-out-read.md; the gate + verdict rules
// are condensed in docs/surface-dry-out-mobile-handoff-plan.md (§4). Field names are
// chosen to be self-describing across languages and to carry their unit in the name
// (e.g. `windMs`, `pressureKpa`, `vpdKpa`) so a porter never has to guess units.

// ---------------------------------------------------------------------------
// Surface type
// ---------------------------------------------------------------------------

/**
 * Coarse surface family. The dry-out model only needs to distinguish NON-POROUS
 * (water runs off → thin residual film, model is reasonable) from POROUS (water
 * infiltrates → the first-order film model under-reads dryness; see research §2.4).
 *
 * - "hard"  — acrylic over asphalt/concrete; non-porous, the model's good case.
 * - "clay"  — clay / Har-Tru; porous.
 * - "field" — natural/athletic field; porous.
 * - "track" — running track; porous.
 */
export type SurfaceType = "hard" | "clay" | "field" | "track";

// ---------------------------------------------------------------------------
// Site
// ---------------------------------------------------------------------------

/**
 * A physical place we evaluate. `lat`/`lon` are optional so a Site can exist before
 * geocoding resolves it (the native Geocoder port fills them in and the app caches
 * them back onto the Site, per the handoff plan §5).
 */
export interface Site {
  id: string;
  label: string;
  address: string;
  lat?: number;
  lon?: number;
  surfaceType: SurfaceType;
}

// ---------------------------------------------------------------------------
// Weather
// ---------------------------------------------------------------------------

/**
 * Current ("now") conditions for one site, normalized to the model's units.
 * This is the adapter's job to produce (e.g. from Open-Meteo `current`), so the
 * pure model never touches an API. All units are spelled out in the field names.
 *
 * `radiationMJ` is net radiation Rn over the day (MJ·m⁻²·d⁻¹) used by Penman-Monteith.
 * Most weather APIs give shortwave radiation, not Rn — converting/estimating Rn is an
 * adapter concern; the model consumes whatever Rn it is handed.
 */
export interface WeatherSnapshot {
  /** Air temperature at 2 m, °C. */
  tempC: number;
  /** Relative humidity, percent (0–100). */
  rhPct: number;
  /** Wind speed at 2 m, m/s. (If the provider reports 10 m wind, the adapter scales it.) */
  windMs: number;
  /** Surface/station pressure, kPa. ~101.3 at sea level. */
  pressureKpa: number;
  /** Precipitation observed right now, mm. > 0 means it is actively raining. */
  precipNowMm: number;
  /** Net radiation Rn driving evaporation, MJ·m⁻²·d⁻¹. */
  radiationMJ: number;
  /** When these conditions were observed/issued, ISO-8601 (e.g. "2026-06-21T14:00:00Z"). */
  asOf: string;
}

/** One hourly precipitation bucket inside the no-rain forecast window. */
export interface ForecastHour {
  /** Start of the hour, ISO-8601. */
  time: string;
  /** Forecast precipitation for that hour, mm. */
  precipMm: number;
}

/**
 * Forecast covering the "no-rain window" the coating must stay dry for (manufacturers
 * commonly want the application window + ~24 h after). `dailyEt0Mm` is an optional
 * provider-supplied reference ET₀ for the day; the model computes its own ET₀ from the
 * snapshot, so this is only a cross-check / fallback hint.
 */
export interface Forecast {
  /** How many hours ahead the no-rain check should consider (e.g. 24). */
  noRainWindowHours: number;
  /** Hourly precip buckets covering at least `noRainWindowHours`. */
  hourly: ForecastHour[];
  /** Optional provider daily reference ET₀, mm/day. */
  dailyEt0Mm?: number;
}

// ---------------------------------------------------------------------------
// Model inputs
// ---------------------------------------------------------------------------

/** Where the numbers came from — surfaced on the read for transparency/telemetry. */
export type DataSource = "live" | "cached" | "manual" | "unavailable";

/**
 * Everything `evaluateDryOut` needs. The surface + current weather + forecast window,
 * plus an optional residual-film override (the model's single biggest unknown — see
 * research §5 / open question #4; callers who measured a real film depth pass it here).
 */
export interface DryOutInputs {
  surfaceType: SurfaceType;
  weather: WeatherSnapshot;
  forecast: Forecast;
  /** Override the per-surface default residual film depth, mm. */
  residualFilmMm?: number;
  /** Provenance of `weather`/`forecast`; drives the confidence downgrade. */
  dataSource?: DataSource;
  /**
   * Caller-supplied dry time in hours (e.g. from an hourly film simulation).
   * `undefined` → computed from film/rate; `null` → will not dry within the caller's
   * horizon (treated as never).
   */
  dryHoursOverride?: number | null;
}

// ---------------------------------------------------------------------------
// Model output
// ---------------------------------------------------------------------------

/**
 * The top-level call.
 * - "workable"     — a non-porous surface dries within the workable horizon (~2 h) AND
 *                    every coating gate passes.
 * - "marginal"     — gates pass but it is still drying past the horizon, or the surface is
 *                    porous (dry-time not trustworthy — research §2.4).
 * - "not_workable" — at least one hard gate fails (rain now/forecast, too cold/hot, dew-point margin).
 * - "unknown"      — inputs were unusable (e.g. provider failure); see reasons[].
 */
export type DryOutVerdict = "workable" | "marginal" | "not_workable" | "unknown";

/**
 * Machine-readable reasons that explain a verdict (especially a non-"workable" one).
 * Stable string constants so UI copy and native ports can switch on them.
 *
 * - "precipitating"           — it is raining right now (precipNowMm > 0).
 * - "rain_forecast_in_window" — rain expected inside the no-rain window.
 * - "too_cold"                — below the 10 °C / 50 °F minimum.
 * - "too_hot"                 — at/above the 60 °C / 140 °F surface maximum.
 * - "dew_point_margin"        — surface not ≥ 3 °C above dew point (condensation risk).
 * - "surface_wet"             — still drying: estimated dry-out exceeds the workable horizon (~2 h).
 * - "porous_surface"          — porous surface; film model under-reads true dryness.
 * - "data_unavailable"        — inputs missing/invalid; verdict is "unknown".
 */
export type DryOutReason =
  | "precipitating"
  | "rain_forecast_in_window"
  | "too_cold"
  | "too_hot"
  | "dew_point_margin"
  | "surface_wet"
  | "porous_surface"
  | "data_unavailable";

/** How much to trust this read. Drives whether the UI shows it as advisory. */
export type DryOutConfidence = "high" | "medium" | "low" | "unavailable";

/**
 * The result DTO. Carries the verdict, the headline numbers, the individual gate
 * booleans (so the UI can render a checklist), the machine reasons, and provenance.
 * Fully JSON-serializable; `asOf` mirrors the weather snapshot's ISO timestamp.
 */
export interface DryOutRead {
  verdict: DryOutVerdict;
  /**
   * Estimated hours until the residual film evaporates (non-porous surfaces only).
   * `null` when not estimable: porous surfaces (infiltration invalidates the film model —
   * research §2.4) or no-evaporation conditions. Advisory; the verdict already weighs it.
   */
  dryHoursEstimate: number | null;
  /** Dew point, °C. */
  dewPointC: number;
  /** Vapor pressure deficit, kPa. */
  vpdKpa: number;

  // Per-gate booleans (the coating envelope checklist).
  /** No active precipitation right now. */
  notPrecipitating: boolean;
  /** No rain forecast inside the no-rain window. */
  noRainInWindow: boolean;
  /** Air temp within [10 °C, 60 °C). */
  tempOk: boolean;
  /** Surface ≥ 3 °C above dew point. */
  dewPointOk: boolean;
  /** Estimated film dries within the workable horizon (~2 h). Always false for porous. */
  surfaceDry: boolean;

  reasons: DryOutReason[];
  /** Mirrors the weather snapshot timestamp, ISO-8601. */
  asOf: string;
  dataSource: DataSource;
  confidence: DryOutConfidence;
}
