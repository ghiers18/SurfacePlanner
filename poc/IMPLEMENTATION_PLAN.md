# SurfacePlanner POC — Implementation Plan

**Deliverable:** a high-fidelity waitlist landing page (Direction A — dark hi-vis industrial, optic-green accent) for the SurfacePlanner product, built in a new repo that mirrors the architecture and conventions of the existing `code/website` project.

**Approach:** harness-first, compound engineering, executed as a phased multi-agent build. We invest in the agent harness and reusable foundation *before* building UI, so that the eight page sections can be built in parallel by specialized agents that verify their own work.

**Scope (this round):** landing page only. Email capture is validated client-side and swaps to a confirmation state per the handoff — no backend wiring. (A one-line EmailJS swap to make it real is noted in Open Items, since that's exactly how the website's existing Contact form works.)

---

## 1. What we're building

A single long-scroll page, max content width ~1180px, centered, on a near-black (`#16140f`) background with an optic-green (`#d3e63a`) accent. Eight sections, top to bottom:

| # | Section | Notes |
|---|---------|-------|
| 1 | Nav bar | Logo lockup (court-mark icon + "FIELDROUTE" wordmark) + nav links + "JOIN WAITLIST" chip |
| 2 | Hero | 2-col grid; H1 + sub + **email form**; right-column photo placeholder (4:5) |
| 3 | Surfaces strip | Hairline band listing Tennis · Pickleball · Basketball · Multi-sport · Fields · Tracks |
| 4 | Social proof | Heading + 4 partner-logo placeholders + toggleable testimonial |
| 5 | How it works | 3 numbered cards (01/02/03) |
| 6 | Features | 2×2 grid with hairline dividers, green square markers |
| 7 | Closing CTA | Full-bleed green band + **email form** (shares submit state with hero) |
| 8 | Footer | Wordmark + contact line |

Source of truth for type, color, spacing, and copy is the handoff (`design_handoff_waitlist_landing/`), with `Waitlist Landing.dc.html` authoritative for typography and the five `screenshots/*-direction-a.png` as visual references. The handoff's `<x-dc>`/`support.js` runtime is a prototyping harness and is **not** part of the deliverable.

**One open content item** (placeholder in the design): real hero photo / partner logos. The product name is finalized as **SurfacePlanner** (it was the placeholder "FieldRoute" in the design handoff) and is defined once in `src/constants/copy.ts`. Plan builds around tokens and placeholders so the remaining asset swaps are trivial later.

---

## 2. Architecture decision — mirror the website

We reuse the website's **stack, tooling, folder layout, and code conventions exactly**. We do *not* reuse its visual theme (green/garden) — the POC gets its own dark Direction-A token set, expressed through the *same* theming mechanism. "Mirror the patterns, not the pixels."

### Stack (copied from `code/website`)

| Concern | Choice |
|---------|--------|
| Build / dev | Vite 8, pnpm |
| UI runtime | React 19 + TypeScript (strict) |
| Component lib | MUI v9 (`@mui/material`, `@mui/icons-material`, `@mui/lab`) |
| Styling | Emotion via MUI `styled()` + `sx` prop |
| Routing | TanStack React Router |
| Forms / email | EmailJS (`@emailjs/browser`) — client-side, no backend |
| Messaging | react-toastify |
| Lint / format | ESLint flat config (`typescript-eslint`, `react-hooks`, `react-refresh`, `import/order`) + Prettier |

Config files (`eslint.config.mjs`, `.prettierrc`, `tsconfig*.json`, `vite.config.ts`, `.env.*`) are ported verbatim from the website, with only the `base`/public-URL values changed. Note the website's build script runs **lint as a gate** (`eslint … && vite build`) — we keep that.

### Conventions to mirror (observed in the website)

- **Theme as single source of tokens** — `src/theme/theme.ts` exports one `createTheme`; palette + typography hold every color and font. Custom palette fields added via module augmentation (the site does this for `text.contrast`).
- **Two styling layers** — reusable styled primitives in `src/styles/ComponentStyles.tsx` (`styled(Component)(({theme}) => …)`); layout/one-offs via the `sx` prop with theme callbacks `(theme) => theme.palette…`. No raw hex in components.
- **Routing scaffold** — `src/routing/navigationRoutes.ts` (route-path constants + `BASE_PATH` from env) and `router.ts` (`createRootRoute`/`createRoute`/`createRouter`). Root route renders a `Root` layout with `<Outlet/>`.
- **Layout shell** — `src/layout/PageHeader.tsx` + `PageFooter.tsx`, composed by `src/pages/Root.tsx`.
- **Pages compose MUI primitives** — `Grid`/`Stack`/`Box`/`Card`/`Typography`, responsive via `useMediaQuery(theme.breakpoints…)`.
- **Constants & utils** — `src/constants/` (`dimension.ts` sizing, `validation.ts` `emailRegex`), `src/utils/`.
- **SVG marks as components** — `src/components/icons/*` via `createSvgIcon`. The court-mark logo becomes one of these.
- **Form pattern** — controlled `useState`, a `formIsValid()` check driving an enable flag in `useEffect`, `emailRegex` from constants, submit → toast/confirmation. The website's `Contact.tsx` is the template for our `WaitlistForm`.
- **Import order** — enforced by `import/order`: builtin → external (react first) → internal (constants/api, then components, then styles/theme) → parent/sibling → type, alphabetized, newlines between groups.

