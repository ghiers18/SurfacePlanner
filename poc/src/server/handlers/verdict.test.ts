// @vitest-environment node
import { describe, expect, it } from "vitest";

import { handleVerdict } from "./verdict.ts";
import { DEFAULT_PROFILE } from "../../lib/dryOut/profiles.ts";
import { freeShape, loadForecast, makeStubFetch, observeAtHour } from "../../test/weatherFixtures.ts";
import { weatherApiProvider } from "../weather/weatherApi.ts";

import type { CoatCheckResult } from "../../lib/coatCheck/types.ts";

const NOW = () => new Date("2026-11-27T15:00:00Z");

function deps() {
  const forecast = freeShape(loadForecast());
  observeAtHour(forecast, 9);
  const stub = makeStubFetch({ forecast });
  return {
    weather: weatherApiProvider({ fetch: stub.fetch, apiKey: "test", profile: DEFAULT_PROFILE }),
    now: NOW,
  };
}

const get = (query: string, method = "GET") =>
  new Request(`https://example.test/api/verdict${query}`, { method });

describe("handleVerdict", () => {
  it("200 with durable CDN caching keyed on zip", async () => {
    const res = await handleVerdict(get("?zip=60441"), deps());
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toContain("application/json");
    const cdn = res.headers.get("Netlify-CDN-Cache-Control") ?? "";
    expect(cdn).toContain("durable");
    expect(cdn).toContain("max-age=1800");
    expect(res.headers.get("Netlify-Vary")).toBe("query=zip");
    expect(res.headers.get("Cache-Control")).toBe("public, max-age=300");
    const body = (await res.json()) as CoatCheckResult;
    expect(body.zip).toBe("60441");
    expect(body.degraded).toBe(false);
    expect(body.weatherSource?.name).toBe("WeatherAPI.com");
    expect(body.days).toHaveLength(3);
  });

  it("400 for a malformed ZIP (cacheable for an hour)", async () => {
    const res = await handleVerdict(get("?zip=12"), deps());
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "invalid_zip" });
    expect(res.headers.get("Cache-Control")).toBe("public, max-age=3600");
  });

  it("400 for a missing ZIP", async () => {
    const res = await handleVerdict(get(""), deps());
    expect(res.status).toBe(400);
  });

  it("404 for an unknown ZIP", async () => {
    const res = await handleVerdict(get("?zip=00000"), deps());
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "zip_not_found" });
  });

  it("200 degraded with short, non-durable caching when weather fails", async () => {
    const rejecting = (async () => {
      throw new Error("down");
    }) as unknown as typeof fetch;
    const res = await handleVerdict(get("?zip=60441"), {
      weather: weatherApiProvider({ fetch: rejecting, apiKey: "test", profile: DEFAULT_PROFILE }),
      now: NOW,
    });
    expect(res.status).toBe(200);
    const cdn = res.headers.get("Netlify-CDN-Cache-Control") ?? "";
    expect(cdn).toBe("public, max-age=60");
    expect(cdn).not.toContain("durable");
    const body = (await res.json()) as CoatCheckResult;
    expect(body.degraded).toBe(true);
    expect(body.now.verdict).toBe("unknown");
  });

  it("405 for non-GET", async () => {
    const res = await handleVerdict(get("?zip=60441", "POST"), deps());
    expect(res.status).toBe(405);
  });
});
