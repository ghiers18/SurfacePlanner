# SurfacePlanner POC — Agent Guide

A high-fidelity **waitlist landing page** (Direction A — dark hi-vis industrial, optic-green
accent). Single long-scroll page. Architecture and conventions mirror the `code/website` project.

## Stack

- **Vite + React 19 + TypeScript (strict)**, package manager **pnpm**
- **MUI v9** (`@mui/material`) styled with **Emotion** via `styled()` + `sx`; brand mark is a custom inline SVG (no icon library)
- **TanStack React Router** (single index route → `Landing`)
- **EmailJS** (`@emailjs/browser`) is the production email path — see "Email" below
- **react-toastify** for messaging
- ESLint (flat) + Prettier; **Vitest** + React Testing Library

## Commands (always run before handing work back)

```bash
pnpm verify     # token-check → typecheck → lint → build  (the gate)
pnpm test       # Vitest unit tests
```

`verify` must be green and `test` must pass. `pnpm dev` runs the app on :3007.

## Folder map

```
src/theme/         tokens.ts (raw values, SINGLE SOURCE OF TRUTH) + theme.ts (MUI theme)
src/styles/        ComponentStyles.tsx — reusable styled primitives
src/constants/     copy.ts (product name), validation.ts (emailRegex), dimension.ts
src/routing/       navigationRoutes.ts (SECTION_IDS) + router.ts
src/pages/         Root.tsx (layout + Outlet), Landing.tsx (composes sections)
src/components/sections/   one component per page section
src/components/    WaitlistForm.tsx (shared), icons/BrandMarkIcon.tsx
```

## Non-negotiable conventions

1. **No raw hex / colors / fonts in components.** Consume `theme.palette.*` / `theme.typography.*`
   (or import `COLORS`/`FONTS` from `src/theme/tokens.ts`). `pnpm check:tokens` enforces this.
2. **Two styling layers:** reusable look → add a styled primitive in `ComponentStyles.tsx`;
   layout / one-offs → `sx` prop with theme callbacks `(theme) => theme.palette...`.
3. **Reuse primitives** (`AccentButton`, `DarkInput`, `SurfaceCard`, `Eyebrow`, `MonoLabel`,
   `SectionWrapper`) — don't re-create styled buttons/inputs per section.
4. **TypeScript strict**, no unused locals/params. Imports grouped & ordered (`import/order`).
5. **Both waitlist forms share one `submitted` state** lifted to `Landing.tsx`.

## Design source of truth

`design_handoff_waitlist_landing/` — `Waitlist Landing.dc.html` is authoritative for **type**;
`screenshots/0[1-5]-direction-a.png` are visual references (note: PNGs used a fallback font, so
trust the HTML for typography). Direction-A tokens are mapped in `IMPLEMENTATION_PLAN.md` (Appendix A).

## Email (scope)

POC: client-side validated, swaps to a confirmation, **no backend**. To go live, send via EmailJS
inside `WaitlistForm.handleSubmit` — identical pattern to `code/website` `src/pages/Contact.tsx`.

## Product name

The product is **SurfacePlanner** (the handoff used a placeholder, `FieldRoute`). It is defined
once in `src/constants/copy.ts` (`PRODUCT_NAME`). Never hardcode the name in components.
