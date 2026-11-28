// Coat-check DTOs — the JSON contract of GET /api/verdict, shared by server and client.
// See docs/plan-zip-tool.md §8.1. Plain JSON-serializable data only (no Date objects, no enums).

import type { DryOutRead, DryOutVerdict } from "../dryOut/types.ts";

export type HourBlocker =
  | "rain"
  | "rain_risk"
  | "wet_surface"
  | "too_cold"
  | "too_hot"
  | "dew_point"
  | "dark"
  | "beyond_forecast"
  | "cure_window_rain";

export type LeadConfidence = "high" | "medium" | "low";

export interface WorkWindow {
  start: string;
  end: string;
  hours: number;
  leadConfidence: LeadConfidence;
  cureCoverageHours: number;
}

export interface DaylightHour {
  start: string;
  workable: boolean;
  primaryBlocker: HourBlocker | null;
}

export interface DayOutlook {
  date: string;
  verdict: DryOutVerdict;
  bestRun: WorkWindow | null;
  topBlockers: HourBlocker[];
  daylightHours: DaylightHour[];
  leadConfidence: LeadConfidence;
}

export interface CoatCheckResult {
  zip: string;
  place: { name: string; stateCode: string; lat: number; lon: number };
  timezone: string;
  generatedAt: string;
  asOf: string;
  profileId: string;
  degraded: boolean;
  now: DryOutRead;
  isDaylightNow: boolean;
  hotSurfaceCaution: boolean;
  currentFilmMm: number;
  dryBy: string | null;
  dryHoursFromNow: number | null;
  nextWindow: WorkWindow | null;
  /** Provider-limited (3 on WeatherAPI Free). */
  days: DayOutlook[];
  /** True when shortwave came from the cloud-cover estimate (plan §6.2a). */
  radiationEstimated: boolean;
  current: { tempC: number; rhPct: number; dewPointC: number } | null;
  /** From NormalizedForecast.source; null when degraded. */
  weatherSource: { name: string; url: string; attribution: string } | null;
}

export type CoatCheckErrorCode =
  | "invalid_zip"
  | "zip_not_found"
  | "rate_limited"
  | "weather_unavailable"
  | "network";

export interface CoatCheckError {
  error: CoatCheckErrorCode;
}

export type FeedbackAnswer = "yes" | "no";
export type FeedbackObserved = "dry" | "wet" | "raining" | "other";

/** Body of POST /api/feedback. `shown` echoes what the visitor was told. */
export interface FeedbackPayload {
  zip: string;
  answer: FeedbackAnswer;
  observed?: FeedbackObserved;
  comment?: string;
  shown: {
    verdict: DryOutVerdict;
    reasons: DryOutRead["reasons"];
    asOf: string;
    currentFilmMm: number;
    dryHoursFromNow: number | null;
    nextWindowStart: string | null;
    profileId: string;
  };
}
