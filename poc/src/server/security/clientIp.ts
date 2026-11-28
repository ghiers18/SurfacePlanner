/**
 * The caller's IP: Netlify's connection header first, then the first X-Forwarded-For entry,
 * else "unknown". Only ever used for rate/dedupe keys after hashing — never stored raw.
 */
export function clientIp(req: Request): string {
  const netlify = req.headers.get("x-nf-client-connection-ip")?.trim();
  if (netlify) return netlify;
  const forwarded = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (forwarded) return forwarded;
  return "unknown";
}
