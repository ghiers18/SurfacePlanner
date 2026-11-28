# Surface Dry-Out Read — Mobile Data-Layer Handoff

> **Audience.** The native **iOS (Swift)** and **Android (Kotlin)** teams building the
> "Surface dry-out read" feature. This document is self-contained: you can build the
> feature from this file alone, without re-deriving the science or reading the
> TypeScript. The TypeScript under `src/lib/dryOut/` is the canonical reference
> implementation you port from — but every shape, formula, constant, and golden number
> you need is embedded here.
>
> **The science** (derivations, citations, confidence levels) lives in
> [`docs/surface-dry-out-read.md`](./surface-dry-out-read.md). This handoff links to it
> rather than re-deriving; section references like "research §2.2" point there.

---

## 1. Purpose & scope

The **Surface dry-out read** is a best-guess call on whether a court or field has dried
out enough to work (resurface/coat) after rain. Rain stopping is *not* the same as the
surface being ready: the residual water film must evaporate, **and** conditions must sit
inside the manufacturer's coating envelope (warm enough, not too hot, above the dew
point, no rain imminent). The feature answers both halves and returns a single
`DryOutRead` DTO: a `verdict` (`workable` / `marginal` / `not_workable` / `unknown`), an
estimated dry-time, the headline humidity numbers, a per-gate checklist, and
machine-readable `reasons`.

**In scope (this doc):**

- The language-agnostic JSON DTO contract (§3).
- The full math the native core must reproduce (§4), incl. tunable gate constants.
- Provider integration: Open-Meteo + native geocoding (§5).
- The on-device-now / backend-later gateway seam (§6).
- The TypeScript reference implementation to port from (§7).
- Golden test vectors every port must reproduce (§8).

**Out of scope:**

- UI / visual design (this is the data layer only).
- A live geocoding adapter or backend endpoint *implementation* — specified as
  contracts/pseudocode only.
- Re-deriving or re-verifying the physics — see the research doc.

> **One-line mental model.** `verdict = gate(weather, forecast) ⊕ dryTime(weather,
> surface)`. The drying half estimates *when* the film is gone; the gate half checks
> *whether you may legally/safely coat*. Both must agree before you get `workable`.

---

## 2. Architecture (ports & adapters)

The feature is a **hexagonal (ports & adapters)** design. The **Core** is pure,
deterministic, and ports 1:1 to Swift/Kotlin. Everything that touches the network or the
OS lives behind a **port** (an interface) with a concrete **adapter**.

```text
            ┌──────────────────────────────────────────────────────────┐
            │                        DryOutGateway  (port)             │
            │            getDryOutRead(SiteRef) → DryOutRead           │
            └──────────────────────────────────────────────────────────┘
                        ▲                                   ▲
        on-device NOW   │                                   │  FUTURE (backend)
        ┌───────────────┴────────────────┐        ┌─────────┴───────────────┐
        │     LocalDryOutGateway         │        │     HttpDryOutGateway    │
        │  (runs Core + adapters here)   │        │  GET /v1/sites/{id}/...  │
        └───────────────┬────────────────┘        └──────────────────────────┘
                        │                            (returns the SAME DryOutRead JSON)
       ┌────────────────┼───────────────────────────┐
       ▼                ▼                            ▼
┌─────────────┐  ┌────────────────────┐   ┌───────────────────────────┐
│  Geocoder   │  │  WeatherProvider   │   │   Core (pure model)       │
│  (port)     │  │  (port)            │   │   evaluateDryOut(inputs)  │
├─────────────┤  ├────────────────────┤   │   + closed-form formulas  │
│NativeGeocoder│ │OpenMeteoWeather    │   │   NO I/O, deterministic   │
│ CLGeocoder / │ │Provider            │   │   port 1:1 to Swift/Kotlin│
│ Android      │ │ (api.open-meteo)   │   └───────────────────────────┘
│ Geocoder     │ └────────────────────┘
└─────────────┘
```

**Roles:**

| Layer | Component | Responsibility |
| --- | --- | --- |
| **Core** | `evaluateDryOut(inputs) → DryOutRead` + the closed-form formulas | Pure math + gate/verdict logic. Deterministic, no I/O, no clock. Ported 1:1. This is `src/lib/dryOut/model.ts`. |
| **Port** | `Geocoder` | `address → (lat, lon)`. |
| **Port** | `WeatherProvider` | `(lat, lon) → WeatherSnapshot + Forecast`. |
| **Port** | `DryOutGateway` | Top-level: `SiteRef → DryOutRead`. The single seam the UI depends on. |
| **Adapter** | `NativeGeocoder` | `CLGeocoder` (iOS) / `android.location.Geocoder` (Android). |
| **Adapter** | `OpenMeteoWeatherProvider` | Calls Open-Meteo, normalizes to the model's units (§5). |
| **Gateway impl** | `LocalDryOutGateway` | **Now:** geocode → fetch weather → run Core on-device. |
| **Gateway impl** | `HttpDryOutGateway` | **Future:** one HTTP GET that returns the identical `DryOutRead`. |

The UI only ever sees `DryOutGateway` and `DryOutRead`. Swapping `LocalDryOutGateway` for
`HttpDryOutGateway` is a one-line DI change with **zero** DTO or UI changes (§6).

---

## 3. Domain model / DTOs (the JSON contract)

These are the wire shapes. They mirror `src/lib/dryOut/types.ts` (the source of truth).
Conventions across **all** DTOs:

- **Units are in the field names** (`tempC`, `windMs`, `pressureKpa`, `vpdKpa`,
  `radiationMJ`, `precipNowMm`). A porter never guesses units.
- **No date objects.** `asOf` and `ForecastHour.time` are **ISO-8601 strings**
  (e.g. `"2026-06-21T14:00:00Z"`). Parse to a platform date only inside the core's
  window check.
