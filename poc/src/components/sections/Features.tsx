import { Box, Typography } from "@mui/material";

import { SECTION_IDS } from "../../routing/navigationRoutes";
import { Eyebrow, SectionWrapper } from "../../styles/ComponentStyles";

const FEATURES = [
  {
    t: "Prioritized worklist",
    b: "Open the app and get today's workable sites in one list, ranked nearest-first so the crew isn't crisscrossing town.",
  },
  {
    t: "Address-level conditions",
    b: "Weather pulled site-by-site from each job's address, not city-by-city. One side of town can dry out hours before the other.",
  },
];

const Features = () => (
  <Box id={SECTION_IDS.features} sx={{ px: { xs: 3, md: 8 }, pb: 10 }}>
    <SectionWrapper>
      <Eyebrow sx={{ mb: 1 }}>Built for the field</Eyebrow>
      <Typography variant="h2" sx={{ mb: 5 }}>
        What's in the app
      </Typography>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
          gap: "1px",
          backgroundColor: (theme) => theme.palette.border.dark,
          border: (theme) => `1px solid ${theme.palette.border.dark}`,
          borderRadius: "3px",
          overflow: "hidden",
        }}>
        {FEATURES.map((feature) => (
          <Box
            key={feature.t}
            sx={{ p: 4.25, backgroundColor: (theme) => theme.palette.background.default }}>
            <Box
              sx={{
                width: 14,
                height: 14,
                mb: 2,
                backgroundColor: (theme) => theme.palette.primary.main,
              }}
            />
            <Typography variant="h3" sx={{ fontSize: 23, mb: 1.5 }}>
              {feature.t}
            </Typography>
            <Typography sx={{ color: (theme) => theme.palette.text.muted }}>{feature.b}</Typography>
          </Box>
        ))}
      </Box>
    </SectionWrapper>
  </Box>
);

export default Features;
