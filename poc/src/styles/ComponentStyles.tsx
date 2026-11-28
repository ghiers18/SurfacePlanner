import { Box, Button, Card, TextField, Typography } from "@mui/material";
import { styled } from "@mui/material/styles";

import { FONTS, RADIUS } from "../theme/tokens";

// Reusable styled primitives. Every section composes these so visual decisions
// live in one place (compounding). Do not re-declare colors/fonts in sections.

export const AccentButton = styled(Button)(({ theme }) => ({
  backgroundColor: theme.palette.primary.main,
  color: theme.palette.primary.contrastText,
  fontFamily: FONTS.body,
  fontWeight: 700,
  fontSize: 15,
  textTransform: "uppercase",
  letterSpacing: "0.5px",
  borderRadius: RADIUS.sharp,
  padding: "10px 26px",
  boxShadow: "none",
  "&:hover": {
    backgroundColor: theme.palette.primary.main,
    filter: "brightness(1.08)",
    boxShadow: "none",
  },
  "&.Mui-disabled": {
    backgroundColor: theme.palette.background.inset,
    color: theme.palette.text.placeholder,
  },
}));

// Secondary action next to an AccentButton (e.g. the Yes / No answer).
export const OutlineButton = styled(Button)(({ theme }) => ({
  color: theme.palette.text.primary,
  fontFamily: FONTS.body,
  fontWeight: 700,
  fontSize: 15,
  textTransform: "uppercase",
  letterSpacing: "0.5px",
  borderRadius: RADIUS.sharp,
  padding: "8px 24px",
  border: `1px solid ${theme.palette.border.light}`,
  "&:hover": {
    borderColor: theme.palette.primary.main,
    backgroundColor: "transparent",
  },
  "&.Mui-disabled": {
    color: theme.palette.text.placeholder,
    borderColor: theme.palette.border.main,
  },
}));

export const DarkInput = styled(TextField)(({ theme }) => ({
  "& .MuiInputBase-root": {
    backgroundColor: theme.palette.background.inset,
    borderRadius: RADIUS.sharp,
    color: theme.palette.text.primary,
    fontSize: 16,
  },
  "& .MuiInputBase-input::placeholder": {
    color: theme.palette.text.placeholder,
    opacity: 1,
  },
  "& fieldset": { borderColor: theme.palette.border.light },
  "& .MuiOutlinedInput-root:hover fieldset": { borderColor: theme.palette.primary.main },
}));

export const SurfaceCard = styled(Card)(({ theme }) => ({
  backgroundColor: theme.palette.background.card,
  border: `1px solid ${theme.palette.border.dark}`,
  borderRadius: RADIUS.card,
  color: theme.palette.text.primary,
  boxShadow: "none",
  height: "100%",
}));

export const Eyebrow = styled(Typography)(({ theme }) => ({
  fontFamily: FONTS.mono,
  fontSize: 12,
  textTransform: "uppercase",
  letterSpacing: "3px",
  color: theme.palette.primary.main,
}));

export const MonoLabel = styled(Typography)(({ theme }) => ({
  fontFamily: FONTS.mono,
  fontSize: 13,
  textTransform: "uppercase",
  letterSpacing: "2px",
  color: theme.palette.text.tertiary,
}));

export const SectionWrapper = styled(Box)(() => ({
  maxWidth: 1180,
  marginLeft: "auto",
  marginRight: "auto",
  width: "100%",
}));
