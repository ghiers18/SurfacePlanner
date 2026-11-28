// Shared test helpers around the recorded WeatherAPI fixtures (Lockport 60441, recorded
// 2026-11-27 23:45 America/Chicago). Not part of the app bundle or the typecheck.
//
// The fixtures were recorded with a key whose forecast hours carried `short_rad` (the
// history hours did not). Real Free-plan responses have no `short_rad`, so tests that need
// the Free shape use `freeShape()`.

import forecastFixture from "../server/weather/__fixtures__/weatherapi-60441-forecast.json";
import historyFixture from "../server/weather/__fixtures__/weatherapi-60441-history.json";

export interface RawHourLike {
  time_epoch: number;
  short_rad?: number | null;
  [key: string]: unknown;
}

export interface RawFixture {
  location: { tz_id: string; [key: string]: unknown };
  current: Record<string, unknown>;
  forecast: { forecastday: { date: string; hour: RawHourLike[] }[] };
}

export function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export function loadForecast(): RawFixture {
  return clone(forecastFixture) as unknown as RawFixture;
}

export function loadHistory(): RawFixture {
  return clone(historyFixture) as unknown as RawFixture;
}

/** Remove `short_rad` everywhere, matching what the Free plan returns. */
export function freeShape(raw: RawFixture): RawFixture {
  for (const day of raw.forecast.forecastday) {
    for (const h of day.hour) delete h.short_rad;
  }
  delete raw.current.short_rad;
  return raw;
}

/**
 * Move the "current observation" to hour `hourOfDay1` (0–23) of the first forecast day,
 * copying that hour's readings into `current`. Lets tests choose a morning `asOf`
 * (the fixture was recorded late in the evening, when day 1 has no daylight left).
 */
export function observeAtHour(raw: RawFixture, hourOfDay1: number): RawFixture {
  const h = raw.forecast.forecastday[0].hour[hourOfDay1];
  raw.current = {
    ...raw.current,
    last_updated_epoch: h.time_epoch,
    temp_c: h.temp_c,
    humidity: h.humidity,
    wind_kph: h.wind_kph,
    pressure_mb: h.pressure_mb,
    precip_mm: h.precip_mm,
    cloud: h.cloud,
    is_day: h.is_day,
  };
  return raw;
}

/** Apply `fn` to every hour of the forecast days (and optionally history). */
export function mapHours(raw: RawFixture, fn: (h: RawHourLike, dayIndex: number, i: number) => void) {
  raw.forecast.forecastday.forEach((d, di) => d.hour.forEach((h, i) => fn(h, di, i)));
  return raw;
}

export interface StubFetchOptions {
  forecast: unknown;
  history?: unknown;
  historyStatus?: number;
  forecastStatus?: number;
  headers?: Record<string, string>;
}

/** Serves the fixtures by URL (`forecast.json` vs `history.json`). Records requested URLs. */
export function makeStubFetch(options: StubFetchOptions) {
  const urls: string[] = [];
  const stub = (async (input: unknown) => {
    const url = String(input);
    urls.push(url);
    const isHistory = url.includes("history.json");
    const status = isHistory ? (options.historyStatus ?? 200) : (options.forecastStatus ?? 200);
    const body = isHistory ? (options.history ?? loadHistory()) : options.forecast;
    return new Response(JSON.stringify(body), {
      status,
      headers: { "content-type": "application/json", ...options.headers },
    });
  }) as unknown as typeof fetch;
  return { fetch: stub, urls };
}
