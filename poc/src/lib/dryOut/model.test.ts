// Surface dry-out read — golden-vector test suite.
//
// Locks the pure reference model (model.ts) against the GOLDEN VECTORS in
// testVectors.ts, which are the independently-verified numbers from the research doc
// (docs/surface-dry-out-read.md §5). Every native (Swift/Kotlin) port is checked
// against these same vectors, so this suite IS the cross-language contract.
//
// This file is excluded from the typecheck/lint/build gate; it runs only under `pnpm test`.

import { describe, expect, it } from "vitest";

import {
  actualVaporPressure,
  DEFAULT_GATES,
  dewPoint,
  dryingHours,
  evaluateDryOut,
  openWaterRatePerHr,
  psychrometricConstant,
  referenceEt0,
  saturationVaporPressure,
  svpSlope,
} from "./model.ts";
import {
  DEW_POINT_24_50,
  DEW_POINT_LOCKPORT,
  EA_24_50,
  ES_24,
  OPEN_WATER_RATE,
  PSYCHROMETRIC_CONSTANT,
  REFERENCE_ET0,
  SCENARIO_LOCKPORT_RAINING,
  SCENARIO_POROUS_CLAY,
  SCENARIO_STILL_DRYING,
  SCENARIO_TOO_COLD,
  SCENARIO_UNAVAILABLE,
  SCENARIO_VECTORS,
  SCENARIO_WORKED_EXAMPLE,
  SVP_SLOPE_24,
  VPD_24_50,
  WORKED_EXAMPLE,
} from "./testVectors.ts";

// ---------------------------------------------------------------------------
// Part A — pure-function scalar vectors (research doc §5).
//
// Each `expected` is read straight from the doc (see the vector's `source`); we call
// the model and assert it reproduces the doc value to the doc's stated precision.
// ---------------------------------------------------------------------------

describe("pure formulas — research doc §5 worked example", () => {
  const es24 = saturationVaporPressure(WORKED_EXAMPLE.tempC);

  it(`${ES_24.label} ≈ ${ES_24.expected} kPa  [${ES_24.source}]`, () => {
    expect(es24).toBeCloseTo(ES_24.expected, ES_24.digits);
  });

  it(`${EA_24_50.label} ≈ ${EA_24_50.expected} kPa  [${EA_24_50.source}]`, () => {
    expect(actualVaporPressure(es24, WORKED_EXAMPLE.rhPct)).toBeCloseTo(
      EA_24_50.expected,
      EA_24_50.digits
    );
  });

  it(`${VPD_24_50.label} ≈ ${VPD_24_50.expected} kPa  [${VPD_24_50.source}]`, () => {
    const vpd = es24 - actualVaporPressure(es24, WORKED_EXAMPLE.rhPct);
    expect(vpd).toBeCloseTo(VPD_24_50.expected, VPD_24_50.digits);
  });

  it(`${DEW_POINT_24_50.label} ≈ ${DEW_POINT_24_50.expected} °C  [${DEW_POINT_24_50.source}]`, () => {
    expect(dewPoint(WORKED_EXAMPLE.tempC, WORKED_EXAMPLE.rhPct)).toBeCloseTo(
      DEW_POINT_24_50.expected,
      DEW_POINT_24_50.digits
    );
  });

  it(`${DEW_POINT_LOCKPORT.label} ≈ ${DEW_POINT_LOCKPORT.expected} °C  [${DEW_POINT_LOCKPORT.source}]`, () => {
    // Live Open-Meteo Lockport cross-check: an external source produced ≈12.0 °C.
    expect(dewPoint(23.3, 49)).toBeCloseTo(DEW_POINT_LOCKPORT.expected, DEW_POINT_LOCKPORT.digits);
  });

  it(`${SVP_SLOPE_24.label} ≈ ${SVP_SLOPE_24.expected} kPa/°C  [${SVP_SLOPE_24.source}]`, () => {
    expect(svpSlope(WORKED_EXAMPLE.tempC, es24)).toBeCloseTo(
      SVP_SLOPE_24.expected,
      SVP_SLOPE_24.digits
    );
  });

  it(`${PSYCHROMETRIC_CONSTANT.label} ≈ ${PSYCHROMETRIC_CONSTANT.expected} kPa/°C  [${PSYCHROMETRIC_CONSTANT.source}]`, () => {
    expect(psychrometricConstant(WORKED_EXAMPLE.pressureKpa)).toBeCloseTo(
      PSYCHROMETRIC_CONSTANT.expected,
      PSYCHROMETRIC_CONSTANT.digits
    );
  });

  it(`${REFERENCE_ET0.label} ≈ ${REFERENCE_ET0.expected} mm/day  [${REFERENCE_ET0.source}]`, () => {
    const et0 = referenceEt0({
      tC: WORKED_EXAMPLE.tempC,
      rhPct: WORKED_EXAMPLE.rhPct,
      windMs: WORKED_EXAMPLE.windMs,
      rnMJ: WORKED_EXAMPLE.radiationMJ,
      pressureKpa: WORKED_EXAMPLE.pressureKpa,
    });
    expect(et0).toBeCloseTo(REFERENCE_ET0.expected, REFERENCE_ET0.digits);
  });

  it(`${OPEN_WATER_RATE.label} ≈ ${OPEN_WATER_RATE.expected} mm/hr  [${OPEN_WATER_RATE.source}]`, () => {
    const et0 = referenceEt0({
      tC: WORKED_EXAMPLE.tempC,
      rhPct: WORKED_EXAMPLE.rhPct,
      windMs: WORKED_EXAMPLE.windMs,
      rnMJ: WORKED_EXAMPLE.radiationMJ,
      pressureKpa: WORKED_EXAMPLE.pressureKpa,
    });
    expect(openWaterRatePerHr(et0)).toBeCloseTo(OPEN_WATER_RATE.expected, OPEN_WATER_RATE.digits);
  });
});

