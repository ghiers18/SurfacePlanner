import { useCallback, useEffect, useRef, useState } from "react";

import { Box, Stack, Typography } from "@mui/material";

import { getVerdict } from "../api/coatCheckApi";
import CoatCheckFaq from "../components/coatCheck/CoatCheckFaq";
import Disclaimer from "../components/coatCheck/Disclaimer";
import FeedbackControl from "../components/coatCheck/FeedbackControl";
import GateChecklist from "../components/coatCheck/GateChecklist";
import VerdictPanel from "../components/coatCheck/VerdictPanel";
import WeekOutlook from "../components/coatCheck/WeekOutlook";
import ZipForm from "../components/coatCheck/ZipForm";
import Footer from "../components/sections/Footer";
import NavBar from "../components/sections/NavBar";
import { COAT_CHECK_HERO, ERROR_COPY } from "../constants/coatCheckCopy";
import { zipRegex } from "../constants/validation";
import { usePageMeta } from "../hooks/usePageMeta";
import { ROUTES } from "../routing/navigationRoutes";
import { Eyebrow, SectionWrapper } from "../styles/ComponentStyles";

import type { CoatCheckErrorCode, CoatCheckResult } from "../lib/coatCheck/types";

const CoatCheck = () => {
  usePageMeta(ROUTES.coatCheck);

  const [zipInput, setZipInput] = useState("");
  const [result, setResult] = useState<CoatCheckResult | null>(null);
  const [error, setError] = useState<CoatCheckErrorCode | null>(null);
  const [loading, setLoading] = useState(false);
  // ZIPs whose feedback was sent in this page session (one answer per ZIP).
  const [feedbackSent, setFeedbackSent] = useState<ReadonlySet<string>>(new Set());
  const latestRequest = useRef(0);
  const autoRan = useRef(false);

  const runCheck = useCallback(async (zip: string) => {
    const requestId = ++latestRequest.current;
    setLoading(true);
    setError(null);
    const response = await getVerdict(zip);
    if (requestId !== latestRequest.current) return; // a newer check superseded this one
    setLoading(false);
    if ("error" in response) {
      setResult(null);
      setError(response.error);
    } else {
      setResult(response);
    }
  }, []);

  // A shared link (?zip=60441) runs on load. The ref keeps StrictMode's double effect to one fetch.
  useEffect(() => {
    if (autoRan.current) return;
    autoRan.current = true;
    const zip = new URLSearchParams(window.location.search).get("zip") ?? "";
    if (zipRegex.test(zip)) {
      setZipInput(zip);
      void runCheck(zip);
    }
  }, [runCheck]);

  const handleSubmit = () => {
    if (!zipRegex.test(zipInput)) {
      setResult(null);
      setError("invalid_zip");
      return;
    }
    const { pathname, hash } = window.location;
    window.history.replaceState(null, "", `${pathname}?zip=${zipInput}${hash}`);
    void runCheck(zipInput);
  };

  return (
    <Box sx={{ width: "100%", overflowX: "hidden" }}>
      <NavBar />
      <Box sx={{ px: { xs: 3, md: 8 }, pt: { xs: 7, md: 10 } }}>
        <SectionWrapper>
          <Eyebrow sx={{ mb: "20px" }}>{COAT_CHECK_HERO.eyebrow}</Eyebrow>
          <Typography variant="h1" sx={{ fontSize: { xs: 44, md: 62 }, maxWidth: 760, mb: 3 }}>
            {COAT_CHECK_HERO.title}
          </Typography>
          <Typography
            sx={{
              fontSize: 19,
              lineHeight: 1.5,
              color: (theme) => theme.palette.text.secondary,
              maxWidth: 620,
              mb: 3.5,
            }}>
            {COAT_CHECK_HERO.subtitle}
          </Typography>
          <ZipForm
            value={zipInput}
            onChange={setZipInput}
            onSubmit={handleSubmit}
            loading={loading}
            error={error ? ERROR_COPY[error] : null}
          />
        </SectionWrapper>
      </Box>

      {result && (
        <Box aria-live="polite" sx={{ px: { xs: 3, md: 8 }, pt: { xs: 5, md: 6 } }}>
          <SectionWrapper>
            <Stack spacing={3}>
              <VerdictPanel result={result} />
              {!result.degraded && (
                <>
                  <GateChecklist result={result} />
                  <WeekOutlook days={result.days} timezone={result.timezone} />
                  <FeedbackControl
                    result={result}
                    sent={feedbackSent.has(result.zip)}
                    onSent={() => setFeedbackSent((prev) => new Set(prev).add(result.zip))}
                  />
                  <Disclaimer result={result} />
                </>
              )}
            </Stack>
          </SectionWrapper>
        </Box>
      )}

      <CoatCheckFaq />
      <Footer />
    </Box>
  );
};

export default CoatCheck;
