// Surface dry-out read — GOLDEN TEST VECTORS (the cross-language verification contract).
//
// These input→expected vectors are the single source of truth every native port
// (Swift / Kotlin) is checked against — the SAME numbers, in every language. They are
// consumed by model.test.ts (Vitest) AND embedded verbatim in the mobile-handoff doc,
// so this file is written to be read by a human porter, not just a test runner.
//
// PROVENANCE RULE: every `expected` value below is the independently-verified number
// from docs/surface-dry-out-read.md (the §5 worked example + its tagged intermediate
// values), NOT something copied out of the model's own output. Each is annotated with
// the doc location it comes from. If the model ever disagrees with one of these, the
// TEST is right and the model has regressed — do not "fix" the vector to match the code.
//
// This file is IN the typecheck/lint/build gate (only *.test.ts is excluded), so it is
// strict TS: typed against the DTOs, `import type` only, no enums, no I/O, no unused locals.

import type { DryOutConfidence, DryOutInputs, DryOutReason, DryOutVerdict } from "./types.ts";

// ---------------------------------------------------------------------------
// Part A — Pure-function scalar vectors (research doc §5 "Worked example").
//
// `digits` is the precision for Vitest `toBeCloseTo(expected, digits)` — chosen to
// match how many significant decimals the research doc itself states for each value.
// `source` quotes the exact line of the doc each number is read from.
// ---------------------------------------------------------------------------

/** A single pure-function golden number, with the doc line it was read from. */
export interface ScalarVector {
  /** Human label for the quantity (matches the model function name where possible). */
  readonly label: string;
  /** The doc-verified expected value (NOT model output). */
  readonly expected: number;
  /** Decimal digits of precision for toBeCloseTo — mirrors the doc's own stated precision. */
  readonly digits: number;
  /** Where in docs/surface-dry-out-read.md this number is verified. */
  readonly source: string;
}

/**
 * The §5 worked-example weather, shared by the scalar vectors and the end-to-end
 * "GO" scenario. Numbers are the doc's stated assumptions (§5 preamble):
 *   air 24 °C, RH 50 %, wind 10 km/h ÷ 3.6 ≈ 2.8 m/s, P = 101.3 kPa,
 *   Rn ≈ 14 MJ·m⁻²·d⁻¹ (clear summer day), G ≈ 0.
 */
export const WORKED_EXAMPLE = {
  tempC: 24,
  rhPct: 50,
  windMs: 2.8,
  pressureKpa: 101.3,
  radiationMJ: 14,
} as const;

/** saturationVaporPressure(24). Doc §5 Step 1: "es(24) = … = 2.984 kPa". */
export const ES_24: ScalarVector = {
  label: "saturationVaporPressure(24)",
  expected: 2.984,
  digits: 3,
  source: "§5 Step 1 — es(24)=0.6108·exp(17.27·24/(24+237.3))=2.984 kPa",
};

/** actualVaporPressure(es(24), 50). Doc §5 Step 1: "ea = 0.50·2.984 = 1.492 kPa". */
export const EA_24_50: ScalarVector = {
  label: "actualVaporPressure(es(24), 50)",
  expected: 1.492,
  digits: 3,
  source: "§5 Step 1 — ea = 0.50·2.984 = 1.492 kPa",
};

/** VPD = es − ea. Doc §5 Step 1: "VPD = es − ea = 1.492 kPa". */
export const VPD_24_50: ScalarVector = {
  label: "VPD (es − ea) @ 24°C/50%",
  expected: 1.492,
  digits: 3,
  source: "§5 Step 1 — VPD = es − ea = 1.492 kPa",
};

/**
 * dewPoint(24, 50). Doc §5 Step 2 displays "≈ 12.9 °C"; from the doc's own stated
 * intermediate α = 0.893 it is 237.3·0.893/(17.27−0.893) = 12.94 °C. We assert 12.94 at
 * digits=2 (NOT the doc's rounded 12.9 at digits=1) deliberately: a 1-digit tolerance is
 * loose enough to survive a Magnus-constant typo (17.27→17.2 gives 12.90, still inside
 * ±0.05), so the lock is decoupled from the doc's DISPLAY precision to actually guard the
 * constant. (The Lockport vector below also guards it — this closes the §5 gap too.)
 */
