import { Box, Typography } from "@mui/material";

import {
  FULL_DISCLAIMER,
  GEONAMES_ATTRIBUTION,
  RADIATION_ESTIMATED_NOTE,
  WEATHERAPI_DISCLAIMER,
  WEATHERAPI_DISCLAIMER_INTRO,
} from "../../constants/coatCheckCopy";

import type { CoatCheckResult } from "../../lib/coatCheck/types";

interface DisclaimerProps {
  result: CoatCheckResult;
}

const textSx = {
  color: (theme: import("@mui/material").Theme) => theme.palette.text.tertiary,
  fontSize: 14,
  lineHeight: 1.55,
};

const linkSx = {
  color: (theme: import("@mui/material").Theme) => theme.palette.text.muted,
  textDecoration: "underline",
};

const Disclaimer = ({ result }: DisclaimerProps) => {
  const source = result.weatherSource;
  // "Powered by WeatherAPI.com": link the provider's name inside its attribution text.
  const attribution = source ? (
    <>
      {source.attribution.replace(source.name, "").trimEnd()}{" "}
      <Box component="a" href={source.url} target="_blank" rel="noopener noreferrer" sx={linkSx}>
        {source.name}
      </Box>{" "}
      ·{" "}
    </>
  ) : null;

  return (
    <Box component="section" aria-label="Disclaimer" sx={{ maxWidth: 820 }}>
      {FULL_DISCLAIMER.map((part) => (
        <Typography key={part.lead} sx={{ ...textSx, mb: 1.5 }}>
          <Box component="strong" sx={{ color: (theme) => theme.palette.text.muted }}>
            {part.lead}
          </Box>{" "}
          {part.text}
        </Typography>
      ))}
      {result.radiationEstimated && (
        <Typography sx={{ ...textSx, mb: 1.5 }}>{RADIATION_ESTIMATED_NOTE}</Typography>
      )}
      <Typography sx={{ ...textSx, mb: 0.5 }}>{WEATHERAPI_DISCLAIMER_INTRO}</Typography>
      <Typography sx={{ ...textSx, mb: 1.5 }}>{WEATHERAPI_DISCLAIMER}</Typography>
      <Typography sx={textSx}>
        {attribution}
        <Box
          component="a"
          href={GEONAMES_ATTRIBUTION.href}
          target="_blank"
          rel="noopener noreferrer"
          sx={linkSx}>
          {GEONAMES_ATTRIBUTION.text}
        </Box>
      </Typography>
    </Box>
  );
};

export default Disclaimer;
