# Handoff: FieldRoute Waitlist Landing Page

## Overview
A waitlist landing page for **FieldRoute** (placeholder product name), a SaaS app that helps **commercial tennis/sports court & athletic field building contractors** decide which crews to send to which job sites each morning — based on live weather, surface conditions, and where each crew currently is. The page captures an email for early ("founding contractor") access.

Audience: court/field construction company owners & ops managers.

## About the Design Files
The files in this bundle are **design references created in HTML** — a prototype showing the intended look, copy, and behavior. They are **not production code to copy directly.** The task is to **recreate this design in the target codebase's existing environment** (React, Vue, Svelte, etc.), using its established components, styling approach, and patterns. If no codebase/framework exists yet, choose the most appropriate stack for a marketing landing page (e.g. Next.js + Tailwind, or Astro) and implement there.

The HTML file uses a lightweight custom component runtime (`<x-dc>`, `<sc-if>`, `support.js`). **Ignore that runtime** — it is a prototyping harness, not part of the deliverable. Read the markup for structure, copy, and exact style values only.

## Fidelity
**High-fidelity.** Final colors, typography, spacing, and copy are intended as-is. Recreate the UI pixel-perfectly using the codebase's libraries. Two design directions were explored side-by-side in the prototype; **the user selected Direction A (dark hi-vis industrial, re-skinned for courts with optic-green accent).** Direction B (earthy/light) is included only as an alternate reference and should NOT be built unless requested.

---

## Screen: Waitlist Landing (Direction A — the one to build)

Single long-scroll page, max content width ~1180px, centered. Sections top to bottom:

### 1. Nav bar
- Layout: full-width row, `space-between`, padding `22px 64px`, bottom border `1px solid #2c2920`.
- Left: logo lockup (flex, gap 12px) — a court-mark icon (36×26px, 2px solid `#d3e63a` border, 2px radius, with a 2px-wide center net line in `#d3e63a`) + wordmark "FIELDROUTE" (Saira Condensed 800, 22px, uppercase, letter-spacing .5px, color `#f4efe3`).
- Right: nav links "How it works", "Features" (Barlow 15px, color `#b3ab97`) + CTA chip "JOIN WAITLIST" (bg `#d3e63a`, text `#16140f`, Barlow 700, 14px, uppercase, padding `10px 18px`, radius 2px). Gap 34px.

### 2. Hero
- Layout: 2-col grid `1.05fr .95fr`, gap 56px, align-center, padding `72px 64px 80px`. Background `#16140f`.
- Left column:
  - Eyebrow: "Weather-aware crew routing" — Spline Sans Mono 12px, uppercase, letter-spacing 3px, color `#d3e63a`, margin-bottom 20px.
  - H1: Saira Condensed 800, 62px, line-height .98, uppercase, letter-spacing .5px. Two lines; second line ("Now you run the weather.") colored `#d3e63a`. Text: "The weather runs your schedule. Now you run the weather."
  - Sub: Barlow 19px, line-height 1.5, color `#cfc7b4`, max-width 480px. "FieldRoute tells your court & field crews where to go each morning — based on live weather, surface conditions, and where every team already is. Built for the people surfacing courts and laying athletic fields."
  - Email form (see Interactions): `<input type=email>` + submit button. Input: bg `#221f17`, border `1px solid #3a3527`, radius 2px, text `#f4efe3`, 16px, padding `15px 16px`. Button: bg `#d3e63a`, text `#16140f`, Barlow 700, 15px, uppercase, padding `0 26px`, radius 2px. Form gap 10px, max-width 480px.
  - Microcopy under form: "Early access · No spam · Built with contractors" — Spline Sans Mono 12px, color `#8a8470`, margin-top 16px.
- Right column: hero image placeholder, aspect-ratio 4/5, radius 3px, border `1px solid #3a3527`, diagonal hatch background. **Replace with a real photo: crew surfacing a tennis/pickleball court.** Caption text inside is a placeholder note.