export const DEW_POINT_24_50: ScalarVector = {
  label: "dewPoint(24, 50)",
  expected: 12.94,
  digits: 2,
  source: "§5 Step 2 — Tdew = 237.3·0.893/(17.27−0.893) = 12.94 °C (doc rounds to 12.9)",
};

/**
 * dewPoint(23.3, 49) — the live Open-Meteo Lockport, IL cross-check.
 * Doc handoff outline §8 / plan: "T=23.3/49 % → dew point=12.0 °C matching Open-Meteo".
 * This is the key independent cross-check: an external source (Open-Meteo) produced
 * ≈12.0 °C for the same inputs, so a correct port MUST reproduce it too.
 */
export const DEW_POINT_LOCKPORT: ScalarVector = {
  label: "dewPoint(23.3, 49) — Lockport cross-check",
  expected: 12.0,
  digits: 1,
  source: "handoff §8 — T=23.3°C/49% → dew point 12.0 °C, matches Open-Meteo's value",
};

/** svpSlope(24, es(24)). Doc §5 Step 3: "Δ = 4098·2.984/(24+237.3)² = 0.179 kPa/°C". */
export const SVP_SLOPE_24: ScalarVector = {
  label: "svpSlope(24, es)",
  expected: 0.179,
  digits: 3,
  source: "§5 Step 3 — Δ = 4098·2.984/(24+237.3)² = 0.179 kPa/°C",
};

/** psychrometricConstant(101.3). Doc §5 Step 3: "γ = 0.665×10⁻³·101.3 = 0.067 kPa/°C". */
export const PSYCHROMETRIC_CONSTANT: ScalarVector = {
  label: "psychrometricConstant(101.3)",
  expected: 0.067,
  digits: 3,
  source: "§5 Step 3 — γ = 0.665×10⁻³·101.3 = 0.067 kPa/°C",
};

/** referenceEt0(worked example). Doc §5 Step 4: "ET₀ = 1.870/0.310 ≈ 6.0 mm/day". */
export const REFERENCE_ET0: ScalarVector = {
  label: "referenceEt0({24, 50%, 2.8 m/s, 14 MJ, 101.3 kPa})",
  expected: 6.0,
  digits: 1,
  source: "§5 Step 4 — ET₀ = 1.870/0.310 ≈ 6.0 mm/day",
};

/**
 * openWaterRatePerHr(et0). Doc §5 Step 4: open water ≈1.2× reference (≈7 mm/day),
 * concentrated over ~10 sun-hours → average "≈ 0.7 mm/hr".
 */
export const OPEN_WATER_RATE: ScalarVector = {
  label: "openWaterRatePerHr(et0)",
  expected: 0.7,
  digits: 1,
  source: "§5 Step 4 — open-water ~1.2× ÷ ~10 sun-hours ≈ 0.7 mm/hr",
};

/** All Part-A scalar vectors, in doc order, for table-driven testing/reporting. */
export const SCALAR_VECTORS: readonly ScalarVector[] = [
  ES_24,
  EA_24_50,
  VPD_24_50,
  DEW_POINT_24_50,
  DEW_POINT_LOCKPORT,
  SVP_SLOPE_24,
  PSYCHROMETRIC_CONSTANT,
  REFERENCE_ET0,
  OPEN_WATER_RATE,
] as const;

// ---------------------------------------------------------------------------
// Part B — End-to-end evaluateDryOut() scenarios.
//
// Forecast-window contract (from model.ts `rainExpectedInWindow`): the model filters
// hourly buckets by timestamp against `weather.asOf`. A bucket counts as "rain in the
// window" iff  asOf <= bucket.time < asOf + noRainWindowHours·hours  AND its precipMm
// exceeds the precip threshold (0). We fix asOf and derive bucket times from it so the
// vectors also DOCUMENT the windowing rule for porters.
// ---------------------------------------------------------------------------

/** Fixed observation time for all scenarios. Deterministic — no clock is ever read. */
export const AS_OF = "2026-06-21T14:00:00Z";

