import { Box, Stack, Typography } from "@mui/material";

import { CONTACT_EMAIL, PRODUCT_NAME } from "../../constants/copy";
import { ROUTES } from "../../routing/navigationRoutes";
import { MonoLabel, SectionWrapper } from "../../styles/ComponentStyles";

const FOOTER_LINKS = [
  { label: "Free tool", href: ROUTES.coatCheck },
  { label: "Guide", href: ROUTES.coatGuide },
  { label: "Privacy", href: ROUTES.privacy },
] as const;

const Footer = () => (
  <Box component="footer" sx={{ px: { xs: 3, md: 8 }, py: 4 }}>
    <SectionWrapper>
      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={2}
        sx={{ justifyContent: "space-between", alignItems: { md: "center" } }}>
        <Typography
          sx={{
            fontFamily: (theme) => theme.typography.h1.fontFamily,
            fontWeight: 800,
            fontSize: 18,
            textTransform: "uppercase",
            letterSpacing: "0.5px",
            color: (theme) => theme.palette.text.primary,
          }}>
          {PRODUCT_NAME}
        </Typography>
        <Stack direction="row" spacing={3} sx={{ flexWrap: "wrap", rowGap: 1 }}>
          {FOOTER_LINKS.map((link) => (
            <Typography
              key={link.href}
              component="a"
              href={link.href}
              sx={{
                color: (theme) => theme.palette.text.muted,
                fontSize: 15,
                textDecoration: "none",
              }}>
              {link.label}
            </Typography>
          ))}
        </Stack>
        <MonoLabel sx={{ color: (theme) => theme.palette.text.placeholder }}>
          {CONTACT_EMAIL} · © 2026
        </MonoLabel>
      </Stack>
    </SectionWrapper>
  </Box>
);

export default Footer;
