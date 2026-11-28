// Display formatting for the coat-check UI. All times go through Intl in the ZIP's own
// timezone, never the viewer's. Pure.

import { OUTLOOK } from "../../constants/coatCheckCopy.ts";
import { cToF } from "../dryOut/units.ts";

import type { WorkWindow } from "./types.ts";

// Some ICU versions put a narrow no-break space before AM/PM; normalize to a plain space.
const clean = (s: string) => s.replace(/\s/g, " ");

/** "10 AM" or "10:30 AM". */
export function formatTime(iso: string, timeZone: string): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "numeric",
    minute: "2-digit",
  }).formatToParts(new Date(Date.parse(iso)));
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const minute = get("minute");
  const dayPeriod = get("dayPeriod").toUpperCase();
  return clean(minute === "00" ? `${get("hour")} ${dayPeriod}` : `${get("hour")}:${minute} ${dayPeriod}`);
}

/** "6:42 AM CST" — a time with its zone abbreviation. */
export function formatTimeWithZone(iso: string, timeZone: string): string {
  const zone =
    new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "short" })
      .formatToParts(new Date(Date.parse(iso)))
      .find((p) => p.type === "timeZoneName")?.value ?? "";
  return clean(`${formatTime(iso, timeZone)} ${zone}`.trim());
}

/** "Thu" for a local calendar date `YYYY-MM-DD`. */
export function formatDay(date: string, timeZone: string): string {
  // Noon UTC falls on the same calendar date in every US timezone.
  return new Intl.DateTimeFormat("en-US", { timeZone, weekday: "short" }).format(
    new Date(Date.parse(`${date}T12:00:00Z`))
  );
}

/** "Thu" for an instant. */
export function formatWeekday(iso: string, timeZone: string): string {
  return new Intl.DateTimeFormat("en-US", { timeZone, weekday: "short" }).format(
    new Date(Date.parse(iso))
  );
}

/** "10 AM to 3 PM, 5 hours" (no day), for a day column. */
export function formatRun(w: WorkWindow, timeZone: string): string {
  return OUTLOOK.run(formatTime(w.start, timeZone), formatTime(w.end, timeZone), w.hours);
}

/** "Thu 10 AM to 3 PM, 5 hours". */
export function formatWindow(w: WorkWindow, timeZone: string): string {
  return OUTLOOK.window(
    formatWeekday(w.start, timeZone),
    formatTime(w.start, timeZone),
    formatTime(w.end, timeZone),
    w.hours
  );
}

/** "47°F". */
export function formatTempF(c: number): string {
  return `${Math.round(cToF(c))}°F`;
}

/** Local calendar date `YYYY-MM-DD` of an instant. */
export function localDate(iso: string, timeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(Date.parse(iso)));
}