// ---------------------------------------------------------------------------
// Part B — end-to-end evaluateDryOut() scenarios.
// ---------------------------------------------------------------------------

describe("evaluateDryOut — golden scenarios", () => {
  // Smoke-check that the vector list and the named exports stay in sync.
  it("exposes all nine scenario vectors", () => {
    expect(SCENARIO_VECTORS).toHaveLength(9);
  });

  it("scenario 1 — §5 worked example, hard court → workable / GO", () => {
    const read = evaluateDryOut(SCENARIO_WORKED_EXAMPLE.input);
    expect(read.verdict).toBe("workable");
    expect(read.confidence).toBe("high");
    expect(read.surfaceDry).toBe(true);
    expect(read.reasons).toEqual([]);
    // §5 Step 5: 1.0 mm residual ÷ ~0.7 mm/hr ≈ 1.4 h, within the 2 h horizon.
    expect(read.dryHoursEstimate).not.toBeNull();
    expect(read.dryHoursEstimate as number).toBeCloseTo(1.4, 1);
    expect((read.dryHoursEstimate as number) <= 2).toBe(true);
  });

  it("scenario 2 — Lockport raining + rain in window → not_workable", () => {
    const read = evaluateDryOut(SCENARIO_LOCKPORT_RAINING.input);
    expect(read.verdict).toBe("not_workable");
    // Handoff §8: exactly precipitating + rain_forecast_in_window (order-insensitive).
    expect([...read.reasons].sort()).toEqual(["precipitating", "rain_forecast_in_window"]);
    // Dew point of the Lockport inputs is the 12.0 °C cross-check value.
    expect(read.dewPointC).toBeCloseTo(12.0, 1);
  });

  it("scenario 3 — porous clay → marginal, no dry-time", () => {
    const read = evaluateDryOut(SCENARIO_POROUS_CLAY.input);
    expect(read.verdict).toBe("marginal");
    expect(read.confidence).toBe("medium");
    expect(read.dryHoursEstimate).toBeNull();
    expect(read.reasons).toContain("porous_surface");
  });

  it("scenario 4 — unavailable data → unknown", () => {
    const read = evaluateDryOut(SCENARIO_UNAVAILABLE.input);
    expect(read.verdict).toBe("unknown");
    expect(read.confidence).toBe("unavailable");
    expect(read.dryHoursEstimate).toBeNull();
    expect(read.reasons).toEqual(["data_unavailable"]);
  });

  it("scenario 5 — too cold (5 °C) hard court → not_workable / too_cold", () => {
    const read = evaluateDryOut(SCENARIO_TOO_COLD.input);
    expect(read.verdict).toBe("not_workable");
    expect(read.reasons).toContain("too_cold");
  });

  it("scenario 6 — still-drying non-porous (5 mm film) → marginal / surface_wet", () => {
    const read = evaluateDryOut(SCENARIO_STILL_DRYING.input);
    expect(read.verdict).toBe("marginal");
    expect(read.surfaceDry).toBe(false);
    expect(read.reasons).toContain("surface_wet");
    expect(read.dryHoursEstimate).not.toBeNull();
    expect(Number.isFinite(read.dryHoursEstimate)).toBe(true);
    expect(read.dryHoursEstimate as number).toBeGreaterThan(2);
  });

  // Table-driven cross-check of the declared expectations on EVERY scenario vector, so
  // the embedded-in-doc vectors and the runtime model can never silently drift apart.
  describe("declared expectations hold for every vector", () => {
    for (const scenario of SCENARIO_VECTORS) {
      it(scenario.name, () => {
        const read = evaluateDryOut(scenario.input);
        const { expected } = scenario;

        expect(read.verdict).toBe(expected.verdict);
        if (expected.confidence !== undefined) {
          expect(read.confidence).toBe(expected.confidence);
        }
        if (expected.surfaceDry !== undefined) {
          expect(read.surfaceDry).toBe(expected.surfaceDry);
        }
        if (expected.dryHoursEstimate !== undefined) {
          if (expected.dryHoursEstimate === null) {
            expect(read.dryHoursEstimate).toBeNull();
          } else {
            expect(read.dryHoursEstimate).not.toBeNull();
            expect(read.dryHoursEstimate as number).toBeCloseTo(expected.dryHoursEstimate, 1);
          }
        }
        if (expected.dryHoursGreaterThan !== undefined) {
          expect(read.dryHoursEstimate).not.toBeNull();
          expect(Number.isFinite(read.dryHoursEstimate)).toBe(true);
          expect(read.dryHoursEstimate as number).toBeGreaterThan(expected.dryHoursGreaterThan);
        }
        if (expected.reasonsExact !== undefined) {
          expect([...read.reasons].sort()).toEqual([...expected.reasonsExact].sort());
        }
        if (expected.reasonsInclude !== undefined) {
          for (const reason of expected.reasonsInclude) {
            expect(read.reasons).toContain(reason);
          }
        }
      });
    }
  });
});

