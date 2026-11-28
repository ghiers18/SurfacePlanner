import { createTheme, type ThemeOptions } from "@mui/material/styles";

import { COLORS, FONTS } from "./tokens";

declare module "@mui/material/styles" {
  interface TypeText {
    muted: string;
    tertiary: string;
    placeholder: string;
    onAccent: string;
  }
  interface TypeBackground {
    band: string;
    card: string;
    inset: string;
  }
  interface Palette {
    border: { main: string; light: string; dark: string };
    status: { go: string; caution: string; stop: string };
  }
  interface PaletteOptions {
    border?: { main: string; light: string; dark: string };
    status?: { go: string; caution: string; stop: string };
  }
}

const themeTemplate: ThemeOptions = {
  palette: {
    mode: "dark",
    primary: {
      main: COLORS.accent,
      contrastText: COLORS.darkOnGreen,
    },
    background: {
      default: COLORS.bgPrimary,
      paper: COLORS.card,
      band: COLORS.bgBand,
      card: COLORS.card,
      inset: COLORS.inputInset,
    },
    text: {
      primary: COLORS.textPrimary,
      secondary: COLORS.textSecondary,
      muted: COLORS.textMuted,
      tertiary: COLORS.textTertiary,
      placeholder: COLORS.textPlaceholder,
      onAccent: COLORS.darkOnGreen,
    },
    divider: COLORS.border,
    border: {
      main: COLORS.border,
      light: COLORS.borderLight,
      dark: COLORS.borderAlt,
    },
    status: {
      go: COLORS.accent,
      caution: COLORS.statusCaution,
      stop: COLORS.statusStop,
    },
  },
  typography: {
    fontFamily: FONTS.body,
    h1: {
      fontFamily: FONTS.display,
      fontWeight: 800,
      fontSize: 62,
      lineHeight: 0.98,
      letterSpacing: "0.5px",
      textTransform: "uppercase",
    },
    h2: {
      fontFamily: FONTS.display,
      fontWeight: 800,
      fontSize: 42,
      lineHeight: 1.05,
      letterSpacing: "0.5px",
      textTransform: "uppercase",
    },
    h3: {
      fontFamily: FONTS.display,
      fontWeight: 700,
      fontSize: 24,
      lineHeight: 1.1,
      letterSpacing: "0.5px",
      textTransform: "uppercase",
    },
    body1: { fontFamily: FONTS.body, fontSize: 16, lineHeight: 1.5 },
  },
};

export const theme = () => createTheme(themeTemplate);
