// WeatherAPI.com adapter (Free plan). See docs/plan-zip-tool.md §5.1.
//
// Two calls per refresh: forecast first (its `location.tz_id` and first date fix which day
// counts as "yesterday"), then history for yesterday's 24 hours so the film simulation has a
// warm-up. A failed history call is not fatal. The API key is only ever placed in the
// request URL; it is never logged and never included in an error message.

import { WeatherUnavailableError } from "./types.ts";
import { estimateShortwaveWm2 } from "../../lib/dryOut/solar.ts";
import { windSpeed10mTo2m } from "../../lib/dryOut/units.ts";

import type { NormalizedForecast, WeatherProvider } from "./types.ts";
import type { SimHour } from "../../lib/dryOut/forecastWindows.ts";
import type { CoatingProfile } from "../../lib/dryOut/profiles.ts";

const API_BASE = "https://api.weatherapi.com/v1";
const SOURCE = {
  name: "WeatherAPI.com",
  url: "https://www.weatherapi.com/",
  attribution: "Powered by WeatherAPI.com",
} as const;

// Only the fields we read. Presence of the required ones was verified on a live response.
interface RawHour {
  time_epoch: number;
  temp_c: number;
  humidity: number;
  wind_kph: number;
  pressure_mb: number;
  precip_mm: number;
  chance_of_rain?: number | null;
  cloud: number;
  is_day: number;
  short_rad?: number | null;
}

interface RawForecastDay {
  date: string;
  hour: RawHour[];
}

export interface WeatherApiForecastResponse {
  location: { tz_id: string };
  current: {
    last_updated_epoch: number;
    temp_c: number;
    humidity: number;
    wind_kph: number;
    pressure_mb: number;
    precip_mm: number;
  };
  forecast: { forecastday: RawForecastDay[] };
}

export interface WeatherApiHistoryResponse {
  forecast: { forecastday: RawForecastDay[] };
}

function coord(n: number): string {
  return n.toFixed(2);
}

export function buildForecastUrl(lat: number, lon: number, key: string): string {
  return `${API_BASE}/forecast.json?key=${encodeURIComponent(key)}&q=${coord(lat)},${coord(lon)}&days=3&aqi=no&alerts=no`;
}

export function buildHistoryUrl(lat: number, lon: number, key: string, ymd: string): string {
  return `${API_BASE}/history.json?key=${encodeURIComponent(key)}&q=${coord(lat)},${coord(lon)}&dt=${ymd}`;
}

function isFiniteNumber(v: unknown): v is number {
  return typeof v === "number" && Number.isFinite(v);
}

function toSimHour(
  h: RawHour,
  latDeg: number,
  lonDeg: number,
  profile: CoatingProfile
): { hour: SimHour; estimated: boolean } {
  const start = new Date(h.time_epoch * 1000).toISOString();
  const measured = isFiniteNumber(h.short_rad);
  const shortwaveWm2 = measured
    ? (h.short_rad as number)
    : estimateShortwaveWm2(
        start,
        latDeg,
        lonDeg,
        h.cloud / 100,
        profile.window.angstromA,
        profile.window.angstromB
      );
  return {
    estimated: !measured,
    hour: {
      start,
      tempC: h.temp_c,
      rhPct: h.humidity,
      windMs2: windSpeed10mTo2m(h.wind_kph / 3.6),
      pressureKpa: h.pressure_mb / 10,
      precipMm: h.precip_mm,
      precipProbPct: h.chance_of_rain ?? 0,
      shortwaveWm2,
      daylight: h.is_day === 1,
    },
  };
}

