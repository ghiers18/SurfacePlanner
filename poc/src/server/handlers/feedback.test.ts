// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

import { handleFeedback } from "./feedback.ts";
import { createMemoryKv } from "../../test/memoryKv.ts";

const IP = "203.0.113.77";
const SECRET = "test-secret";

const SHOWN = {
  verdict: "workable",
  reasons: [],
  asOf: "2026-06-10T15:42:00.000Z",
  currentFilmMm: 0,
  dryHoursFromNow: 0,
  nextWindowStart: "2026-06-10T15:00:00.000Z",
  profileId: "acrylic-hard-court",
};

function post(body: unknown, ip = IP) {
  return new Request("https://example.test/api/feedback", {
    method: "POST",
    headers: { "content-type": "application/json", "x-nf-client-connection-ip": ip },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

function setup(now = "2026-06-10T16:00:00.000Z", env: { TOKEN_SECRET?: string } = { TOKEN_SECRET: SECRET }) {
  const store = createMemoryKv();
  let current = now;
  const deps = { store, env, now: () => new Date(current) };
  return { store, deps, setNow: (iso: string) => (current = iso) };
}

describe("handleFeedback", () => {
  it("stores one record under {date}/{ipHash}-{zip} and never contains the raw IP", async () => {
    const { store, deps } = setup();
    const res = await handleFeedback(post({ zip: "60441", answer: "yes", shown: SHOWN }), deps);
    expect(res.status).toBe(204);
    expect(store.data.size).toBe(1);
    const [key, value] = [...store.data.entries()][0];
    expect(key).toMatch(/^2026-06-10\/[0-9a-f]{16}-60441$/);
    expect(key).not.toContain(IP);
    expect(JSON.stringify(value)).not.toContain(IP);
    expect(value).toMatchObject({
      id: key,
      zip: "60441",
      answer: "yes",
      createdAt: "2026-06-10T16:00:00.000Z",
      shown: SHOWN,
    });
  });

  it("the same IP + ZIP twice on the same day writes one record", async () => {
    const { store, deps } = setup();
    const first = await handleFeedback(post({ zip: "60441", answer: "yes", shown: SHOWN }), deps);
    const second = await handleFeedback(
      post({ zip: "60441", answer: "no", observed: "wet", shown: SHOWN }),
      deps
    );
    expect(first.status).toBe(204);
    expect(second.status).toBe(204);
    expect(store.data.size).toBe(1);
    expect([...store.data.values()][0]).toMatchObject({ answer: "yes" }); // the first one wins
  });

  it("a different ZIP, a different IP, or a later UTC day each get their own record", async () => {
    const { store, deps, setNow } = setup();
    const send = (zip: string, ip = IP) =>
      handleFeedback(post({ zip, answer: "yes", shown: SHOWN }, ip), deps);
    await send("60441");
    await send("33101");
    await send("60441", "198.51.100.9");
    setNow("2026-06-11T00:05:00.000Z");
    await send("60441");
    expect(store.data.size).toBe(4);
  });

  it("keeps observed and a trimmed comment only for a 'no'", async () => {
    const { store, deps } = setup();
    await handleFeedback(
      post({ zip: "60441", answer: "no", observed: "wet", comment: "  puddles by the net  ", shown: SHOWN }),
      deps
    );
    expect([...store.data.values()][0]).toMatchObject({
      answer: "no",
      observed: "wet",
      comment: "puddles by the net",
    });

    const other = setup();
    await handleFeedback(
      post({ zip: "60441", answer: "yes", observed: "wet", shown: SHOWN }),
      other.deps
    );
    expect([...other.store.data.values()][0]).not.toHaveProperty("observed");
  });

  it.each([
    ["answer: maybe", { zip: "60441", answer: "maybe", shown: SHOWN }],
    ["unknown ZIP", { zip: "00000", answer: "yes", shown: SHOWN }],
    ["malformed ZIP", { zip: "6044", answer: "yes", shown: SHOWN }],
    ["bad observed", { zip: "60441", answer: "no", observed: "sunny", shown: SHOWN }],
    ["comment too long", { zip: "60441", answer: "no", comment: "x".repeat(501), shown: SHOWN }],
    ["missing shown", { zip: "60441", answer: "yes" }],
    ["bad verdict", { zip: "60441", answer: "yes", shown: { ...SHOWN, verdict: "great" } }],
    ["bad reason", { zip: "60441", answer: "yes", shown: { ...SHOWN, reasons: ["nope"] } }],
    ["bad asOf", { zip: "60441", answer: "yes", shown: { ...SHOWN, asOf: "yesterday-ish" } }],
    ["non-finite film", { zip: "60441", answer: "yes", shown: { ...SHOWN, currentFilmMm: "0" } }],
    ["array body", []],
  ])("400 for %s", async (_name, body) => {
    const { store, deps } = setup();
    const res = await handleFeedback(post(body), deps);
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "invalid_feedback" });
    expect(store.data.size).toBe(0);
  });

  it("400 for invalid JSON and for an oversized body", async () => {
    const { deps } = setup();
    expect((await handleFeedback(post("{not json"), deps)).status).toBe(400);
    expect((await handleFeedback(post("x".repeat(9000)), deps)).status).toBe(400);
  });

  it("accepts null dry-hours and next-window values", async () => {
    const { store, deps } = setup();
    const res = await handleFeedback(
      post({
        zip: "60441",
        answer: "yes",
        shown: { ...SHOWN, dryHoursFromNow: null, nextWindowStart: null },
      }),
      deps
    );
    expect(res.status).toBe(204);
    expect(store.data.size).toBe(1);
  });

  it("405 for non-POST", async () => {
    const { deps } = setup();
    const res = await handleFeedback(new Request("https://example.test/api/feedback"), deps);
    expect(res.status).toBe(405);
  });

  it("503 and nothing stored when TOKEN_SECRET isn't configured", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const { store, deps } = setup("2026-06-10T16:00:00.000Z", {});
    const res = await handleFeedback(post({ zip: "60441", answer: "yes", shown: SHOWN }), deps);
    expect(res.status).toBe(503);
    expect(store.data.size).toBe(0);
    spy.mockRestore();
  });

  it("falls back to x-forwarded-for, then 'unknown', for the IP", async () => {
    const { store, deps } = setup();
    const withXff = new Request("https://example.test/api/feedback", {
      method: "POST",
      headers: { "x-forwarded-for": "198.51.100.5, 10.0.0.1" },
      body: JSON.stringify({ zip: "60441", answer: "yes", shown: SHOWN }),
    });
    const noIp = new Request("https://example.test/api/feedback", {
      method: "POST",
      body: JSON.stringify({ zip: "60441", answer: "yes", shown: SHOWN }),
    });
    await handleFeedback(withXff, deps);
    await handleFeedback(noIp, deps);
    expect(store.data.size).toBe(2);
    expect(JSON.stringify([...store.data.entries()])).not.toContain("198.51.100.5");
  });
});
