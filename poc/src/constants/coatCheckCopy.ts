// Every user-facing string for the "Can I coat my court today?" tool and its guide page.
// Revise copy here, not in components. Follow docs/copy-style-guide.md.
// Factual claims come from docs/surface-dry-out-read.md (physics and coating limits).

/**
 * Required by WeatherAPI.com's terms wherever its data is shown. Verbatim from
 * https://www.weatherapi.com/terms.aspx ("END-USER DISCLAIMER OBLIGATION", read 2026-11-27).
 * Do not edit a word of it.
 */
export const WEATHERAPI_DISCLAIMER =
  "Weather information displayed here is provided for general informational purposes only. Forecasts and conditions are probabilistic and may not be accurate for your specific location or time. This data should not be used as the sole basis for decisions involving personal safety, aviation, marine navigation, emergency planning, or other safety-critical activities. Always consult official meteorological services and relevant authorities for decisions where accuracy is critical.";

/** One plain sentence of our own, shown before the required notice. */
export const WEATHERAPI_DISCLAIMER_INTRO =
  "Forecasts can be wrong. Here's our weather provider's notice:";

// ---------------------------------------------------------------------------
// Tool page
// ---------------------------------------------------------------------------

export const COAT_CHECK_HERO = {
  eyebrow: "Free tool for acrylic court coating",
  title: "Can I coat my court today?",
  subtitle:
    "Put in a ZIP and get a read on whether you can coat today. You'll also see when the court should dry after rain and when your next good window opens.",
} as const;

export interface FaqItem {
  question: string;
  answer: string;
}

export const COAT_CHECK_FAQ: readonly FaqItem[] = [
  {
    question: "How long after rain can you coat a tennis court?",
    answer:
      "On a sloped hard court, the open surface is often touch-dry 1 to 2 hours after the rain stops, with good sun and wind. Shade and low spots take longer. Dry isn't the only test. You also need 50°F and climbing, a margin above the dew point, and no rain during the job or for about 24 hours after. Put in your ZIP to see how that lines up this week.",
  },
  {
    question: "What temperature do you need to apply acrylic court coating?",
    answer:
      "Most acrylic court coating makers want the air and the surface at 50°F and climbing, with the surface under 140°F. Limits vary by product, so check your label.",
  },
  {
    question: "Why does the dew point matter?",
    answer:
      "If the surface cools to the dew point, water condenses on it. That can ruin a fresh coat. Painters keep the surface a few degrees above the dew point, usually about 5°F. That margin is common practice. We can't point to a coating maker's spec for it.",
  },
  {
    question: "How long must new coating stay dry?",
    answer:
      "Makers say don't coat in rain, when rain is close, or when it's in the forecast. Some call for 24 hours without rain afterward. Cure times vary by product, so follow your label.",
  },
  {
    question: "How accurate is this tool?",
    answer:
      "It's a best guess. We take the hourly forecast near the middle of your ZIP and run evaporation math against published coating limits. It can't see your shade, puddles, drainage or actual surface temperature. Forecasts get shaky after about 2 days. When it misses, hit No under Was this right? and tell us what you saw. Then check the surface yourself.",
  },
];

export const COAT_CHECK_FAQ_HEADING = "Questions";
export const COAT_CHECK_GUIDE_LINK_TEXT = "How long after rain can you coat a tennis court?";
export const COAT_CHECK_WAITLIST_CTA = {
  heading: "Want this for all your jobs, every morning?",
  body: "SurfacePlanner plans each day around live weather and dry-out time, so crews stop driving to jobs that aren't ready.",
  button: "Join the waitlist",
} as const;

// ---------------------------------------------------------------------------
// Guide page
// ---------------------------------------------------------------------------

export interface GuideSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  closing?: string[];
}

