// Forward "next workable window" — pure hourly simulation. No I/O, no wall-clock reads:
// every "now" is the caller-supplied `asOf`, so results are fixture-deterministic.
//
// The point model (model.ts) stays the authority for the "now" verdict; this module tracks
// the water film hour by hour, gates every hour, and extracts windows / dry-by / day
// outlooks. One shared `isRainy` predicate keeps the headline and the outlook consistent.
// See docs/plan-zip-tool.md §6.

import {
  actualVaporPressure,
  dewPoint,
  OPEN_WATER_FACTOR,
  psychrometricConstant,
  saturationVaporPressure,
  svpSlope,
} from "./model.ts";
import { wm2ToMJPerHour } from "./units.ts";

import type { CoatingProfile } from "./profiles.ts";
import type { DryOutVerdict } from "./types.ts";
import type { DayOutlook, HourBlocker, LeadConfidence, WorkWindow } from "../coatCheck/types.ts";

/** One hourly interval [start, start+1h). Ascending, 1 h steps. */
export interface SimHour {
  start: string;
  tempC: number;
  rhPct: number;
  /** Wind at 2 m, m/s. */
  windMs2: number;
  pressureKpa: number;
  precipMm: number;
  precipProbPct: number;
  shortwaveWm2: number;
  daylight: boolean;
}

export interface FilmState {
  filmStart: number[];
  filmEnd: number[];
}

export interface GatedHour {
  /** Index into the `hours` array. */
  index: number;
  blockers: HourBlocker[];
}

const MS_PER_HOUR = 3_600_000;

/** Blocker order from plan §6.4 — also the tie-break order for `topBlockers`. */
const BLOCKER_ORDER: readonly HourBlocker[] = [
  "rain",
  "rain_risk",
  "wet_surface",
  "too_cold",
  "too_hot",
  "dew_point",
  "dark",
  "beyond_forecast",
  "cure_window_rain",
];

// ---------------------------------------------------------------------------
// Hourly evaporation (FAO-56 Eq. 53, G = 0)
// ---------------------------------------------------------------------------

export interface ReferenceEt0HourlyInputs {
  tC: number;
  rhPct: number;
  /** Wind at 2 m, m/s. */
  windMs: number;
  /** Net radiation over the hour, MJ·m⁻²·h⁻¹. */
  rnMJPerHr: number;
  pressureKpa: number;
}

/** Hourly reference ET₀, mm/h. Same as the daily form with 37/(T+273) in place of 900/(T+273). */
export function referenceEt0Hourly(inputs: ReferenceEt0HourlyInputs): number {
  const { tC, rhPct, windMs, rnMJPerHr, pressureKpa } = inputs;
  const es = saturationVaporPressure(tC);
  const ea = actualVaporPressure(es, rhPct);
  const delta = svpSlope(tC, es);
  const gamma = psychrometricConstant(pressureKpa);
  const numerator = 0.408 * delta * rnMJPerHr + gamma * (37 / (tC + 273)) * windMs * (es - ea);
  const denominator = delta + gamma * (1 + 0.34 * windMs);
  return numerator / denominator;
}

/** Open-water evaporation for the hour, mm. */
export function hourlyEvapMm(h: SimHour, profile: CoatingProfile): number {
  const rn = profile.window.netShortwaveFactor * wm2ToMJPerHour(h.shortwaveWm2);
  const et0 = referenceEt0Hourly({
    tC: h.tempC,
    rhPct: h.rhPct,
    windMs: h.windMs2,
    rnMJPerHr: rn,
    pressureKpa: h.pressureKpa,
  });
  return Math.max(0, et0 * OPEN_WATER_FACTOR);
}

// ---------------------------------------------------------------------------
// Rain predicate + film simulation
// ---------------------------------------------------------------------------

/** Rain that blocks coating: measurable precip OR a likely-enough chance of it. */
export function isRainy(h: SimHour, profile: CoatingProfile): boolean {
  return (
    h.precipMm > profile.gates.precipThresholdMm ||
    h.precipProbPct >= profile.window.rainProbabilityBlockPct
  );
}

/**
 * Water-film depth over the series. Film starts at 0 (dry before the warm-up window).
 * A rainy hour adds its actual precip (capped by runoff); a probability-only hour blocks
 * coating but adds 0 mm. Overnight dew re-wets to `dewRewetFilmMm`.
 */
