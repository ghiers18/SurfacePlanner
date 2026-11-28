import { handleFeedback } from "../../src/server/handlers/feedback.ts";
import { readEnv } from "../../src/server/runtime/env.ts";
import { blobsStore } from "../../src/server/store/kv.ts";

import type { Config } from "@netlify/functions";

export default (req: Request) =>
  handleFeedback(req, { store: blobsStore("feedback"), env: readEnv(), now: () => new Date() });

// No rateLimit: the two Free-plan rules are used by verdict and subscribe. Abuse is bounded
// by the per-day dedupe key instead.
export const config: Config = {
  path: "/api/feedback",
  method: ["POST"],
};
