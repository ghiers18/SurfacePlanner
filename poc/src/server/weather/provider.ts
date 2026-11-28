// Provider selection. v1 has one provider (WeatherAPI.com Free). A missing key does not
// throw here: `fetchForecast` throws WeatherUnavailableError("missing_key"), so callers
// degrade to the "can't tell" state instead of crashing. See docs/plan-zip-tool.md §5.0.

import { weatherApiProvider } from "./weatherApi.ts";
import { DEFAULT_PROFILE } from "../../lib/dryOut/profiles.ts";

import type { WeatherProvider } from "./types.ts";

export function selectProvider(
  env: { WEATHERAPI_KEY?: string },
  fetchFn: typeof fetch
): WeatherProvider {
  return weatherApiProvider({
    fetch: fetchFn,
    apiKey: env.WEATHERAPI_KEY,
    profile: DEFAULT_PROFILE,
  });
}
