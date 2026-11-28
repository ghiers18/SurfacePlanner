import { Box, Stack, Typography } from "@mui/material";

import {
  COAT_CHECK_FAQ,
  COAT_CHECK_FAQ_HEADING,
  COAT_CHECK_GUIDE_LINK_TEXT,
  COAT_CHECK_WAITLIST_CTA,
} from "../../constants/coatCheckCopy";
import { ROUTES, SECTION_IDS } from "../../routing/navigationRoutes";
import { AccentButton, Eyebrow, SectionWrapper, SurfaceCard } from "../../styles/ComponentStyles";

const CoatCheckFaq = () => (
  <Box sx={{ px: { xs: 3, md: 8 }, py: { xs: 7, md: 10 } }}>
    <SectionWrapper>
      <Eyebrow sx={{ mb: 2 }}>FAQ</Eyebrow>
      <Typography variant="h2" sx={{ fontSize: { xs: 32, md: 42 }, mb: 4 }}>
        {COAT_CHECK_FAQ_HEADING}
      </Typography>
      <Stack spacing={3.5} sx={{ maxWidth: 780 }}>
        {COAT_CHECK_FAQ.map((item) => (
          <Box key={item.question} component="section">
            <Typography variant="h3" component="h3" sx={{ mb: 1 }}>
              {item.question}
            </Typography>
            <Typography
              sx={{ color: (theme) => theme.palette.text.secondary, fontSize: 17, lineHeight: 1.55 }}>
              {item.answer}
            </Typography>
          </Box>
        ))}
        <Typography
          component="a"
          href={ROUTES.coatGuide}
          sx={{
            color: (theme) => theme.palette.primary.main,
            fontSize: 17,
            textDecoration: "underline",
          }}>
          {COAT_CHECK_GUIDE_LINK_TEXT}
        </Typography>
      </Stack>

      <SurfaceCard sx={{ mt: 7, p: { xs: 3, md: 5 }, height: "auto", maxWidth: 780 }}>
        <Typography variant="h3" component="h2" sx={{ mb: 1.5 }}>
          {COAT_CHECK_WAITLIST_CTA.heading}
        </Typography>
        <Typography
          sx={{ color: (theme) => theme.palette.text.secondary, fontSize: 17, mb: 3, maxWidth: 560 }}>
          {COAT_CHECK_WAITLIST_CTA.body}
        </Typography>
        <AccentButton href={`${ROUTES.home}#${SECTION_IDS.waitlist}`}>
          {COAT_CHECK_WAITLIST_CTA.button}
        </AccentButton>
      </SurfaceCard>
    </SectionWrapper>
  </Box>
);

export default CoatCheckFaq;
