import { Box, Stack, Typography } from "@mui/material";

import { CHECKLIST } from "../../constants/coatCheckCopy";
import { formatTempF } from "../../lib/coatCheck/format";
import { DEFAULT_GATES } from "../../lib/dryOut/model";
import { cDeltaToF, cToF } from "../../lib/dryOut/units";
import { MonoLabel, SurfaceCard } from "../../styles/ComponentStyles";

import type { CoatCheckResult } from "../../lib/coatCheck/types";

interface Row {
  label: string;
  /** Secondary detail, e.g. the current value. */
  detail?: string;
  ok: boolean;
}

function buildRows(result: CoatCheckResult): Row[] {
  const { now, current } = result;
  const minTempF = Math.round(cToF(DEFAULT_GATES.minTempC));
  const marginF = Math.round(cDeltaToF(DEFAULT_GATES.dewPointMarginC));
  const dewDeltaC = current ? current.tempC - now.dewPointC : null;
  return [
    { label: CHECKLIST.notRaining, ok: now.notPrecipitating },
    { label: CHECKLIST.noRain24h, ok: now.noRainInWindow },
    {
      label: CHECKLIST.airTemp(minTempF),
      detail: current
        ? CHECKLIST.airTempNow(formatTempF(current.tempC), `${current.tempC.toFixed(0)}°C`)
        : undefined,
      ok: now.tempOk,
    },
    {
      label: CHECKLIST.dewMargin(marginF),
      detail:
        dewDeltaC === null ? undefined : CHECKLIST.dewMarginNow(`${Math.round(cDeltaToF(dewDeltaC))}°F`),
      ok: now.dewPointOk,
    },
    { label: CHECKLIST.surfaceDry, ok: now.surfaceDry },
  ];
}

const GateChecklist = ({ result }: { result: CoatCheckResult }) => (
  <SurfaceCard sx={{ height: "auto", p: { xs: 3, md: 4 } }}>
    <MonoLabel sx={{ mb: 2 }}>{CHECKLIST.heading}</MonoLabel>
    <Stack component="ul" spacing={1.5} sx={{ m: 0, p: 0, listStyle: "none" }}>
      {buildRows(result).map((row) => (
        <Stack
          key={row.label}
          component="li"
          direction="row"
          spacing={1.5}
          sx={{ alignItems: "baseline" }}>
          <Box
            component="span"
            role="img"
            aria-label={row.ok ? CHECKLIST.pass : CHECKLIST.fail}
            sx={{
              width: 22,
              flexShrink: 0,
              fontWeight: 800,
              color: (theme) => (row.ok ? theme.palette.status.go : theme.palette.status.stop),
            }}>
            {row.ok ? "✓" : "✕"}
          </Box>
          <Typography sx={{ color: (theme) => theme.palette.text.primary, fontSize: 17 }}>
            {row.label}
            {row.detail && (
              <Box
                component="span"
                sx={{ color: (theme) => theme.palette.text.tertiary, ml: 1, fontSize: 15 }}>
                ({row.detail})
              </Box>
            )}
          </Typography>
        </Stack>
      ))}
    </Stack>
  </SurfaceCard>
);

export default GateChecklist;
