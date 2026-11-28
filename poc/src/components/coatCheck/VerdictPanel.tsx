import { Box, Stack, Typography } from "@mui/material";

import { toneColor } from "./tone";
import {
  HOT_SURFACE_CAUTION,
  SHORT_DISCLAIMER,
  VERDICT_LINES,
} from "../../constants/coatCheckCopy";
import { formatTime, formatTimeWithZone } from "../../lib/coatCheck/format";
import { getStatus, nextWindowCaveat, nextWindowLine } from "../../lib/coatCheck/status";
import { MonoLabel, SurfaceCard } from "../../styles/ComponentStyles";

import type { CoatCheckResult } from "../../lib/coatCheck/types";

interface VerdictPanelProps {
  result: CoatCheckResult;
}

const lineSx = {
  color: (theme: import("@mui/material").Theme) => theme.palette.text.secondary,
  fontSize: 17,
  lineHeight: 1.5,
};

function dryByLine(result: CoatCheckResult): string | null {
  if (result.degraded) return null;
  if (result.dryHoursFromNow === null || !result.dryBy) {
    return VERDICT_LINES.neverDry;
  }
  if (result.dryHoursFromNow === 0) return VERDICT_LINES.dryNow;
  return VERDICT_LINES.dryByTime(formatTime(result.dryBy, result.timezone));
}

const VerdictPanel = ({ result }: VerdictPanelProps) => {
  const status = getStatus(result);
  const dryBy = dryByLine(result);
  const caveat = result.nextWindow ? nextWindowCaveat(result.nextWindow) : null;

  return (
    <SurfaceCard sx={{ height: "auto", p: { xs: 3, md: 5 } }}>
      <Typography
        variant="h2"
        component="p"
        data-testid="status-word"
        sx={{
          fontSize: { xs: 40, md: 56 },
          textTransform: "none",
          color: (theme) => toneColor(theme, status.tone),
          mb: 1.5,
        }}>
        {status.word}
      </Typography>
      <Typography sx={{ ...lineSx, color: (theme) => theme.palette.text.primary, fontSize: 20, mb: 2 }}>
        {status.sentence}
      </Typography>

      <Stack spacing={0.75} sx={{ mb: 2.5 }}>
        <MonoLabel sx={{ letterSpacing: "1px" }}>
          {VERDICT_LINES.place(result.zip, result.place.name, result.place.stateCode)}
        </MonoLabel>
        {dryBy && !status.sentence.includes(dryBy) && <Typography sx={lineSx}>{dryBy}</Typography>}
        {!result.degraded && (
          <Typography sx={lineSx}>
            {nextWindowLine(result)}
            {caveat ? ` ${caveat}` : ""}
          </Typography>
        )}
        {!result.degraded && (
          <MonoLabel sx={{ letterSpacing: "1px", fontSize: 12 }}>
            {VERDICT_LINES.forecastAsOf(formatTimeWithZone(result.asOf, result.timezone))}
          </MonoLabel>
        )}
      </Stack>

      {result.hotSurfaceCaution && (
        <Box
          role="note"
          sx={{
            mb: 2.5,
            p: 2,
            borderRadius: "2px",
            border: (theme) => `1px solid ${theme.palette.status.caution}`,
            color: (theme) => theme.palette.status.caution,
            fontSize: 16,
            lineHeight: 1.45,
          }}>
          {HOT_SURFACE_CAUTION}
        </Box>
      )}

      <Typography
        sx={{
          color: (theme) => theme.palette.text.tertiary,
          fontSize: 14,
          lineHeight: 1.5,
        }}>
        {SHORT_DISCLAIMER}
      </Typography>
    </SurfaceCard>
  );
};

export default VerdictPanel;