/** The no-rain window length used by the scenarios (manufacturers want ~24 h dry). */
const WINDOW_HOURS = 24;

/** Helper: ISO time `hoursFromAsOf` hours after AS_OF. Pure string/Date arithmetic. */
function hoursAfterAsOf(hoursFromAsOf: number): string {
  return new Date(Date.parse(AS_OF) + hoursFromAsOf * 3_600_000).toISOString();
}

/**
 * A rainy bucket placed +30 h after asOf — i.e. OUTSIDE the 24 h window. Used by the
 * "clean" scenarios to prove the window actually filters: rain exists in the forecast,
 * but beyond the horizon, so it must NOT trip `rain_forecast_in_window`.
 */
const RAIN_OUTSIDE_WINDOW = { time: hoursAfterAsOf(30), precipMm: 1.2 };

/**
 * A rainy bucket placed +1 h after asOf — i.e. INSIDE the 24 h window. Used by the
 * Lockport "raining" scenario to trip `rain_forecast_in_window`.
 */
const RAIN_INSIDE_WINDOW = { time: hoursAfterAsOf(1), precipMm: 0.8 };

/** A dry (0 mm) bucket inside the window — present but harmless. */
const DRY_BUCKET_IN_WINDOW = { time: hoursAfterAsOf(2), precipMm: 0 };

/** One end-to-end scenario: inputs + the doc-verified expectations to assert. */
export interface ScenarioVector {
  /** Human name / which doc case this is. */
  readonly name: string;
  /** Full inputs to evaluateDryOut. */
  readonly input: DryOutInputs;
  /** Doc-verified expected output assertions. */
  readonly expected: ScenarioExpectation;
  /** Why these expectations hold (doc / handoff-plan reference). */
  readonly source: string;
}

/**
 * What we assert about a DryOutRead. Only fields the doc/handoff pins down are listed;
 * `reasonsExact` asserts the WHOLE reasons array (order-insensitive), `reasonsInclude`
 * asserts a subset, and the optional numeric fields use approximate matching.
 */
export interface ScenarioExpectation {
  readonly verdict: DryOutVerdict;
  readonly confidence?: DryOutConfidence;
  /** null = assert dryHoursEstimate is null; number = assert ≈ this (1 digit). */
  readonly dryHoursEstimate?: number | null;
  /** If set, assert dryHoursEstimate is a finite number strictly greater than this. */
  readonly dryHoursGreaterThan?: number;
  readonly surfaceDry?: boolean;
  /** Assert reasons equals exactly this set (order-insensitive). */
  readonly reasonsExact?: readonly DryOutReason[];
  /** Assert reasons contains all of these. */
  readonly reasonsInclude?: readonly DryOutReason[];
}

/**
 * Scenario 1 — §5 worked example, hard court, clear sky, no precip.
 * The doc's "Verdict: GO": surface touch-dry within ~1.4 h (≤ 2 h horizon), every gate
 * passes, no reasons. Confidence "high" (live data, non-porous). Forecast has rain only
 * OUTSIDE the window, so the no-rain gate still passes.
 */
export const SCENARIO_WORKED_EXAMPLE: ScenarioVector = {
  name: "§5 worked example — hard court, clear, GO",
  input: {
    surfaceType: "hard",
    weather: {
      tempC: WORKED_EXAMPLE.tempC,
      rhPct: WORKED_EXAMPLE.rhPct,
      windMs: WORKED_EXAMPLE.windMs,
      pressureKpa: WORKED_EXAMPLE.pressureKpa,
      precipNowMm: 0,
      radiationMJ: WORKED_EXAMPLE.radiationMJ,
      asOf: AS_OF,
    },
    forecast: {
      noRainWindowHours: WINDOW_HOURS,
      // Rain exists but only beyond the 24 h horizon → must NOT block.
      hourly: [DRY_BUCKET_IN_WINDOW, RAIN_OUTSIDE_WINDOW],
    },
    dataSource: "live",
  },
  expected: {
    verdict: "workable",
    confidence: "high",
    surfaceDry: true,
    dryHoursEstimate: 1.4, // §5 Step 5: 1.0 mm residual ÷ 0.7 mm/hr ≈ 1.4 h
    reasonsExact: [],
  },
  source: "§5 Step 5/6 — touch-dry ~1.4 h, all gates pass → 'Verdict: GO'",
};

