import { createRootRoute, createRoute, createRouter } from "@tanstack/react-router";

import { BASE_PATH, ROUTES } from "./navigationRoutes";
import CoatCheck from "../pages/CoatCheck";
import CoatGuide from "../pages/CoatGuide";
import Landing from "../pages/Landing";
import Privacy from "../pages/Privacy";
import Root from "../pages/Root";

const rootRoute = createRootRoute({
  component: Root,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: ROUTES.home,
  component: Landing,
});

const coatCheckRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: ROUTES.coatCheck,
  component: CoatCheck,
});

const coatGuideRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: ROUTES.coatGuide,
  component: CoatGuide,
});

const privacyRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: ROUTES.privacy,
  component: Privacy,
});

const routeTree = rootRoute.addChildren({
  indexRoute,
  coatCheckRoute,
  coatGuideRoute,
  privacyRoute,
});

export const router = createRouter({
  routeTree,
  basepath: BASE_PATH,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
