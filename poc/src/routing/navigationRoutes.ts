export const BASE_PATH = import.meta.env.VITE_APP_BASE;

// Single long-scroll page: nav links are in-page anchors to these section ids.
export const SECTION_IDS = {
  howItWorks: "how-it-works",
  features: "features",
  waitlist: "waitlist",
} as const;

// Every public page. Each is prerendered to its own static HTML file (see scripts/prerender.mjs).
export const ROUTES = {
  home: "/",
  coatCheck: "/can-i-coat-my-court-today",
  coatGuide: "/guides/how-long-after-rain-to-coat-a-tennis-court",
  privacy: "/privacy",
} as const;

export type RoutePath = (typeof ROUTES)[keyof typeof ROUTES];