export function simulateFilm(hours: SimHour[], profile: CoatingProfile): FilmState {
  const cfg = profile.window;
  const filmStart: number[] = [];
  const filmEnd: number[] = [];
  let film = 0;
  for (const h of hours) {
    filmStart.push(film);
    if (isRainy(h, profile)) {
      film = Math.min(profile.rewetFilmMm, film + h.precipMm);
    } else {
      if (!h.daylight && h.rhPct >= cfg.dewRewetRhPct) {
        film = Math.max(film, cfg.dewRewetFilmMm);
      }
      film = Math.max(0, film - hourlyEvapMm(h, profile));
    }
    filmEnd.push(film);
  }
  return { filmStart, filmEnd };
}

// ---------------------------------------------------------------------------
// Time helpers
// ---------------------------------------------------------------------------

function floorToHourMs(iso: string): number {
  return Math.floor(Date.parse(iso) / MS_PER_HOUR) * MS_PER_HOUR;
}

const dateFormatters = new Map<string, Intl.DateTimeFormat>();

/** Local calendar date `YYYY-MM-DD` of an instant in an IANA timezone. */
export function localDateKey(iso: string, timeZone: string): string {
  let fmt = dateFormatters.get(timeZone);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    dateFormatters.set(timeZone, fmt);
  }
  return fmt.format(new Date(Date.parse(iso)));
}

/** Confidence in a forecast by how far ahead of `asOf` it is: ≤ 48 h high, ≤ 96 h medium. */
export function leadConfidence(startIso: string, asOf: string): LeadConfidence {
  const leadHours = (Date.parse(startIso) - Date.parse(asOf)) / MS_PER_HOUR;
  if (leadHours <= 48) return "high";
  if (leadHours <= 96) return "medium";
  return "low";
}

/** Hours of forecast visible after interval `i` starts, capped at the no-rain window. */
function cureCoverageHours(hours: SimHour[], i: number, profile: CoatingProfile): number {
  const last = hours[hours.length - 1];
  const endMs = Date.parse(last.start) + MS_PER_HOUR;
  return Math.min(profile.noRainWindowHours, (endMs - Date.parse(hours[i].start)) / MS_PER_HOUR);
}

// ---------------------------------------------------------------------------
// Gating (plan §6.4)
// ---------------------------------------------------------------------------

/** Blockers for every interval with `start ≥ floorToHour(asOf)`; workable iff the list is empty. */
export function gateHours(
  hours: SimHour[],
  film: FilmState,
  asOf: string,
  profile: CoatingProfile
): GatedHour[] {
  const { gates, window: cfg } = profile;
  const fromMs = floorToHourMs(asOf);
  const startMs = hours.map((h) => Date.parse(h.start));
  const rainy = hours.map((h) => isRainy(h, profile));
  const windowMs = profile.noRainWindowHours * MS_PER_HOUR;
  const gated: GatedHour[] = [];

  for (let i = 0; i < hours.length; i++) {
    if (startMs[i] < fromMs) continue;
    const h = hours[i];
    const blockers: HourBlocker[] = [];
    if (h.precipMm > gates.precipThresholdMm) blockers.push("rain");
    else if (h.precipProbPct >= cfg.rainProbabilityBlockPct) blockers.push("rain_risk");
    if (film.filmStart[i] > cfg.dryFilmEpsMm) blockers.push("wet_surface");
    if (h.tempC < gates.minTempC) blockers.push("too_cold");
    if (h.tempC >= gates.maxTempC) blockers.push("too_hot");
    if (h.tempC - dewPoint(h.tempC, Math.min(100, Math.max(1, h.rhPct))) < gates.dewPointMarginC) {
      blockers.push("dew_point");
    }
    if (!h.daylight) blockers.push("dark");
    if (cureCoverageHours(hours, i, profile) < cfg.minCureCoverageHours) {
      blockers.push("beyond_forecast");
    }
    for (let j = i + 1; j < hours.length && startMs[j] < startMs[i] + windowMs; j++) {
      if (rainy[j]) {
        blockers.push("cure_window_rain");
        break;
      }
    }
    gated.push({ index: i, blockers });
  }
  return gated;
}

// ---------------------------------------------------------------------------
// Runs, windows, dry-by
// ---------------------------------------------------------------------------

/**
 * All maximal runs of consecutive workable intervals (any length). `asOf` and `profile`
 * are needed for `leadConfidence` and `cureCoverageHours` (the plan's two-argument
 * signature cannot supply them).
 */