### Deliberate divergence

The website is multi-page with persistent nav/footer; the POC is **one long-scroll route**. We still stand up the full routing scaffold (root route → `Landing` page) for parity and future growth, but the "nav" and "footer" are page sections, and nav links are in-page smooth-scroll anchors rather than route changes.

---

## 3. Guiding principles — harness & compound engineering

The three emphases you chose drive the structure:

- **Agent infrastructure** — a `CLAUDE.md`, a set of subagents, and slash commands that encode "how we build here," so every section is built consistently and future pages are cheap.
- **Quality gates** — TS strict + ESLint + Prettier + a `verify` script + component tests + an automated visual check, so agents can self-verify and we can refactor fearlessly.
- **Reusable components** — design tokens and a documented primitive library that every section consumes, so work done once compounds across all eight sections (and any future page).

**Compounding logic:** Phase 0 is front-loaded on purpose. Tokens, primitives, the `WaitlistForm`, and the harness are built first; each later section is then a thin composition over them. The same harness that builds section #2 builds section #6 with no extra setup, and builds the *next* marketing page after the POC for near-free. Every section's verify run exercises the same gates, so quality is enforced by tooling, not vigilance.

---

## 4. The harness (built in Phase 0)

### 4a. Agent infrastructure

- **`CLAUDE.md`** at repo root — the project's operating manual for agents: stack + versions, the folder map, the styling rules (tokens only, `styled()` vs `sx`, import order), the design-token source of truth, "mirror the website" directives, and the canonical commands (`pnpm verify`). This is the highest-leverage compounding artifact — it makes every future agent run start aligned.
- **Subagents** (`.claude/agents/`):
  - `section-builder` — builds one section component to spec from the handoff, consuming tokens + primitives; runs `verify` before returning.
  - `visual-qa` — renders the page, screenshots each section, compares against the reference screenshots and token spec, reports diffs.
  - `design-token-guardian` — scans for hardcoded colors/sizes/fonts that bypass the theme; fails on raw hex.
  - `lint-typecheck-fixer` — runs `verify` and auto-fixes lint/type/format issues.
- **Slash commands** (`.claude/commands/`):
  - `/build-section <name>` — scaffold + implement a section from its handoff spec, then verify.
  - `/verify` — run typecheck + lint + build (+ tests).
  - `/new-component <name>` — scaffold a styled primitive following conventions, with a test stub.

### 4b. Quality gates

- **Static:** TypeScript strict (ported `tsconfig`), ESLint with `import/order` (ported `eslint.config.mjs`), Prettier (ported `.prettierrc`).
- **`pnpm verify`** = `tsc --noEmit && eslint ./src/**/*.{ts,tsx} && vite build` — the single gate every agent must pass. Mirrors the website's lint-gated build.
- **Component tests:** Vitest + React Testing Library, focused on logic that can silently break — `WaitlistForm` validation (`emailRegex`), the enable/disable flag, and the shared submitted-state swap across both forms.
- **Visual check:** a `visual-qa` pass (headless render via Playwright or the browser tooling) that screenshots the page and diffs against `screenshots/01–05-direction-a.png` plus the token spec. This is our "eval" for a pixel-fidelity deliverable.
- **Token lint:** a small script (or the `design-token-guardian` agent) that greps `src/` for raw hex outside `theme/` and fails — enforces the tokens-only rule.

### 4c. Reusable components

