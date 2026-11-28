import type { StatusTone } from "../../lib/coatCheck/status.ts";
import type { Theme } from "@mui/material/styles";

/** Status colors come from the theme; "unknown" is a neutral. */
export function toneColor(theme: Theme, tone: StatusTone): string {
  return tone === "unknown" ? theme.palette.text.tertiary : theme.palette.status[tone];
}
