// POST /api/feedback — "Was this right?" crowd validation. See docs/plan-zip-tool.md §7.2/§7.4.
//   204 stored (or a silent duplicate: one per hashed IP + ZIP per UTC day)
//   400 { error: "invalid_feedback" } · 405 · 503 when TOKEN_SECRET isn't configured

import { CACHE, json, noContent } from "../http.ts";
import { clientIp } from "../security/clientIp.ts";
import { sha256Hex } from "../security/hash.ts";
import { feedbackKey, saveFeedbackOnce } from "../store/feedback.ts";
import { lookupZip } from "../zip/lookupZip.ts";

import type { DryOutReason, DryOutVerdict } from "../../lib/dryOut/types.ts";
import type { ServerEnv } from "../runtime/env.ts";
import type { FeedbackRecord } from "../store/feedback.ts";
import type { KvStore } from "../store/kv.ts";

export interface FeedbackDeps {
  store: KvStore;
  env: ServerEnv;
  now: () => Date;
}

const MAX_BODY_CHARS = 8_000;
const MAX_COMMENT_CHARS = 500;
const VERDICTS: readonly DryOutVerdict[] = ["workable", "marginal", "not_workable", "unknown"];
const REASONS: readonly DryOutReason[] = [
  "precipitating",
  "rain_forecast_in_window",
  "too_cold",
  "too_hot",
  "dew_point_margin",
  "surface_wet",
  "porous_surface",
  "data_unavailable",
];
const OBSERVED = ["dry", "wet", "raining", "other"] as const;

const invalid = () => json({ error: "invalid_feedback" }, 400, CACHE.noStore);

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function isIsoString(v: unknown): v is string {
  return typeof v === "string" && v.length <= 40 && Number.isFinite(Date.parse(v));
}

function parseShown(v: unknown): FeedbackRecord["shown"] | null {
  if (!isRecord(v)) return null;
  const { verdict, reasons, asOf, currentFilmMm, dryHoursFromNow, nextWindowStart, profileId } = v;
  if (!VERDICTS.includes(verdict as DryOutVerdict)) return null;
  if (!Array.isArray(reasons) || reasons.length > REASONS.length) return null;
  if (!reasons.every((r) => REASONS.includes(r as DryOutReason))) return null;
  if (!isIsoString(asOf)) return null;
  if (typeof currentFilmMm !== "number" || !Number.isFinite(currentFilmMm)) return null;
  if (dryHoursFromNow !== null && (typeof dryHoursFromNow !== "number" || !Number.isFinite(dryHoursFromNow))) {
    return null;
  }
  if (nextWindowStart !== null && !isIsoString(nextWindowStart)) return null;
  if (typeof profileId !== "string" || profileId.length === 0 || profileId.length > 60) return null;
  return {
    verdict: verdict as DryOutVerdict,
    reasons: reasons as DryOutReason[],
    asOf,
    currentFilmMm,
    dryHoursFromNow,
    nextWindowStart,
    profileId,
  };
}

interface ParsedFeedback {
  zip: string;
  answer: "yes" | "no";
  observed?: FeedbackRecord["observed"];
  comment?: string;
  shown: FeedbackRecord["shown"];
}

function parseBody(body: unknown): ParsedFeedback | null {
  if (!isRecord(body)) return null;
  const { zip, answer, observed, comment, shown } = body;
  if (typeof zip !== "string" || lookupZip(zip) === null) return null;
  if (answer !== "yes" && answer !== "no") return null;
  const parsedShown = parseShown(shown);
  if (!parsedShown) return null;

  const out: ParsedFeedback = { zip, answer, shown: parsedShown };
  if (answer === "no" && observed !== undefined) {
    if (!OBSERVED.includes(observed as (typeof OBSERVED)[number])) return null;
    out.observed = observed as FeedbackRecord["observed"];
  }
  if (comment !== undefined) {
    if (typeof comment !== "string") return null;
    const trimmed = comment.trim();
    if (trimmed.length > MAX_COMMENT_CHARS) return null;
    if (trimmed) out.comment = trimmed;
  }
  return out;
}

export async function handleFeedback(req: Request, deps: FeedbackDeps): Promise<Response> {
  if (req.method !== "POST") {
    return json({ error: "method_not_allowed" }, 405, { ...CACHE.noStore, Allow: "POST" });
  }

  const text = await req.text();
  if (text.length > MAX_BODY_CHARS) return invalid();
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return invalid();
  }
  const parsed = parseBody(body);
  if (!parsed) return invalid();

  const secret = deps.env.TOKEN_SECRET;
  if (!secret) {
    console.error("feedback: missing_token_secret");
    return json({ error: "unavailable" }, 503, CACHE.noStore);
  }

  const ipHash = (await sha256Hex(clientIp(req) + secret)).slice(0, 16);
  const createdAt = deps.now().toISOString();
  const record: FeedbackRecord = {
    id: feedbackKey(createdAt.slice(0, 10), ipHash, parsed.zip),
    createdAt,
    ...parsed,
    ipHash,
  };
  await saveFeedbackOnce(deps.store, record); // a duplicate is silently accepted
  return noContent(CACHE.noStore);
}
