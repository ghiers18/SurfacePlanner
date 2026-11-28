# Plan — Surface Dry-Out Read: Mobile Data-Layer Handoff

> Planning doc for the handoff deliverable. Pairs with `docs/surface-dry-out-read.md`
> (the verified science/math). Not yet executed — review/edit, then greenlight.

## Context

The "Surface dry-out read" feature was validated as real and computable in
`docs/surface-dry-out-read.md` (Penman/Magnus physics + manufacturer coating gates,
deep-research verified) and test-run live against a Lockport, IL address (Open-Meteo +
Census geocoder). We now want to **hand this off to the mobile app team to build**,
not implement it in this web POC.

**Decisions (from clarification):**
- **Mobile stack:** Native **iOS + Android** → write **language-agnostic contracts**
  (JSON DTOs, formula spec, pseudocode) with a **TypeScript reference implementation**
  as the canonical source of truth.
- **Where it runs:** **On-device now, backend-ready seam** — the app calls Open-Meteo +
  native geocoding directly and runs the model on-device, behind a single `DryOutGateway`
  interface so it can later swap to a backend with zero UI changes. Spec both sides.
- **Geocoding:** **Native device geocoding** (CLGeocoder / Android Geocoder) behind a
  `Geocoder` port.

**Outcome:** A self-contained handoff doc a Swift/Kotlin team can build from without
re-deriving anything, plus an executable, CI-verified reference so the spec can't ship
with a math typo.

## Deliverables

1. **`docs/mobile-handoff-surface-dry-out.md`** — the handoff document (primary).
2. **`src/lib/dryOut/model.ts`** — pure TypeScript reference implementation of the model
   (no I/O, deterministic). The native teams port from this.
3. **`src/lib/dryOut/types.ts`** — domain types / DTOs (the JSON contract, as TS types).
4. **`src/lib/dryOut/model.test.ts`** — Vitest locking the golden test vectors (worked
   example + the live Lockport run) so the reference is verified by `pnpm test`/`verify`.
5. **`src/lib/dryOut/testVectors.ts`** (or `.json`) — golden input→output vectors, shared
   by the test and embedded in the doc.

> The model lives under `src/lib/` (pure logic, no UI). It's tree-shaken out of the
> landing bundle since nothing imports it, but is type-checked, linted, and tested by the
> existing gate. Use union types + `const` objects, **not enums** (`erasableSyntaxOnly`).

## Handoff document outline (`docs/mobile-handoff-surface-dry-out.md`)

1. **Purpose & scope** — what the feature is, audience (iOS+Android), in/out of scope;
   link to `docs/surface-dry-out-read.md` for the science/derivation & sources.
2. **Architecture (ports & adapters)** — ASCII diagram + roles:
   - **Core** (pure model + types) — deterministic, no I/O, port to Swift/Kotlin.
   - **Ports** (interfaces): `Geocoder`, `WeatherProvider`, top-level `DryOutGateway`.
   - **Adapters**: `NativeGeocoder` (CLGeocoder / Android Geocoder), `OpenMeteoWeatherProvider`.
   - **Gateway seam**: `LocalDryOutGateway` (on-device) ⇄ future `HttpDryOutGateway`
     (backend) — identical DTOs; only the gateway impl changes.
3. **Domain model / DTOs** — language-agnostic JSON with examples: `Site`
   (id, label, address, lat, lon, `surfaceType`), `WeatherSnapshot`, `Forecast`
   (hourly precip for the no-rain window + daily ET₀), `DryOutInputs`, and `DryOutRead`
   (`verdict`, `dryHoursEstimate`, `dewPointC`, `vpdKpa`, per-gate booleans, `reasons[]`,
   `asOf`, `dataSource`, `confidence`).
4. **Model spec (the math)** — condensed from the research doc: `es`, `ea`, dew point,
   `Δ`, `γ`, ET₀ (Penman-Monteith), drying-time, and the coating **gate logic**
   (precipitating / rain-in-window / temp / dew-point-margin → verdict + reasons).
   Per-`surfaceType` parameters (non-porous hard court vs porous clay/field/track) called
   out as documented assumptions.
5. **Provider integration**:
   - **Open-Meteo** — exact endpoint + the validated params (current/hourly/daily fields,
     `wind_speed_unit=ms`, `precipitation_unit=mm`, `timezone=auto`, `past_days=2`,
     `forecast_days=2` to cover the 24 h no-rain-after window). No key, CORS-free,
     attribution note, rate-limit guidance.
   - **Native geocoding** — CLGeocoder / Android Geocoder usage, error/empty handling,
     cache resolved coords on the `Site`.
   - **Caching / degradation** — weather TTL (~30 min) keyed by rounded coords; on provider
     failure return `confidence: "unavailable"` + reason rather than throwing.
6. **Gateway seam (backend migration)** — `DryOutGateway.getDryOutRead(SiteRef) → DryOutRead`;
   on-device flow now; future `GET /v1/sites/{id}/dry-out` (or POST coords) returning the
   **same** `DryOutRead` JSON. Explicit "what changes / what stays" table.
7. **TypeScript reference implementation** — embedded code (mirrors `src/lib/dryOut/model.ts`),
   flagged as the source of truth to port from.
8. **Golden test vectors** — concrete inputs→expected outputs as a table (e.g.
   T=24 °C/50 % → `es`=2.984 kPa, dew point=12.9 °C; T=23.3/49 % → dew point=12.0 °C
   matching Open-Meteo; full Lockport scenario → `verdict: not_workable`, reasons
   [`precipitating`, `rain_forecast_in_window`]). Each platform verifies its port against these.
9. **Open questions / assumptions** — carried from the research doc: residual water-film
   depth (largest unsourced input), the 3 °C dew-point margin citation, porous-surface
   infiltration corrections, no-rain window length.
10. **References** — `docs/surface-dry-out-read.md` + primary sources.

## Reference implementation notes (`src/lib/dryOut/`)

- `model.ts` pure functions: `saturationVaporPressure(tC)`, `actualVaporPressure(es, rhPct)`,
  `dewPoint(tC, rhPct)`, `svpSlope(tC, es)`, `psychrometricConstant(pKpa)`,
  `referenceEt0(inputs)`, `dryingHours(filmMm, ratePerHr)`, and `evaluateDryOut(inputs) → DryOutRead`.
- Verdict union: `"workable" | "marginal" | "not_workable" | "unknown"`; reasons as a
  `const` string-union list. Surface params as a `const` record keyed by `surfaceType`.
- No `fetch` in `model.ts` — provider/gateway code is described in the doc as pseudocode
  only (the web POC doesn't ship adapters).

## Verification

- `pnpm test` — `model.test.ts` passes; golden vectors match (dew point 12.0 °C for the
  Lockport inputs is the key cross-check against Open-Meteo's independent value).
- `pnpm verify` — token-check + typecheck + lint + build stay green (new pure module is
  tree-shaken from the bundle; no hex, no enums).
- Manual: re-run the Open-Meteo call from the doc's "Provider integration" section for the
  Lockport coords and confirm the documented params still return the consumed fields.
- Doc review: confirm a reader with only Swift/Kotlin could implement the model from the
  spec + vectors without opening the research doc.

## Out of scope

- No web UI / route / hook (this is a mobile handoff; pivoted away from a web data layer).
- No live geocoding adapter or backend endpoint code — specified as contracts only.
- No new runtime dependencies in this repo.
