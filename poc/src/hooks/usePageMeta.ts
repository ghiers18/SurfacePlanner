import { useEffect } from "react";

import { PAGE_META } from "../constants/seo";

import type { RoutePath } from "../routing/navigationRoutes";

// Keeps document.title in step with the route on client-side navigation. The static
// <head> for first load is written per page by scripts/prerender.mjs.
export function usePageMeta(path: RoutePath) {
  useEffect(() => {
    document.title = PAGE_META[path].title;
  }, [path]);
}
