import { handleVerdict } from "../../src/server/handlers/verdict.ts";
import { readEnv } from "../../src/server/runtime/env.ts";
import { selectProvider } from "../../src/server/weather/provider.ts";

import type { Config } from "@netlify/functions";

export default (req: Request) =>
  handleVerdict(req, { weather: selectProvider(readEnv(), fetch), now: () => new Date() });

export const config: Config = {
  path: "/api/verdict",
  method: ["GET"],
  rateLimit: { windowLimit: 30, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