export function findRuns(
  gated: GatedHour[],
  hours: SimHour[],
  asOf: string,
  profile: CoatingProfile
): WorkWindow[] {
  const runs: WorkWindow[] = [];
  let current: GatedHour[] = [];

  const flush = () => {
    if (current.length === 0) return;
    const first = hours[current[0].index];
    const last = hours[current[current.length - 1].index];
    const coverage = Math.min(...current.map((g) => cureCoverageHours(hours, g.index, profile)));
    runs.push({
      start: first.start,
      end: new Date(Date.parse(last.start) + MS_PER_HOUR).toISOString(),
      hours: current.length,
      leadConfidence:
        coverage < profile.noRainWindowHours ? "low" : leadConfidence(first.start, asOf),
      cureCoverageHours: coverage,
    });
    current = [];
  };

  for (const g of gated) {
    const workable = g.blockers.length === 0;
    const contiguous = current.length === 0 || g.index === current[current.length - 1].index + 1;
    if (workable && contiguous) {
      current.push(g);
    } else {
      flush();
      if (workable) current.push(g);
    }
  }
  flush();
  return runs;
}

/** The earliest run long enough to count as a window, or null. */
export function findNextWindow(runs: WorkWindow[], profile: CoatingProfile): WorkWindow | null {
  return runs.find((r) => r.hours >= profile.window.minWindowHours) ?? null;
}

/**
 * When the surface is first dry from now. "First dry", not "stays dry".
 * Both null when it never dries within the forecast.
 */
export function computeDryBy(
  hours: SimHour[],
  film: FilmState,
  asOf: string,
  profile: CoatingProfile
): { dryBy: string | null; dryHoursFromNow: number | null } {
  const eps = profile.window.dryFilmEpsMm;
  const fromMs = floorToHourMs(asOf);
  const nowIdx = hours.findIndex((h) => Date.parse(h.start) >= fromMs);
  if (nowIdx === -1) return { dryBy: null, dryHoursFromNow: null };
  if (film.filmStart[nowIdx] <= eps) return { dryBy: asOf, dryHoursFromNow: 0 };
  for (let k = nowIdx; k < hours.length; k++) {
    if (film.filmEnd[k] <= eps) {
      const dryByMs = Date.parse(hours[k].start) + MS_PER_HOUR;
      const hoursFromNow = Math.max(0, (dryByMs - Date.parse(asOf)) / MS_PER_HOUR);
      return {
        dryBy: new Date(dryByMs).toISOString(),
        dryHoursFromNow: Math.round(hoursFromNow * 10) / 10,
      };
    }
  }
  return { dryBy: null, dryHoursFromNow: null };
}

// ---------------------------------------------------------------------------
// Day outlooks (plan §6.5)
// ---------------------------------------------------------------------------

/**
 * One outlook per local date. A date is kept only if at least one of its daylight
 * intervals is judgeable (not `beyond_forecast`); at most `horizonDays` dates.
 */
export function buildDays(
  hours: SimHour[],
  gated: GatedHour[],
  runs: WorkWindow[],
  timezone: string,
  asOf: string,
  profile: CoatingProfile
): DayOutlook[] {
  const byDate = new Map<string, GatedHour[]>();
  for (const g of gated) {
    const key = localDateKey(hours[g.index].start, timezone);
    const list = byDate.get(key);
    if (list) list.push(g);
    else byDate.set(key, [g]);
  }

  const days: DayOutlook[] = [];
  for (const [date, entries] of byDate) {
    const daylight = entries.filter((g) => hours[g.index].daylight);
    if (!daylight.some((g) => !g.blockers.includes("beyond_forecast"))) continue;

    const dayRuns = runs.filter((r) => localDateKey(r.start, timezone) === date);
    let bestRun: WorkWindow | null = null;
    for (const r of dayRuns) {
      if (bestRun === null || r.hours > bestRun.hours) bestRun = r;
    }

    let verdict: DryOutVerdict;
    if (daylight.every((g) => g.blockers.includes("beyond_forecast"))) verdict = "unknown";
    else if (bestRun && bestRun.hours >= profile.window.minWindowHours) verdict = "workable";
    else if (bestRun) verdict = "marginal";
    else verdict = "not_workable";

    const counts = new Map<HourBlocker, number>();
    for (const g of daylight) {
      for (const b of g.blockers) {
        if (b === "dark" || b === "beyond_forecast") continue;
        counts.set(b, (counts.get(b) ?? 0) + 1);
      }
    }
    const topBlockers = [...counts.entries()]
      .sort((a, b) => b[1] - a[1] || BLOCKER_ORDER.indexOf(a[0]) - BLOCKER_ORDER.indexOf(b[0]))
      .slice(0, 3)
      .map(([b]) => b);

    const firstStart = hours[(daylight[0] ?? entries[0]).index].start;
    days.push({
      date,
      verdict,
      bestRun,
      topBlockers,
      daylightHours: daylight.map((g) => ({
        start: hours[g.index].start,
        workable: g.blockers.length === 0,
        primaryBlocker: g.blockers[0] ?? null,
      })),
      leadConfidence: leadConfidence(firstStart, asOf),
    });
    if (days.length >= profile.window.horizonDays) break;
  }
  return days;
}