export const GUIDE = {
  eyebrow: "Guide for acrylic court coating",
  title: "How long after rain can you coat a tennis court?",
  datePublished: "2026-11-27",
  sections: [
    {
      heading: "How long does a court take to dry?",
      paragraphs: [
        "On a sloped hard court, with sun and a breeze, the water left after rain is often gone in 1 to 2 hours. Shaded corners and low spots hold water longer. A court that looks dry still might not be ready to coat.",
        "Coating has its own limits on temperature, dew point and rain. Those limits usually decide the day, not the water on the surface.",
        "Everything here comes from standard evaporation math and the limits acrylic coating makers publish. It's a best guess. Check the surface yourself and follow the label on your product.",
      ],
    },
    {
      heading: "What else decides if you can coat?",
      paragraphs: ["Coating makers publish hard limits for application. These are the ones that matter:"],
      bullets: [
        "A clean, dry surface. Coat a dry court, not a damp one.",
        "50°F and climbing. Air and surface should both be at 50°F or warmer when you start, and still warming. One maker wants the same for 24 hours after.",
        "A surface under 140°F.",
        "No rain while you coat, none close by, and none in the forecast. One maker calls for 24 hours without rain afterward.",
        "A margin above the dew point. Painters keep the surface a few degrees above it, usually about 5°F, so water doesn't condense on fresh coating. That one is common practice. We can't point to a maker's spec for it.",
      ],
      closing: [
        "Limits vary by product, so your label wins. The specs we read are listed at the bottom of this page.",
      ],
    },
    {
      heading: "What slows drying?",
      paragraphs: ["Drying is evaporation. It takes energy and thirsty air."],
      bullets: [
        "Sun. It supplies most of the energy. Clouds cut it.",
        "Dry air. The lower the humidity, the more water the air can still take.",
        "Wind. A breeze carries the vapor off the surface. Calm air slows everything down.",
      ],
      closing: [
        "The usual estimate is the water left on the surface divided by how fast it evaporates. That works on a sloped hard court, where rain runs off and leaves a thin film. It runs optimistic in a few cases.",
      ],
    },
    {
      heading: "Where does the estimate run optimistic?",
      bullets: [
        "Shade. A shaded or north-facing corner gets a fraction of the sun. It dries much slower than the open court.",
        "Puddles. Low spots hold several millimeters, around a tenth of an inch or more. They dry long after the rest. Push them or squeegee.",
        "Old or porous surfaces. Water soaks in. The court can look dry while the pores stay wet, and that moisture can still ruin a coat.",
      ],
    },
    {
      heading: "Why is the court wet after a dry night?",
      paragraphs: [
        "Clear, calm nights let the surface cool below the dew point. That puts water back on a court that was dry the evening before. It's why you can find a damp court at dawn with no rain. It's also why the dew point margin is one of the limits.",
      ],
    },
    {
      heading: "Can you coat after half an inch of rain?",
      paragraphs: [
        "Say half an inch (12.7 mm) of rain falls overnight on an acrylic hard court. By mid-morning it's 75°F with 50% humidity, a light breeze of about 6 mph and a clear sky.",
      ],
      bullets: [
        "Dew point: about 55°F. The surface sits roughly 20°F above it, so condensation isn't a worry.",
        "Evaporation: the standard FAO-56 Penman-Monteith math gives roughly 0.03 inches (0.7 mm) an hour, averaged over the sunny hours.",
        "Water left: most of the half inch runs off a sloped court. A thin film of about 1 mm (0.04 inches) takes roughly 1.4 hours to evaporate. Puddles of 2 to 3 mm (about 0.1 inch) take 3 to 4 hours.",
        "Limits: well above 50°F and warming, far under 140°F, and about 20°F over the dew point. That leaves the forecast. It has to stay dry through the job and for about 24 hours after.",
      ],
      closing: [
        "Verdict: go, once the puddles are cleared and the forecast is clean. The film depth is the biggest unknown in this math. That's why we call the result a best guess.",
      ],
    },
    {
      heading: "What do the verdicts mean?",
      paragraphs: ["The tool uses the same words every time:"],
      bullets: [
        "Looks workable. The court is dry, or will be within 2 hours, and rain, temperature and dew point all check out.",
        "Almost. Conditions are fine, but the court is still drying.",
        "Not now. Conditions are fine, but it's dark.",
        "Not yet. Something is blocking you right now, like rain or cold, and a window opens later today.",
        "Not today. No window opens today.",
        "Can't tell. We couldn't get weather for that ZIP.",
      ],
    },
    {
      heading: "Want a number for your ZIP?",
      paragraphs: [
        "The free tool runs this math hour by hour with the forecast near the middle of your ZIP. It shows if conditions pass right now, when the court should be dry, and when your next window opens.",
      ],
    },
  ] as GuideSection[],
  sources: [
    {
      label: "SportMaster Acrylic Resurfacer",
      href: "https://www.sportmaster.net/acrylicresurfacer/",
    },
    {
      label: "Plexipave installation guide (PDF)",
      href: "https://www.californiasportssurfaces.com/wp-content/uploads/2022/04/Plexipave-Installation-Guide-Field-Mix-for-concrete.pdf",
    },
    { label: "Nova Sports combo-concrete spec", href: "https://www.novasports.com/combo-concrete/" },
    {
      label: "FAO-56 Penman-Monteith equation",
      href: "https://www.fao.org/4/x0490e/x0490e06.htm",
    },
  ],
  sourcesHeading: "Where the numbers come from",
  cta: { button: "Check my ZIP" },
} as const;

