// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

import { selectProvider } from "./provider.ts";
import { WeatherUnavailableError } from "./types.ts";
import {
  buildForecastUrl,
  buildHistoryUrl,
  normalizeWeatherApi,
  weatherApiProvider,
} from "./weatherApi.ts";
import { DEFAULT_PROFILE } from "../../lib/dryOut/profiles.ts";
import { estimateShortwaveWm2 } from "../../lib/dryOut/solar.ts";
import {
  freeShape,
  loadForecast,
  loadHistory,
  makeStubFetch,
  mapHours,
} from "../../test/weatherFixtures.ts";

const LAT = 41.59;
const LON = -88.05;
const profile = DEFAULT_PROFILE;

function normalize(forecast = freeShape(loadForecast()), history: unknown = loadHistory()) {
  return normalizeWeatherApi(forecast as never, history as never, LAT, LON, profile);
}

describe("normalizeWeatherApi", () => {
  it("returns ascending hourly steps with ≥ 24 h before asOf", () => {
    const n = normalize();
    for (let i = 1; i < n.hours.length; i++) {
      expect(Date.parse(n.hours[i].start) - Date.parse(n.hours[i - 1].start)).toBe(3_600_000);
    }
    const before = n.hours.filter((h) => Date.parse(h.start) < Date.parse(n.asOf));
    expect(before.length).toBeGreaterThanOrEqual(24);
    expect(n.hours).toHaveLength(96);
  });

  it("emits Z-suffixed ISO starts and the location timezone", () => {
    const n = normalize();
    expect(n.hours.every((h) => h.start.endsWith("Z"))).toBe(true);
    expect(n.timezone).toBe("America/Chicago");
    expect(n.asOf.endsWith("Z")).toBe(true);
  });

  it("converts wind, pressure and daylight", () => {
    const raw = freeShape(loadForecast());
    const n = normalize(raw);
    const rawHours = raw.forecast.forecastday.flatMap((d) => d.hour);
    const sample = rawHours[30] as unknown as Record<string, number>;
    const mapped = n.hours.find((h) => Date.parse(h.start) === sample.time_epoch * 1000)!;
    expect(Math.abs(mapped.windMs2 - (sample.wind_kph / 3.6) * 0.748)).toBeLessThan(0.01);
    expect(mapped.pressureKpa).toBeCloseTo(sample.pressure_mb / 10, 9);
    expect(mapped.daylight).toBe(sample.is_day === 1);
    expect(mapped.precipProbPct).toBe(sample.chance_of_rain ?? 0);
  });

  it("estimates shortwave from cloud cover when short_rad is absent", () => {
    const raw = freeShape(loadForecast());
    const n = normalize(raw);
    expect(n.radiationEstimated).toBe(true);
    const sample = raw.forecast.forecastday[1].hour[11] as unknown as Record<string, number>;
    const mapped = n.hours.find((h) => Date.parse(h.start) === sample.time_epoch * 1000)!;
    const expected = estimateShortwaveWm2(
      mapped.start,
      LAT,
      LON,
      sample.cloud / 100,
      profile.window.angstromA,
      profile.window.angstromB
    );
    expect(mapped.shortwaveWm2).toBeCloseTo(expected, 9);
  });

  it("prefers a measured short_rad and reports radiationEstimated=false when all hours have it", () => {
    const raw = loadForecast();
    const history = loadHistory();
    mapHours(raw, (h) => {
      h.short_rad = 123;
    });
    mapHours(history, (h) => {
      h.short_rad = 123;
    });
    const n = normalize(raw, history);
    expect(n.radiationEstimated).toBe(false);
    expect(n.hours.every((h) => h.shortwaveWm2 === 123)).toBe(true);
  });

  it("treats an hour with null chance_of_rain as 0 %", () => {
    const raw = freeShape(loadForecast());
    raw.forecast.forecastday[0].hour[3].chance_of_rain = null;
    const n = normalize(raw);
    const h = n.hours.find(
      (x) => Date.parse(x.start) === raw.forecast.forecastday[0].hour[3].time_epoch * 1000
    )!;
    expect(h.precipProbPct).toBe(0);
  });

  it("works without history (forecast hours only) and dedupes overlapping hours", () => {
    const n = normalize(freeShape(loadForecast()), null);
    expect(n.hours).toHaveLength(72);
    const dup = freeShape(loadForecast());
    const withDup = normalize(dup, { forecast: { forecastday: dup.forecast.forecastday } });
    expect(withDup.hours).toHaveLength(72);
  });

  it("throws bad_payload when forecastday is missing or empty", () => {
    const empty = loadForecast();
    empty.forecast.forecastday = [];
    expect(() => normalize(empty)).toThrowError(WeatherUnavailableError);
    try {
      normalize(empty);
    } catch (err) {
      expect((err as WeatherUnavailableError).reason).toBe("bad_payload");
    }
    expect(() => normalizeWeatherApi({} as never, null, LAT, LON, profile)).toThrowError(
      /bad_payload/
    );
  });
});

