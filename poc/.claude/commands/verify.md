---
description: Run the full quality gate (token-check, typecheck, lint, build) and the unit tests.
---

Run the gate and report results concisely.

```bash
pnpm verify && pnpm test
```

If anything fails, show the failing output and either fix it or delegate to the
`lint-typecheck-fixer` subagent. Do not report success unless both commands exit 0.
