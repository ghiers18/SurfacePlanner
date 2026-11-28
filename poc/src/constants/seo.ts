// Per-page <head> metadata. Read by the prerender script (one static HTML file per route)
// and by usePageMeta (document.title on client-side navigation). The home entry copies the
// values already in index.html. See docs/plan-zip-tool.md §9.

import { GUIDE, COAT_CHECK_FAQ } from "./coatCheckCopy";
import { ROUTES } from "../routing/navigationRoutes";

import type { RoutePath } from "../routing/navigationRoutes";

export const SITE_ORIGIN = "https://surfaceplanner.app";
const ORGANIZATION_ID = `${SITE_ORIGIN}/#organization`;

export interface PageMeta {
  title: string;
  description: string;
  /** Absolute URL, no query string. Also used for og:url. */
  canonical: string;
  /** Defaults to `title` / `description` when omitted. */
  ogTitle?: string;
  ogDescription?: string;
  jsonLd?: Record<string, unknown>;
}

const COAT_CHECK_TITLE = "Can I coat my tennis court today? Free dry-time check | SurfacePlanner";
const COAT_CHECK_DESCRIPTION =
  "Put in your ZIP. See if it's dry and warm enough to coat an acrylic court today, when it should dry after rain, and your next good window. Free.";
const GUIDE_TITLE = "How long after rain can you coat a tennis court? | SurfacePlanner";
const GUIDE_DESCRIPTION =
  "How long a court takes to dry after rain, plus the temperature, dew point and rain limits for acrylic coating. Includes a worked example.";

export const PAGE_META: Record<RoutePath, PageMeta> = {
  [ROUTES.home]: {
    title: "SurfacePlanner - Stop losing days to the weather",
    description:
      "SurfacePlanner helps court & field surfacing contractors plan each day around live weather and surface dry-out time, so crews stop driving to jobs that aren't ready. Join the waitlist.",
    canonical: `${SITE_ORIGIN}/`,
    ogDescription:
      "Plan each day around live weather and surface dry-out time, so crews stop driving to jobs that aren't ready.",
  },
  [ROUTES.coatCheck]: {
    title: COAT_CHECK_TITLE,
    description: COAT_CHECK_DESCRIPTION,
    canonical: `${SITE_ORIGIN}${ROUTES.coatCheck}`,
    jsonLd: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebApplication",
          name: "Can I Coat My Court Today?",
          url: `${SITE_ORIGIN}${ROUTES.coatCheck}`,
          applicationCategory: "UtilitiesApplication",
          operatingSystem: "Web",
          isAccessibleForFree: true,
          description: COAT_CHECK_DESCRIPTION,
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          publisher: { "@id": ORGANIZATION_ID },
        },
        {
          "@type": "FAQPage",
          mainEntity: COAT_CHECK_FAQ.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: { "@type": "Answer", text: item.answer },
          })),
        },
      ],
    },
  },
  [ROUTES.coatGuide]: {
    title: GUIDE_TITLE,
    description: GUIDE_DESCRIPTION,
    canonical: `${SITE_ORIGIN}${ROUTES.coatGuide}`,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: GUIDE.title,
      datePublished: GUIDE.datePublished,
      author: { "@type": "Organization", name: "SurfacePlanner", "@id": ORGANIZATION_ID },
      publisher: { "@id": ORGANIZATION_ID },
      mainEntityOfPage: `${SITE_ORIGIN}${ROUTES.coatGuide}`,
    },
  },
  [ROUTES.privacy]: {
    title: "Privacy | SurfacePlanner",
    description: "How SurfacePlanner handles your data. Full notice coming soon.",
    canonical: `${SITE_ORIGIN}${ROUTES.privacy}`,
  },
};
