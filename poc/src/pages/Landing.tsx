import { useState } from "react";

import { Box } from "@mui/material";

import ClosingCta from "../components/sections/ClosingCta";
import Features from "../components/sections/Features";
import Footer from "../components/sections/Footer";
import Hero from "../components/sections/Hero";
import HowItWorks from "../components/sections/HowItWorks";
import NavBar from "../components/sections/NavBar";
import SocialProof from "../components/sections/SocialProof";
import SurfacesStrip from "../components/sections/SurfacesStrip";
import { usePageMeta } from "../hooks/usePageMeta";
import { ROUTES } from "../routing/navigationRoutes";

// Two waitlist forms (hero + closing) share one submitted state — submitting
// either confirms both, per the handoff's Interactions section.
const Landing = () => {
  usePageMeta(ROUTES.home);
  const [submitted, setSubmitted] = useState(false);
  const handleSubmitted = () => setSubmitted(true);

  return (
    <Box sx={{ width: "100%", overflowX: "hidden" }}>
      <NavBar />
      <Hero submitted={submitted} onSubmitted={handleSubmitted} />
      <SurfacesStrip />
      <SocialProof />
      <HowItWorks />
      <Features />
      <ClosingCta submitted={submitted} onSubmitted={handleSubmitted} />
      <Footer />
    </Box>
  );
};

export default Landing;