- **No enums on the wire** — string unions (`"hard" | "clay" | ...`). On Swift/Kotlin
  you may model these as enums internally, but decode/encode them as the exact strings.

### 3.1 `SurfaceType`

```ts
type SurfaceType = "hard" | "clay" | "field" | "track";
```

Only the **non-porous vs porous** distinction matters to the model: `hard` is non-porous
(the model's good case); `clay`, `field`, `track` are **porous** (water infiltrates, so
the first-order film model is invalid — research §2.4).

### 3.2 `Site`

`lat`/`lon` are **optional** so a Site can exist before geocoding resolves it. The
`NativeGeocoder` fills them in and the app caches them back onto the Site (§5).

```ts
interface Site {
  id: string;
  label: string;
  address: string;
  lat?: number;
  lon?: number;
  surfaceType: SurfaceType;
}
```

```json
{
  "id": "court-lockport-01",
  "label": "Lockport HS — Court 1",
  "address": "1323 E 7th St, Lockport, IL 60441",
  "lat": 41.5895,
  "lon": -88.0498,
  "surfaceType": "hard"
}
```

### 3.3 `WeatherSnapshot` — "now" conditions, already normalized

The **adapter's** job to produce. The pure model never touches an API.

```ts
interface WeatherSnapshot {
  tempC: number;        // air temp @2m, °C
  rhPct: number;        // relative humidity, % (must be in (0,100] or read degrades to unknown)
  windMs: number;       // wind @2m, m/s (adapter scales 10m → 2m if needed)
  pressureKpa: number;  // surface pressure, kPa (~101.3 at sea level)
  precipNowMm: number;  // precip observed right now, mm (>0 ⇒ actively raining)
  radiationMJ: number;  // NET radiation Rn driving evaporation, MJ·m⁻²·d⁻¹
  asOf: string;         // ISO-8601 observation time
}
```

```json
{
  "tempC": 24,
  "rhPct": 50,
  "windMs": 2.8,
  "pressureKpa": 101.3,
  "precipNowMm": 0,
  "radiationMJ": 14,
  "asOf": "2026-06-21T14:00:00Z"
}
```

> **Adapter responsibility — `radiationMJ` is Rn, not raw shortwave.** Penman-Monteith
> needs *net* radiation Rn (MJ·m⁻²·d⁻¹). Most weather APIs (Open-Meteo included) report
> **shortwave** radiation. Converting/estimating Rn from shortwave is the **adapter's**
> job — the model consumes whatever Rn it is handed (§5).

### 3.4 `ForecastHour` and `Forecast` — the no-rain window

```ts
interface ForecastHour {
  time: string;     // ISO-8601 start of the hour
  precipMm: number; // forecast precip for that hour, mm
}

interface Forecast {
  noRainWindowHours: number;   // how far ahead the no-rain check looks (e.g. 24)
  hourly: ForecastHour[];      // hourly precip buckets covering ≥ noRainWindowHours
  dailyEt0Mm?: number;         // OPTIONAL provider daily ET₀ — NOT consumed by the model
}
```

```json
{
  "noRainWindowHours": 24,
  "hourly": [
    { "time": "2026-06-21T15:00:00Z", "precipMm": 0 },
    { "time": "2026-06-21T16:00:00Z", "precipMm": 0.8 }
  ]
}
```

> **`Forecast.dailyEt0Mm` is NOT consumed by the model.** The model computes its own ET₀
> from the snapshot. `dailyEt0Mm` is only a cross-check/fallback hint a provider may
> supply; you can omit it.

### 3.5 `DryOutInputs` — what `evaluateDryOut` takes

```ts
type DataSource = "live" | "cached" | "manual" | "unavailable";

interface DryOutInputs {
  surfaceType: SurfaceType;
  weather: WeatherSnapshot;
  forecast: Forecast;
  residualFilmMm?: number;   // override the per-surface default film depth, mm
  dataSource?: DataSource;   // provenance; drives the confidence downgrade. Defaults "live".
}
```

### 3.6 `DryOutRead` — the result (the headline DTO)

```ts
type DryOutVerdict   = "workable" | "marginal" | "not_workable" | "unknown";
type DryOutConfidence = "high" | "medium" | "low" | "unavailable";

type DryOutReason =
  | "precipitating"            // raining right now (precipNowMm > 0)
  | "rain_forecast_in_window"  // rain expected inside the no-rain window
  | "too_cold"                 // below the 10 °C / 50 °F minimum
  | "too_hot"                  // at/above the 60 °C / 140 °F maximum
  | "dew_point_margin"         // surface not ≥ 3 °C above dew point
  | "surface_wet"              // still drying: dry-time exceeds the ~2 h horizon
  | "porous_surface"           // porous; film model under-reads true dryness
  | "data_unavailable";        // inputs missing/invalid → verdict "unknown"

interface DryOutRead {
  verdict: DryOutVerdict;
  dryHoursEstimate: number | null;  // hours until film evaporates; NULL when not estimable
  dewPointC: number;
  vpdKpa: number;

  // Per-gate booleans (the coating-envelope checklist for the UI):
  notPrecipitating: boolean;  // no active precip now
  noRainInWindow: boolean;    // no rain forecast in window
  tempOk: boolean;            // air temp within [10, 60) °C
  dewPointOk: boolean;        // surface ≥ 3 °C above dew point
  surfaceDry: boolean;        // dries within the ~2 h horizon (ALWAYS false for porous)

  reasons: DryOutReason[];
  asOf: string;               // mirrors the weather snapshot timestamp, ISO-8601
  dataSource: DataSource;
  confidence: DryOutConfidence;
}
```

```json
{
  "verdict": "workable",
  "dryHoursEstimate": 1.4,
  "dewPointC": 12.94,
  "vpdKpa": 1.492,
  "notPrecipitating": true,
  "noRainInWindow": true,
  "tempOk": true,
  "dewPointOk": true,
  "surfaceDry": true,
  "reasons": [],
  "asOf": "2026-06-21T14:00:00Z",
  "dataSource": "live",
  "confidence": "high"
}
```

