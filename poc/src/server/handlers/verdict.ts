// GET /api/verdict?zip=NNNNN — see docs/plan-zip-tool.md §7.2.
//   200 CoatCheckResult (also when weather is unavailable: degraded=true, verdict "unknown")
//   400 { error: "invalid_zip" } · 404 { error: "zip_not_found" }

import { getCoatCheck } from "../coatCheck/getCoatCheck.ts";
import { CACHE, json } from "../http.ts";

import type { WeatherProvider } from "../weather/types.ts";

export interface VerdictDeps {
  weather: WeatherProvider;
  now: () => Date;
}

export async function handleVerdict(req: Request, deps: VerdictDeps): Promise<Response> {
  if (req.method !== "GET") {
    return json({ error: "method_not_allowed" }, 405, { ...CACHE.noStore, Allow: "GET" });
  }
  const zip = (new URL(req.url).searchParams.get("zip") ?? "").trim();
  const result = await getCoatCheck(zip, deps);
  if ("error" in result) {
    return json(result, result.error === "invalid_zip" ? 400 : 404, CACHE.clientError);
  }
  return json(result, 200, result.degraded ? CACHE.verdictDegraded : CACHE.verdictOk);
}
