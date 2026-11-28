import { Box, Grid, Typography } from "@mui/material";

import { SECTION_IDS } from "../../routing/navigationRoutes";
import { Eyebrow, SectionWrapper, SurfaceCard } from "../../styles/ComponentStyles";

const STEPS = [
  {
    n: "01",
    t: "Import your job sites",
    b: "Bring your sites over once: address, surface type, and what work each one needs. No new system to maintain.",
  },
  {
    n: "02",
    t: "Layer live conditions",
    b: "We pull weather conditions for each address and then flag whether each site is worth visiting today based on the day's forecast and last rainfall.",
  },
  {
    n: "03",
    t: "Skip the morning call",
    b: "Open the app to a ranked list of today's workable sites, nearest first, with the ones to push a day flagged.",
  },
];

const HowItWorks = () => (
  <Box id={SECTION_IDS.howItWorks} sx={{ px: { xs: 3, md: 8 }, py: 10 }}>
    <SectionWrapper>
      <Eyebrow sx={{ mb: 1 }}>How it works</Eyebrow>
      <Typography variant="h2" sx={{ mb: 6 }}>
        Three steps to better field coordination
      </Typography>
      <Grid container spacing={3.5}>
        {STEPS.map((step) => (
          <Grid key={step.n} size={{ xs: 12, md: 4 }}>
            <SurfaceCard sx={{ p: 4 }}>
              <Typography
                sx={{
                  fontFamily: (theme) => theme.typography.h1.fontFamily,
                  fontWeight: 800,
                  fontSize: 46,
                  lineHeight: 1,
                  color: (theme) => theme.palette.primary.main,
                }}>
                {step.n}
              </Typography>
              <Typography variant="h3" sx={{ mt: 1.5, mb: 1.5 }}>
                {step.t}
              </Typography>
              <Typography sx={{ color: (theme) => theme.palette.text.muted }}>{step.b}</Typography>
            </SurfaceCard>
          </Grid>
        ))}
      </Grid>
    </SectionWrapper>
  </Box>
);

export default HowItWorks;