// ---------------------------------------------------------------------------
// Tool UI: form, errors
// ---------------------------------------------------------------------------

export const ZIP_FORM = {
  label: "ZIP code",
  placeholder: "Enter your ZIP",
  button: "Check my ZIP",
  loading: "Checking",
} as const;

export const ERROR_COPY = {
  invalid_zip: "Enter a 5-digit US ZIP code.",
  zip_not_found: "We don't have that ZIP. Try one nearby.",
  rate_limited: "Couldn't reach the weather service. Try again in a minute.",
  weather_unavailable: "Couldn't reach the weather service. Try again in a minute.",
  network: "Couldn't reach the weather service. Try again in a minute.",
} as const;

// ---------------------------------------------------------------------------
// Verdict panel
// ---------------------------------------------------------------------------

export type StatusWord =
  | "Looks workable"
  | "Not now"
  | "Almost"
  | "Not today"
  | "Not yet"
  | "Can't tell";

export const STATUS_SENTENCES = {
  unknown: "We couldn't get weather for this ZIP right now. Try again in a few minutes.",
  workableNow: "Conditions look good right now.",
  dryBy: (time: string) => `Should be dry by ${time}.`,
  dark: "It's dark. Conditions are fine otherwise.",
  stillDrying: (time: string) => `Still drying. Should be dry by ${time}.`,
  stillDryingNoTime: "Still drying. We don't see it dry within the forecast.",
  almost: "Close. Check the surface before you start.",
} as const;

export const VERDICT_LINES = {
  place: (zip: string, name: string, state: string) => `Near the center of ${zip} · ${name}, ${state}`,
  dryByTime: (time: string) => `Should be dry by ${time}.`,
  dryNow: "The court should be dry now.",
  neverDry: "We don't see it drying within the forecast.",
  nextWindow: (window: string) => `Next window: ${window}.`,
  noWindow: (days: number) => `No window in the next ${days} days.`,
  /** Appended to the next-window line when the 24 h rain check is only partly visible. */
  partialRainCheck: (visibleHours: number) =>
    `We can only see ${visibleHours} of the 24 dry hours it needs. Check again tomorrow.`,
  forecastAsOf: (time: string) => `Forecast as of ${time}`,
} as const;

/** Reason and blocker keys to one short line. `rain_risk` has no percentage: the DTO doesn't carry it. */
export const REASON_COPY = {
  precipitating: "It's raining.",
  rain: "It's raining.",
  rain_forecast_in_window:
    "Rain's likely in the next 24 hours. Fresh coating needs a dry day to cure.",
  cure_window_rain: "Rain's likely in the next 24 hours. Fresh coating needs a dry day to cure.",
  rain_risk: "Rain's likely.",
  too_cold: "Too cold to coat. Acrylic needs 50°F and climbing.",
  too_hot: "Too hot to coat.",
  dew_point_margin: "Too close to the dew point. Water can condense on the court.",
  dew_point: "Too close to the dew point. Water can condense on the court.",
  surface_wet: "The court is probably still wet.",
  wet_surface: "The court is probably still wet.",
  dark: "It's dark.",
  beyond_forecast: "Past what the forecast covers.",
  porous_surface: "This tool can't judge this kind of surface.",
  data_unavailable: "We don't have weather data right now.",
} as const;

