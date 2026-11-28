// @vitest-environment node
import { describe, expect, it } from "vitest";

import {
  buildDays,
  computeDryBy,
  findNextWindow,
  findRuns,
  gateHours,
  leadConfidence,
  localDateKey,
  referenceEt0Hourly,
  simulateFilm,
} from "./forecastWindows.ts";
import { referenceEt0 } from "./model.ts";
import { DEFAULT_PROFILE } from "./profiles.ts";

import type { SimHour } from "./forecastWindows.ts";

const HOUR_MS = 3_600_000;
const TZ = "America/Chicago";
const profile = DEFAULT_PROFILE;

interface MakeHoursArgs {
  startIso: string;
  count: number;
  base?: Partial<SimHour>;
  overrides?: Record<number, Partial<SimHour>>;
}

/** Daylight is 13:00–23:00 UTC (07:00–17:00 America/Chicago in winter). */
function makeHours({ startIso, count, base = {}, overrides = {} }: MakeHoursArgs): SimHour[] {
  const startMs = Date.parse(startIso);
  return Array.from({ length: count }, (_, i) => {
    const ms = startMs + i * HOUR_MS;
    const hourUtc = new Date(ms).getUTCHours();
    const daylight = hourUtc >= 13 && hourUtc < 23;
    return {
      start: new Date(ms).toISOString(),
      tempC: 24,
      rhPct: 50,
      windMs2: 2.8,
      pressureKpa: 101.3,
      precipMm: 0,
      precipProbPct: 0,
      shortwaveWm2: daylight ? 800 * Math.sin((Math.PI * (hourUtc - 13 + 0.5)) / 10) : 0,
      daylight,
      ...base,
      ...overrides[i],
    };
  });
}

// WeatherAPI Free shape: yesterday (history) + today + 2 days = 96 h, from local midnight.
const SERIES_START = "2026-01-14T06:00:00Z"; // = 2026-01-14 00:00 CST
const AS_OF = "2026-01-15T12:00:00Z"; // = 06:00 CST on day 1 (index 30)
const AS_OF_IDX = 30;

function run(hours: SimHour[], asOf = AS_OF) {
  const film = simulateFilm(hours, profile);
  const gated = gateHours(hours, film, asOf, profile);
  const runs = findRuns(gated, hours, asOf, profile);
  const days = buildDays(hours, gated, runs, TZ, asOf, profile);
  return { film, gated, runs, days, nextWindow: findNextWindow(runs, profile) };
}

function blockersAt(
  r: ReturnType<typeof run>,
  hours: SimHour[],
  startIso: string
): string[] | undefined {
  const i = hours.findIndex((h) => h.start === startIso);
  return r.gated.find((g) => g.index === i)?.blockers;
}

describe("referenceEt0Hourly", () => {
  it("24 constant hours sum to within 3 % of the daily referenceEt0", () => {
    const rnDaily = 14;
    const hourly = referenceEt0Hourly({
      tC: 24,
      rhPct: 50,
      windMs: 2.8,
      rnMJPerHr: rnDaily / 24,
      pressureKpa: 101.3,
    });
    const daily = referenceEt0({
      tC: 24,
      rhPct: 50,
      windMs: 2.8,
      rnMJ: rnDaily,
      pressureKpa: 101.3,
    });
    expect(Math.abs(hourly * 24 - daily) / daily).toBeLessThan(0.03);
  });
});

