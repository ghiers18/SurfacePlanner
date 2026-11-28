// @vitest-environment node
import { describe, expect, it } from "vitest";

import { getCoatCheck } from "./getCoatCheck.ts";
import { gateHours, simulateFilm } from "../../lib/dryOut/forecastWindows.ts";
import { DEFAULT_PROFILE } from "../../lib/dryOut/profiles.ts";
import {
  freeShape,
  loadForecast,
  loadHistory,
  makeStubFetch,
  mapHours,
  observeAtHour,
} from "../../test/weatherFixtures.ts";
import { weatherApiProvider } from "../weather/weatherApi.ts";
import { lookupZip } from "../zip/lookupZip.ts";

import type { CoatCheckResult } from "../../lib/coatCheck/types.ts";
import type { RawFixture } from "../../test/weatherFixtures.ts";

const profile = DEFAULT_PROFILE;
const NOW = () => new Date("2026-11-27T15:00:00Z");
const MORNING = 9; // local hour of fixture day 1 used as "now" (fixture was recorded at 23:45)

function providerFor(forecast: RawFixture, history: RawFixture = loadHistory()) {
  const stub = makeStubFetch({ forecast, history });
  return weatherApiProvider({ fetch: stub.fetch, apiKey: "test", profile });
}

async function run(forecast: RawFixture, history: RawFixture = loadHistory()) {
  const weather = providerFor(forecast, history);
  const result = await getCoatCheck("60441", { weather, now: NOW });
  if ("error" in result) throw new Error(`unexpected error ${result.error}`);
  return { result, weather };
}

/** A fully dry, mild fixture pair, "now" at MORNING. */
function dryScenario(mutate?: (f: RawFixture, h: RawFixture) => void) {
  const forecast = freeShape(loadForecast());
  const history = loadHistory();
  for (const raw of [forecast, history]) {
    mapHours(raw, (h) => {
      h.temp_c = 20;
      h.humidity = 50;
      h.precip_mm = 0;
      h.chance_of_rain = 0;
    });
  }
  mutate?.(forecast, history);
  observeAtHour(forecast, MORNING);
  return { forecast, history };
}

/** Independent recomputation of the current interval's blockers from the provider output. */
async function currentBlockers(weather: ReturnType<typeof providerFor>) {
  const place = lookupZip("60441")!;
  const n = await weather.fetchForecast(place.lat, place.lon);
  const film = simulateFilm(n.hours, profile);
  const gated = gateHours(n.hours, film, n.asOf, profile);
  const floor = Math.floor(Date.parse(n.asOf) / 3_600_000) * 3_600_000;
  const idx = n.hours.findIndex((h) => Date.parse(h.start) === floor);
  return gated.find((g) => g.index === idx)!.blockers;
}

describe("getCoatCheck — recorded fixture", () => {
  it("returns 3 days, a valid verdict, Lockport and an estimated-radiation flag", async () => {
    const forecast = freeShape(loadForecast());
    observeAtHour(forecast, MORNING);
    const { result } = await run(forecast);
    expect(result.degraded).toBe(false);
    expect(result.days).toHaveLength(3);
    expect(["workable", "marginal", "not_workable"]).toContain(result.now.verdict);
    expect(result.place.name).toBe("Lockport");
    expect(result.place.stateCode).toBe("IL");
    expect(result.timezone).toBe("America/Chicago");
    expect(result.radiationEstimated).toBe(true);
    expect(result.weatherSource?.name).toBe("WeatherAPI.com");
    expect(result.profileId).toBe("acrylic-hard-court");
    expect(result.generatedAt).toBe(NOW().toISOString());
  });

  it("is cold in late November: not_workable / too_cold", async () => {
    const forecast = freeShape(loadForecast());
    observeAtHour(forecast, MORNING);
    const { result } = await run(forecast);
    expect(result.now.verdict).toBe("not_workable");
    expect(result.now.reasons).toContain("too_cold");
    expect(result.nextWindow).toBeNull();
  });

  it("serializes with no Infinity/NaN and no null where a number is required", async () => {
    const forecast = freeShape(loadForecast());
    observeAtHour(forecast, MORNING);
    const { result } = await run(forecast);
    const text = JSON.stringify(result);
    expect(text).not.toMatch(/Infinity|NaN/);
    expect(JSON.parse(text)).toEqual(result);
    for (const n of [
      result.now.dewPointC,
      result.now.vpdKpa,
      result.currentFilmMm,
      result.place.lat,
      result.place.lon,
      result.current!.tempC,
      result.current!.rhPct,
      result.current!.dewPointC,
    ]) {
      expect(typeof n).toBe("number");
      expect(Number.isFinite(n)).toBe(true);
    }
  });

  it("works with the recorded (measured short_rad) forecast too", async () => {
    const forecast = loadForecast();
    observeAtHour(forecast, MORNING);
    const { result } = await run(forecast);
    expect(result.days.length).toBeGreaterThan(0);
    // History hours carry no short_rad, so the estimate flag stays true.
    expect(result.radiationEstimated).toBe(true);
  });
});