> **CRITICAL — `dryHoursEstimate` is `number | null`, not always a number.** It is
> **`null`** for **porous** surfaces (the first-order film model is physically invalid
> for them — research §2.4) and for **no-evaporation** conditions (rate ≤ 0, so the film
> would never dry). Your Swift/Kotlin port **must model this as an optional/nullable**
> (`Double?` / `Double?`) and **must handle the null branch** in the UI (show "not
> estimable", not `0.0` or a crash). It is advisory only — the `verdict` already weighs
> it.

---

## 4. Model spec (the math)

All formulas are condensed from research §2.2 (verified against FAO-56). The native core
must reproduce these **1:1** and pass the §8 golden vectors. Do not "improve" the math.

### 4.1 Closed-form atmospheric formulas

```text
Saturation vapor pressure (Magnus/Tetens, FAO-56 Eq. 11):
  es(T)  = 0.6108 · exp( 17.27·T / (T + 237.3) )            [kPa]

Actual vapor pressure from RH:
  ea     = (RH/100) · es(T)                                 [kPa]

Vapor pressure deficit:
  vpd    = es − ea                                          [kPa]

Dew point (inverted Magnus, FAO-56 §3):
  α      = ln(RH/100) + 17.27·T / (237.3 + T)
  Tdew   = 237.3·α / (17.27 − α)                            [°C]

Slope of the SVP curve (FAO-56 Eq. 13):
  Δ      = 4098 · es / (T + 237.3)²                         [kPa/°C]

Psychrometric constant (FAO-56 Eq. 8):
  γ      = 0.665e-3 · P                                     [kPa/°C]   (P in kPa)
```

> Use natural log (`ln`) for `α`. Use the **exact** constants `17.27`, `237.3`, `4098`,
> `0.6108`, `0.665e-3` — they are guarded by the golden vectors (a `17.27 → 17.2` typo
> shifts the Lockport dew point off `12.0 °C` and the test catches it).

### 4.2 Reference ET₀ → drying rate → drying time

```text
FAO-56 reference evapotranspiration (G ≈ 0 over a day):
                0.408·Δ·Rn + γ·(900/(T+273))·u₂·vpd
  ET₀ =  ─────────────────────────────────────────────       [mm/day]
                   Δ + γ·(1 + 0.34·u₂)

Open-water hourly daytime rate:
  ratePerHr = (ET₀ · OPEN_WATER_FACTOR) / DAYLIGHT_HOURS      [mm/hr]
            = (ET₀ · 1.2) / 10                                (research §5 Step 4)

First-order drying time:
  if ratePerHr ≤ 0 → +Infinity  (treated as "never dries")
  else             → filmMm / ratePerHr                       [hr]
```

`OPEN_WATER_FACTOR = 1.2` (open water ≈1.2× reference), `DAYLIGHT_HOURS = 10`
(evaporation concentrated over ~10 sun-hours).

### 4.3 Gate constants (GATE) — all tunable

These are named constants in `model.ts`. **Every value is tunable**; list them in your
config so product can adjust without a math change.

| Constant | Value | Meaning |
| --- | --- | --- |
| `GATE.minTempC` | `10` | Min air temp to coat (≥ 50 °F). |
| `GATE.maxTempC` | `60` | Max surface temp (< 140 °F). |
| `GATE.dewPointMarginC` | `3` | Surface must be ≥ this many °C above dew point (ISO 8502-4 / SSPC practice). |
| `GATE.precipThresholdMm` | `0` | Precip **strictly above** this counts as rain (0 ⇒ block on any observed/forecast precip). |
| `GATE.dryWithinHours` | `2` | A non-porous surface drying within this horizon reads as `workable` (research §5: touch-dry within ~1–2 h → "GO"). |

### 4.4 Per-surface parameters (SURFACE_PARAMS)

| `surfaceType` | `defaultResidualFilmMm` | `porous` |
| --- | --- | --- |
| `hard` | `1.0` | `false` |
| `clay` | `2.0` | `true` |
| `field` | `2.0` | `true` |
| `track` | `1.5` | `true` |

> ⚠️ **The residual film depths (1.0 hard / 2.0 clay,field / 1.5 track) are
> ILLUSTRATIVE / UNSOURCED** — they are the model's single biggest input gap (research
> open question #4). `1.0 mm` is the doc's own worked-example "general wetness" value for
> a non-porous court; porous surfaces are seeded higher because they hold more
> standing/pore water. **Replace with measured values before relying on absolute
> dry-times.** A caller who measured a real film depth passes `residualFilmMm` to
> override.

### 4.5 Gate → verdict → reasons logic

Compute the four gate booleans plus the dry-out check, then derive the verdict:

```text
notPrecipitating = precipNowMm ≤ precipThresholdMm        (0)
noRainInWindow   = NOT rainExpectedInWindow(forecast, asOf)   (§5 timestamp rule)
tempOk           = minTempC ≤ tempC < maxTempC            (10 ≤ T < 60)
dewPointOk       = (tempC − dewPointC) ≥ dewPointMarginC  (≥ 3)
surfaceDry       = (NOT porous) AND finite(rawDryHours) AND rawDryHours ≤ dryWithinHours

reasons (in this order):
  + "precipitating"            if NOT notPrecipitating
  + "rain_forecast_in_window"  if NOT noRainInWindow
  + "too_cold"  / "too_hot"    if NOT tempOk   (too_cold if tempC < minTempC, else too_hot)
  + "dew_point_margin"         if NOT dewPointOk
  + "porous_surface"           if porous
  + "surface_wet"              else if NOT surfaceDry      (non-porous only)

hardBlocked = NOT notPrecipitating OR NOT noRainInWindow OR NOT tempOk OR NOT dewPointOk

verdict:
  if hardBlocked          → "not_workable"
  else if porous          → "marginal"          (can't trust dryness)
  else if surfaceDry      → "workable"
  else                    → "marginal"          (non-porous, still drying past horizon)
```

**Verdict semantics in one paragraph (the §-required summary):** `workable` requires a
**non-porous** surface whose estimated dry-time is **≤ the tunable horizon**
(`GATE.dryWithinHours = 2 h`) **AND** all coating gates pass. If the gates pass but it is
still drying past the horizon, **OR** the surface is porous, the verdict is `marginal`.
**Any** hard gate failing (rain now, rain forecast in window, too cold, too hot,
dew-point margin) → `not_workable`. Bad or unavailable data → `unknown`.

### 4.6 Degraded-input guard (→ `unknown`)

Before any math, the model short-circuits to `unknown` when data is unusable:

```text
if dataSource == "unavailable"  OR  weather is missing  OR  NOT isFiniteWeather(weather):
    return { verdict: "unknown", dryHoursEstimate: null, dewPointC: 0, vpdKpa: 0,
             all gate booleans false, reasons: ["data_unavailable"],
             asOf: weather?.asOf ?? "", dataSource: "unavailable", confidence: "unavailable" }
```

`isFiniteWeather` rejects any NaN/Infinity field **and requires `rhPct` in `(0, 100]`**.
RH ≤ 0 would make `ln(RH/100)` in the dew-point formula diverge, so it is treated as
unusable input → the read degrades to `unknown`.

### 4.7 Confidence ladder

```text
unavailable data                       → "unavailable"
porous  + cached                       → "low"
porous  + live/manual                  → "medium"
non-porous + cached                    → "medium"
non-porous + live/manual               → "high"
```

Porous surfaces cap at `medium` (the film model under-reads dryness). Cached data drops
one notch.

### 4.8 Documented Phase-1 simplifications (state these as explicit assumptions)

The implementation deliberately simplifies. Carry these as **assumptions** when you port:

1. **Only the instantaneous `≥ 10 °C` is checked.** The manufacturers' "**and rising**"
   trend and SportMaster's "**≥ 24 h after**" are **NOT** modeled (research §3). Phase 1
   gates on the single current temperature only.
2. **The "clean surface" gate is a human pre-check, not computed.** Manufacturers require
   a *clean and dry* surface; cleanliness is a crew judgment, not in the model.
3. **Porous surfaces are flagged + capped-confidence + forced `marginal`, but the drying
   MATH is not infiltration-corrected.** We do not publish a dry-time for them
   (`null`); we do **not** apply a pore-moisture correction.
4. **Residual film depth is ILLUSTRATIVE / UNSOURCED** (§4.4) — the model's biggest input
   gap (research open question #4).
5. **`rhPct` must be in `(0, 100]`** or the read degrades to `unknown` (§4.6).

---

## 5. Provider integration

### 5.1 Open-Meteo (weather)

**No API key. CORS-free. Free for non-commercial use — attribution required** ("Weather
data by Open-Meteo.com"). Be polite on rate limits (cache; see §5.3). Endpoint and the
validated params:

```text
GET https://api.open-meteo.com/v1/forecast
  ?latitude={lat}
  &longitude={lon}
  &current=temperature_2m,relative_humidity_2m,wind_speed_10m,
           surface_pressure,precipitation,shortwave_radiation
  &hourly=precipitation,shortwave_radiation
  &daily=et0_fao_evapotranspiration,shortwave_radiation_sum
  &wind_speed_unit=ms
  &precipitation_unit=mm
  &timezone=auto
  &past_days=2
  &forecast_days=2
```

**Why these params:**

- `wind_speed_unit=ms`, `precipitation_unit=mm` — match the model's units directly.
- `timezone=auto` — local timestamps for the site.
- `past_days=2` — Open-Meteo returns recent **past** buckets so "now" has context. This
  is exactly why the no-rain window is filtered by **timestamp**, not index (§5.4).
- `forecast_days=2` — covers the ≤ 24 h no-rain-after window.

> **Field names not re-tested this pass.** The params above match Open-Meteo's documented
> field IDs, but they were **not** re-run against the live API in this handoff pass (the
> original plan flagged a manual re-check). Re-confirm `shortwave_radiation_sum`,
> `et0_fao_evapotranspiration`, and the `current.*` names still return the consumed fields
> before shipping the adapter.

**Adapter normalization (port responsibility).** Map the Open-Meteo response onto
`WeatherSnapshot` / `Forecast`. Mind the units — **two fields need conversion** (wind and
pressure), and one needs a model (radiation):

| Open-Meteo response field | → DTO field | Unit / conversion |
| --- | --- | --- |
| `current.temperature_2m` | `weather.tempC` | °C — direct |
| `current.relative_humidity_2m` | `weather.rhPct` | % (0–100) — direct |
| `current.wind_speed_10m` | `weather.windMs` | m/s **at 10 m** → scale to 2 m (below) |
| `current.surface_pressure` | `weather.pressureKpa` | **hPa → kPa: divide by 10** (1013 hPa = 101.3 kPa) |
| `current.precipitation` | `weather.precipNowMm` | mm — direct |
| `daily.shortwave_radiation_sum` | `weather.radiationMJ` | MJ·m⁻²·d⁻¹ **→ Rn** (below) |
| `current.time` | `weather.asOf` | ISO-8601 string — direct |
| `hourly.time` / `hourly.precipitation` | `forecast.hourly[].time` / `.precipMm` | ISO string / mm — direct |
| `daily.et0_fao_evapotranspiration` | `forecast.dailyEt0Mm` | mm/day — **NOT consumed** by the model (§3.4); optional cross-check only |

- **Wind (10 m → 2 m).** Request `wind_speed_unit=ms` (so the value is already m/s), **then**
  scale the 10 m wind down to the model's 2 m reference:
  `u₂ = u₁₀ · 4.87 / ln(67.8·10 − 5.42) ≈ u₁₀ · 0.75` (research §5). The two steps compose —
  unit first, height second.
- **Shortwave → net radiation Rn.** The model's `radiationMJ` is **net** radiation `Rn`
  (MJ·m⁻²·d⁻¹); Open-Meteo gives **incoming shortwave** `Rs`. First-order FAO-56 estimate
  (net shortwave, reference-surface albedo α = 0.23):
  `Rn ≈ (1 − 0.23) · Rs = 0.77 · Rs`, using the **daily** `shortwave_radiation_sum` (already
  MJ·m⁻²·d⁻¹). This **ignores net longwave** `Rnl` (a clear-sky over-estimate of
  ~1–3 MJ·m⁻²·d⁻¹); for tighter numbers subtract the FAO-56 ch.3 `Rnl` term (Eqs. 38–39).
  **Phase-1 stopgap:** ship `Rn ≈ 0.77 · Rs` and flag radiation as the model's coarsest
  input. (If you only have hourly `shortwave_radiation` in W·m⁻², integrate over the day:
  `MJ·m⁻²·d⁻¹ = Σ (W·m⁻² · 3600) / 1e6`.)

### 5.2 Native geocoding

Behind the `Geocoder` port. Adapters:

- **iOS:** `CLGeocoder.geocodeAddressString(_:)`.
- **Android:** `android.location.Geocoder.getFromLocationName(...)` (use the async
  callback API on Android 13+).

Contract:

- Return the **first** result's `(lat, lon)`.
- **Empty result** (address not found) → return a typed "not found", do **not** throw a
  generic error; the caller surfaces it as a degraded read.
- **Geocoder error / offline** → propagate as a typed failure; the gateway maps it to a
  `confidence: "unavailable"` read (§5.3).
- **Cache resolved coords back onto the `Site`** (`Site.lat`/`Site.lon`) so a site is
  geocoded once, not on every read.

### 5.3 Caching & degradation

- **Weather TTL ≈ 30 min**, keyed by **rounded coords** (round lat/lon to ~3 decimals so
  nearby sites share a cache entry). A cache hit serves `dataSource: "cached"` (which
  downgrades confidence one notch — §4.7).
- **On provider failure, never throw out of the gateway.** Return a `DryOutRead` with
  `confidence: "unavailable"` (verdict `unknown`, reason `data_unavailable`) — either by
  passing `dataSource: "unavailable"` into `evaluateDryOut`, or by letting the
  degraded-input guard catch missing/invalid weather (§4.6).

### 5.4 The no-rain window is filtered by **TIMESTAMP**, not an index slice

> **CRITICAL — do not index-slice the forecast.** Because `past_days=2` makes Open-Meteo
> return **past** hourly buckets, a blind `hourly[0..noRainWindowHours]` slice would read
> *past* rain as *forecast* rain. The model filters by timestamp against the snapshot's
> `asOf`:
>
> ```text
> A bucket counts as "rain in the window"  iff
>     asOf <= bucket.time  <  asOf + noRainWindowHours·hours
>   AND
>     bucket.precipMm > GATE.precipThresholdMm   (0)
> ```
>
> Parse `asOf` and each `bucket.time` as instants and compare. Only if `asOf` is
> **unparseable** does the model fall back to an index slice
> (`hourly.slice(0, windowHours)`) assuming hourly cadence from "now". Reproduce this
> timestamp-window contract exactly — it is asserted by the §8 scenarios (rain at +30 h
> must **not** block; rain at +1 h must block). `Date.parse` of a fixed ISO string is
> deterministic; **no wall clock is read** anywhere in the model.

---

## 6. Gateway seam (backend migration)

A single interface insulates the UI from *where* the read is computed:

```text
interface DryOutGateway {
  getDryOutRead(site: SiteRef): DryOutRead    // SiteRef = a Site id or {lat, lon, surfaceType}
}
```

**Now — `LocalDryOutGateway` (on-device):**

```text
getDryOutRead(site):
  coords   = site.lat/lon  OR  Geocoder.geocode(site.address)   // cache back onto Site
  (weather, forecast) = WeatherProvider.fetch(coords)            // Open-Meteo, with cache/TTL
  inputs   = { surfaceType: site.surfaceType, weather, forecast, dataSource }
  return evaluateDryOut(inputs)                                  // pure Core, on-device
  // on any provider/geocoder failure → return a degraded DryOutRead (confidence "unavailable")
```

**Future — `HttpDryOutGateway` (backend):**

```text
getDryOutRead(site):
  return GET /v1/sites/{id}/dry-out   →   DryOutRead   (the SAME JSON)
```

The backend runs the *same* Core and returns the *same* `DryOutRead` shape. The UI does
not change.

**What changes / what stays:**

| | On-device now (`LocalDryOutGateway`) | Backend later (`HttpDryOutGateway`) |
| --- | --- | --- |
| `DryOutRead` DTO | identical | **identical** (stays) |
| `DryOutGateway` interface | identical | **identical** (stays) |
| UI / view models | unchanged | **unchanged** (stays) |
| Who runs the Core math | on the device | on the server (changes) |
| Who calls Open-Meteo + geocoder | the device | the server (changes) |
| Caching/TTL | on-device cache | server-side (changes) |
| API key / auth | none | likely an auth token (changes) |

---

## 7. TypeScript reference implementation

This is the **source of truth to port from**. It mirrors
[`src/lib/dryOut/model.ts`](../src/lib/dryOut/model.ts), which stays canonical and is
CI-verified against the §8 vectors. Port the formulas and the `evaluateDryOut` control
flow **1:1**; verify your port against §8 before trusting it. (TypeScript syntax notes
for non-TS readers: `?.` is null-safe access, `??` is "use the right side if the left is
null/undefined", `x as const` just freezes a literal, `number | null` is a nullable
number.)

```ts
// Closed-form atmospheric formulas (FAO-56 / Magnus). Research §2.2.

export function saturationVaporPressure(tC: number): number {
  return 0.6108 * Math.exp((17.27 * tC) / (tC + 237.3));
}

export function actualVaporPressure(es: number, rhPct: number): number {
  return (rhPct / 100) * es;
}

export function dewPoint(tC: number, rhPct: number): number {
  const alpha = Math.log(rhPct / 100) + (17.27 * tC) / (237.3 + tC);
  return (237.3 * alpha) / (17.27 - alpha);
}

export function svpSlope(tC: number, es: number): number {
  return (4098 * es) / (tC + 237.3) ** 2;
}

export function psychrometricConstant(pKpa: number): number {
  return 0.665e-3 * pKpa;
}

// Reference ET₀ → drying rate. Research §2.1 / §6.

export function referenceEt0(inputs: {
  tC: number; rhPct: number; windMs: number; rnMJ: number; pressureKpa: number;
}): number {
  const { tC, rhPct, windMs, rnMJ, pressureKpa } = inputs;
  const es = saturationVaporPressure(tC);
  const ea = actualVaporPressure(es, rhPct);
  const vpd = es - ea;
  const delta = svpSlope(tC, es);
  const gamma = psychrometricConstant(pressureKpa);

  const numerator = 0.408 * delta * rnMJ + gamma * (900 / (tC + 273)) * windMs * vpd;
  const denominator = delta + gamma * (1 + 0.34 * windMs);
  return numerator / denominator;
}

const OPEN_WATER_FACTOR = 1.2;
const DAYLIGHT_HOURS = 10;

export function openWaterRatePerHr(et0: number): number {
  return (et0 * OPEN_WATER_FACTOR) / DAYLIGHT_HOURS;
}

export function dryingHours(filmMm: number, ratePerHr: number): number {
  if (ratePerHr <= 0) return Number.POSITIVE_INFINITY; // never dries
  return filmMm / ratePerHr;
}

// Surface params (porous flips the first-order-model caveat, research §2.4).
const SURFACE_PARAMS = {
  hard:  { defaultResidualFilmMm: 1.0, porous: false },
  clay:  { defaultResidualFilmMm: 2.0, porous: true },
  field: { defaultResidualFilmMm: 2.0, porous: true },
  track: { defaultResidualFilmMm: 1.5, porous: true },
} as const;

// Coating gate thresholds (manufacturer specs + coatings practice). Research §3.
const GATE = {
  minTempC: 10,
  maxTempC: 60,
  dewPointMarginC: 3,
  precipThresholdMm: 0,
  dryWithinHours: 2,
} as const;

// Top-level entry point.
export function evaluateDryOut(inputs: DryOutInputs): DryOutRead {
  const { surfaceType, weather, forecast } = inputs;
  const dataSource = inputs.dataSource ?? "live";
  const params = SURFACE_PARAMS[surfaceType];

  // Degraded-input guard → "unknown".
  if (dataSource === "unavailable" || !weather || !isFiniteWeather(weather)) {
    return {
      verdict: "unknown",
      dryHoursEstimate: null,
      dewPointC: 0,
      vpdKpa: 0,
      notPrecipitating: false,
      noRainInWindow: false,
      tempOk: false,
      dewPointOk: false,
      surfaceDry: false,
      reasons: ["data_unavailable"],
      asOf: weather?.asOf ?? "",
      dataSource: "unavailable",
      confidence: "unavailable",
    };
  }

  // Physics.
  const es = saturationVaporPressure(weather.tempC);
  const ea = actualVaporPressure(es, weather.rhPct);
  const vpdKpa = es - ea;
  const dewPointC = dewPoint(weather.tempC, weather.rhPct);

  const et0 = referenceEt0({
    tC: weather.tempC, rhPct: weather.rhPct, windMs: weather.windMs,
    rnMJ: weather.radiationMJ, pressureKpa: weather.pressureKpa,
  });
  const ratePerHr = openWaterRatePerHr(et0);
  const filmMm = inputs.residualFilmMm ?? params.defaultResidualFilmMm;
  const rawDryHours = dryingHours(filmMm, ratePerHr);
  // Porous → null (film model invalid). Non-porous → null only if it never dries.
  const dryHoursEstimate: number | null = params.porous
    ? null
    : Number.isFinite(rawDryHours) ? rawDryHours : null;

  // Gates.
  const notPrecipitating = weather.precipNowMm <= GATE.precipThresholdMm;
  const noRainInWindow = !rainExpectedInWindow(forecast, weather.asOf);
  const tempOk = weather.tempC >= GATE.minTempC && weather.tempC < GATE.maxTempC;
  const dewPointOk = weather.tempC - dewPointC >= GATE.dewPointMarginC;
  const surfaceDry =
    !params.porous && Number.isFinite(rawDryHours) && rawDryHours <= GATE.dryWithinHours;

  const reasons: DryOutReason[] = [];
  if (!notPrecipitating) reasons.push("precipitating");
  if (!noRainInWindow) reasons.push("rain_forecast_in_window");
  if (!tempOk) reasons.push(weather.tempC < GATE.minTempC ? "too_cold" : "too_hot");
  if (!dewPointOk) reasons.push("dew_point_margin");
  if (params.porous) reasons.push("porous_surface");
  else if (!surfaceDry) reasons.push("surface_wet");

  // Verdict.
  const hardBlocked = !notPrecipitating || !noRainInWindow || !tempOk || !dewPointOk;
  let verdict: DryOutVerdict;
  if (hardBlocked) verdict = "not_workable";
  else if (params.porous) verdict = "marginal";
  else if (surfaceDry) verdict = "workable";
  else verdict = "marginal";

  return {
    verdict, dryHoursEstimate, dewPointC, vpdKpa,
    notPrecipitating, noRainInWindow, tempOk, dewPointOk, surfaceDry,
    reasons, asOf: weather.asOf, dataSource,
    confidence: deriveConfidence(dataSource, params.porous),
  };
}

// Helpers (module-private).

// Timestamp-windowed no-rain check. Falls back to an index slice ONLY if asOf is unparseable.
function rainExpectedInWindow(forecast: Forecast, asOf: string): boolean {
  const windowHours = Math.max(0, forecast.noRainWindowHours);
  const startMs = Date.parse(asOf);
  if (Number.isFinite(startMs)) {
    const endMs = startMs + windowHours * 3600000;
    return forecast.hourly.some((h) => {
      const t = Date.parse(h.time);
      return Number.isFinite(t) && t >= startMs && t < endMs && h.precipMm > GATE.precipThresholdMm;
    });
  }
  return forecast.hourly.slice(0, windowHours).some((h) => h.precipMm > GATE.precipThresholdMm);
}

// Reject NaN/Infinity weather and out-of-range RH; RH must be in (0, 100].
function isFiniteWeather(w: WeatherSnapshot): boolean {
  return (
    Number.isFinite(w.tempC) &&
    Number.isFinite(w.rhPct) && w.rhPct > 0 && w.rhPct <= 100 &&
    Number.isFinite(w.windMs) &&
    Number.isFinite(w.pressureKpa) &&
    Number.isFinite(w.precipNowMm) &&
    Number.isFinite(w.radiationMJ)
  );
}

function deriveConfidence(dataSource: DataSource, porous: boolean): DryOutConfidence {
  if (dataSource === "unavailable") return "unavailable";
  if (porous) return dataSource === "cached" ? "low" : "medium";
  return dataSource === "cached" ? "medium" : "high";
}
```

**Porting sketches** (illustrative — not full implementations):

```swift
// Swift — the dew point and the nullable dry-time branch.
func dewPoint(tC: Double, rhPct: Double) -> Double {
    let alpha = log(rhPct / 100) + (17.27 * tC) / (237.3 + tC)
    return (237.3 * alpha) / (17.27 - alpha)
}

// dryHoursEstimate MUST be optional — null for porous / no-evaporation.
let dryHoursEstimate: Double? = params.porous
    ? nil
    : (rawDryHours.isFinite ? rawDryHours : nil)
```

```kotlin
// Kotlin — same two pieces.
fun dewPoint(tC: Double, rhPct: Double): Double {
    val alpha = ln(rhPct / 100) + (17.27 * tC) / (237.3 + tC)
    return (237.3 * alpha) / (17.27 - alpha)
}

val dryHoursEstimate: Double? =
    if (params.porous) null
    else if (rawDryHours.isFinite()) rawDryHours else null
```

---

## 8. Golden test vectors

Every native port **must reproduce these exact numbers**. They mirror
[`src/lib/dryOut/testVectors.ts`](../src/lib/dryOut/testVectors.ts) (the
cross-language verification contract) and are the independently-verified values from
research §5 — **not** copied out of the model's output. If a port disagrees with a
vector, the vector is right and the port has a bug.

### 8.1 Scalar vectors (pure formulas, research §5 worked example)

Inputs: `T = 24 °C, RH = 50 %, wind = 2.8 m/s, P = 101.3 kPa, Rn = 14 MJ·m⁻²·d⁻¹`
(except the dew-point cross-checks, which use their own inputs).

| Quantity | Function | Expected | Precision | Source |
| --- | --- | --- | --- | --- |
| Saturation vapor pressure | `saturationVaporPressure(24)` | **2.984** kPa | 3 dp | §5 Step 1 |
| Actual vapor pressure | `actualVaporPressure(es(24), 50)` | **1.492** kPa | 3 dp | §5 Step 1 |
| Vapor pressure deficit | `es − ea` @ 24/50 | **1.492** kPa | 3 dp | §5 Step 1 |
| Dew point | `dewPoint(24, 50)` | **12.94** °C | 2 dp | §5 Step 2 (doc rounds to 12.9) |
| Dew point — **Lockport cross-check** | `dewPoint(23.3, 49)` | **12.0** °C | 1 dp | matches Open-Meteo's independent value |
| SVP curve slope | `svpSlope(24, es)` | **0.179** kPa/°C | 3 dp | §5 Step 3 |
| Psychrometric constant | `psychrometricConstant(101.3)` | **0.067** kPa/°C | 3 dp | §5 Step 3 |
| Reference ET₀ | `referenceEt0({24, 50%, 2.8, 14, 101.3})` | **6.0** mm/day | 1 dp | §5 Step 4 |
| Open-water hourly rate | `openWaterRatePerHr(et0)` | **0.7** mm/hr | 1 dp | §5 Step 4 |

> The **Lockport `dewPoint(23.3, 49) = 12.0 °C`** is the key independent cross-check: an
> external source (Open-Meteo) produced ≈12.0 °C for the same inputs, so a correct port
> **must** reproduce it. It also guards the Magnus constants tighter than the §5 display
> precision.

### 8.2 End-to-end scenarios (`evaluateDryOut`)

All scenarios fix `asOf = "2026-06-21T14:00:00Z"`, `noRainWindowHours = 24`. Bucket times
are relative to `asOf` (e.g. "+1 h" = inside window, "+30 h" = outside window) so they
also document the timestamp-window rule (§5.4).

| # | Scenario | Key inputs | `verdict` | `dryHoursEstimate` | `reasons` (exact unless noted) | `confidence` |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | §5 worked example, hard court, clear | hard, 24/50, no precip, rain only at +30 h | **`workable`** | **≈ 1.4** | `[]` | `high` |
| 2 | Lockport — raining now + rain in window | hard, 23.3/49, `precipNowMm 0.6`, rain at +1 h | **`not_workable`** | (n/a) | `[precipitating, rain_forecast_in_window]` | — |
| 3 | Porous clay, good weather | clay, 24/50, clear | **`marginal`** | **`null`** | `[porous_surface]` | `medium` |
| 4 | Unavailable / bad data | `dataSource: "unavailable"` | **`unknown`** | **`null`** | `[data_unavailable]` | `unavailable` |
| 5 | Too cold | hard, **5 °C**, clear | **`not_workable`** | (finite) | `[too_cold, surface_wet]` | — |
| 6 | Still-drying non-porous | hard, 24/50, `residualFilmMm: 5` | **`marginal`** | **> 2** (≈ 6.9) | `[surface_wet]` | — |
| 7 | Too hot | hard, **61 °C** | **`not_workable`** | — | includes `too_hot` | — |
| 8 | Dew-point margin | hard, **15 °C / 95 % RH** | **`not_workable`** | — | includes `dew_point_margin` | — |
| 9 | Cached → confidence downgrade | hard, 24/50, `dataSource: "cached"` | **`workable`** | (finite) | `[]` | **`medium`** |

Notes that catch common porting bugs:

- **#1 vs #3:** swapping `hard`→`clay` flips `workable`→`marginal` and makes
  `dryHoursEstimate` go **`null`** even with identical weather.
- **#5 (too cold):** at 5 °C the cold air *also* slows ET₀, so the 1 mm film needs ~2.6 h
  (> the 2 h horizon) and `surface_wet` deterministically co-fires with `too_cold`. The
  hard `too_cold` gate still drives `not_workable`.
- **#5 vs #7:** a port that swaps the cold/hot branches is caught — #5 must emit
  `too_cold` and #7 must emit `too_hot`, never the other.
- **#6:** `dryHoursEstimate` is a **finite number > 2** here, not `null` (it is
  non-porous, just slow) — proves you don't conflate "still drying" with "not estimable".
- **#9 vs #1:** identical except `dataSource`; only `confidence` moves (`high`→`medium`),
  the `verdict` does not.

---

## 9. Open questions & assumptions

Carried from research §7 (open questions) plus the Phase-1 simplifications in §4.8. Track
these before treating any absolute number as authoritative:

1. **Residual water-film depth — the biggest gap.** The per-surface defaults (§4.4) are
   illustrative/unsourced. Post-runoff film/puddle depth on a real court after rain was
   never pinned to a source (research open question #4). This is *why* the feature is a
   *best-guess read*, not a guarantee. Replace with measured values; let callers override
   via `residualFilmMm`.
2. **The 3 °C dew-point margin citation.** The dew-point *math* is fully verified, but the
   specific 3 °C / 5 °F margin is industry practice (ISO 8502-4 / SSPC) that was **not**
   pinned to an exact quote (research §3). Confirm before treating it as a hard rule.
3. **Porous-surface infiltration correction.** We flag porous surfaces, cap confidence,
   and force `marginal`, but apply **no** infiltration / pore-moisture / dew-redeposition
   correction to the math (research open question #3 / §2.4).
4. **No-rain window length.** `noRainWindowHours` is a caller input (24 h in the
   scenarios). The manufacturers' "and for ≥ 24 h after" is approximate; confirm the
   right horizon per coating/product.
5. **Phase-1 simplifications (§4.8):** instantaneous-only `≥ 10 °C` (no "and rising" /
   "≥ 24 h after"); "clean surface" is a human pre-check; porous math not
   infiltration-corrected; RH must be in `(0, 100]` or the read is `unknown`.

Also carried as approximate (research §7): FAO-56 is defined for a grass crop, so applying
it to an open water film is a Penman-*style* adaptation; and `drying_time ≈ depth / rate`
is first-order (fails on shade, puddling, overnight dew re-wetting).

---

## 10. References

- **The science / derivations / confidence levels:**
  [`docs/surface-dry-out-read.md`](./surface-dry-out-read.md) — read this for any "why".
- **Reference implementation (canonical, port from this):**
  [`src/lib/dryOut/model.ts`](../src/lib/dryOut/model.ts),
  [`src/lib/dryOut/types.ts`](../src/lib/dryOut/types.ts),
  [`src/lib/dryOut/testVectors.ts`](../src/lib/dryOut/testVectors.ts),
  [`src/lib/dryOut/model.test.ts`](../src/lib/dryOut/model.test.ts).

**Primary sources (via the research doc):**

- FAO Irrigation & Drainage Paper 56 — [ch.4 (Penman-Monteith)](https://www.fao.org/4/x0490e/x0490e06.htm) · [ch.3 (es, Δ, γ, dew point)](https://www.fao.org/3/x0490e/x0490e07.htm)
- [Valiantzas 2006 — simplified Penman from routine data](https://www.sciencedirect.com/science/article/abs/pii/S002216940600326X)
- [Alduchov & Eskridge 1996 — improved Magnus form](https://journals.ametsoc.org/view/journals/apme/35/4/1520-0450_1996_035_0601_imfaos_2_0_co_2.xml)
- Manufacturer coating specs — [SportMaster Acrylic Resurfacer](https://www.sportmaster.net/acrylicresurfacer/) · [Plexipave Installation Guide (PDF)](https://www.californiasportssurfaces.com/wp-content/uploads/2022/04/Plexipave-Installation-Guide-Field-Mix-for-concrete.pdf) · [Nova Sports combo-concrete](https://www.novasports.com/combo-concrete/)
- Coating dew-point practice — [ISO 8502-4:2017 (sample PDF)](https://cdn.standards.iteh.ai/samples/58061/20d4cd06c72743258e9f9df5a188d0ba/ISO-8502-4-2017.pdf) · [DeFelsko — measuring environmental conditions](https://www.defelsko.com/resources/measuring-environmental-conditions)
- Weather data — [Open-Meteo](https://open-meteo.com/) (attribution: "Weather data by Open-Meteo.com").

> The files under `src/lib/dryOut/` remain the source of truth. The code and vectors
> embedded above mirror them; if they ever diverge, the `src/` files (and their passing
> `pnpm test`) win.
