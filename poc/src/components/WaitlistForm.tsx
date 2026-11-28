import { useEffect, useState, type FormEvent } from "react";

import emailjs from "@emailjs/browser";
import { Box, Stack, Typography } from "@mui/material";
import { toast } from "react-toastify";

import { PRODUCT_NAME, WAITLIST_EMAIL_SUBJECT } from "../constants/copy";
import { EMAILJS_CONFIG } from "../constants/emailjs";
import { emailRegex } from "../constants/validation";
import { AccentButton, DarkInput } from "../styles/ComponentStyles";

export interface WaitlistFormProps {
  submitted: boolean;
  onSubmitted: () => void;
  variant?: "hero" | "closing";
}

// Shared email-capture form used by the hero and closing CTA.
// POC scope: validated client-side and swaps to a confirmation. No backend.
// To go live, send via EmailJS here (same pattern as code/website Contact.tsx).
const WaitlistForm = ({ submitted, onSubmitted, variant = "hero" }: WaitlistFormProps) => {
  const [email, setEmail] = useState("");
  const [canSubmit, setCanSubmit] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const isClosing = variant === "closing";

  useEffect(() => {
    setCanSubmit(emailRegex.test(email));
  }, [email]);

  // Sends the signup via EmailJS, then swaps to the shared confirmation. The
  // subject only applies if the EmailJS template's Subject field uses {{subject}}.
  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!emailRegex.test(email) || submitting) return;

    setSubmitting(true);
    try {
      await emailjs.send(
        EMAILJS_CONFIG.serviceId,
        EMAILJS_CONFIG.templateId,
        {
          title: email,
          email,
          name: `${PRODUCT_NAME} waitlist`,
          subject: WAITLIST_EMAIL_SUBJECT,
          message: `New waitlist signup: ${email}`,
        },
        { publicKey: EMAILJS_CONFIG.publicKey }
      );
      onSubmitted();
    } catch (error) {
      console.error("EmailJS error:", error);
      toast.error("Something went wrong sending your request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    if (isClosing) {
      return (
        <Typography variant="h3" sx={{ color: (theme) => theme.palette.text.onAccent }}>
          You're on the list. Talk soon.
        </Typography>
      );
    }
    return (
      <Box
        sx={{
          backgroundColor: (theme) => theme.palette.background.inset,
          border: (theme) => `1px solid ${theme.palette.primary.main}`,
          borderRadius: "2px",
          p: "18px 20px",
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          maxWidth: 480,
        }}>
        <Box
          sx={{
            width: 10,
            height: 10,
            borderRadius: "50%",
            backgroundColor: (theme) => theme.palette.primary.main,
            flexShrink: 0,
          }}
        />
        <Typography sx={{ color: (theme) => theme.palette.text.primary }}>
          You're on the list. We email founding contractors first.
        </Typography>
      </Box>
    );
  }

  return (
    <Stack
      component="form"
      onSubmit={handleSubmit}
      direction={{ xs: "column", sm: "row" }}
      spacing={1.25}
      sx={{ maxWidth: 480, width: "100%" }}>
      <DarkInput
        fullWidth
        type="email"
        required
        placeholder="you@company.com"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        sx={[
          isClosing && {
            "& .MuiInputBase-root": {
              backgroundColor: (theme) => theme.palette.background.default,
            },
          },
        ]}
      />
      <AccentButton
        type="submit"
        variant="contained"
        disabled={!canSubmit || submitting}
        sx={[
          { whiteSpace: "nowrap", px: "26px" },
          isClosing && {
            backgroundColor: (theme) => theme.palette.background.default,
            color: (theme) => theme.palette.primary.main,
            "&:hover": {
              backgroundColor: (theme) => theme.palette.background.default,
              filter: "brightness(1.25)",
            },
          },
        ]}>
        {submitting ? "Sending…" : "Join the waitlist"}
      </AccentButton>
    </Stack>
  );
};

export default WaitlistForm;