describe("dry sunny horizon (WeatherAPI Free shape)", () => {
  const hours = makeHours({ startIso: SERIES_START, count: 96 });
  const r = run(hours);

  it("film is 0 throughout", () => {
    expect(r.film.filmStart.every((f) => f === 0)).toBe(true);
  });

  it("builds exactly 3 workable days", () => {
    expect(r.days).toHaveLength(3);
    expect(r.days.map((d) => d.verdict)).toEqual(["workable", "workable", "workable"]);
  });

  it("the series ends at 23:00 local on day 3", () => {
    expect(hours[hours.length - 1].start).toBe("2026-01-18T05:00:00.000Z");
  });

  it("nextWindow starts at the first daylight interval ≥ asOf", () => {
    expect(r.nextWindow?.start).toBe("2026-01-15T13:00:00.000Z");
  });

  it("only intervals with < 12 h of forecast after their start are beyond_forecast", () => {
    const endMs = Date.parse(hours[hours.length - 1].start) + HOUR_MS;
    for (const g of r.gated) {
      const coverage = (endMs - Date.parse(hours[g.index].start)) / HOUR_MS;
      expect(g.blockers.includes("beyond_forecast")).toBe(coverage < 12);
    }
  });

  it("day-3 bestRun has partial cure coverage and low confidence", () => {
    const day3 = r.days[2];
    expect(day3.bestRun).not.toBeNull();
    expect(day3.bestRun!.cureCoverageHours).toBeLessThan(24);
    expect(day3.bestRun!.leadConfidence).toBe("low");
  });

  it("2b: rain 15 h after a day-3 morning interval → cure_window_rain on that interval", () => {
    const morning = hours.findIndex((h) => h.start === "2026-01-17T13:00:00.000Z");
    const rainy = makeHours({
      startIso: SERIES_START,
      count: 96,
      overrides: { [morning + 15]: { precipMm: 2 } },
    });
    const rr = run(rainy);
    expect(blockersAt(rr, rainy, "2026-01-17T13:00:00.000Z")).toContain("cure_window_rain");
  });
});

describe("rain then sun", () => {
  // 2 mm/h in every interval from day 1 00:00 local until 14:00 UTC (exclusive).
  const rainOverrides: Record<number, Partial<SimHour>> = {};
  for (let i = 24; i < 32; i++) rainOverrides[i] = { precipMm: 2 }; // 06:00Z .. 13:00Z Jan 15
  const hours = makeHours({ startIso: SERIES_START, count: 96, overrides: rainOverrides });
  const r = run(hours);
  const idx14 = hours.findIndex((h) => h.start === "2026-01-15T14:00:00.000Z");

  it("film at 14:00 UTC is the runoff cap (1.0 mm)", () => {
    expect(r.film.filmStart[idx14]).toBeCloseTo(1.0, 6);
  });

  it("dryBy lands between 15:00 and 18:00 UTC", () => {
    const { dryBy, dryHoursFromNow } = computeDryBy(hours, r.film, AS_OF, profile);
    expect(dryBy).not.toBeNull();
    const ms = Date.parse(dryBy!);
    expect(ms).toBeGreaterThanOrEqual(Date.parse("2026-01-15T15:00:00Z"));
    expect(ms).toBeLessThanOrEqual(Date.parse("2026-01-15T18:00:00Z"));
    expect(dryHoursFromNow).toBeCloseTo((ms - Date.parse(AS_OF)) / HOUR_MS, 1);
  });

  it("every daylight interval before dryBy is wet; nextWindow starts at or after dryBy", () => {
    const { dryBy } = computeDryBy(hours, r.film, AS_OF, profile);
    const dryByMs = Date.parse(dryBy!);
    for (const g of r.gated) {
      const h = hours[g.index];
      if (h.daylight && Date.parse(h.start) < dryByMs) {
        expect(g.blockers).toContain("wet_surface");
      }
    }
    expect(Date.parse(r.nextWindow!.start)).toBeGreaterThanOrEqual(dryByMs);
  });

  it("dry now → dryBy is asOf and dryHoursFromNow is 0", () => {
    const dry = makeHours({ startIso: SERIES_START, count: 96 });
    const out = computeDryBy(dry, simulateFilm(dry, profile), AS_OF, profile);
    expect(out).toEqual({ dryBy: AS_OF, dryHoursFromNow: 0 });
  });

  it("never dries within the forecast → both null", () => {
    const wet = makeHours({
      startIso: SERIES_START,
      count: 96,
      base: { precipMm: 2 },
    });
    const out = computeDryBy(wet, simulateFilm(wet, profile), AS_OF, profile);
    expect(out).toEqual({ dryBy: null, dryHoursFromNow: null });
  });
});

