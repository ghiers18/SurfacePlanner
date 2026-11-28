// Direction A — dark hi-vis industrial (SurfacePlanner).
// SINGLE SOURCE OF TRUTH for raw design values. Never hardcode these elsewhere;
// consume them through the MUI theme (see theme.ts) or import from here.

export const COLORS = {
  bgPrimary: "#16140f",
  bgBand: "#0f0d09",
  card: "#211e16",
  inputInset: "#221f17",
  border: "#2c2920",
  borderAlt: "#2f2b20",
  borderLight: "#3a3527",
  accent: "#d3e63a",
  textPrimary: "#f4efe3",
  textSecondary: "#cfc7b4",
  textMuted: "#b3ab97",
  textTertiary: "#8a8470",
  textPlaceholder: "#6a6452",
  darkOnGreen: "#3a3007",
  statusCaution: "#e6a23a",
  statusStop: "#e5533d",
} as const;

export const FONTS = {
  display: "'Saira Condensed', sans-serif",
  body: "'Barlow', sans-serif",
  mono: "'Spline Sans Mono', monospace",
} as const;

export const RADIUS = {
  sharp: 2,
  card: 3,
} as const;

export const LAYOUT = {
  maxContentWidth: 1180,
  sectionPaddingY: 80,
  sectionPaddingX: 64,
} as const;