/** Pure mapping from raw WeatherAPI responses to the provider-neutral shape. */
export function normalizeWeatherApi(
  forecastRaw: WeatherApiForecastResponse,
  historyRaw: WeatherApiHistoryResponse | null,
  latDeg: number,
  lonDeg: number,
  profile: CoatingProfile
): NormalizedForecast {
  const days = forecastRaw?.forecast?.forecastday;
  if (!Array.isArray(days) || days.length === 0) {
    throw new WeatherUnavailableError("bad_payload");
  }
  const cur = forecastRaw.current;
  if (
    !forecastRaw.location?.tz_id ||
    !cur ||
    !isFiniteNumber(cur.last_updated_epoch) ||
    !isFiniteNumber(cur.temp_c) ||
    !isFiniteNumber(cur.humidity) ||
    !isFiniteNumber(cur.wind_kph) ||
    !isFiniteNumber(cur.pressure_mb) ||
    !isFiniteNumber(cur.precip_mm)
  ) {
    throw new WeatherUnavailableError("bad_payload");
  }

  const rawHours: RawHour[] = [
    ...(historyRaw?.forecast?.forecastday ?? []).flatMap((d) => d.hour ?? []),
    ...days.flatMap((d) => d.hour ?? []),
  ];
  const seen = new Set<number>();
  const unique = rawHours.filter((h) => {
    if (!isFiniteNumber(h.time_epoch) || seen.has(h.time_epoch)) return false;
    seen.add(h.time_epoch);
    return true;
  });
  unique.sort((a, b) => a.time_epoch - b.time_epoch);

  let radiationEstimated = false;
  const hours = unique.map((raw) => {
    const { hour, estimated } = toSimHour(raw, latDeg, lonDeg, profile);
    if (estimated) radiationEstimated = true;
    return hour;
  });
  if (hours.length === 0) throw new WeatherUnavailableError("bad_payload");

  return {
    timezone: forecastRaw.location.tz_id,
    asOf: new Date(cur.last_updated_epoch * 1000).toISOString(),
    current: {
      tempC: cur.temp_c,
      rhPct: cur.humidity,
      windMs2: windSpeed10mTo2m(cur.wind_kph / 3.6),
      pressureKpa: cur.pressure_mb / 10,
      precipNowMm: cur.precip_mm,
    },
    hours,
    source: { ...SOURCE },
    radiationEstimated,
  };
}

/** The calendar day before `ymd` (YYYY-MM-DD), without touching the wall clock. */
function previousDay(ymd: string): string {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d) - 86_400_000).toISOString().slice(0, 10);
}

export interface WeatherApiProviderOptions {
  fetch: typeof fetch;
  apiKey: string | undefined;
  profile: CoatingProfile;
  timeoutMs?: number;
  /** Receives the `X-RateLimit-Remaining` value when the API sends one. */
  log?: (message: string) => void;
}

export function weatherApiProvider(options: WeatherApiProviderOptions): WeatherProvider {
  const { fetch: doFetch, apiKey, profile, timeoutMs = 8000 } = options;
  const log = options.log ?? ((m: string) => console.info(m));

  async function getJson(url: string): Promise<unknown> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await doFetch(url, { signal: controller.signal });
      const remaining = res.headers?.get("x-ratelimit-remaining");
      if (remaining) log(`weatherapi x-ratelimit-remaining=${remaining}`);
      if (!res.ok) throw new WeatherUnavailableError(`http_${res.status}`);
      try {
        return await res.json();
      } catch {
        throw new WeatherUnavailableError("bad_json");
      }
    } catch (err) {
      if (err instanceof WeatherUnavailableError) throw err;
      // Deliberately drop the underlying message: it may echo the request URL (and key).
      throw new WeatherUnavailableError(controller.signal.aborted ? "timeout" : "network");
    } finally {
      clearTimeout(timer);
    }
  }

  return {
    async fetchForecast(lat, lon) {
      if (!apiKey) throw new WeatherUnavailableError("missing_key");
      const forecast = (await getJson(
        buildForecastUrl(lat, lon, apiKey)
      )) as WeatherApiForecastResponse;
      const firstDate = forecast?.forecast?.forecastday?.[0]?.date;

      let history: WeatherApiHistoryResponse | null = null;
      if (firstDate) {
        try {
          history = (await getJson(
            buildHistoryUrl(lat, lon, apiKey, previousDay(firstDate))
          )) as WeatherApiHistoryResponse;
        } catch {
          history = null; // forecast-only: warm-up starts at local midnight
        }
      }
      return normalizeWeatherApi(forecast, history, lat, lon, profile);
    },
  };
}
