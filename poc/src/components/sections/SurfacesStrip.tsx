import { Box } from "@mui/material";

import { MonoLabel, SectionWrapper } from "../../styles/ComponentStyles";

const SURFACES = [
  "Tennis",
  "Pickleball",
  "Basketball",
  "Multi-sport courts",
  "Athletic fields",
  "Running tracks",
];

const SurfacesStrip = () => (
  <Box
    sx={{
      backgroundColor: (theme) => theme.palette.background.band,
      borderTop: (theme) => `1px solid ${theme.palette.border.main}`,
      borderBottom: (theme) => `1px solid ${theme.palette.border.main}`,
      px: { xs: 3, md: 8 },
      py: "20px",
    }}>
    <SectionWrapper>
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "center",
          columnGap: "30px",
          rowGap: "14px",
        }}>
        {SURFACES.flatMap((surface, index) =>
          index === 0
            ? [
                <MonoLabel key={surface} sx={{ color: (theme) => theme.palette.primary.main }}>
                  {surface}
                </MonoLabel>,
              ]
            : [
                <Box
                  component="span"
                  key={`sep-${index}`}
                  sx={{ color: (theme) => theme.palette.text.placeholder, fontSize: 13 }}>
                  ·
                </Box>,
                <MonoLabel key={surface}>{surface}</MonoLabel>,
              ]
        )}
      </Box>
    </SectionWrapper>
  </Box>
);

export default SurfacesStrip;