### 3. Surfaces strip
- Full-width band, bg `#0f0d09`, top+bottom border `1px solid #2c2920`, padding `20px 64px`, centered flex-wrap row, gap `14px 30px`.
- Items (Spline Sans Mono 13px, uppercase, letter-spacing 2px, color `#8a8470`, separated by "·"): **Tennis** (colored `#d3e63a`) · Pickleball · Basketball · Multi-sport courts · Athletic fields · Running tracks.

### 4. Social proof band (toggleable — `showProof`)
- Bg `#0f0d09`, padding `48px 64px`, bottom border.
- Heading: "Built with the contractors who lose days to a bad weather call" — Saira Condensed 700, 24px, uppercase, color `#cfc7b4`, centered, margin-bottom 28px.
- 4 partner-logo placeholders: bordered chips (`1px solid #2c2920`, radius 2px, padding `14px 30px`, Spline Sans Mono 13px, color `#6a6452`), centered flex, gap 18px. **Replace with real partner/customer logos.**
- Testimonial (toggleable — `showQuote`): centered, max-width 760px, margin-top 36px. Quote in Saira Condensed 600, 26px, line-height 1.2, color `#f4efe3`: "We sent a crew an hour out only to turn around at the gate. This pays for itself in a week." Attribution: Spline Sans Mono 12px, color `#d3e63a`: "OPS MANAGER · [ company placeholder ]".

### 5. How it works (3 steps)
- Padding `80px 64px`. Eyebrow "How it works" (mono, `#d3e63a`). H2: Saira Condensed 800, 42px, uppercase: "Three steps to a better morning call". Margin-bottom 48px.
- 3-col grid, gap 28px. Each card: bg `#211e16`, border `1px solid #2f2b20`, radius 3px, padding 32px.
  - Number (Saira Condensed 800, 46px, color `#d3e63a`): 01 / 02 / 03.
  - H3 (Saira Condensed 700, 24px, uppercase) + body (Barlow 16px, color `#b3ab97`):
    1. **Map your crews & jobs** — "Connect your schedule. We track where every crew is and what's booked."
    2. **Layer live conditions** — "Hyperlocal radar, rain totals, wind, surface temp, and dry-out time for each site."
    3. **Get the morning call** — "Open the app and see who to send where — and which jobs to push a day."

### 6. Features (2×2 grid)
- Padding `0 64px 80px`. Eyebrow "Built for the field". H2 (Saira Condensed 800, 42px, uppercase): "What's in the app". Margin-bottom 40px.
- 2-col grid with 1px gap on a `#2f2b20` background (creates hairline dividers), outer border `1px solid #2f2b20`, radius 3px, overflow hidden. Each cell: bg `#16140f`, padding 34px, with a 14×14px `#d3e63a` square marker on top.
  - H3 (Saira Condensed 700, 23px, uppercase) + body (Barlow 16px, color `#b3ab97`):
    - **Crew-aware dispatch** — "Knows where teams start the day and minimizes windshield time between jobs."
    - **Surface dry-out modeling** — "Know when an acrylic court surface or field is ready to coat or stripe after rain — not just when it stopped."
    - **Hyperlocal forecasts** — "Conditions site-by-site, not city-by-city — the difference between a wasted trip and a productive one."
    - **Push & reshuffle alerts** — "Conditions change midday? You get a heads-up and a new plan before the crew's stuck."

### 7. Closing CTA
- Full-bleed band, bg `#d3e63a`, text `#16140f`, padding `72px 64px`, centered.
- H2 (Saira Condensed 800, 48px, uppercase): "Get on the waitlist". Sub (18px, color `#3a3007`): "Founding-contractor access. We're onboarding crews region by region."
- Email form (same behavior as hero). Input bg `#16140f`, text `#f4efe3`. Button bg `#16140f`, text `#d3e63a`, label "JOIN".

