// Self-hosted fonts (Fontsource) — replaces the Google Fonts <link> for better
// Core Web Vitals (no third-party connection, no render-blocking external CSS)
// and offline/repeatable builds. Family names match FONTS in src/theme/tokens.ts.
// Only the latin subset and the weights actually used by the theme are imported.

// Saira Condensed (display): h3=700, h1/h2=800, SocialProof headline=600
import "@fontsource/saira-condensed/latin-600.css";
import "@fontsource/saira-condensed/latin-700.css";
import "@fontsource/saira-condensed/latin-800.css";

// Barlow (body): body=400, medium UI=500/600, buttons=700
import "@fontsource/barlow/latin-400.css";
import "@fontsource/barlow/latin-500.css";
import "@fontsource/barlow/latin-600.css";
import "@fontsource/barlow/latin-700.css";

// Spline Sans Mono (labels/eyebrows): 400/500/600
import "@fontsource/spline-sans-mono/latin-400.css";
import "@fontsource/spline-sans-mono/latin-500.css";
import "@fontsource/spline-sans-mono/latin-600.css";
