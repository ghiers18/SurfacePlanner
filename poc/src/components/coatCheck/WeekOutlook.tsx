import { Box, Stack, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";

import { OUTLOOK, REASON_COPY, VERDICT_LABELS } from "../../constants/coatCheckCopy";
import { formatDay, formatTime, formatRun } from "../../lib/coatCheck/format";
import { reasonCopy } from "../../lib/coatCheck/status";
import { MonoLabel, SurfaceCard } from "../../styles/ComponentStyles";

import type { DayOutlook } from "../../lib/coatCheck/types";

type Tone = "go" | "caution" | "stop" | "unknown";

const VERDICT_TONE: Record<DayOutlook["verdict"], Tone> = {
  workable: "go",
  marginal: "caution",
  not_workable: "stop",
  unknown: "unknown",
};

interface WeekOutlookProps {
  days: DayOutlook[];
  timezone: string;
}

function dayDetail(day: DayOutlook, timezone: string): string {
  if (day.bestRun && day.verdict === "workable") return formatRun(day.bestRun, timezone);
  if (day.topBlockers[0]) return reasonCopy(day.topBlockers[0]);
  return day.verdict === "unknown" ? REASON_COPY.beyond_forecast : OUTLOOK.noDetail;
}

const WeekOutlook = ({ days, timezone }: WeekOutlookProps) => (
  <Box>
    <MonoLabel sx={{ mb: 2 }}>{OUTLOOK.heading(days.length)}</MonoLabel>
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: 2,
      }}>
      {days.map((day) => {
        const tone = VERDICT_TONE[day.verdict];
        return (
          <SurfaceCard key={day.date} data-testid="outlook-day" sx={{ height: "auto", p: 3 }}>
            <Typography variant="h3" component="h3" sx={{ mb: 1 }}>
              {formatDay(day.date, timezone)}
            </Typography>
            <Box
              component="span"
              sx={{
                display: "inline-block",
                px: 1.25,
                py: 0.25,
                mb: 1.5,
                borderRadius: "2px",
                fontSize: 13,
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "1px",
                border: (theme) =>
                  `1px solid ${tone === "unknown" ? theme.palette.border.light : theme.palette.status[tone]}`,
                color: (theme) =>
                  tone === "unknown" ? theme.palette.text.tertiary : theme.palette.status[tone],
              }}>
              {VERDICT_LABELS[day.verdict]}
            </Box>
            <Typography
              sx={{ color: (theme) => theme.palette.text.secondary, fontSize: 16, mb: 1.5 }}>
              {dayDetail(day, timezone)}
            </Typography>
            <Stack
              direction="row"
              spacing={0.5}
              aria-label={OUTLOOK.ticksLabel}
              sx={{ mb: day.leadConfidence === "high" ? 0 : 1.5 }}>
              {day.daylightHours.map((h) => (
                <Box
                  key={h.start}
                  title={`${formatTime(h.start, timezone)}${h.primaryBlocker ? `. ${reasonCopy(h.primaryBlocker)}` : ""}`}
                  sx={{
                    flex: 1,
                    height: 12,
                    borderRadius: "1px",
                    backgroundColor: (theme) =>
                      h.workable ? theme.palette.status.go : alpha(theme.palette.status.stop, 0.45),
                  }}
                />
              ))}
            </Stack>
            {day.leadConfidence !== "high" && (
              <MonoLabel sx={{ fontSize: 12, letterSpacing: "1px" }}>{OUTLOOK.lowerConfidence}</MonoLabel>
            )}
          </SurfaceCard>
        );
      })}
    </Box>
  </Box>
);

export default WeekOutlook;
