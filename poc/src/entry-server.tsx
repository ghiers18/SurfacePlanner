import type { ReactElement } from "react";
import { renderToString } from "react-dom/server";

import { CssBaseline } from "@mui/material";
import { ThemeProvider } from "@mui/material/styles";

import CoatCheck from "./pages/CoatCheck";
import CoatGuide from "./pages/CoatGuide";
import Landing from "./pages/Landing";
import Privacy from "./pages/Privacy";
import { ROUTES } from "./routing/navigationRoutes";
import { theme } from "./theme/theme";

import type { RoutePath } from "./routing/navigationRoutes";

export { PAGE_META } from "./constants/seo";

// Build-time prerender entry. `pnpm build` renders each route to static HTML and writes it
// to dist (see scripts/prerender.mjs) so every page has real, crawlable content without
// executing JS. Pages are rendered directly (no router, no DOM history on the server).
const PAGES: Record<RoutePath, () => ReactElement> = {
  [ROUTES.home]: () => <Landing />,
  [ROUTES.coatCheck]: () => <CoatCheck />,
  [ROUTES.coatGuide]: () => <CoatGuide />,
  [ROUTES.privacy]: () => <Privacy />,
};

export function render(path: RoutePath): string {
  return renderToString(
    <ThemeProvider theme={theme()}>
      <CssBaseline />
      {PAGES[path]()}
    </ThemeProvider>
  );
}