- **`src/theme/tokens.ts`** — raw Direction-A values (see Appendix A) as named constants; **`src/theme/theme.ts`** — MUI `createTheme` consuming them (palette + typography + module augmentation for the extra text shades). Google Fonts (Saira Condensed, Barlow, Spline Sans Mono) loaded in `index.html`.
- **`src/styles/ComponentStyles.tsx`** — the primitives every section reuses: `AccentButton`, `DarkInput` (styled `TextField`), `SurfaceCard`, `Eyebrow`/`MonoLabel` (Spline Sans Mono labels), `SectionWrapper` (consistent section padding), `HairlineBand`.
- **`src/components/WaitlistForm.tsx`** — the shared email-capture form (hero + closing variants via a prop), built on the website's `Contact.tsx` pattern; submitted state lifted to the page so both instances confirm together.
- **`src/components/icons/CourtMarkIcon.tsx`** — the CSS court-mark recreated as an inline SVG via `createSvgIcon`.
- Each primitive is documented in `CLAUDE.md` so agents reuse rather than re-invent.

---

## 5. Phased plan

### Phase 0 — Foundation & harness *(sequential; do first)*

**Goal:** a running, verifiable app shell with tokens, primitives, and the full harness in place.

**Work:** scaffold the Vite/React/TS repo mirroring the website's layout; port the config files; build `theme/tokens.ts` + `theme.ts` and load fonts; build the `ComponentStyles` primitives + `WaitlistForm` + `CourtMarkIcon`; stand up the routing scaffold (root → empty `Landing` with eight placeholder section slots); write `CLAUDE.md`, the subagents, the slash commands; wire `pnpm verify`, Vitest, and the token-lint.

