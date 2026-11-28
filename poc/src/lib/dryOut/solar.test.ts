// @vitest-environment node
import { describe, expect, it } from "vitest";

import { estimateShortwaveWm2, extraterrestrialRadiationHourly } from "./solar.ts";

function isoHour(dateIso: string, hour: number): string {
  return new Date(Date.parse(`${dateIso}T00:00:00Z`) + hour * 3_600_000).toISOString();
}

/** Solar-equation-of-time correction Sc (FAO-56 Eq. 32), hours — mirrors solar.ts for the noon check. */
function sc(dayOfYear: number): number {
  const b = (2 * Math.PI * (dayOfYear - 81)) / 364;
  return 0.1645 * Math.sin(2 * b) - 0.1255 * Math.cos(b) - 0.025 * Math.sin(b);
}

describe("extraterrestrialRadiationHourly", () => {
  it("sums over 24 h to within 2 % of FAO-56 Example 8 (32.2 MJ/m²/day at lat −20, 3 Sept)", () => {
    let sum = 0;
    for (let h = 0; h < 24; h++) {
      sum += extraterrestrialRadiationHourly(isoHour("2026-09-03", h), -20, 0);
    }
    expect(Math.abs(sum - 32.2) / 32.2).toBeLessThan(0.02);
  });

  it("is 0 at local solar midnight (Lockport)", () => {
    const lon = -88.05;
    // Solar noon ≈ 17.9 h UTC, so solar midnight ≈ 05:xx UTC → the 05:00 interval.
    for (const date of ["2026-06-21", "2026-12-21"]) {
      expect(extraterrestrialRadiationHourly(isoHour(date, 5), 41.59, lon)).toBe(0);
    }
  });

  it.each([
    ["2026-06-21", 172],
    ["2026-12-21", 355],
  ])("peaks next to solar noon at Lockport on %s", (date, doy) => {
    const lon = -88.05;
    const tNoonUtc = 12 - lon / 15 - sc(doy);
    let bestHour = 0;
    let best = -1;
    for (let h = 0; h < 24; h++) {
      const ra = extraterrestrialRadiationHourly(isoHour(date, h), 41.59, lon);
      if (ra > best) {
        best = ra;
        bestHour = h;
      }
    }
    // One of the two intervals whose midpoints are nearest solar noon.
    expect(Math.abs(bestHour + 0.5 - tNoonUtc)).toBeLessThan(1);
    expect(tNoonUtc).toBeGreaterThan(17.5);
    expect(tNoonUtc).toBeLessThan(18.2);
  });
});

describe("estimateShortwaveWm2", () => {
  it("overcast is exactly 1/3 of clear sky (daylight interval)", () => {
    const start = "2026-06-21T18:00:00Z";
    const clear = estimateShortwaveWm2(start, 41.59, -88.05, 0, 0.25, 0.5);
    const overcast = estimateShortwaveWm2(start, 41.59, -88.05, 1, 0.25, 0.5);
    expect(clear).toBeGreaterThan(0);
    expect(Math.abs(overcast / clear - 1 / 3)).toBeLessThan(1e-9);
  });

  it("is never negative", () => {
    for (let h = 0; h < 24; h++) {
      for (const c of [0, 0.5, 1]) {
        expect(
          estimateShortwaveWm2(isoHour("2026-12-21", h), 41.59, -88.05, c, 0.25, 0.5)
        ).toBeGreaterThanOrEqual(0);
      }
    }
  });
});
