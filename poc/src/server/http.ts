// Response helpers and cache-header presets for the Netlify functions.
// See docs/plan-zip-tool.md §7.2.

export function json(
  body: unknown,
  status = 200,
  extraHeaders: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...extraHeaders },
  });
}

export function noContent(extraHeaders: Record<string, string> = {}): Response {
  return new Response(null, { status: 204, headers: extraHeaders });
}

export function redirect(location: string, status = 302): Response {
  return new Response(null, {
    status,
    headers: { Location: location, "Cache-Control": "no-store" },
  });
}

export const CACHE = {
  /** A good verdict: browser 5 min; CDN 30 min (durable), keyed on `zip` only. */
  verdictOk: {
    "Cache-Control": "public, max-age=300",
    "Netlify-CDN-Cache-Control": "public, durable, max-age=1800, stale-while-revalidate=300",
    "Netlify-Vary": "query=zip",
  },
  /** Weather was unavailable: cache briefly at the CDN, never durably. */
  verdictDegraded: {
    "Netlify-CDN-Cache-Control": "public, max-age=60",
  },
  /** 400 / 404 for a bad or unknown ZIP. */
  clientError: {
    "Cache-Control": "public, max-age=3600",
  },
  noStore: {
    "Cache-Control": "no-store",
  },
} as const satisfies Record<string, Record<string, string>>;