/**
 * Scenario 2 — full Lockport, IL: actively raining AND rain forecast in window.
 * Inputs from the live Lockport run (T=23.3 °C, RH=49 % → dew point ≈12.0 °C).
 * precipNowMm > 0 trips "precipitating"; a rainy bucket inside the window trips
 * "rain_forecast_in_window". Handoff plan §8 pins the verdict + exactly these reasons.
 */
export const SCENARIO_LOCKPORT_RAINING: ScenarioVector = {
  name: "Lockport — raining now + rain forecast in window",
  input: {
    surfaceType: "hard",
    weather: {
      tempC: 23.3,
      rhPct: 49,
      windMs: 2.8,
      pressureKpa: 101.3,
      precipNowMm: 0.6, // actively raining
      radiationMJ: 14,
      asOf: AS_OF,
    },
    forecast: {
      noRainWindowHours: WINDOW_HOURS,
      hourly: [RAIN_INSIDE_WINDOW, DRY_BUCKET_IN_WINDOW],
    },
    dataSource: "live",
  },
  expected: {
    verdict: "not_workable",
    // Handoff §8: reasons are exactly precipitating + rain_forecast_in_window
    // (temp 23.3 °C and dew-point margin 23.3−12.0 = 11.3 °C both pass, so no other reasons).
    reasonsExact: ["precipitating", "rain_forecast_in_window"],
  },
  source: "handoff §8 — Lockport scenario → not_workable, [precipitating, rain_forecast_in_window]",
};

/**
 * Scenario 3 — porous (clay), otherwise the same good weather as scenario 1.
 * Porous surfaces invalidate the first-order film model (research §2.4): no dry-time is
 * published (dryHoursEstimate null), the read is "marginal" with "porous_surface", and
 * confidence caps at "medium".
 */
export const SCENARIO_POROUS_CLAY: ScenarioVector = {
  name: "Porous clay — good weather, still only marginal",
  input: {
    surfaceType: "clay",
    weather: {
      tempC: WORKED_EXAMPLE.tempC,
      rhPct: WORKED_EXAMPLE.rhPct,
      windMs: WORKED_EXAMPLE.windMs,
      pressureKpa: WORKED_EXAMPLE.pressureKpa,
      precipNowMm: 0,
      radiationMJ: WORKED_EXAMPLE.radiationMJ,
      asOf: AS_OF,
    },
    forecast: {
      noRainWindowHours: WINDOW_HOURS,
      hourly: [DRY_BUCKET_IN_WINDOW],
    },
    dataSource: "live",
  },
  expected: {
    verdict: "marginal",
    confidence: "medium",
    dryHoursEstimate: null, // porous → not estimable (research §2.4)
    // Good weather + porous: the ONLY reason is porous_surface (gates pass, the
    // non-porous dry-out branch is skipped) — pin the exact set so a port that leaks a
    // stray reason (e.g. surface_wet) on porous surfaces is caught.
    reasonsExact: ["porous_surface"],
  },
  source: "research §2.4 — porous surface: film model under-reads dryness → marginal, null dry-time",
};

/**
 * Scenario 4 — unavailable / bad data. dataSource "unavailable" short-circuits the
 * model to a fully-degraded read: verdict "unknown", null dry-time, the single reason
 * "data_unavailable", confidence "unavailable". (model.ts guard at the top.)
 */
export const SCENARIO_UNAVAILABLE: ScenarioVector = {
  name: "Unavailable — provider failure / bad data",
  input: {
    surfaceType: "hard",
    weather: {
      tempC: WORKED_EXAMPLE.tempC,
      rhPct: WORKED_EXAMPLE.rhPct,
      windMs: WORKED_EXAMPLE.windMs,
      pressureKpa: WORKED_EXAMPLE.pressureKpa,
      precipNowMm: 0,
      radiationMJ: WORKED_EXAMPLE.radiationMJ,
      asOf: AS_OF,
    },
    forecast: {
      noRainWindowHours: WINDOW_HOURS,
      hourly: [DRY_BUCKET_IN_WINDOW],
    },
    dataSource: "unavailable",
  },
  expected: {
    verdict: "unknown",
    confidence: "unavailable",
    dryHoursEstimate: null,
    reasonsExact: ["data_unavailable"],
  },
  source: "model.ts degraded-input guard — unavailable → unknown / data_unavailable",
};