describe("URL builders", () => {
  it("forecast URL asks for 3 days at 2 dp", () => {
    const url = buildForecastUrl(41.5895, -88.0498, "k");
    expect(url).toContain("days=3");
    expect(url).toContain("q=41.59,-88.05");
    expect(url).toContain("aqi=no");
    expect(url).toContain("alerts=no");
  });

  it("history URL carries the date", () => {
    expect(buildHistoryUrl(41.5895, -88.0498, "k", "2026-11-26")).toContain("dt=2026-11-26");
  });
});

describe("weatherApiProvider", () => {
  it("fetches forecast then history (yesterday) and normalizes", async () => {
    const stub = makeStubFetch({ forecast: freeShape(loadForecast()) });
    const provider = weatherApiProvider({ fetch: stub.fetch, apiKey: "test", profile });
    const n = await provider.fetchForecast(LAT, LON);
    expect(n.source.name).toBe("WeatherAPI.com");
    expect(n.hours).toHaveLength(96);
    expect(stub.urls).toHaveLength(2);
    expect(stub.urls[0]).toContain("forecast.json");
    expect(stub.urls[0]).toContain("days=3");
    expect(stub.urls[1]).toContain("history.json");
    expect(stub.urls[1]).toContain("dt=2026-11-26"); // day before the fixture's first forecast date
  });

  it("still yields forecast hours when the history call returns 500", async () => {
    const stub = makeStubFetch({ forecast: freeShape(loadForecast()), historyStatus: 500 });
    const n = await weatherApiProvider({ fetch: stub.fetch, apiKey: "test", profile }).fetchForecast(
      LAT,
      LON
    );
    expect(n.hours).toHaveLength(72);
  });

  it("throws missing_key without calling the network", async () => {
    const fetchSpy = vi.fn();
    const provider = weatherApiProvider({
      fetch: fetchSpy as unknown as typeof fetch,
      apiKey: undefined,
      profile,
    });
    await expect(provider.fetchForecast(LAT, LON)).rejects.toMatchObject({ reason: "missing_key" });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("throws on a non-200 forecast", async () => {
    const stub = makeStubFetch({ forecast: { error: { code: 2008 } }, forecastStatus: 403 });
    await expect(
      weatherApiProvider({ fetch: stub.fetch, apiKey: "test", profile }).fetchForecast(LAT, LON)
    ).rejects.toMatchObject({ reason: "http_403" });
  });

  it("maps a rejecting fetch to WeatherUnavailableError without leaking the URL or key", async () => {
    const rejecting = (async (input: unknown) => {
      throw new Error(`boom ${String(input)}`);
    }) as unknown as typeof fetch;
    const err = await weatherApiProvider({ fetch: rejecting, apiKey: "SECRETKEY", profile })
      .fetchForecast(LAT, LON)
      .catch((e) => e);
    expect(err).toBeInstanceOf(WeatherUnavailableError);
    expect(String(err.message)).not.toContain("SECRETKEY");
  });

  it("times out a hung request", async () => {
    const hung = ((_: unknown, init?: RequestInit) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () => reject(new Error("aborted")));
      })) as unknown as typeof fetch;
    await expect(
      weatherApiProvider({ fetch: hung, apiKey: "k", profile, timeoutMs: 20 }).fetchForecast(LAT, LON)
    ).rejects.toMatchObject({ reason: "timeout" });
  });

  it("logs X-RateLimit-Remaining when present", async () => {
    const log = vi.fn();
    const stub = makeStubFetch({
      forecast: freeShape(loadForecast()),
      headers: { "x-ratelimit-remaining": "42" },
    });
    await weatherApiProvider({ fetch: stub.fetch, apiKey: "test", profile, log }).fetchForecast(
      LAT,
      LON
    );
    expect(log).toHaveBeenCalledWith(expect.stringContaining("42"));
  });
});

describe("selectProvider", () => {
  it("degrades to missing_key when WEATHERAPI_KEY is unset", async () => {
    const provider = selectProvider({}, vi.fn() as unknown as typeof fetch);
    await expect(provider.fetchForecast(LAT, LON)).rejects.toMatchObject({ reason: "missing_key" });
  });

  it("uses the key when set", async () => {
    const stub = makeStubFetch({ forecast: freeShape(loadForecast()) });
    const n = await selectProvider({ WEATHERAPI_KEY: "test" }, stub.fetch).fetchForecast(LAT, LON);
    expect(n.hours.length).toBeGreaterThan(0);
  });
});
