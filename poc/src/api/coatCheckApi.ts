import type {
  CoatCheckError,
  CoatCheckErrorCode,
  CoatCheckResult,
  FeedbackPayload,
} from "../lib/coatCheck/types.ts";

const KNOWN_ERRORS: readonly CoatCheckErrorCode[] = [
  "invalid_zip",
  "zip_not_found",
  "rate_limited",
  "weather_unavailable",
  "network",
];

/**
 * GET /api/verdict?zip=NNNNN. Never throws: every failure comes back as `{ error }`.
 *   200 → CoatCheckResult · 400/404 → the JSON error · 429 → rate_limited · anything else → network
 */
export async function getVerdict(zip: string): Promise<CoatCheckResult | CoatCheckError> {
  try {
    const res = await fetch(`/api/verdict?zip=${encodeURIComponent(zip)}`);
    if (res.status === 429) return { error: "rate_limited" };
    if (res.status === 200) return (await res.json()) as CoatCheckResult;
    if (res.status === 400 || res.status === 404) {
      const body = (await res.json()) as Partial<CoatCheckError>;
      const code = KNOWN_ERRORS.find((c) => c === body.error);
      if (code) return { error: code };
      return { error: res.status === 400 ? "invalid_zip" : "zip_not_found" };
    }
    return { error: "network" };
  } catch {
    return { error: "network" };
  }
}

/** POST /api/feedback. Resolves true when the server accepted it (204); never throws. */
export async function sendFeedback(payload: FeedbackPayload): Promise<boolean> {
  try {
    const res = await fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return res.ok;
  } catch {
    return false;
  }
}
