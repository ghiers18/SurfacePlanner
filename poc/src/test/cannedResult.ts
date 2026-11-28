// Canned CoatCheckResult builders for UI tests (no network, no server code).

import type { CoatCheckResult, DayOutlook, WorkWindow } from "../lib/coatCheck/types.ts";
import type { DryOutRead } from "../lib/dryOut/types.ts";

export const CANNED_TZ = "America/Chicago";
// 2026-06-10 15:42 UTC = 10:42 AM CDT
export const CANNED_AS_OF = "2026-06-10T15:42:00.000Z";

export function makeWindow(overrides: Partial<WorkWindow> = {}): WorkWindow {
  return {
    start: "2026-06-10T15:00:00.000Z", // 10 AM CDT
    end: "2026-06-10T20:00:00.000Z", // 3 PM CDT
    hours: 5,
    leadConfidence: "high",
    cureCoverageHours: 24,
    ...overrides,
  };
}

export function makeDay(date: string, overrides: Partial<DayOutlook> = {}): DayOutlook {
  return {
    date,
    verdict: "workable",
    bestRun: makeWindow(),
    topBlockers: [],
    daylightHours: [
      { start: "2026-06-10T13:00:00.000Z", workable: false, primaryBlocker: "wet_surface" },
      { start: "2026-06-10T15:00:00.000Z", workable: true, primaryBlocker: null },
    ],
    leadConfidence: "high",
    ...overrides,
  };
}

export function makeRead(overrides: Partial<DryOutRead> = {}): DryOutRead {
  return {
    verdict: "workable",
    dryHoursEstimate: 0,
    dewPointC: 12,
    vpdKpa: 1.5,
    notPrecipitating: true,
    noRainInWindow: true,
    tempOk: true,
    dewPointOk: true,
    surfaceDry: true,
    reasons: [],
    asOf: CANNED_AS_OF,
    dataSource: "live",
    confidence: "high",
    ...overrides,
  };
}

export function makeResult(overrides: Partial<CoatCheckResult> = {}): CoatCheckResult {
  return {
    zip: "60441",
    place: { name: "Lockport", stateCode: "IL", lat: 41.59, lon: -88.05 },
    timezone: CANNED_TZ,
    generatedAt: CANNED_AS_OF,
    asOf: CANNED_AS_OF,
    profileId: "acrylic-hard-court",
    degraded: false,
    now: makeRead(),
    isDaylightNow: true,
    hotSurfaceCaution: false,
    currentFilmMm: 0,
    dryBy: CANNED_AS_OF,
    dryHoursFromNow: 0,
    nextWindow: makeWindow(),
    days: [makeDay("2026-06-10"), makeDay("2026-06-11"), makeDay("2026-06-12")],
    radiationEstimated: true,
    current: { tempC: 22, rhPct: 55, dewPointC: 12.5 },
    weatherSource: {
      name: "WeatherAPI.com",
      url: "https://www.weatherapi.com/",
      attribution: "Powered by WeatherAPI.com",
    },
    ...overrides,
  };
}