// ---------------------------------------------------------------------------
// Part C — T1: configurable gates, dryHoursOverride, zero-film fix.
// ---------------------------------------------------------------------------

describe("configurable gates / dryHoursOverride / zero film", () => {
  it("dryingHours(0, 0) === 0 (a dry film is dry even with no evaporation)", () => {
    expect(dryingHours(0, 0)).toBe(0);
  });

  it("dryHoursOverride: 0 → workable, dryHoursEstimate 0", () => {
    const read = evaluateDryOut({ ...SCENARIO_WORKED_EXAMPLE.input, dryHoursOverride: 0 });
    expect(read.verdict).toBe("workable");
    expect(read.dryHoursEstimate).toBe(0);
  });

  it("dryHoursOverride: 3 → marginal / surface_wet, dryHoursEstimate 3", () => {
    const read = evaluateDryOut({ ...SCENARIO_WORKED_EXAMPLE.input, dryHoursOverride: 3 });
    expect(read.verdict).toBe("marginal");
    expect(read.reasons).toEqual(["surface_wet"]);
    expect(read.dryHoursEstimate).toBe(3);
  });

  it("dryHoursOverride: null → marginal, dryHoursEstimate null", () => {
    const read = evaluateDryOut({ ...SCENARIO_WORKED_EXAMPLE.input, dryHoursOverride: null });
    expect(read.verdict).toBe("marginal");
    expect(read.dryHoursEstimate).toBeNull();
  });

  it("custom gates: minTempC 30 on scenario 1 → not_workable including too_cold", () => {
    const read = evaluateDryOut(SCENARIO_WORKED_EXAMPLE.input, { ...DEFAULT_GATES, minTempC: 30 });
    expect(read.verdict).toBe("not_workable");
    expect(read.reasons).toContain("too_cold");
  });
});
