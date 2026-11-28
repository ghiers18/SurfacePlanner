---
description: Scaffold a new reusable styled primitive following project conventions.
argument-hint: <ComponentName>
---

Add a reusable styled primitive named **$ARGUMENTS** to `src/styles/ComponentStyles.tsx`.

Requirements:
- Use `styled(...)(({ theme }) => ({ ... }))`, consuming `theme.palette.*` and `FONTS`/`RADIUS`
  from `src/theme/tokens.ts`. No raw hex.
- Export it; document its purpose in a one-line comment and in `CLAUDE.md` if broadly reused.
- Run `pnpm verify`. Prefer extending an existing primitive over duplicating one.
