import { Box, Typography } from "@mui/material";

import { SectionWrapper } from "../../styles/ComponentStyles";

const SocialProof = () => (
  <Box
    sx={{
      backgroundColor: (theme) => theme.palette.background.band,
      borderBottom: (theme) => `1px solid ${theme.palette.border.main}`,
      px: { xs: 3, md: 8 },
      py: 6,
    }}>
    <SectionWrapper sx={{ textAlign: "center" }}>
      {/* Testimonial quote hidden until we have a real, attributable quote to show. */}
      <Typography
        variant="h3"
        sx={{ color: (theme) => theme.palette.text.secondary, maxWidth: 720, mx: "auto" }}>
        Built with the contractors who lose days to a bad weather call
      </Typography>
    </SectionWrapper>
  </Box>
);

export default SocialProof;