describe("getCoatCheck — headline vs outlook consistency", () => {
  function expectConsistent(result: CoatCheckResult, blockers: string[]) {
    if (result.now.verdict === "workable") {
      const extra = blockers.filter((b) => b !== "wet_surface" && b !== "dark");
      expect(extra).toEqual([]);
    }
  }

  it("all dry and mild → workable now", async () => {
    const { forecast, history } = dryScenario();
    const { result, weather } = await run(forecast, history);
    expect(result.now.verdict).toBe("workable");
    expect(result.nextWindow).not.toBeNull();
    expectConsistent(result, await currentBlockers(weather));
  });

  it("raining now → not workable, still consistent", async () => {
    const { forecast, history } = dryScenario((f) => {
      f.forecast.forecastday[0].hour[MORNING].precip_mm = 2;
    });
    const { result, weather } = await run(forecast, history);
    expect(result.now.verdict).toBe("not_workable");
    expect(result.now.reasons).toContain("precipitating");
    expectConsistent(result, await currentBlockers(weather));
  });

  it("rain at +10 h → blocked by the 24 h no-rain gate, still consistent", async () => {
    const { forecast, history } = dryScenario((f) => {
      f.forecast.forecastday[0].hour[MORNING + 10].precip_mm = 2;
    });
    const { result, weather } = await run(forecast, history);
    expect(result.now.verdict).toBe("not_workable");
    expect(result.now.reasons).toContain("rain_forecast_in_window");
    expectConsistent(result, await currentBlockers(weather));
  });

  it("a likely-rain hour (60 %, 0 mm) now blocks the headline like the outlook", async () => {
    const { forecast, history } = dryScenario((f) => {
      f.forecast.forecastday[0].hour[MORNING].chance_of_rain = 60;
    });
    const { result, weather } = await run(forecast, history);
    expect(result.now.verdict).toBe("not_workable");
    expect(await currentBlockers(weather)).toContain("rain_risk");
  });

  it("wet surface now: dry time comes from the hourly simulation", async () => {
    const { forecast, history } = dryScenario((f) => {
      // Heavy rain in the hours just before "now" → film at the runoff cap at 09:00.
      for (let i = 5; i < MORNING; i++) f.forecast.forecastday[0].hour[i].precip_mm = 3;
    });
    const { result, weather } = await run(forecast, history);
    expect(result.currentFilmMm).toBeGreaterThan(0.05);
    expect(result.dryHoursFromNow).not.toBeNull();
    expect(result.now.dryHoursEstimate).toBe(result.dryHoursFromNow);
    expectConsistent(result, await currentBlockers(weather));
  });
});

describe("getCoatCheck — errors and degradation", () => {
  it("rejects a malformed ZIP", async () => {
    const weather = providerFor(freeShape(loadForecast()));
    expect(await getCoatCheck("abc", { weather, now: NOW })).toEqual({ error: "invalid_zip" });
  });

  it("rejects an unknown ZIP", async () => {
    const weather = providerFor(freeShape(loadForecast()));
    expect(await getCoatCheck("00000", { weather, now: NOW })).toEqual({ error: "zip_not_found" });
  });

  it("a rejecting fetch degrades to unknown", async () => {
    const rejecting = (async () => {
      throw new Error("network down");
    }) as unknown as typeof fetch;
    const weather = weatherApiProvider({ fetch: rejecting, apiKey: "test", profile });
    const result = (await getCoatCheck("60441", { weather, now: NOW })) as CoatCheckResult;
    expect(result.degraded).toBe(true);
    expect(result.now.verdict).toBe("unknown");
    expect(result.days).toEqual([]);
    expect(result.nextWindow).toBeNull();
    expect(result.current).toBeNull();
    expect(result.weatherSource).toBeNull();
    expect(result.timezone).toBe("UTC");
    expect(result.asOf).toBe(result.generatedAt);
    expect(JSON.stringify(result)).not.toMatch(/Infinity|NaN/);
  });

  it("a missing API key degrades the same way", async () => {
    const weather = weatherApiProvider({ fetch: fetch, apiKey: undefined, profile });
    const result = (await getCoatCheck("60441", { weather, now: NOW })) as CoatCheckResult;
    expect(result.degraded).toBe(true);
    expect(result.now.verdict).toBe("unknown");
  });
});
