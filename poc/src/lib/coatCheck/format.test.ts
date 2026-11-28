// @vitest-environment node
import { describe, expect, it } from "vitest";

import {
  formatDay,
  formatRun,
  formatTempF,
  formatTime,
  formatTimeWithZone,
  formatWindow,
  localDate,
} from "./format.ts";

const TZ = "America/Chicago";
const window5h = {
  start: "2026-06-13T15:00:00.000Z", // Sat 10 AM CDT
  end: "2026-06-13T20:00:00.000Z",
  hours: 5,
  leadConfidence: "high",
  cureCoverageHours: 24,
} as const;

describe("format", () => {
  it("formatTime drops :00 and keeps other minutes, in the ZIP's timezone", () => {
    expect(formatTime("2026-06-10T15:00:00Z", TZ)).toBe("10 AM");
    expect(formatTime("2026-06-10T15:30:00Z", TZ)).toBe("10:30 AM");
    expect(formatTime("2026-06-10T15:00:00Z", "America/Los_Angeles")).toBe("8 AM");
  });

  it("uses plain spaces only", () => {
    const text = formatTime("2026-06-10T15:00:00Z", TZ);
    expect(text).not.toContain(String.fromCharCode(0x202f));
    expect(text).not.toContain(String.fromCharCode(0xa0));
    expect(formatTimeWithZone("2026-06-10T15:42:00Z", TZ)).toBe("10:42 AM CDT");
  });

  it("formatDay gives the weekday of a local date", () => {
    expect(formatDay("2026-06-11", TZ)).toBe("Thu");
    expect(formatDay("2026-06-13", "Pacific/Honolulu")).toBe("Sat");
  });

  it("formatWindow and formatRun", () => {
    expect(formatWindow(window5h, TZ)).toBe("Sat 10 AM to 3 PM, 5 hours");
    expect(formatRun(window5h, TZ)).toBe("10 AM to 3 PM, 5 hours");
  });

  it("formatTempF rounds to whole °F", () => {
    expect(formatTempF(8.3)).toBe("47°F");
    expect(formatTempF(10)).toBe("50°F");
  });

  it("localDate uses the local calendar day", () => {
    expect(localDate("2026-01-16T05:00:00Z", TZ)).toBe("2026-01-15");
  });
});
