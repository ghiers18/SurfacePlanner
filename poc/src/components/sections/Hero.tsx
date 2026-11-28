import { Box, Grid, Typography } from "@mui/material";

import heroCourt from "../../assets/hero-court.jpg";
import { PRODUCT_NAME } from "../../constants/copy";
import { SECTION_IDS } from "../../routing/navigationRoutes";
import { Eyebrow, MonoLabel, SectionWrapper } from "../../styles/ComponentStyles";
import WaitlistForm, { type WaitlistFormProps } from "../WaitlistForm";

type HeroProps = Pick<WaitlistFormProps, "submitted" | "onSubmitted">;

const Hero = ({ submitted, onSubmitted }: HeroProps) => (
  <Box
    id={SECTION_IDS.waitlist}
    sx={{
      px: { xs: 3, md: 8 },
      py: { xs: 7, md: 10 },
      backgroundColor: (theme) => theme.palette.background.default,
    }}>
    <SectionWrapper>
      <Grid container spacing={{ xs: 6, md: 7 }} sx={{ alignItems: "center" }}>
        <Grid size={{ xs: 12, md: 7 }}>
          <Eyebrow sx={{ mb: "20px" }}>Stop losing days to the weather</Eyebrow>
          <Typography variant="h1" sx={{ maxWidth: 520, mb: 3 }}>
            Don't let the forecast dictate your day.{" "}
            <Box component="span" sx={{ color: (theme) => theme.palette.primary.main }}>
              Plan around it.
            </Box>
          </Typography>
          <Typography
            sx={{
              fontFamily: (theme) => theme.typography.body1.fontFamily,
              fontSize: 19,
              lineHeight: 1.5,
              color: (theme) => theme.palette.text.secondary,
              maxWidth: 480,
              mb: 3.5,
            }}>
            Open {PRODUCT_NAME} and see which sites your crew can actually work today, ranked
            nearest first. Built for the people surfacing courts and laying athletic fields.
          </Typography>
          <Box sx={{ maxWidth: 480 }}>
            <WaitlistForm submitted={submitted} onSubmitted={onSubmitted} variant="hero" />
            <MonoLabel sx={{ mt: 2, fontSize: 12, letterSpacing: "1px" }}>
              Early access · No spam · Built with contractors
            </MonoLabel>
          </Box>
        </Grid>
        <Grid size={{ xs: 12, md: 5 }}>
          <Box
            sx={{
              position: "relative",
              display: { xs: "none", md: "block" },
              aspectRatio: "4 / 5",
              borderRadius: "3px",
              overflow: "hidden",
              border: (theme) => `1px solid ${theme.palette.border.light}`,
              backgroundColor: (theme) => theme.palette.background.card,
            }}>
            {/* Desaturated + darkened so the photo reads as part of the dark UI. */}
            <Box
              component="img"
              src={heroCourt}
              alt="Tennis court"
              sx={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                filter: "grayscale(1) contrast(1.08) brightness(0.85)",
              }}
            />
            {/* Optic-green duotone tint. */}
            <Box
              sx={{
                position: "absolute",
                inset: 0,
                backgroundColor: (theme) => theme.palette.primary.main,
                mixBlendMode: "overlay",
                opacity: 0.3,
              }}
            />
            {/* Bottom-up fade into the page background for a seamless blend. */}
            <Box
              sx={{
                position: "absolute",
                inset: 0,
                backgroundImage: (theme) =>
                  `linear-gradient(to top, ${theme.palette.background.default} 0%, transparent 55%)`,
              }}
            />
          </Box>
        </Grid>
      </Grid>
    </SectionWrapper>
  </Box>
);

export default Hero;
