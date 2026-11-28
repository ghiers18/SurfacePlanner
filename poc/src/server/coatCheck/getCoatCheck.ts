// getCoatCheck — the one pipeline behind both the page and (later) the alerts:
//   ZIP → coordinates → weather → hourly film simulation → windows / dry-by / days
//   → the point-model "now" read, kept consistent with the simulation.
// See docs/plan-zip-tool.md §6.6 and T5. Every "now" is the forecast's `asOf`, so results
// are deterministic for a given payload. Never throws for provider problems: it returns a
// degraded result instead.

import {
  buildDays,
  computeDryBy,
  findNextWindow,
  findRuns,
  gateHours,
  isRainy,
  localDateKey,
  simulateFilm,
} from "../../lib/dryOut/forecastWindows.ts";
import { dewPoint, evaluateDryOut } from "../../lib/dryOut/model.ts";
import { DEFAULT_PROFILE } from "../../lib/dryOut/profiles.ts";
import { wm2ToMJPerHour } from "../../lib/dryOut/units.ts";
import { WeatherUnavailableError } from "../weather/types.ts";
import { isZipFormat, lookupZip } from "../zip/lookupZip.ts";

import type { CoatCheckError, CoatCheckResult } from "../../lib/coatCheck/types.ts";
import type { CoatingProfile } from "../../lib/dryOut/profiles.ts";
import type { NormalizedForecast, WeatherProvider } from "../weather/types.ts";
import type { ZipRecord } from "../zip/lookupZip.ts";

export interface CoatCheckDeps {
  weather: WeatherProvider;
  now: () => Date;
  profile?: CoatingProfile;
}

const MS_PER_HOUR = 3_600_000;

export async function getCoatCheck(
  zip: string,
  deps: CoatCheckDeps
): Promise<CoatCheckResult | CoatCheckError> {
  const profile = deps.profile ?? DEFAULT_PROFILE;
  if (!isZipFormat(zip)) return { error: "invalid_zip" };
  const place = lookupZip(zip);
  if (!place) return { error: "zip_not_found" };

  let forecast: NormalizedForecast;
  try {
    forecast = await deps.weather.fetchForecast(place.lat, place.lon);
  } catch (err) {
    if (!(err instanceof WeatherUnavailableError)) {
      console.error(
        "coatCheck: unexpected weather error",
        err instanceof Error ? err.name : "unknown"
      );
    }
    return degradedResult(place, deps.now().toISOString(), profile);
  }
  return buildResult(place, forecast, deps.now().toISOString(), profile);
}

function placeOf(place: ZipRecord): CoatCheckResult["place"] {
  return { name: place.placeName, stateCode: place.stateCode, lat: place.lat, lon: place.lon };
}

function degradedResult(
  place: ZipRecord,
  generatedAt: string,
  profile: CoatingProfile
): CoatCheckResult {
  const now = evaluateDryOut({
    surfaceType: "hard",
    weather: undefined as never,
    forecast: { noRainWindowHours: 24, hourly: [] },
    dataSource: "unavailable",
  });
  return {
    zip: place.zip,
    place: placeOf(place),
    timezone: "UTC",
    generatedAt,
    asOf: generatedAt,
    profileId: profile.id,
    degraded: true,
    now,
    isDaylightNow: false,
    hotSurfaceCaution: false,
    currentFilmMm: 0,
    dryBy: null,
    dryHoursFromNow: null,
    nextWindow: null,
    days: [],
    radiationEstimated: false,
    current: null,
    weatherSource: null,
  };
}

function buildResult(
  place: ZipRecord,
  forecast: NormalizedForecast,
  generatedAt: string,
  profile: CoatingProfile
): CoatCheckResult {
  const { hours, asOf, timezone, current } = forecast;
  const asOfMs = Date.parse(asOf);
  const fromMs = Math.floor(asOfMs / MS_PER_HOUR) * MS_PER_HOUR;

  const film = simulateFilm(hours, profile);
  const gated = gateHours(hours, film, asOf, profile);
  const runs = findRuns(gated, hours, asOf, profile);
  const nextWindow = findNextWindow(runs, profile);
  const { dryBy, dryHoursFromNow } = computeDryBy(hours, film, asOf, profile);
  const days = buildDays(hours, gated, runs, timezone, asOf, profile);

  // The interval containing asOf (fall back to the first one if asOf is outside the series).
  const found = hours.findIndex((h) => Date.parse(h.start) === fromMs);
  const nowIdx = found === -1 ? 0 : found;
  const nowHour = hours[nowIdx];

  // Daily net radiation for the point model: today's (local) hourly shortwave, net of albedo.
  const today = localDateKey(asOf, timezone);
  const radiationMJ =
    profile.window.netShortwaveFactor *
    hours
      .filter((h) => localDateKey(h.start, timezone) === today)
      .reduce((sum, h) => sum + wm2ToMJPerHour(h.shortwaveWm2), 0);

  // Rain-risk hours are shown to the point model as rain so its "no rain in 24 h" gate agrees
  // with the outlook's cure_window_rain. The current interval is clamped to asOf so it stays
  // inside the model's [asOf, asOf + 24 h) window.
  const rainFloorMm = profile.gates.precipThresholdMm + 0.1;
  const hourly = hours
    .filter((h) => Date.parse(h.start) >= fromMs)
    .map((h) => ({
      time: new Date(Math.max(Date.parse(h.start), asOfMs)).toISOString(),
      precipMm: isRainy(h, profile) ? Math.max(h.precipMm, rainFloorMm) : h.precipMm,
    }));

  const now = evaluateDryOut(
    {
      surfaceType: profile.surfaceType,
      weather: {
        tempC: current.tempC,
        rhPct: current.rhPct,
        windMs: current.windMs2,
        pressureKpa: current.pressureKpa,
        precipNowMm: current.precipNowMm,
        radiationMJ,
        asOf,
      },
      forecast: { noRainWindowHours: profile.noRainWindowHours, hourly },
      dryHoursOverride: dryHoursFromNow,
      dataSource: "live",
    },
    profile.gates
  );

  return {
    zip: place.zip,
    place: placeOf(place),
    timezone,
    generatedAt,
    asOf,
    profileId: profile.id,
    degraded: false,
    now,
    isDaylightNow: nowHour.daylight,
    hotSurfaceCaution:
      current.tempC >= profile.window.hotSurfaceCautionAirC &&
      nowHour.shortwaveWm2 >= profile.window.hotSurfaceCautionWm2,
    currentFilmMm: film.filmStart[nowIdx],
    dryBy,
    dryHoursFromNow,
    nextWindow,
    days,
    radiationEstimated: forecast.radiationEstimated,
    current: {
      tempC: current.tempC,
      rhPct: current.rhPct,
      dewPointC: dewPoint(current.tempC, Math.min(100, Math.max(1, current.rhPct))),
    },
    weatherSource: forecast.source,
  };
}