/**
 * Scenario 5 — too cold, hard court. tempC 5 (< the 10 °C / 50 °F minimum). Everything
 * else clear and dry. The temp gate hard-blocks → not_workable with "too_cold"
 * (research §3 / manufacturer min-temp gate).
 */
export const SCENARIO_TOO_COLD: ScenarioVector = {
  name: "Too cold — 5 °C hard court",
  input: {
    surfaceType: "hard",
    weather: {
      tempC: 5,
      rhPct: WORKED_EXAMPLE.rhPct,
      windMs: WORKED_EXAMPLE.windMs,
      pressureKpa: WORKED_EXAMPLE.pressureKpa,
      precipNowMm: 0,
      radiationMJ: WORKED_EXAMPLE.radiationMJ,
      asOf: AS_OF,
    },
    forecast: {
      noRainWindowHours: WINDOW_HOURS,
      hourly: [DRY_BUCKET_IN_WINDOW],
    },
    dataSource: "live",
  },
  expected: {
    verdict: "not_workable",
    // At 5 °C the cold air also slows ET₀, so the 1 mm film needs ~2.6 h (> the 2 h
    // horizon) and surface_wet deterministically co-fires with too_cold. Pin BOTH (exact
    // set) so a port that mishandles cold-temp drying is caught — the hard too_cold gate
    // still drives the not_workable verdict regardless.
    reasonsExact: ["too_cold", "surface_wet"],
  },
  source: "research §3 — air must be ≥ 10 °C (50 °F); 5 °C → too_cold → not_workable",
};

/**
 * Scenario 6 — still-drying non-porous. A hard court with a large residualFilmMm
 * override (5 mm) so its dry-time exceeds the 2 h horizon. Gates pass but the surface
 * is still wet: verdict "marginal", reason "surface_wet", surfaceDry false, and a
 * FINITE dry-time greater than the 2 h horizon (≈ 6.9 h at the worked-example rate).
 */
export const SCENARIO_STILL_DRYING: ScenarioVector = {
  name: "Still-drying non-porous — 5 mm film exceeds 2 h horizon",
  input: {
    surfaceType: "hard",
    weather: {
      tempC: WORKED_EXAMPLE.tempC,
      rhPct: WORKED_EXAMPLE.rhPct,
      windMs: WORKED_EXAMPLE.windMs,
      pressureKpa: WORKED_EXAMPLE.pressureKpa,
      precipNowMm: 0,
      radiationMJ: WORKED_EXAMPLE.radiationMJ,
      asOf: AS_OF,
    },
    forecast: {
      noRainWindowHours: WINDOW_HOURS,
      hourly: [DRY_BUCKET_IN_WINDOW],
    },
    residualFilmMm: 5,
    dataSource: "live",
  },
  expected: {
    verdict: "marginal",
    surfaceDry: false,
    dryHoursGreaterThan: 2, // 5 mm ÷ ~0.7 mm/hr ≈ 6.9 h > 2 h horizon
    // Gates all pass, non-porous, only the dry-out is incomplete → exactly surface_wet.
    reasonsExact: ["surface_wet"],
  },
  source: "§5 Step 5 rate (0.7 mm/hr) — 5 mm film → ~6.9 h > 2 h horizon → marginal/surface_wet",
};

/**
 * Scenario 7 — too hot. Air ≥ 60 °C (140 °F) trips the max-surface-temp gate (research
 * §3). Mirror-image of scenario 5 so a port that swaps the cold/hot branches is caught:
 * this must emit "too_hot", never "too_cold".
 */
