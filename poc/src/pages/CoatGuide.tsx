import { Box, Stack, Typography } from "@mui/material";

import Footer from "../components/sections/Footer";
import NavBar from "../components/sections/NavBar";
import { GUIDE } from "../constants/coatCheckCopy";
import { usePageMeta } from "../hooks/usePageMeta";
import { ROUTES } from "../routing/navigationRoutes";
import { AccentButton, Eyebrow, SectionWrapper } from "../styles/ComponentStyles";

const bodySx = {
  color: (theme: import("@mui/material").Theme) => theme.palette.text.secondary,
  fontSize: 18,
  lineHeight: 1.6,
};

const CoatGuide = () => {
  usePageMeta(ROUTES.coatGuide);

  return (
    <Box sx={{ width: "100%", overflowX: "hidden" }}>
      <NavBar />
      <Box component="article" sx={{ px: { xs: 3, md: 8 }, py: { xs: 7, md: 10 } }}>
        <SectionWrapper>
          <Box sx={{ maxWidth: 760 }}>
            <Eyebrow sx={{ mb: "20px" }}>{GUIDE.eyebrow}</Eyebrow>
            <Typography variant="h1" sx={{ fontSize: { xs: 40, md: 56 }, mb: 5 }}>
              {GUIDE.title}
            </Typography>

            {GUIDE.sections.map((section) => (
              <Box key={section.heading} component="section" sx={{ mb: 5 }}>
                <Typography variant="h2" sx={{ fontSize: { xs: 28, md: 34 }, mb: 2 }}>
                  {section.heading}
                </Typography>
                <Stack spacing={2}>
                  {section.paragraphs?.map((text) => (
                    <Typography key={text} sx={bodySx}>
                      {text}
                    </Typography>
                  ))}
                  {section.bullets && (
                    <Box component="ul" sx={{ m: 0, pl: 3 }}>
                      {section.bullets.map((text) => (
                        <Typography key={text} component="li" sx={{ ...bodySx, mb: 1 }}>
                          {text}
                        </Typography>
                      ))}
                    </Box>
                  )}
                  {section.closing?.map((text) => (
                    <Typography key={text} sx={bodySx}>
                      {text}
                    </Typography>
                  ))}
                </Stack>
              </Box>
            ))}

            <Box component="section" sx={{ mb: 5 }}>
              <Typography variant="h3" component="h2" sx={{ mb: 1.5 }}>
                {GUIDE.sourcesHeading}
              </Typography>
              <Box component="ul" sx={{ m: 0, pl: 3 }}>
                {GUIDE.sources.map((source) => (
                  <Typography key={source.href} component="li" sx={{ ...bodySx, fontSize: 16 }}>
                    <Box
                      component="a"
                      href={source.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      sx={{ color: (theme) => theme.palette.primary.main }}>
                      {source.label}
                    </Box>
                  </Typography>
                ))}
              </Box>
            </Box>

            <AccentButton href={ROUTES.coatCheck}>{GUIDE.cta.button}</AccentButton>
          </Box>
        </SectionWrapper>
      </Box>
      <Footer />
    </Box>
  );
};

export default CoatGuide;
