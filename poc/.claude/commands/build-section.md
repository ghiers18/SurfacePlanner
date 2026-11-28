---
description: Build or refine one landing-page section to spec, then verify.
argument-hint: <SectionName> (e.g. Hero, Features, HowItWorks)
---

Build the **$ARGUMENTS** section of the SurfacePlanner landing page.

Delegate to the `section-builder` subagent with this brief:
- Section: `$ARGUMENTS`
- Spec: the matching part of `design_handoff_waitlist_landing/README.md`, exact values from
  `Waitlist Landing.dc.html`.
- Reuse theme tokens + `ComponentStyles` primitives. No raw hex.
- File: `src/components/sections/$ARGUMENTS.tsx`.
- Must pass `pnpm verify` and `pnpm test` before returning.