export const SCENARIO_TOO_HOT: ScenarioVector = {
  name: "Too hot — 61 °C hard court",
  input: {
    surfaceType: "hard",
    weather: {
      tempC: 61,
      rhPct: WORKED_EXAMPLE.rhPct,
      windMs: WORKED_EXAMPLE.windMs,
      pressureKpa: WORKED_EXAMPLE.pressureKpa,
      precipNowMm: 0,
      radiationMJ: WORKED_EXAMPLE.radiationMJ,
      asOf: AS_OF,
    },
    forecast: {
      noRainWindowHours: WINDOW_HOURS,
      hourly: [DRY_BUCKET_IN_WINDOW],
    },
    dataSource: "live",
  },
  expected: {
    verdict: "not_workable",
    reasonsInclude: ["too_hot"],
  },
  source: "research §3 — surface must be < 60 °C (140 °F); 61 °C → too_hot → not_workable",
};

/**
 * Scenario 8 — dew-point margin fails. In-range air (15 °C) but very humid (95 % RH) puts
 * the dew point within 3 °C of the surface, so the condensation gate (ISO 8502-4 / SSPC,
 * research §3) blocks. Guards the margin comparison against a port that inverts it. At
 * these inputs ET₀ is low so surface_wet co-fires — assert the headline as a subset.
 */
export const SCENARIO_DEW_POINT_MARGIN: ScenarioVector = {
  name: "Dew-point margin — 15 °C / 95 % RH, condensation risk",
  input: {
    surfaceType: "hard",
    weather: {
      tempC: 15,
      rhPct: 95,
      windMs: WORKED_EXAMPLE.windMs,
      pressureKpa: WORKED_EXAMPLE.pressureKpa,
      precipNowMm: 0,
      radiationMJ: WORKED_EXAMPLE.radiationMJ,
      asOf: AS_OF,
    },
    forecast: {
      noRainWindowHours: WINDOW_HOURS,
      hourly: [DRY_BUCKET_IN_WINDOW],
    },
    dataSource: "live",
  },
  expected: {
    verdict: "not_workable",
    reasonsInclude: ["dew_point_margin"],
  },
  source: "research §3 — surface must stay ≥ 3 °C above dew point; 15 °C/95% → margin <1 °C → blocks",
};

/**
 * Scenario 9 — cached data downgrades confidence. Identical to scenario 1 (workable) but
 * dataSource "cached", which drops confidence one notch (high → medium) WITHOUT changing
 * the verdict. Locks the confidence ladder in model.ts deriveConfidence.
 */
export const SCENARIO_CACHED_CONFIDENCE: ScenarioVector = {
  name: "Cached data — workable but confidence downgraded",
  input: {
    surfaceType: "hard",
    weather: {
      tempC: WORKED_EXAMPLE.tempC,
      rhPct: WORKED_EXAMPLE.rhPct,
      windMs: WORKED_EXAMPLE.windMs,
      pressureKpa: WORKED_EXAMPLE.pressureKpa,
      precipNowMm: 0,
      radiationMJ: WORKED_EXAMPLE.radiationMJ,
      asOf: AS_OF,
    },
    forecast: {
      noRainWindowHours: WINDOW_HOURS,
      // Rain only beyond the window again — confidence changes, the no-rain gate does not.
      hourly: [DRY_BUCKET_IN_WINDOW, RAIN_OUTSIDE_WINDOW],
    },
    dataSource: "cached",
  },
  expected: {
    verdict: "workable",
    confidence: "medium",
    surfaceDry: true,
    reasonsExact: [],
  },
  source: "model.ts deriveConfidence — cached non-porous → high downgraded to medium",
};

/** All Part-B scenarios, for table-driven testing/reporting. */
export const SCENARIO_VECTORS: readonly ScenarioVector[] = [
  SCENARIO_WORKED_EXAMPLE,
  SCENARIO_LOCKPORT_RAINING,
  SCENARIO_POROUS_CLAY,
  SCENARIO_UNAVAILABLE,
  SCENARIO_TOO_COLD,
  SCENARIO_STILL_DRYING,
  SCENARIO_TOO_HOT,
  SCENARIO_DEW_POINT_MARGIN,
  SCENARIO_CACHED_CONFIDENCE,
] as const;
