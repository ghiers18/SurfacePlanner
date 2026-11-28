// Server environment access. Netlify exposes `process.env` to functions, but this project
// has no @types/node, so `process` is declared locally (module scope). Values are read at
// call time — never at module load — so tests can pass plain objects instead.

declare const process: { env: Record<string, string | undefined> };

export interface ServerEnv {
  WEATHERAPI_KEY?: string;
  RESEND_API_KEY?: string;
  EMAIL_FROM?: string;
  EMAIL_REPLY_TO?: string;
  LEAD_NOTIFY_TO?: string;
  /** One footer line (never committed). Email sends refuse while empty. */
  PHYSICAL_ADDRESS?: string;
  TOKEN_SECRET?: string;
  ADMIN_TOKEN?: string;
  SITE_URL?: string;
  ALERTS_DRY_RUN?: string;
  POSTHOG_KEY?: string;
  POSTHOG_HOST?: string;
}

const KEYS = [
  "WEATHERAPI_KEY",
  "RESEND_API_KEY",
  "EMAIL_FROM",
  "EMAIL_REPLY_TO",
  "LEAD_NOTIFY_TO",
  "PHYSICAL_ADDRESS",
  "TOKEN_SECRET",
  "ADMIN_TOKEN",
  "SITE_URL",
  "ALERTS_DRY_RUN",
  "POSTHOG_KEY",
  "POSTHOG_HOST",
] as const satisfies readonly (keyof ServerEnv)[];

/** Snapshot of the server env vars, with empty strings treated as unset. */
export function readEnv(): ServerEnv {
  const env: ServerEnv = {};
  for (const key of KEYS) {
    const value = process.env[key];
    if (value !== undefined && value.trim() !== "") env[key] = value;
  }
  return env;
}
