// Feedback records ("Was this right?"). Key `{YYYY-MM-DD}/{ipHash}-{zip}` gives one record
// per hashed IP + ZIP per UTC day. See docs/plan-zip-tool.md §7.4.

import type { KvStore } from "./kv.ts";
import type { DryOutReason, DryOutVerdict } from "../../lib/dryOut/types.ts";

export interface FeedbackRecord {
  id: string;
  createdAt: string;
  zip: string;
  answer: "yes" | "no";
  /** Only when answer = "no". */
  observed?: "dry" | "wet" | "raining" | "other";
  /** Trimmed, ≤ 500 characters. */
  comment?: string;
  /** Client-echoed (tamperable); weather can be re-derived later for any (zip, asOf). */
  shown: {
    verdict: DryOutVerdict;
    reasons: DryOutReason[];
    asOf: string;
    currentFilmMm: number;
    dryHoursFromNow: number | null;
    nextWindowStart: string | null;
    profileId: string;
  };
  /** sha256(ip + TOKEN_SECRET), first 16 hex. Never the raw IP. */
  ipHash: string;
}

export function feedbackKey(utcDate: string, ipHash: string, zip: string): string {
  return `${utcDate}/${ipHash}-${zip}`;
}

/** Writes the record unless its key already exists. Returns whether it was written. */
export async function saveFeedbackOnce(kv: KvStore, record: FeedbackRecord): Promise<boolean> {
  if ((await kv.get(record.id)) !== null) return false;
  await kv.setJSON(record.id, record);
  return true;
}
