import { Box, Typography } from "@mui/material";

import { SectionWrapper } from "../../styles/ComponentStyles";
import WaitlistForm, { type WaitlistFormProps } from "../WaitlistForm";

type ClosingCtaProps = Pick<WaitlistFormProps, "submitted" | "onSubmitted">;

const ClosingCta = ({ submitted, onSubmitted }: ClosingCtaProps) => (
  <Box
    sx={{
      backgroundColor: (theme) => theme.palette.primary.main,
      color: (theme) => theme.palette.text.onAccent,
      px: { xs: 3, md: 8 },
      py: 9,
    }}>
    <SectionWrapper sx={{ textAlign: "center" }}>
      <Typography variant="h2" sx={{ fontSize: 48, color: (theme) => theme.palette.text.onAccent, mb: 2 }}>
        Get on the waitlist
      </Typography>
      <Typography sx={{ fontSize: 18, color: (theme) => theme.palette.text.onAccent, opacity: 0.85, mb: 4 }}>
        Founding-contractor access. We're building it hand-in-hand with our first crews.
      </Typography>
      <Box sx={{ maxWidth: 480, mx: "auto", display: "flex", justifyContent: "center" }}>
        <WaitlistForm submitted={submitted} onSubmitted={onSubmitted} variant="closing" />
      </Box>
    </SectionWrapper>
  </Box>
);

export default ClosingCta;
