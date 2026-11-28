import { Box, Stack, Typography } from "@mui/material";

import { PRODUCT_NAME } from "../../constants/copy";
import { ROUTES, SECTION_IDS } from "../../routing/navigationRoutes";
import { AccentButton, SectionWrapper } from "../../styles/ComponentStyles";
import BrandMarkIcon from "../icons/BrandMarkIcon";

// On the landing page the section is on-screen, so scroll to it. Elsewhere, go home to it.
const goToSection = (id: string) => () => {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth" });
  else window.location.assign(`${ROUTES.home}#${id}`);
};

const navLinkSx = {
  display: { xs: "none", sm: "block" },
  color: (theme: import("@mui/material").Theme) => theme.palette.text.muted,
  fontSize: 15,
  textDecoration: "none",
  cursor: "pointer",
  whiteSpace: "nowrap",
};

const NavBar = () => (
  <Box
    component="nav"
    sx={{
      borderBottom: (theme) => `1px solid ${theme.palette.border.main}`,
      px: { xs: 3, md: 8 },
      py: "22px",
    }}>
    <SectionWrapper sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <Stack
        component="a"
        href={ROUTES.home}
        direction="row"
        spacing={1.5}
        sx={{ alignItems: "center", textDecoration: "none" }}>
        <BrandMarkIcon />
        <Typography
          sx={{
            fontFamily: (theme) => theme.typography.h1.fontFamily,
            fontWeight: 800,
            fontSize: { xs: 18, sm: 22 },
            textTransform: "uppercase",
            letterSpacing: "0.5px",
            color: (theme) => theme.palette.text.primary,
          }}>
          {PRODUCT_NAME}
        </Typography>
      </Stack>
      <Stack direction="row" spacing={{ xs: 1.75, md: 4.25 }} sx={{ alignItems: "center" }}>
        <Typography component="a" href={`${ROUTES.home}#${SECTION_IDS.howItWorks}`} sx={navLinkSx}>
          How it works
        </Typography>
        <Typography component="a" href={`${ROUTES.home}#${SECTION_IDS.features}`} sx={navLinkSx}>
          Features
        </Typography>
        <Typography
          component="a"
          href={ROUTES.coatCheck}
          sx={{
            ...navLinkSx,
            display: "block",
            fontSize: { xs: 14, sm: 15 },
            color: (theme) => theme.palette.primary.main,
          }}>
          Free tool
        </Typography>
        <AccentButton
          onClick={goToSection(SECTION_IDS.waitlist)}
          sx={{
            fontSize: { xs: 13, sm: 14 },
            px: { xs: "12px", sm: "18px" },
            py: "10px",
            whiteSpace: "nowrap",
            color: (theme) => theme.palette.background.default,
          }}>
          <Box component="span" sx={{ display: { xs: "none", sm: "inline" }, mr: "0.3em" }}>
            Join
          </Box>
          waitlist
        </AccentButton>
      </Stack>
    </SectionWrapper>
  </Box>
);

export default NavBar;
