// Coating profiles — the swappable configuration behind the hourly forward-window model.
//
// Acrylic hard-court coating is the only profile today; another coating (or surface) is
// a new `CoatingProfile` value, not a code change. See docs/plan-zip-tool.md §6.7.

import { DEFAULT_GATES, SURFACE_PARAMS } from "./model.ts";

import type { GateConfig } from "./model.ts";
import type { SurfaceType } from "./types.ts";

export interface WindowConfig {
  /** Shortest run of workable hours that counts as a window. */
  minWindowHours: number;
  /** An hour with at least this rain probability (%) is blocked as `rain_risk`. */
  rainProbabilityBlockPct: number;
  /** Film depth (mm) at or below which the surface counts as dry. */
  dryFilmEpsMm: number;
  /** Night-time RH (%) at or above which dew re-wets the surface. */
  dewRewetRhPct: number;
  /** Film depth (mm) dew re-wets the surface to. */
  dewRewetFilmMm: number;
  /** Net-shortwave factor (1 − albedo 0.23); net longwave ignored (handoff §5.1). */
  netShortwaveFactor: number;
  /** Max outlook columns; the provider horizon usually limits it (3 on WeatherAPI Free). */
  horizonDays: number;
  /** Soft cure-window rule: hours of rain-free forecast needed after an interval. */
  minCureCoverageHours: number;
  /** FAO-56 Eq. 35 `a`, used only when estimating radiation from cloud cover. */
  angstromA: number;
  /** FAO-56 Eq. 35 `b`. */
  angstromB: number;
  /** UI caution only (not a gate): air temp at/above which a sunny day warns about hot surfaces. */
  hotSurfaceCautionAirC: number;
  /** UI caution only: shortwave (W/m²) at/above which the hot-surface caution applies. */
  hotSurfaceCautionWm2: number;
}

export interface CoatingProfile {
  id: string;
  label: string;
  surfaceType: SurfaceType;
  gates: GateConfig;
  /** Hours the coating must stay rain-free after application. */
  noRainWindowHours: number;
  /** Film depth (mm) a rain event caps at (runoff). */
  rewetFilmMm: number;
  window: WindowConfig;
}

export const ACRYLIC_HARD_COURT: CoatingProfile = {
  id: "acrylic-hard-court",
  label: "Acrylic hard-court coating",
  surfaceType: "hard",
  gates: DEFAULT_GATES,
  noRainWindowHours: 24,
  rewetFilmMm: SURFACE_PARAMS.hard.defaultResidualFilmMm,
  window: {
    minWindowHours: 4,
    rainProbabilityBlockPct: 50,
    dryFilmEpsMm: 0.05,
    dewRewetRhPct: 95,
    dewRewetFilmMm: 0.2,
    netShortwaveFactor: 0.77,
    horizonDays: 7,
    minCureCoverageHours: 12,
    angstromA: 0.25,
    angstromB: 0.5,
    hotSurfaceCautionAirC: 32,
    hotSurfaceCautionWm2: 600,
  },
};

export const DEFAULT_PROFILE = ACRYLIC_HARD_COURT;