**Agents:** one `foundation` agent does the scaffold + harness (this is mostly sequential and shouldn't be parallelized); a second pass writes the agent/command definitions.

**Exit criteria:** `pnpm verify` green; app renders an empty shell with all eight section placeholders; `WaitlistForm` unit tests pass; `CLAUDE.md` documents tokens, primitives, and commands.

### Phase 1 — Section build-out *(parallel; multi-agent fan-out)*

**Goal:** all eight sections implemented to spec.

**Work:** the orchestrator spawns `section-builder` agents — one per section — batched ~3–4 at a time. Each builds a component in `src/components/sections/`, consuming tokens + primitives, following `CLAUDE.md`, and running `/verify` before handing back. Sections are independent, so they parallelize cleanly. Hero and Closing CTA both mount the shared `WaitlistForm`.

**Exit criteria:** every section component exists, renders, and passes `verify`; no raw hex (token-guardian clean).

### Phase 2 — Integration & interactions *(sequential)*

**Goal:** the composed page with working behavior.

**Work:** assemble sections into `src/pages/Landing.tsx`; lift and wire the shared `submitted` state so submitting either form confirms both; implement nav smooth-scroll anchors; finalize responsive behavior at MUI breakpoints; apply hover/active states to the accent button.

**Exit criteria:** full page scrolls and behaves per the handoff's Interactions section; responsive from mobile up; `verify` green.

### Phase 3 — Verification & polish *(parallel verification, then fixes)*

**Goal:** pixel-fidelity and quality sign-off.

**Work:** run `visual-qa` (screenshot + diff vs the five references and token spec) and `design-token-guardian` in parallel; accessibility/contrast and keyboard pass; `lint-typecheck-fixer` cleans up. Use a separate verification subagent so review is independent of the build.

**Exit criteria:** visual diffs within tolerance; a11y pass; full `verify` (typecheck + lint + build + tests) green; open content items (name, photos, logos) clearly flagged as placeholders.

---

## 6. Multi-agent orchestration

```
Phase 0  foundation agent ──────────────► harness + tokens + primitives + shell
                                                  │  (everything below depends on this)
                                                  ▼
Phase 1            ┌───────────── orchestrator fans out ─────────────┐
        section-builder ×8 (Nav, Hero, Surfaces, Proof, How-it-works,
        Features, Closing CTA, Footer) — parallel, each self-verifies
                                                  │
                                                  ▼
Phase 2                       integration agent (compose + wire state + anchors)
                                                  │
                                                  ▼
Phase 3        visual-qa  ∥  design-token-guardian   →   lint-typecheck-fixer
```

| Agent | Phase | Parallel? | Responsibility |
|-------|-------|-----------|----------------|
| `foundation` | 0 | No | Scaffold, port configs, tokens, primitives, harness |
| `section-builder` (×8) | 1 | Yes | One section each, to spec, self-verified |
| `integration` | 2 | No | Compose page, shared state, anchors, responsive |
| `visual-qa` | 3 | Yes | Screenshot + diff vs references/tokens |
| `design-token-guardian` | 3 | Yes | Enforce tokens-only |
| `lint-typecheck-fixer` | 3 | After | Final `verify` cleanup |

The dependency that matters: **nothing in Phase 1 starts until Phase 0's tokens + primitives + `CLAUDE.md` exist** — that's what lets eight agents build consistently without coordinating.

---

## 7. Target repo structure

```
surfaceplanner-poc/
├─ CLAUDE.md                    # conventions, folder map, token source, commands
├─ .claude/
│  ├─ agents/                   # section-builder, visual-qa, design-token-guardian, lint-typecheck-fixer
│  └─ commands/                 # build-section, verify, new-component
├─ eslint.config.mjs            # ported from website
├─ .prettierrc                  # ported
├─ tsconfig*.json               # ported
├─ vite.config.ts               # ported (base/URL changed)
├─ .env.development / .env.production
├─ index.html                   # + Google Fonts (Saira Condensed, Barlow, Spline Sans Mono)
├─ public/                      # hero photo + logo placeholders
└─ src/
   ├─ Main.tsx  App.tsx         # entry; Theme + CssBaseline + Router + ToastContainer
   ├─ theme/ tokens.ts theme.ts
   ├─ styles/ ComponentStyles.tsx  PageStyles.tsx
   ├─ constants/ dimension.ts validation.ts
   ├─ routing/ navigationRoutes.ts router.ts
   ├─ layout/ Root composition
   ├─ pages/ Landing.tsx
   ├─ components/
   │  ├─ sections/             # NavBar, Hero, SurfacesStrip, SocialProof, HowItWorks, Features, ClosingCta, Footer
   │  ├─ WaitlistForm.tsx
   │  └─ icons/ CourtMarkIcon.tsx
   └─ utils/
```

---

## 8. Risks, assumptions & open items

- **Product name** is finalized as **SurfacePlanner** (it was the placeholder "FieldRoute" throughout the design handoff). Defined once as a constant in `src/constants/copy.ts`, so any future change stays a one-line edit.
- **Email capture** is stubbed per scope. The website already does real client-side capture via EmailJS in `Contact.tsx`; making this live is a small swap (service/template/public key) — no backend. Flagged, not built, unless you want it.
- **Assets** — hero photo and partner logos don't exist yet; built against placeholders matching the handoff.
- **Fonts** — Saira Condensed / Barlow / Spline Sans Mono are on Google Fonts; loaded in `index.html` (note: the reference screenshots fell back to a system font, so the live HTML, not the PNGs, is the type source of truth).
- **Visual tolerance** — "pixel-perfect" is judged against the HTML/token spec; the `visual-qa` diff uses a sensible tolerance rather than exact-pixel equality.
- **Multi-page divergence** — single-route page on the website's multi-route scaffold; nav/footer are sections, nav links are anchors.

---

## Appendix A — Direction A token → theme mapping

**Palette**

| Token | Hex | Role |
|-------|-----|------|
| bg primary | `#16140f` | `background.default` |
| bg band | `#0f0d09` | strip / proof bands |
| card | `#211e16` | `background.paper`-equivalent card |
| input/inset | `#221f17` | input + inset backgrounds |
| borders | `#2c2920` / `#2f2b20` / `#3a3527` | hairlines / dividers |
| accent | `#d3e63a` | `primary.main` — buttons, accents, numbers, markers |
| text primary | `#f4efe3` | `text.primary` (on dark) |
| text secondary | `#cfc7b4` | `text.secondary` |
| text muted | `#b3ab97` | body muted |
| text tertiary | `#8a8470` / `#7c765f` / `#6a6452` | placeholder shades (module-augmented) |
| dark-on-green | `#3a3007` | text on the green CTA band |

**Typography** — Display/headings: **Saira Condensed** (600/700/800), uppercase, line-height ~.98–1.2, letter-spacing .5px. Body/UI: **Barlow** (400–700). Eyebrows/labels: **Spline Sans Mono** (400–600), uppercase, letter-spacing 1–3px. Scale: H1 62px, section H2 42–48px, card H3 23–24px, body 16–19px, label 12–13px.

**Spacing/shape** — section padding ~72–80px ×64px; card padding 32–34px; grid gaps 20–28px; form gap 10px; radius 2px (buttons/inputs/chips), 3px (cards); 1px hairline borders; no shadows on dark.

## Appendix B — Phase / exit-criteria checklist

- **Phase 0:** `verify` green · empty shell renders all 8 slots · `WaitlistForm` tests pass · `CLAUDE.md` + agents + commands committed.
- **Phase 1:** 8 section components render · each passes `verify` · token-guardian clean.
- **Phase 2:** shared submit state works across both forms · anchors smooth-scroll · responsive mobile→desktop.
- **Phase 3:** visual diff within tolerance · a11y pass · full `verify` green · placeholders flagged.
