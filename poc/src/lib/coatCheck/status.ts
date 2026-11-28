// Maps a CoatCheckResult onto the headline status word + sentence (plan §8.2). Pure.
// The words themselves live in src/constants/coatCheckCopy.ts.

import { formatTime, formatWindow, localDate } from "./format.ts";
import { REASON_COPY, STATUS_SENTENCES, VERDICT_LINES } from "../../constants/coatCheckCopy.ts";

import type { CoatCheckResult, WorkWindow } from "./types.ts";
import type { ReasonKey, StatusWord } from "../../constants/coatCheckCopy.ts";

export type StatusTone = "go" | "caution" | "stop" | "unknown";

export interface VerdictStatus {
  word: StatusWord;
  sentence: string;
  tone: StatusTone;
}

export function reasonCopy(key: string): string {
  return key in REASON_COPY ? REASON_COPY[key as ReasonKey] : "";
}

/** "Next window: Thu 10 AM to 3 PM, 5 hours." or "No window in the next 3 days." */
export function nextWindowLine(result: CoatCheckResult): string {
  return result.nextWindow
    ? VERDICT_LINES.nextWindow(formatWindow(result.nextWindow, result.timezone))
    : VERDICT_LINES.noWindow(result.days.length);
}

/** Shown when the 24 h no-rain check is only partly visible in the forecast. */
export function nextWindowCaveat(window: WorkWindow): string | null {
  if (window.cureCoverageHours >= 24) return null;
  return VERDICT_LINES.partialRainCheck(Math.round(window.cureCoverageHours));
}

export function getStatus(result: CoatCheckResult): VerdictStatus {
  const { now, timezone } = result;

  if (now.verdict === "unknown") {
    return { word: "Can't tell", sentence: STATUS_SENTENCES.unknown, tone: "unknown" };
  }

  if (now.verdict === "workable") {
    if (result.isDaylightNow) {
      const sentence =
        result.dryHoursFromNow !== null && result.dryHoursFromNow > 0 && result.dryBy
          ? STATUS_SENTENCES.dryBy(formatTime(result.dryBy, timezone))
          : STATUS_SENTENCES.workableNow;
      return { word: "Looks workable", sentence, tone: "go" };
    }
    return { word: "Not now", sentence: STATUS_SENTENCES.dark, tone: "caution" };
  }

  if (now.verdict === "marginal") {
    const stillDrying = now.reasons.includes("surface_wet");
    const sentence = !stillDrying
      ? STATUS_SENTENCES.almost
      : result.dryBy
        ? STATUS_SENTENCES.stillDrying(formatTime(result.dryBy, timezone))
        : STATUS_SENTENCES.stillDryingNoTime;
    return { word: "Almost", sentence, tone: "caution" };
  }

  // not_workable: the first reason, then the window on its own line.
  const startsToday =
    result.nextWindow !== null &&
    localDate(result.nextWindow.start, timezone) === localDate(result.asOf, timezone);
  return {
    word: startsToday ? "Not yet" : "Not today",
    sentence: reasonCopy(now.reasons[0] ?? ""),
    tone: "stop",
  };
}
