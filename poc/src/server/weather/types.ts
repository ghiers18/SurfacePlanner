// Weather provider port. Every adapter returns the same NormalizedForecast so physics,
// handlers and UI never know which provider ran. See docs/plan-zip-tool.md §5.0.

import type { SimHour } from "../../lib/dryOut/forecastWindows.ts";

export interface NormalizedForecast {
  /** IANA timezone of the location. */
  timezone: string;
  /** ISO Z of the "current" observation. */
  asOf: string;
  current: {
    tempC: number;
    rhPct: number;
    /** Wind at 2 m, m/s. */
    windMs2: number;
    pressureKpa: number;
    precipNowMm: number;
  };
  /** Ascending, 1 h steps, ≥ 24 h before `asOf` (when history is available) through the provider horizon. */
  hours: SimHour[];
  /** Shown in the UI and emails. */
  source: { name: string; url: string; attribution: string };
  /** True if any hour's shortwave came from the cloud-cover estimate (plan §6.2a). */
  radiationEstimated: boolean;
}

export interface WeatherProvider {
  /** Throws WeatherUnavailableError. */
  fetchForecast(lat: number, lon: number): Promise<NormalizedForecast>;
}

export class WeatherUnavailableError extends Error {
  reason: string;

  constructor(reason: string) {
    super(`weather_unavailable:${reason}`);
    this.name = "WeatherUnavailableError";
    this.reason = reason;
  }
}
