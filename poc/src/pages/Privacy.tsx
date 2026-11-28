import { Box, Typography } from "@mui/material";

import Footer from "../components/sections/Footer";
import NavBar from "../components/sections/NavBar";
import { PRIVACY_PLACEHOLDER } from "../constants/coatCheckCopy";
import { usePageMeta } from "../hooks/usePageMeta";
import { ROUTES } from "../routing/navigationRoutes";
import { Eyebrow, SectionWrapper } from "../styles/ComponentStyles";

// Placeholder: the privacy notice text lands with the signup/analytics work.
const Privacy = () => {
  usePageMeta(ROUTES.privacy);

  return (
    <Box sx={{ width: "100%", overflowX: "hidden" }}>
      <NavBar />
      <Box sx={{ px: { xs: 3, md: 8 }, py: { xs: 7, md: 10 }, minHeight: "50vh" }}>
        <SectionWrapper>
          <Eyebrow sx={{ mb: "20px" }}>{PRIVACY_PLACEHOLDER.eyebrow}</Eyebrow>
          <Typography variant="h1" sx={{ fontSize: { xs: 44, md: 62 }, mb: 3 }}>
            {PRIVACY_PLACEHOLDER.title}
          </Typography>
          <Typography sx={{ color: (theme) => theme.palette.text.secondary, fontSize: 18 }}>
            {PRIVACY_PLACEHOLDER.body}
          </Typography>
        </SectionWrapper>
      </Box>
      <Footer />
    </Box>
  );
};

export default Privacy;
