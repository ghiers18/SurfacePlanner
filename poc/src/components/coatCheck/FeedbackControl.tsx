import { useState } from "react";

import { Box, Chip, Stack, Typography } from "@mui/material";

import { sendFeedback } from "../../api/coatCheckApi";
import { FEEDBACK } from "../../constants/coatCheckCopy";
import { AccentButton, DarkInput, OutlineButton, SurfaceCard } from "../../styles/ComponentStyles";

import type { CoatCheckResult, FeedbackObserved, FeedbackPayload } from "../../lib/coatCheck/types";

interface FeedbackControlProps {
  result: CoatCheckResult;
  /** True once feedback for this ZIP was sent in this page session. */
  sent: boolean;
  onSent: () => void;
}

const OBSERVED_OPTIONS: readonly FeedbackObserved[] = ["dry", "wet", "raining", "other"];
const MAX_COMMENT = 500;

function shownFrom(result: CoatCheckResult): FeedbackPayload["shown"] {
  return {
    verdict: result.now.verdict,
    reasons: result.now.reasons,
    asOf: result.asOf,
    currentFilmMm: result.currentFilmMm,
    dryHoursFromNow: result.dryHoursFromNow,
    nextWindowStart: result.nextWindow?.start ?? null,
    profileId: result.profileId,
  };
}

const FeedbackControl = ({ result, sent, onSent }: FeedbackControlProps) => {
  const [details, setDetails] = useState(false);
  const [observed, setObserved] = useState<FeedbackObserved | null>(null);
  const [comment, setComment] = useState("");
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);

  const submit = async (payload: Omit<FeedbackPayload, "zip" | "shown">) => {
    setSending(true);
    setFailed(false);
    const ok = await sendFeedback({ zip: result.zip, shown: shownFrom(result), ...payload });
    setSending(false);
    if (ok) onSent();
    else setFailed(true);
  };

  const handleYes = () => void submit({ answer: "yes" });
  const handleSend = () =>
    void submit({
      answer: "no",
      ...(observed ? { observed } : {}),
      ...(comment.trim() ? { comment: comment.trim() } : {}),
    });

  return (
    <SurfaceCard sx={{ height: "auto", p: { xs: 3, md: 4 } }}>
      {sent ? (
        <Typography sx={{ color: (theme) => theme.palette.text.primary, fontSize: 17 }}>
          {FEEDBACK.thanks}
        </Typography>
      ) : (
        <Stack spacing={2}>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", flexWrap: "wrap", rowGap: 1 }}>
            <Typography
              component="h2"
              sx={{ color: (theme) => theme.palette.text.primary, fontSize: 18, fontWeight: 600, mr: 1 }}>
              {FEEDBACK.question}
            </Typography>
            <OutlineButton onClick={handleYes} disabled={sending}>
              {FEEDBACK.yes}
            </OutlineButton>
            <OutlineButton onClick={() => setDetails(true)} disabled={sending || details}>
              {FEEDBACK.no}
            </OutlineButton>
          </Stack>

          {details && (
            <Stack spacing={2}>
              <Typography sx={{ color: (theme) => theme.palette.text.secondary, fontSize: 16 }}>
                {FEEDBACK.prompt}
              </Typography>
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                {OBSERVED_OPTIONS.map((option) => (
                  <Chip
                    key={option}
                    label={FEEDBACK.observed[option]}
                    clickable
                    color={observed === option ? "primary" : "default"}
                    variant={observed === option ? "filled" : "outlined"}
                    onClick={() => setObserved(observed === option ? null : option)}
                    aria-pressed={observed === option}
                  />
                ))}
              </Box>
              <DarkInput
                value={comment}
                onChange={(e) => setComment(e.target.value.slice(0, MAX_COMMENT))}
                placeholder={FEEDBACK.commentLabel}
                multiline
                minRows={2}
                slotProps={{ htmlInput: { maxLength: MAX_COMMENT, "aria-label": FEEDBACK.commentLabel } }}
              />
              <Box>
                <AccentButton onClick={handleSend} disabled={sending}>
                  {sending ? FEEDBACK.sending : FEEDBACK.send}
                </AccentButton>
              </Box>
            </Stack>
          )}

          {failed && (
            <Typography role="alert" sx={{ color: (theme) => theme.palette.status.stop, fontSize: 15 }}>
              {FEEDBACK.error}
            </Typography>
          )}
        </Stack>
      )}
    </SurfaceCard>
  );
};

export default FeedbackControl;
