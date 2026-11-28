// @vitest-environment node
import { describe, expect, it } from "vitest";

import { isZipFormat, lookupZip, zipCount } from "./lookupZip.ts";

describe("lookupZip", () => {
  it("resolves 60441 to Lockport, IL near the known coordinates", () => {
    const rec = lookupZip("60441");
    expect(rec).not.toBeNull();
    expect(rec!.placeName).toBe("Lockport");
    expect(rec!.stateCode).toBe("IL");
    expect(Math.abs(rec!.lat - 41.59)).toBeLessThan(0.05);
    expect(Math.abs(rec!.lon - -88.05)).toBeLessThan(0.05);
  });

  it("returns null for an unknown ZIP", () => {
    expect(lookupZip("00000")).toBeNull();
  });

  it("returns null for a malformed ZIP", () => {
    expect(lookupZip("6044")).toBeNull();
    expect(lookupZip("abcde")).toBeNull();
  });

  it("validates ZIP format", () => {
    expect(isZipFormat("60441")).toBe(true);
    expect(isZipFormat("6044")).toBe(false);
    expect(isZipFormat("604411")).toBe(false);
    expect(isZipFormat("6044a")).toBe(false);
  });

  it("holds more than 30,000 ZIPs", () => {
    expect(zipCount()).toBeGreaterThan(30000);
  });
});