export type ReasonKey = keyof typeof REASON_COPY;

export const HOT_SURFACE_CAUTION =
  "Hot sun can push a dark court past 140°F, even when the air's only 90°F. Check the surface temp before you coat.";

// ---------------------------------------------------------------------------
// Checklist and outlook
// ---------------------------------------------------------------------------

export const CHECKLIST = {
  heading: "Right now",
  notRaining: "Not raining now",
  noRain24h: "No rain in the next 24 hours",
  airTemp: (minF: number) => `Air at least ${minF}°F`,
  airTempNow: (f: string, c: string) => `now ${f}, ${c}`,
  dewMargin: (marginF: number) => `At least ${marginF}°F above dew point`,
  dewMarginNow: (f: string) => `now ${f}`,
  surfaceDry: "Court dry (estimated)",
  pass: "pass",
  fail: "fail",
} as const;

export const OUTLOOK = {
  heading: (days: number) => `Next ${days} days`,
  ticksLabel: "Daylight hours. Green means workable.",
  lowerConfidence: "Less certain",
  noDetail: "No detail",
  /** "10 AM to 3 PM, 5 hours" */
  run: (start: string, end: string, hours: number) =>
    `${start} to ${end}, ${hours} ${hours === 1 ? "hour" : "hours"}`,
  /** "Thu 10 AM to 3 PM, 5 hours" */
  window: (day: string, start: string, end: string, hours: number) =>
    `${day} ${start} to ${end}, ${hours} ${hours === 1 ? "hour" : "hours"}`,
} as const;

export const VERDICT_LABELS = {
  workable: "Workable",
  marginal: "Almost",
  not_workable: "Not workable",
  unknown: "Can't tell",
} as const;

// ---------------------------------------------------------------------------
// Disclaimers
// ---------------------------------------------------------------------------

export const SHORT_DISCLAIMER =
  "This is a best guess from the forecast near the middle of your ZIP. It's not a reading from your court. Check the surface and follow your product's label. The call on site is yours.";

export const FULL_DISCLAIMER = [
  {
    lead: "How it works.",
    text: "We take the hourly forecast for your ZIP and run standard evaporation math (FAO-56 Penman-Monteith) against the limits coating makers publish. That means 50°F or warmer, above the dew point, and no rain while you coat or for the next 24 hours.",
  },
  {
    lead: "What it can't see.",
    text: "Your court's surface temperature. On a hot, sunny day it can pass 140°F while the air is much cooler. At dawn it can sit below the air temperature and collect dew. We also can't see shade, puddles, low spots, drainage, or how much water your court held. We don't know if temps are climbing, or what your product's label says. We assume a thin film of water on a sloped, non-porous hard court, so dry times run optimistic. After heavy rain, low spots take longer. Forecasts get shaky after about 2 days. This is built for acrylic hard-court coatings, not clay, Har-Tru, crack filler or cushion systems.",
  },
] as const;

export const RADIATION_ESTIMATED_NOTE =
  "We estimate sunshine from forecast cloud cover, so dry times are less certain.";

export const GEONAMES_ATTRIBUTION = {
  text: "ZIP data © GeoNames (CC BY 4.0)",
  href: "https://www.geonames.org/",
} as const;

// ---------------------------------------------------------------------------
// Feedback ("Was this right?")
// ---------------------------------------------------------------------------

export const FEEDBACK = {
  question: "Was this right?",
  yes: "Yes",
  no: "No",
  prompt: "What did you see?",
  observed: {
    dry: "Dry and workable",
    wet: "Still wet",
    raining: "Raining",
    other: "Something else",
  },
  commentLabel: "Anything else? (optional)",
  send: "Send",
  sending: "Sending",
  thanks: "Thanks. We use these to fix the dry-time math.",
  error: "Didn't send. Try again.",
} as const;

// ---------------------------------------------------------------------------
// Privacy page placeholder
// ---------------------------------------------------------------------------

export const PRIVACY_PLACEHOLDER = {
  eyebrow: "Legal",
  title: "Privacy",
  body: "Our privacy notice is coming soon.",
} as const;