### 8. Footer
- Padding `34px 64px`, space-between row. Wordmark "FIELDROUTE" (Saira Condensed 800, 18px, uppercase) + "hello@fieldroute.app · © 2026" (Spline Sans Mono 12px, color `#6a6452`).

---

## Interactions & Behavior
- **Email capture:** two forms (hero + closing CTA) share one submitted state. On submit with a non-empty, valid email (`type=email` + `required`), `preventDefault`, then replace the form with a confirmation:
  - Hero confirmation: inset card (bg `#221f17`, border `1px solid #d3e63a`, radius 2px, padding `18px 20px`) with a filled `#d3e63a` dot + "You're on the list. We email founding contractors first."
  - Closing confirmation: "You're on the list — talk soon." (Saira Condensed 700, 24px, uppercase).
- Both forms reflect the same `done` state — submitting either confirms both. In production, wire to your waitlist backend (e.g. POST email to your list/CRM) and handle real validation + error states.
- No scroll animations are specified; nav links are anchor targets ("How it works", "Features"). Add smooth in-page anchors if desired.
- CTA chip hover/active states were not specified — apply your design system's button states (suggest a slight brightness/lift on hover).

## State Management
- `email` (string) — controlled input value (shared across both forms, or track separately if preferred).
- `submitted` (boolean) — toggles forms → confirmation. Triggered by successful form submit.
- Production additions: loading state during the API call, and an error state for failed submits / invalid emails.

## Design Tokens (Direction A)
Colors:
- `#16140f` — primary background (near-black)
- `#0f0d09` — darker bands (strip / proof)
- `#211e16` — card background
- `#221f17` — input / inset background
- `#2c2920`, `#2f2b20`, `#3a3527` — borders / dividers
- `#d3e63a` — primary accent (optic tennis-ball green) — buttons, accents, numbers, markers
- `#f4efe3` — primary text on dark
- `#cfc7b4` — secondary text
- `#b3ab97` — body text muted
- `#8a8470`, `#7c765f`, `#6a6452` — tertiary / placeholder text
- `#3a3007` — dark text on green band

Typography:
- Display/headings: **Saira Condensed** (600/700/800), uppercase, tight line-height (~.98–1.2), letter-spacing .5px.
- Body/UI: **Barlow** (400–700).
- Eyebrows/labels/mono: **Spline Sans Mono** (400–600), uppercase, letter-spacing 1–3px.
- (All available on Google Fonts.)
- Scale used: H1 62px, section H2 42–48px, card H3 23–24px, body 16–19px, eyebrow/label 12–13px.

Spacing: section padding mostly `72–80px 64px`; card padding `32–34px`; grid gaps 20–28px; form gap 10px.
Radius: 2px (buttons/inputs/chips), 3px (cards/containers).
Borders: 1px hairlines in the `#2c2920`–`#3a3527` range. No shadows on dark sections.

## Assets
- **No real images yet.** Two photo placeholders to fill:
  1. Hero (4:5 portrait): crew surfacing a tennis/pickleball court.
  2. (Direction B only, not building) app + map/radar over a job site.
- Partner/customer logos: 4 placeholder chips in the proof band — replace with real logos.
- Logo: the court-mark icon is built with CSS (bordered rect + center net line); recreate as an inline SVG, or swap for the real brand logo once it exists.
- **Product name "FieldRoute" is a placeholder** — replace with the final name throughout (wordmarks, copy, footer email).

## Files
- `Waitlist Landing.dc.html` — the full prototype (both directions; build Direction A, the first/left frame). Open in a browser to view. The outer gray wrapper and "Direction A/B" labels are prototype scaffolding, not part of the page.
- `screenshots/01–05-direction-a.png` — reference screenshots of Direction A, top to bottom. Note: these were captured with the heading font falling back to a system font, so headline spacing looks slightly off in the images — the live HTML uses **Saira Condensed** and renders correctly. Treat the HTML file as the source of truth for type.