describe("rewet rule", () => {
  it("a 0.1 mm drizzle at night leaves film ≤ 0.1 mm, not 1.0", () => {
    const hours = makeHours({
      startIso: SERIES_START,
      count: 96,
      overrides: { [AS_OF_IDX - 4]: { precipMm: 0.1 } }, // 08:00Z, night
    });
    const film = simulateFilm(hours, profile);
    expect(film.filmEnd[AS_OF_IDX - 4]).toBeLessThanOrEqual(0.1);
    expect(film.filmEnd[AS_OF_IDX - 4]).toBeGreaterThan(0);
  });

  it("overnight RH 97 % → first daylight interval wet, cleared within 2 intervals", () => {
    const overrides: Record<number, Partial<SimHour>> = {};
    for (let i = 24; i < 31; i++) overrides[i] = { rhPct: 97 }; // 06:00Z..12:00Z night
    const hours = makeHours({ startIso: SERIES_START, count: 96, overrides });
    const r = run(hours);
    const first = hours.findIndex((h) => h.start === "2026-01-15T13:00:00.000Z");
    expect(blockersAt(r, hours, hours[first].start)).toContain("wet_surface");
    const cleared = [first, first + 1, first + 2].find(
      (i) => !(blockersAt(r, hours, hours[i].start) ?? []).includes("wet_surface")
    );
    expect(cleared).toBeDefined();
    expect(cleared! - first).toBeLessThanOrEqual(2);
  });

  it("probability-only rain (60 %, 0 mm) blocks as rain_risk without wetting the film", () => {
    const i = 40; // 16:00Z Jan 15
    const hours = makeHours({
      startIso: SERIES_START,
      count: 96,
      overrides: { [i]: { precipProbPct: 60 } },
    });
    const film = simulateFilm(hours, profile);
    expect(film.filmEnd[i]).toBe(film.filmStart[i]);
    expect(blockersAt(run(hours), hours, hours[i].start)).toContain("rain_risk");
  });
});

describe("day outlooks", () => {
  it("day 1 at 8 °C is not_workable (too_cold first), day 2 at 20 °C is workable", () => {
    const overrides: Record<number, Partial<SimHour>> = {};
    for (let i = 24; i < 48; i++) overrides[i] = { tempC: 8 }; // local day 1
    for (let i = 48; i < 72; i++) overrides[i] = { tempC: 20 }; // local day 2
    const hours = makeHours({ startIso: SERIES_START, count: 96, overrides });
    const { days } = run(hours);
    expect(days[0].verdict).toBe("not_workable");
    expect(days[0].topBlockers[0]).toBe("too_cold");
    expect(days[1].verdict).toBe("workable");
  });

  it("rain at asOf + 20 h → cure_window_rain on every earlier interval, rain on itself", () => {
    const rainIdx = AS_OF_IDX + 20;
    const hours = makeHours({
      startIso: SERIES_START,
      count: 96,
      overrides: { [rainIdx]: { precipMm: 2 } },
    });
    const r = run(hours);
    for (const g of r.gated) {
      if (g.index >= AS_OF_IDX && g.index < rainIdx) {
        expect(g.blockers).toContain("cure_window_rain");
      }
    }
    expect(r.gated.find((g) => g.index === rainIdx)!.blockers).toContain("rain");
  });

  it("exactly 3 workable hours in a day → marginal, and no window starts that day", () => {
    // Local day 2 = indices 48..71; daylight 13Z..22Z Jan 16 = indices 55..64. Cold except 3 hours.
    const overrides: Record<number, Partial<SimHour>> = {};
    for (let i = 55; i <= 64; i++) overrides[i] = { tempC: 5 };
    for (const i of [58, 59, 60]) overrides[i] = { tempC: 24 };
    const hours = makeHours({ startIso: SERIES_START, count: 96, overrides });
    const r = run(hours);
    expect(r.days[1].verdict).toBe("marginal");
    expect(r.days[1].bestRun?.hours).toBe(3);
    const windowStartsDay2 = r.runs
      .filter((w) => w.hours >= profile.window.minWindowHours)
      .some((w) => localDateKey(w.start, TZ) === r.days[1].date);
    expect(windowStartsDay2).toBe(false);
  });

  it("groups 05:00 UTC onto the previous local date in America/Chicago", () => {
    expect(localDateKey("2026-01-16T05:00:00Z", TZ)).toBe("2026-01-15");
    expect(localDateKey("2026-01-16T06:00:00Z", TZ)).toBe("2026-01-16");
  });
});

describe("leadConfidence", () => {
  it("+24 h high, +72 h medium, +120 h low", () => {
    const asOf = "2026-01-15T12:00:00Z";
    const plus = (h: number) => new Date(Date.parse(asOf) + h * HOUR_MS).toISOString();
    expect(leadConfidence(plus(24), asOf)).toBe("high");
    expect(leadConfidence(plus(72), asOf)).toBe("medium");
    expect(leadConfidence(plus(120), asOf)).toBe("low");
  });
});
