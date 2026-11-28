# Plan — "Can I coat my court today?" (free ZIP tool)

> **Status:** PLAN ONLY. Nothing here is implemented. Revision 5 (2026-11-27): the local
> weather key is in place, and the footer address moved to the `PHYSICAL_ADDRESS` env var
> (never committed). Revision 4: the weather
> source is WeatherAPI.com's **free** plan, with a 3-day outlook and radiation estimated from
> cloud cover (§5.0, §6.2a). Revision 3 folded in the user's answers to Q2/Q3/Q5/Q6.
> Revision 2 was a critical second pass that re-verified repo and web facts. Change logs are
> in §16.
> Written for a cheaper implementation session (Sonnet) to execute task by task (§14).
> Every task is meant to run without re-deciding anything. Decisions that belong to the
> user are in §0, each with the default to build against until they answer.
>
> **Read first:** `CLAUDE.md` (conventions), `docs/surface-dry-out-read.md` (science),
> `docs/mobile-handoff-surface-dry-out.md` (DTOs, gates, Open-Meteo, gateway seam).

---

## 0. Open questions for the user (decide before the listed task)

None of these block T1–T9. Each has a **default** that the implementer builds against.
Answered questions are kept, marked ✅, with the decision.

| # | Question | Default / decision | Blocks |
| --- | --- | --- | --- |
| Q1 ✅ (one action) | **Weather provider.** The user chose the free option. | **WeatherAPI.com Free** ($0, commercial use allowed, 100k calls/month), the only adapter in v1 (§5.0–5.1). Trade-offs accepted: a **3-day** outlook instead of 7, and solar radiation **estimated from cloud cover** (§6.2a). Upgrade later without code churn: WeatherAPI Starter $7 (adds 7 days + measured radiation) or Open-Meteo $29 (adapter spec kept, §5.2). **Key status (2026-11-27):**<br>✅ **Local:** `WEATHERAPI_KEY` is in the root `.env`, and `.env` is already in `.gitignore`. The T4 local prerequisite is met.<br>⬜ **Netlify (user action):** add the same variable under Site configuration → Environment variables before any deploy-preview test.<br>⬜ **Not yet used:** no call has been made with the key, so T4 step 1 (the live free-plan field check) is still the first step.<br>**Never** print, log, copy into fixtures/docs, or put the key value in a `VITE_*` variable or a committed `.env.*` file. Fixtures must have the `key=` query value redacted. | T4 |
| Q2 ✅ | **Email.** `hello@surfaceplanner.app` is a forwarding alias to the business Gmail (simplemobiledevelopment@gmail.com). It has no mailbox and sends nothing. | **Resend** sends as `SurfacePlanner <alerts@surfaceplanner.app>` with `Reply-To: hello@surfaceplanner.app`, so replies land in Gmail. Lead notifications go to `hello@`. **Still needed from the user at T10:** add Resend's DNS records wherever surfaceplanner.app's DNS is hosted (likely GoDaddy). Resend's dashboard lists them: DKIM on `resend._domainkey` and an SPF/MX pair on a `send.` subdomain. They don't touch the root MX records the forwarding uses. Also add a `_dmarc` TXT `v=DMARC1; p=none;` if none exists. | T10 go-live |
| Q3 ✅ (one action) | **Postal address for email footers** (CAN-SPAM). | The user supplied it. **It is never written into docs or committed to the repo.**<br>It lives in the env var **`PHYSICAL_ADDRESS`**, the same setting the outreach plan names `physical_address` in its gitignored config. It's one line, exactly as the footer should show it: `{Business legal name} · {street or PO box}, {city}, {ST} {ZIP}`. Set it in the root `.env` (gitignored) and in Netlify env. `.env.example` carries only a placeholder.<br>Netlify env vars reach both builds and functions, so this one mechanism covers server-sent email (read at runtime). It would also cover prerendered pages through Vite `define` if a page ever needed it; none does in v1.<br>Any email send **refuses** while it's empty (§7.3, T10). A PO box or virtual mailbox can be swapped in later by changing the variable, with **no code change**.<br>**User action:** add `PHYSICAL_ADDRESS` to `.env` and Netlify. | T10 go-live |
| Q4 | **Analytics vendor.** **PostHog Cloud US**: free for 1M events/month, includes funnels, can run cookieless with `persistence: "memory"`. | PostHog behind a `track()` wrapper that does nothing without a key | T12 |
| Q5 ✅ | **Netlify credits.** The user expects Free to be fine with bigger, less frequent deploys (GoDaddy is the fallback). | **Stay on Netlify Free.** §12 has the budget, from measured page weights. Keep it workable this way: iterate on deploy previews (0 credits), batch production deploys (≤ 6/month), shrink the hero image (T16), and check Netlify's usage page weekly during any ad test. **Don't move to GoDaddy hosting**: it has no equivalent of Functions, Blobs or scheduled functions, so the backend would need redesigning. | Ad test (watch only) |
| Q6 ✅ (one action) | **Privacy policy.** Refer to simplemobiledev.com's policy. | Operator: the company named in that policy. The plan doesn't repeat the legal name; the `/privacy` copy refers to it by link. `/privacy` becomes a short SurfacePlanner notice that links to `https://simplemobiledev.com/privacyPolicy` (T13). **User action before T10 go-live:** that policy (updated May 16, 2026) is scoped to the NextPlant app "or any other application of ours that links to this Privacy Notice". Its California table answers **"NO"** for identifiers including **email address**, and its processor categories don't include email-delivery services. Update it so it: (a) names SurfacePlanner / surfaceplanner.app; (b) says email addresses are collected for alerts and the waitlist; (c) lists approximate location (ZIP) and user feedback; (d) adds "email delivery service providers" (Resend) and weather-data providers. Note that the existing landing-page waitlist already collects emails today. | T10 go-live |
| Q7 | **Alert policy.** Ongoing alerts (edge-triggered after rain or cold, max 1/day, unsubscribe anytime), or a single alert and stop? | Ongoing, edge-triggered (§7.3) | T11 |
| Q8 | **Crew-knowledge defaults:** minimum useful window `4 h`, rain-probability block `≥ 50 %`, no-rain cure window `24 h`. Two quick questions to the Lockport crew manager would settle these. | Defaults as listed; all are config | none |
| Q9 | **URLs/titles:** tool at `/can-i-coat-my-court-today`, guide at `/guides/how-long-after-rain-to-coat-a-tennis-court` (§9). | As written | T7 |
| Q10 | **Launch timing.** It's late November: most northern ZIPs will read "too cold" until about March. Honest, and northern signups become spring "you can start" alerts. Southern ZIPs (TX/FL/AZ/CA) are workable year-round. | Build now; the outreach session times the ads (Feb–Mar for the north) | none |

---

## 1. Goal & success metric

A visitor to surfaceplanner.app enters a US ZIP and gets:

1. **A verdict for "now"**: `workable` / `marginal` / `not_workable` / `unknown`, from the existing model (`evaluateDryOut`).
2. **An estimated dry time**, from a forward hourly film simulation.
3. **The next workable window** in the next ~3 days (the free weather tier's horizon; 7
   with a paid upgrade), plus a day-by-day outlook strip.
4. **The per-gate checklist** for now.
5. **"Email me when my area is workable"** capture, with double opt-in and edge-triggered alerts.
6. **A "Was this right?" yes/no control.** This is crowd validation of the physics.

**Why:** it's a lead magnet for tennis-court surfacing contractors (we have no contractor
data) and a field-validation loop for the model. **Funnel** (§10): page view → ZIP
submitted → verdict shown → signup submitted → signup confirmed, plus feedback and
alert-email clicks. **Leads** = confirmed signups with `role = contractor`.

---

## 2. What exists today (re-verified against the repo)

`src/lib/dryOut/` **exists and is complete for a point-in-time read.** It matches the
handoff doc §3–§8 line for line (DTO fields, formulas, gate values, verdict and reason
order, confidence ladder, timestamp-windowed rain check).

| File | State | Notes |
| --- | --- | --- |
| `types.ts` (198 lines) | ✅ | `SurfaceType`, `Site`, `WeatherSnapshot`, `ForecastHour`, `Forecast`, `DryOutInputs` (`residualFilmMm?`, `dataSource?`), `DryOutRead`, and the unions. No enums (`erasableSyntaxOnly`). |
| `model.ts` (346 lines) | ✅ pure | Exports the closed-form formulas, `referenceEt0` (daily), `openWaterRatePerHr`, `dryingHours`, `SURFACE_PARAMS`, and `evaluateDryOut`. `GATE`, `rainExpectedInWindow`, `isFiniteWeather` and `deriveConfidence` are **module-private**. |
| `testVectors.ts` (540 lines) | ✅ | 9 scalar vectors (es 2.984, ea 1.492, VPD 1.492, Tdew 12.94, Lockport Tdew 12.0, Δ 0.179, γ 0.067, ET₀ 6.0, rate 0.7) and 9 scenarios, all doc-sourced. |
| `model.test.ts` (219 lines) | ✅ | Asserts every vector and scenario under `pnpm test`. |

**Gaps this plan closes:**

1. **`GATE` is private and fixed.** It isn't configurable per coating. → T1.
2. **The model always assumes a fresh 1.0 mm film** (or `residualFilmMm`). After a dry week
   it would still say "still drying" on a cold morning, and it has no forward/multi-day
   logic. → T2 simulates the film. T1 adds an optional `dryHoursOverride` so the "now"
   verdict uses the simulation's dry time (§6.6).
3. **`dryingHours(0, rate ≤ 0)` returns `Infinity`**, so a dry surface reads wet when there's
   no evaporation. → T1 returns 0 for film ≤ 0.
4. **No Open-Meteo adapter, geocoder or endpoint exists in code** (spec only). → T3–T6.
5. **The site has no backend.** There's a client-side EmailJS call in `WaitlistForm.tsx`,
   and `netlify.toml` only has build/publish plus a `/* → /index.html 200` rewrite. → T6.
6. **The prerender only renders `<Landing>`.** `src/entry-server.tsx` renders it directly
   and `scripts/prerender.mjs` injects it into `dist/index.html`, with one set of `<head>`
   tags. New SEO routes need per-route prerender and head tags. → T7.
7. **Tooling facts the tasks rely on:**
   - There's no `@types/node`, so `process` is untyped.
   - `tsconfig.app.json` includes only `src` and excludes `*.test.ts(x)` and `src/test`.
   - The lint globs are literal `"./src/**/*.{ts,tsx}"` in `lint`, `lint:fix`, `verify` and `build`.
   - Vitest defaults to `jsdom`.
   - `scripts/check-tokens.mjs` fails on any `#hex` in `src/**/*.ts(x)` except `src/theme/tokens.ts`.
   - The theme extends MUI palette types via `declare module "@mui/material/styles"` in `src/theme/theme.ts`.

---

## 3. Architecture decision

```text
 Browser: /can-i-coat-my-court-today  (React, prerendered shell + FAQ)
   │  GET  /api/verdict?zip=60441     ← CDN-cached 30 min per ZIP (Netlify-Vary: query=zip)
   │  POST /api/subscribe | /api/feedback
   ▼
 netlify/functions/*.ts   — entry files ONLY (every file in this dir becomes a function)
   └─ src/server/**        — handlers + logic (typechecked, linted, unit-tested like src/)
       ├─ ZIP → lat/lon : bundled GeoNames US postal table (CC BY 4.0), generated TS module
       ├─ Weather       : WeatherProvider port → WeatherAPI.com Free (all envs; upgrade adapters later)
       ├─ Physics       : src/lib/dryOut (existing model + new forecastWindows module)
       ├─ Store         : Netlify Blobs (subscriptions, feedback)
       └─ Email         : Resend REST API
 Scheduled function @hourly → alerts for subscribers whose local time is 05:00
```

**Why server-side rather than calling Open-Meteo from the browser:**

1. **Alerts must run on the server anyway.** One pipeline (`getCoatCheck`) serves both page
   and alerts, so nothing drifts.
2. **The API key (`WEATHERAPI_KEY`) can't ship in the bundle**, and the free quota must be
   protected from scraping.
3. **CDN caching per ZIP** turns N visitors into one weather refresh per 30 minutes. Verified:
   Netlify doesn't cache function responses by default, but does once they carry
   `Netlify-CDN-Cache-Control`. `durable` is valid for serverless functions, and query
   params are part of the key.
4. **Abuse control sits in front of our weather budget.**
5. **It matches the handoff doc's `HttpDryOutGateway` seam (§6)**, so the mobile app can
   reuse the endpoint later.

**Verified routing:** Netlify's request chain matches **function `config.path` before
redirects before static files**. So `/api/*` functions beat the existing catch-all rewrite,
and the prerendered `dist/<route>/index.html` files beat the catch-all too. Don't set
`preferStatic`.

---

## 4. ZIP → lat/lon (decision: bundled GeoNames table, no API)

| Option | Key? | Pros | Cons | Verdict |
| --- | --- | --- | --- | --- |
| **GeoNames US postal codes** (`download.geonames.org/export/zip/US.zip`, 619 KB, refreshed daily) | no | Place name + state abbreviation, ~41k ZIPs including PO-box ZIPs, no runtime dependency, visitor ZIP never leaves our function | CC BY 4.0, so credit GeoNames with a link. Coordinates are "estimated" (accuracy column). | ✅ **Chosen** |
| Census ZCTA Gazetteer (public domain) | no | Authoritative internal points | No place names; ZCTA ≠ ZIP (PO-box/unique ZIPs missing) | Fallback only |
| Zippopotam.us / Open-Meteo geocoding | no | Has names | Third-party uptime, fuzzy name search (Open-Meteo), leaks the ZIP | ✗ |
| Census address geocoder | no | Precise | Needs a street address; too much friction | ✗ (future "exact site") |

**Verified file format** (readme): tab-delimited UTF-8, no header. Columns in 1-based
order: 1 country, **2 postal code**, **3 place name**, 4 state name, **5 state code**, 6–9
county/community, **10 latitude**, **11 longitude**, 12 accuracy.

**Storage decision: a generated TypeScript module holding one string**, not a JSON import.
`src/server/data/zipData.generated.ts` contains
`export const ZIP_DATA: string = "60441|Lockport|IL|41.5895|-88.0498\n..."`. The explicit
`: string` annotation stops TypeScript inferring a 1.5 MB literal type. Parse it lazily
into a `Map` on first lookup.

**Why not JSON:** `resolveJsonModule` would make tsc infer a 41k-property object type on
every typecheck, a real slowdown risk for `pnpm verify`. Expect ≈1.3–1.6 MB. It's bundled
into functions only; nothing client-side imports it.

**Limitation shown in the UI:** coordinates are near the ZIP's center; large rural ZIPs can
be miles off.

---

## 5. Weather providers

### 5.0 Provider choice (revision 4: WeatherAPI.com **Free**) and the port

**Decision (user, Q1):** use **WeatherAPI.com's Free plan.** It's the only free option that
both allows commercial use and has hourly temperature, humidity, wind, pressure,
precipitation amount and probability, and cloud cover. The pricing page says the Free plan
"covers light use, including commercial apps" (100,000 calls/month, 10 requests/second).

**Its two limits shape the design:**

| Limit | Consequence |
| --- | --- |
| **3-day forecast** (today + 2) and **1 past day** of history | The outlook shows **3 days**, not 7. Near the end of the horizon, the 24 h no-rain check is only partly covered (§6.4 soft rule). |
| **No `short_rad`** (solar radiation is "paid plan users only") | Radiation is **estimated** from the free `cloud` (%) field plus sun position (FAO-56 Eq. 28 + Eq. 35, §6.2a). |

**Upgrade paths**, kept behind the provider port and not built in v1:

- **WeatherAPI Starter ($7/month):** gives `short_rad` and 7 days. The same adapter reads
  `short_rad` when present and set `days=7`.
- **Open-Meteo API Standard ($29/month):** all fields verified live; the adapter spec is in §5.2.

**Alternatives compared** (pricing, terms and doc pages read 2026-11-27):

| Provider | Commercial OK | Price for our use | Hourly 7-day fields we need | Verdict |
| --- | --- | --- | --- | --- |
| **WeatherAPI.com Free** | Yes ("free for commercial use") | **$0**, 100k calls/month | temp, humidity, dewpoint, wind, pressure, `precip_mm`, `chance_of_rain`, `cloud`, `is_day`; **3-day** forecast; **no** `short_rad` | ✅ **v1 provider** (Q1) |
| WeatherAPI.com Starter | Yes | $7/month, 3M calls | Above + `short_rad`, 7 days | Upgrade path (config only: `days`) |
| Open-Meteo API Standard | Yes (paid) | $29/month, 1M calls | All of them, verified live, one call including 2 past days | Upgrade path (adapter §5.2, deferred) |
| US NWS api.weather.gov | Yes ("free to use for any purpose") | $0 | **No solar radiation**. Rain amounts come in multi-hour gridded blocks. Current conditions need a separate station-observations call. | ✗ Too coarse for "dry by 10 AM" timing |
| Visual Crossing Free | Yes, with attribution | $0 free tier | Has `solarradiation`, `precipprob`. But how the free tier counts records isn't clear, and paid prices weren't readable. | ✗ Unclear quota |
| Pirate Weather | Not stated | 10k calls/month free | Has `solar`, 168 h with `extend=hourly` | ✗ Commercial terms unknown |
| OpenWeather One Call | Not stated | 1,000/day free | Hourly only 48 h; solar is a separate £0.10/call product | ✗ |
| MET Norway | Free (CC BY / NLOD) | $0 | No radiation; hourly steps not guaranteed past the short range | ✗ |

**Port:** every adapter returns the same `NormalizedForecast`. Physics, handlers and UI never
know which provider ran.

```ts
export interface NormalizedForecast {
  timezone: string;                // IANA
  asOf: string;                    // ISO Z of the "current" observation
  current: { tempC: number; rhPct: number; windMs2: number; pressureKpa: number; precipNowMm: number };
  hours: SimHour[];                // ascending, 1 h steps, ≥ 24 h before asOf through the provider horizon
  source: { name: string; url: string; attribution: string };   // shown in UI + emails
  radiationEstimated: boolean;     // true if any hour's shortwave came from the §6.2a cloud estimate
}
export interface WeatherProvider { fetchForecast(lat: number, lon: number): Promise<NormalizedForecast>; } // throws WeatherUnavailableError
```

**Selection** (`src/server/weather/provider.ts`): `selectProvider(env, fetch)` returns
`weatherApiProvider({ fetch, apiKey: env.WEATHERAPI_KEY })`. If `WEATHERAPI_KEY` is
missing, the provider's `fetchForecast` throws `WeatherUnavailableError("missing_key")`, so
the page shows the degraded "CAN'T TELL" state rather than crashing. Dev and previews use
the same free key. The function exists so an upgrade adapter can be added later without
touching handlers.

### 5.1 WeatherAPI.com adapter (v1, Free plan)

```text
GET https://api.weatherapi.com/v1/forecast.json?key={WEATHERAPI_KEY}&q={lat2dp},{lon2dp}&days=3&aqi=no&alerts=no
GET https://api.weatherapi.com/v1/history.json?key={WEATHERAPI_KEY}&q={lat2dp},{lon2dp}&dt={yesterday local YYYY-MM-DD}
```

**Two calls per refresh: forecast first**, because its `location.tz_id` sets which local date
counts as "yesterday"; then history. History gives yesterday's 24 hours, and forecast day 0
starts at today 00:00 local, so warm-up is ≥ 24 h before now. If only the history call
fails, continue with forecast hours; warm-up then starts at local midnight.

**Quota math:** 100k calls/month ÷ 2 ≈ 50k refreshes. Each ZIP is CDN-cached 30 min (§7.2),
so this covers ~1,600 distinct-ZIP refreshes a day. Alerts add ≤ 1 refresh per subscribed
ZIP per day. The response headers `X-RateLimit-Remaining` are logged.

**Field mapping.** The field names and their presence on Free are verified from the docs
(forecast, realtime, history and location pages). The `cloud` and `is_day` fields exist,
and only `short_rad`/`dni`/`diff_rad`/`gti` are marked paid. T4 step 1 re-checks them on a
live free-key response.

| WeatherAPI | → | Conversion |
| --- | --- | --- |
| `location.tz_id` | `timezone` | direct ("Time zone name", IANA) |
| `current.last_updated_epoch` | `asOf` | `new Date(s*1000).toISOString()` |
| `current.temp_c`, `current.humidity` | `tempC`, `rhPct` | direct |
| `current.wind_kph` | `windMs2` | `÷ 3.6`, then `windSpeed10mTo2m` |
| `current.pressure_mb` | `pressureKpa` | `÷ 10` |
| `current.precip_mm` | `precipNowMm` | direct |
| `hour.time_epoch` | interval `start` | **`start = time_epoch`**: hour `t` covers `[t, t+1h)` (decision below) |
| `hour.temp_c`, `humidity`, `pressure_mb` | `tempC`, `rhPct`, `pressureKpa` | as above |
| `hour.wind_kph` | `windMs2` | `÷ 3.6`, then `windSpeed10mTo2m` |
| `hour.precip_mm` | `precipMm` | direct |
| `hour.chance_of_rain` | `precipProbPct` | direct (`?? 0`) |
| `hour.short_rad` | `shortwaveWm2` | **if present** (paid plans), use it |
| `hour.cloud` | `shortwaveWm2` | otherwise **estimate** via §6.2a from `cloud/100`, lat, lon, interval |
| `hour.is_day` | `daylight` | `=== 1` |

**Decided, not probed:**

- **Alignment.** WeatherAPI's docs don't say which period an hourly value covers (the only
  "in the hour starting at `time`" wording is on an Enterprise radar field). We treat hour
  `t` as `[t, t+1h)`, the natural reading of an hour-of-day record. The worst case is a 1 h
  shift, within forecast error.
- **Wind.** The docs don't state wind height, and the hourly field is described as
  "Maximum wind speed". We treat it as 10 m wind and apply the same 10 m → 2 m scaling. A
  max-type wind over-states evaporation slightly; this is disclosed in §12.

**Attribution & terms.**

- Free-plan terms: "you will credit WeatherAPI.com by name or brand logo as the source of
  the data." We use `Powered by <a href="https://www.weatherapi.com/">WeatherAPI.com</a>`.
- **End-user disclaimer (required on all plans).** It is copied verbatim into
  `coatCheckCopy.ts` as `WEATHERAPI_DISCLAIMER` and shown in the §11 disclaimer block:
  > "Weather information displayed here is provided for general informational purposes only. Forecasts and conditions are probabilistic and may not be accurate for your specific location or time. This data should not be used as the sole basis for decisions involving personal safety, aviation, marine navigation, emergency planning, or other safety-critical activities. Always consult official meteorological services and relevant authorities for decisions where accuracy is critical."
- Caching: forecasts may be cached ≤ 24 h and current data ≤ 60 min. Our 30-min CDN cache
  complies.

### 5.2 Open-Meteo adapter — DEFERRED upgrade path (not built in v1; verified live 2026-11-27, Lockport)

> Kept because it was verified end to end. Build it only if the user later buys Open-Meteo
> Standard ($29/month). It is also the reference for what a radiation-capable provider
> returns.

```text
GET {base}/v1/forecast
  ?latitude={lat.toFixed(2)}&longitude={lon.toFixed(2)}
  &current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,surface_pressure
  &hourly=temperature_2m,relative_humidity_2m,precipitation,precipitation_probability,
          wind_speed_10m,surface_pressure,shortwave_radiation
  &daily=sunrise,sunset
  &wind_speed_unit=ms&precipitation_unit=mm
  &timezone=auto&timeformat=unixtime
  &past_days=2&forecast_days=8
  [&apikey={OPEN_METEO_API_KEY}]
base = OPEN_METEO_API_KEY ? "https://customer-api.open-meteo.com" : "https://api.open-meteo.com"
```

**What the live response had** (lat 41.59, lon −88.05):

- **Top-level keys:** `latitude, longitude, generationtime_ms, utc_offset_seconds, timezone, timezone_abbreviation, elevation, current_units, current, hourly_units, hourly, daily_units, daily`.
- **Timezone:** `"America/Chicago"`. **Times:** unix seconds everywhere.
- **`current`:** `time, interval (900), temperature_2m, relative_humidity_2m, precipitation, wind_speed_10m (m/s), surface_pressure (hPa)`.
- **`hourly`:** the 7 requested variables plus `time`, **exactly 240 entries** (10 days × 24; with unixtime, DST doesn't change the count).
- **`precipitation_probability`:** integer %, no nulls in this sample.
- **`daily`:** `time, sunrise, sunset`, 10 entries.

**Semantics (verified in the docs):**

- **Hourly `precipitation`** is the "preceding hour sum". **`shortwave_radiation`** is the
  "preceding hour mean". **`temperature_2m` and the others are instantaneous.**
- **The adapter maps the record stamped `t` to the interval `[t − 1h, t)`** and labels it
  `start = t − 1h`, matching the existing `ForecastHour.time = start of hour` contract. The
  instantaneous fields come from record `t` too (a documented ≤1 h approximation).
- **`current`** is 15-minutely model data in North America. `interval = 900`, so
  `current.precipitation` is the last 15 minutes' sum, and `> 0` means it's raining now.
- **`precipitation_probability`** is the "probability of > 0.1 mm in the preceding hour"
  from 0.25° ensembles (≈27 km), so it's coarse. Treat a null as 0.
- **Limits:** `forecast_days` 0–16, `past_days` 0–92. There are 14 variables, more than 10,
  so Open-Meteo counts this as ~1.4 calls.

**Conversions:**

| Quantity | Conversion |
| --- | --- |
| Wind, 10 m → 2 m | `u₂ = u₁₀ · 4.87 / ln(67.8·10 − 5.42) ≈ 0.748·u₁₀` |
| Pressure | hPa ÷ 10 → kPa |
| Shortwave radiation | W·m⁻² · 0.0036 → MJ·m⁻²·h⁻¹ |
| Timestamps | `new Date(s * 1000).toISOString()` (always `…Z`) |
| Local dates/times | `Intl.DateTimeFormat` with the response `timezone` |

**Attribution required:** "Weather data by Open-Meteo.com" (CC BY 4.0).

---

## 6. Physics extension: the forward "next workable window"

### 6.1 Principle

- **The existing point model stays the authority for "now"**, so the golden vectors stay
  meaningful.
- **A new pure hourly simulation** tracks the water film over the ≥ 24 h warm-up plus the
  provider horizon (today + 2 days on WeatherAPI Free) and gates every hour.
- **The simulation supplies:**
  - the dry time fed into "now" via `dryHoursOverride`
  - the dry-by time
  - the windows
- **One predicate decides "rainy"** for both, so the headline and the outlook can't
  contradict each other (§6.6).

### 6.2 Hourly evaporation (FAO-56 Eq. 53, G = 0)

```text
ET₀,hr = [0.408·Δ·Rn,hr + γ·(37/(T+273))·u₂·(es − ea)] / [Δ + γ·(1 + 0.34·u₂)]    [mm/h]
Rn,hr  = netShortwaveFactor · Rs,hr        netShortwaveFactor = 0.77 (albedo 0.23; net longwave ignored,
                                           same stopgap as handoff §5.1)
Rs,hr  = shortwave_W_m2 · 0.0036           [MJ·m⁻²·h⁻¹]
evapMm,hr = max(0, ET₀,hr · 1.2)           (OPEN_WATER_FACTOR, same as the daily model)
```

Δ, γ, es and ea reuse the exported functions.

**Consistency property (test):** over 24 constant-condition hours (T 24, RH 50, u₂ 2.8,
P 101.3), with hourly Rn summing to 14 MJ, `Σ ET₀,hr` lies within **3 %** of
`referenceEt0(...)` (6.0 mm/day). The only difference is the aerodynamic coefficient,
24·37 = 888 vs 900.

**Known bias (disclosed):** ignoring net longwave and pavement heat storage (G) over-states
evaporation, so the model leans "dries sooner than reality". The feedback loop exists to
catch this (§12).

### 6.2a Solar radiation estimate from cloud cover (needed on WeatherAPI Free)

New pure module `src/lib/dryOut/solar.ts`. It only uses FAO-56 chapter 3. Eqs. 23, 24, 25,
32 and 37, Gsc and Example 8 were read from the page. Eqs. 28–31 and 33 are images on that
page and are given here in their standard published form.

```text
Inputs: interval [start, start+1h) in UTC, latDeg, lonDeg (east positive), cloudFrac c ∈ [0,1]
J   = day of year of the interval midpoint (UTC), 1..366
φ   = latDeg · π/180
dr  = 1 + 0.033·cos(2πJ/365)                                    (Eq. 23)
δ   = 0.409·sin(2πJ/365 − 1.39)                                 (Eq. 24)
ωs  = arccos(−tan φ · tan δ)   (clamp the arccos argument to [−1, 1])  (Eq. 25)
b   = 2π(J − 81)/364                                            (Eq. 33)
Sc  = 0.1645·sin(2b) − 0.1255·cos(b) − 0.025·sin(b)   [hour]    (Eq. 32)
tUTC = UTC clock hours at the interval midpoint (e.g. 17.5)
ω   = π/12 · ((tUTC + lonDeg/15 + Sc) − 12)                      (Eq. 31 with Lz = 0 (UTC), Lm = −lonDeg;
                                                                   0.06667·(Lz − Lm) = lonDeg/15)
ω1  = ω − π/24 ;  ω2 = ω + π/24                                 (Eqs. 29–30, t1 = 1 h)
clamp ω1, ω2 to [−ωs, ωs]; if ω1 ≥ ω2 → Ra = 0
Ra  = (12·60/π)·Gsc·dr·[(ω2 − ω1)·sinφ·sinδ + cosφ·cosδ·(sin ω2 − sin ω1)]   [MJ·m⁻²·h⁻¹] (Eq. 28)
      Gsc = 0.0820 MJ·m⁻²·min⁻¹
Rs  = (angstromA + angstromB · (1 − c)) · Ra        (Eq. 35 Ångström; a = 0.25, b = 0.50;
                                                     sunshine fraction n/N approximated by 1 − cloud fraction)
shortwaveWm2 = max(0, Rs) / 0.0036
```

- **Clear sky** (`c = 0`): `Rs = 0.75·Ra`, which equals FAO-56 Eq. 37's `Rso` at sea level,
  so the two are consistent.
- **Full overcast** (`c = 1`): `Rs = 0.25·Ra`.
- Using cloud fraction as a stand-in for sunshine fraction, and the hourly use of a
  daily-calibrated Ångström relation, are **approximations**. They're flagged in §11/§12.
- The 2019 western-Canada evaluation of cloud-based hourly models found poor accuracy at
  intermediate cloud cover with default coefficients. Expect ±30 % hourly radiation error
  on partly cloudy days.

**Golden checks (T2):**

| Check | Expected |
| --- | --- |
| Σ hourly Ra over 24 h for lat −20°, lon 0, 3 Sept (J = 246) | Within 2 % of FAO-56 Example 8's daily Ra **32.2 MJ·m⁻²·day⁻¹** |
| Ra at the interval containing local solar midnight | 0 |
| Peak-Ra interval for Lockport (lat 41.59, lon −88.05) on 2026-06-21 and 2026-12-21 | One of the two intervals adjacent to solar noon `tNoonUTC = 12 − lonDeg/15 − Sc` (≈ 17.6–18.1 h UTC, i.e. ~11:40 AM–12:05 PM CST depending on the date) |
| `c = 1` vs `c = 0` | Exactly a 1:3 ratio |

### 6.3 Film simulation

```text
film = 0                                   // assume dry before the warm-up window
for each interval i, oldest → newest:
  filmStart[i] = film
  if isRainy(i):                            // §6.4 predicate (mm OR probability)
      film = min(profile.rewetFilmMm, film + precipMm[i])    // capped by runoff (1.0 mm hard court)
      // no evaporation credited during a rainy interval
  else:
      if !daylight[i] && rhPct[i] >= cfg.dewRewetRhPct:      // overnight dew (95 %)
          film = max(film, cfg.dewRewetFilmMm)               // 0.2 mm
      film = max(0, film − evapMm,hr[i])
  filmEnd[i] = film
dry(i) := filmStart[i] <= cfg.dryFilmEpsMm                    // 0.05 mm
daylight[i] := provided by the adapter (WeatherAPI hour.is_day === 1)
```

- **The rain step was changed in revision 2.** Before, any rain reset the film to 1.0 mm,
  so a 0.1 mm drizzle "re-wet" the court as hard as a downpour. Now a film can't exceed the
  rain that actually fell, capped at the same residual-film runoff value the point model
  uses.
- **`isRainy` counts a probability-only hour (0 mm) as rain for gating but adds 0 mm of
  film.** That's correct: likely rain blocks coating without wetting the court in the
  simulation.
- **The rewet cap and dew film are illustrative and unsourced**, the same caveat as
  `SURFACE_PARAMS`. Both are config.

### 6.4 Hourly gating (intervals with `start ≥ floorToHour(asOf)`)

`isRainy(i) := precipMm[i] > gates.precipThresholdMm || precipProbPct[i] >= cfg.rainProbabilityBlockPct`.

Each interval gets `HourBlocker[]` in **this order**. It's workable iff the list is empty.

| Blocker | Condition |
| --- | --- |
| `rain` | `precipMm > gates.precipThresholdMm` |
| `rain_risk` | not `rain` and `precipProbPct ≥ cfg.rainProbabilityBlockPct` |
| `wet_surface` | `filmStart > cfg.dryFilmEpsMm` |
| `too_cold` | `tempC < gates.minTempC` |
| `too_hot` | `tempC ≥ gates.maxTempC` (air temp; practically never fires. See the §8.2 hot-surface caution.) |
| `dew_point` | `tempC − dewPoint(tempC, rhPct) < gates.dewPointMarginC` |
| `dark` | `!daylight` |
| `beyond_forecast` | `cureCoverageHours(i) < cfg.minCureCoverageHours` (12) |
| `cure_window_rain` | any `j` with `start_i < start_j < start_i + noRainWindowHours·1h` (within the forecast) and `isRainy(j)` |

`cureCoverageHours(i) = min(noRainWindowHours, (end of last interval − start_i)/1h)`.

**Soft cure-window rule (revision 4).** On a 3-day forecast, requiring the full 24 h
no-rain check inside the forecast would wipe out the last day entirely. So an interval is
still workable when at least `minCureCoverageHours` (12 h) of its cure window is visible and
rain-free. Any window that includes such an interval carries
`cureCoverageHours < noRainWindowHours` and `leadConfidence: "low"`, and the UI says
"Rain check only covers the next {n} h — re-check tomorrow."

### 6.5 Windows, dry-by, days

- **Run:** a maximal sequence of consecutive workable intervals.
- **Window:** a run with `hours ≥ cfg.minWindowHours` (4).
  `WorkWindow = { start, end = lastStart + 1h, hours, leadConfidence, cureCoverageHours }`.
  `cureCoverageHours` is the minimum over the window's intervals. If it is below
  `noRainWindowHours`, `leadConfidence` is forced to `"low"`.
- **`nextWindow`:** the earliest window, or `null`.
- **Dry-by:**
  - If `dry(nowIdx)`: `dryHoursFromNow = 0` and `dryBy = asOf`.
  - Otherwise: find the first `k ≥ nowIdx` with `filmEnd[k] ≤ eps`. Then
    `dryBy = start_k + 1h` and `dryHoursFromNow = round1((dryBy − asOf)/1h)`.
  - If there is no such `k`: both are `null`.
  - This is "first dry", not "stays dry".
- **`leadConfidence`** (by window start − asOf): `≤ 48 h` high, `≤ 96 h` medium, otherwise low.
- **Days:** group intervals with `start ≥ floor(asOf)` by local date
  (`Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" })`
  → `YYYY-MM-DD`). Keep dates, in order, while **at least one daylight interval on that date
  lacks `beyond_forecast`**, up to `horizonDays` (7). WeatherAPI Free yields **3 dates**
  (today, tomorrow, the day after; the last day's evening intervals are mostly
  `beyond_forecast`). Upgrade providers yield more, with no code change. For each day:

  | Field | Rule |
  | --- | --- |
  | `bestRun` | Longest run inside the day; on a tie, the earliest |
  | `verdict` | `workable` if `bestRun.hours ≥ minWindowHours`. `marginal` if 1–3 workable hours. `unknown` if every daylight interval carries `beyond_forecast`. Otherwise `not_workable`. |
  | `topBlockers` | Blocker counts over the day's daylight intervals, excluding `dark` and `beyond_forecast`. Top 3, ties broken by table order. |
  | `daylightHours` | `{ start, workable, primaryBlocker }[]`, where `primaryBlocker` is the first blocker, or `null` |
  | `leadConfidence` | From the day's first daylight interval |

### 6.6 "Now" read: the existing model, kept consistent with the simulation

```text
asOf     = ISO(current.time)       // ALL "now" logic uses asOf, never the wall clock → fixture-deterministic
weather  = { tempC, rhPct, windMs: windMs2, pressureKpa, precipNowMm   // all from NormalizedForecast.current
             radiationMJ: 0.77 · Σ(today-local hourly shortwave · 0.0036), asOf }
forecast = { noRainWindowHours: profile.noRainWindowHours,
             hourly: future intervals → { time: start,
                                          precipMm: isRainy(i) ? max(precipMm[i], 0.1) : precipMm[i] } }
             // rain-risk hours are presented to the point model as rain, so the "No rain in 24 h" gate
             // agrees with the outlook's cure_window_rain
now      = evaluateDryOut({ surfaceType: profile.surfaceType, weather, forecast,
                            dryHoursOverride: dryHoursFromNow /* number, or null = not within forecast */,
                            dataSource: "live" }, profile.gates)
```

- **`dryHoursOverride` (new, optional, T1).** Without it, the point model would compute
  dryness as `film / (daily ET₀·1.2/10)`. That can say "dry in 1.4 h" at dawn while the
  hourly simulation says "dry at 11 AM", so the headline and the outlook would contradict.
  With it, `now.surfaceDry` means "the simulation dries it within `dryWithinHours` (2 h)".
- **Consistency test (T5):** whenever `now.verdict === "workable"`, the current interval's
  blockers are a subset of `{ wet_surface, dark }`.
- **`isDaylightNow`** is reported separately; the model has no notion of darkness.

### 6.7 Configuration (acrylic today, swappable later)

New `src/lib/dryOut/profiles.ts` (`GateConfig` and `DEFAULT_GATES` live in `model.ts`
after T1):

```ts
export interface WindowConfig {
  minWindowHours: number;          // 4
  rainProbabilityBlockPct: number; // 50
  dryFilmEpsMm: number;            // 0.05
  dewRewetRhPct: number;           // 95
  dewRewetFilmMm: number;          // 0.2
  netShortwaveFactor: number;      // 0.77
  horizonDays: number;             // 7 (max columns; the provider horizon usually limits it: 3 on WeatherAPI Free)
  minCureCoverageHours: number;    // 12 — soft cure-window rule (§6.4)
  angstromA: number;               // 0.25 — FAO-56 Eq. 35, used only when estimating radiation from cloud
  angstromB: number;               // 0.50
  hotSurfaceCautionAirC: number;   // 32 (≈90 °F) — UI caution only, not a gate
  hotSurfaceCautionWm2: number;    // 600 — with the above: sunny + hot → "check surface temp"
}
export interface CoatingProfile {
  id: string;                      // "acrylic-hard-court"
  label: string;                   // "Acrylic hard-court coating"
  surfaceType: SurfaceType;        // "hard"
  gates: GateConfig;               // DEFAULT_GATES
  noRainWindowHours: number;       // 24
  rewetFilmMm: number;             // SURFACE_PARAMS.hard.defaultResidualFilmMm (1.0)
  window: WindowConfig;
}
export const ACRYLIC_HARD_COURT: CoatingProfile = { /* values above */ };
export const DEFAULT_PROFILE = ACRYLIC_HARD_COURT;
```

The tool always uses `surfaceType: "hard"`. There's no surface selector in v1, since
clay/Har-Tru courts aren't acrylic-coated.

---

## 7. Backend: capture, alerts, feedback

### 7.1 Options compared

| | **A. Netlify Functions + Netlify Blobs + Resend** | B. Email-list provider (Brevo / MailerLite / Loops) | C. Postgres (Netlify DB / Supabase / Neon) + Resend |
| --- | --- | --- | --- |
| New accounts | Resend | ESP | DB + Resend |
| Per-ZIP weather trigger | our scheduled function | **still** our scheduled function (ESPs can't compute weather) | our scheduled function |
| Double opt-in / unsubscribe | ours (~150 LOC, HMAC tokens) | built in | ours |
| Two sources of truth? | no | yes: the ESP list vs our ZIP/timezone/alert state | no |
| Cost now | $0 | $0 (free tiers brand emails) | $0 |
| Scale ceiling | ~2,000 subs (the cron lists and reads every sub record) | high | high |

**Decision: A. It still holds on re-check.** An ESP can't remove the scheduled job, which
is where the hard logic lives; it would only add a sync problem. Handlers depend on a
`KvStore` interface, so moving to C later is an adapter swap.

**Triggers:**

- **More than 1,500 active subs** (the cron logs a warning): plan the move to C.
- **The outreach session adopts a CRM:** add a nightly export/sync.

### 7.2 Endpoints

| Method & path | Behaviour |
| --- | --- |
| `GET /api/verdict?zip=NNNNN` | Returns `200 CoatCheckResult`. Errors: `400 {error:"invalid_zip"}`, `404 {error:"zip_not_found"}`. If the weather fetch fails, returns **200** with `degraded: true`, `now.verdict = "unknown"`, `days: []`, `nextWindow: null`. |
| `POST /api/subscribe` | Body `{ email, zip, role, company?, website /*honeypot*/, posthogId?, utm? }`. Validates, runs `getCoatCheck(zip)` to get the timezone, upserts a **pending** sub, sends the confirm email, and returns **`202 {ok:true}`** for any valid input (no email enumeration). Weather degraded → `503 {error:"weather_unavailable"}` (prevents storing a wrong timezone). |
| `GET /api/confirm?token=` | Checks the HMAC token (7-day expiry) and sets the sub `active`. Sends a lead notification to `LEAD_NOTIFY_TO` and a server event. Redirects `302` to `/can-i-coat-my-court-today?zip=…&confirmed=1`. An invalid or expired token redirects to `?confirm_error=1`. |
| `GET` and `POST /api/unsubscribe?token=` | GET sets `unsubscribed` and redirects 302 to `?unsubscribed=1`. POST (RFC 8058 one-click) sets it and returns `200`. The token doesn't expire. |
| `POST /api/feedback` | Body `{ zip, answer, observed?, comment?, shown }` → `204`. **One per `ipHash`+ZIP per UTC day.** Duplicates are silently 204'd without a write. |
| `GET /api/admin/export?type=subscriptions\|feedback` | CSV. Requires `Authorization: Bearer ${ADMIN_TOKEN}`; otherwise `401`. |
| scheduled `alerts-check` | `config.schedule = "@hourly"`. Has no HTTP path. |

**Cache headers** (verified syntax):

| Response | Headers |
| --- | --- |
| Verdict OK | `Cache-Control: public, max-age=300` + `Netlify-CDN-Cache-Control: public, durable, max-age=1800, stale-while-revalidate=300` + `Netlify-Vary: query=zip` |
| Degraded | `Netlify-CDN-Cache-Control: public, max-age=60` (no `durable`) |
| 400 / 404 | `Cache-Control: public, max-age=3600` |
| All other endpoints | `Cache-Control: no-store` |

The `Cache-Status` response header shows hits (`"Netlify Durable"; hit`).

**Rate limits.** Verified: code-based rules are available on all plans, but **Free allows
2 rules per project**. Spend them where abuse costs money:

- `verdict`: `rateLimit: { windowLimit: 30, windowSize: 60, aggregateBy: ["ip", "domain"] }`
- `subscribe`: `rateLimit: { windowLimit: 5, windowSize: 60, aggregateBy: ["ip", "domain"] }`
- Feedback uses the per-day dedupe above instead.

Enforcement can lag up to ~10 s, which is acceptable.

### 7.3 Alerts (scheduled, minimal)

Verified constraints: scheduled functions have a **30 s execution limit**, run **only on
published deploys** (previews need "Run now"), and cron runs in UTC. Each run:

1. `store.list("sub/")`, then read records with concurrency 20. Keep `status === "active"`
   and local hour (`Intl` in `sub.timezone`) `=== ALERT_LOCAL_HOUR` (5).
2. Group by ZIP and call `getCoatCheck(zip)` with concurrency 5. Stop starting new ZIPs at
   25 s elapsed and log `timedOut` (the remaining subs are picked up the next day).
3. `soonWindow` = the first window with `start < asOf + ALERT_LOOKAHEAD_HOURS (30)`. That
   covers today and tomorrow's daylight.
4. **Send iff** all three hold:
   - `soonWindow` exists
   - `sub.lastEvalHadSoonWindow !== true` (edge trigger: blocked last morning, open now)
   - `!sub.lastAlertAt || now − lastAlertAt ≥ 20 h`

   A new sub has `lastEvalHadSoonWindow` undefined, so it gets one alert on its first
   qualifying morning. That proves the pipeline works.
5. Always persist `lastEvalHadSoonWindow = !!soonWindow` and `lastEvalAt`. On send, also
   persist `lastAlertAt` and `lastAlertWindowStart`.
6. **Guards:**
   - `ALERTS_DRY_RUN === "true"` → log instead of sending.
   - Empty `PHYSICAL_ADDRESS` → error log `missing_physical_address`, no sends.
   - At most **90 emails per run** (Resend free: 100/day); log `overflow`.
   - More than 1,500 active subs → warning log.
7. **Email:**
   - Subject: `Looks workable near {ZIP}: {Day} {start}–{end}`.
   - Body: window, dry-by, top caveat, disclaimer, attribution, `PHYSICAL_ADDRESS`, unsubscribe link.
   - Link: `{SITE_URL}/can-i-coat-my-court-today?zip={zip}&utm_source=alert&utm_medium=email&utm_campaign=workable_alert`.
   - Headers:
     - `List-Unsubscribe: <{SITE_URL}/api/unsubscribe?token=…>, <mailto:{CONTACT_EMAIL}?subject=unsubscribe>`
     - `List-Unsubscribe-Post: List-Unsubscribe=One-Click`
8. Returns and logs one JSON line: `{ considered, evaluatedZips, sent, skipped, overflow, timedOut, dryRun }`.

### 7.4 Records (Netlify Blobs, `getStore({ name, consistency: "strong" })`)

Store `subscriptions`, key `sub/{emailHash}/{zip}`. `emailHash` = the first 32 hex chars
of sha256(trimmed lowercase email). Max **3 ZIPs per email**; a 4th → `202`, not stored.

```ts
interface Subscription {
  id: string;                 // `${emailHash}/${zip}`
  email: string; zip: string; placeName: string; stateCode: string; lat: number; lon: number;
  timezone: string;           // IANA, from getCoatCheck at subscribe time (never a fallback)
  role: "contractor" | "facility" | "other";
  company?: string;           // ≤ 120 chars
  status: "pending" | "active" | "unsubscribed";
  createdAt: string; confirmedAt?: string; unsubscribedAt?: string;
  lastEvalAt?: string; lastEvalHadSoonWindow?: boolean;
  lastAlertAt?: string; lastAlertWindowStart?: string;
  posthogId?: string;
  utm?: { source?: string; medium?: string; campaign?: string; content?: string; term?: string };
}
```

A re-subscribe of an existing `active` record → `202` and no change. A re-subscribe of a
`pending` or `unsubscribed` record → set it to `pending` and resend the confirm email.

Store `feedback`, key `{YYYY-MM-DD}/{ipHash}-{zip}`. The deterministic key gives the
1-per-day dedupe: if the key already exists, skip the write.

```ts
interface FeedbackRecord {
  id: string; createdAt: string; zip: string;
  answer: "yes" | "no";
  observed?: "dry" | "wet" | "raining" | "other";   // only when answer = "no"
  comment?: string;                                  // trimmed, ≤ 500
  shown: { verdict: DryOutVerdict; reasons: DryOutReason[]; asOf: string; currentFilmMm: number;
           dryHoursFromNow: number | null; nextWindowStart: string | null; profileId: string };
  ipHash: string;                                    // sha256(ip + TOKEN_SECRET), first 16 hex; never the raw IP
}
```

`shown` is client-echoed and can be tampered with. That's acceptable for crowd validation:
weather can be re-derived later for any `(zip, asOf)`.

### 7.5 Security & runtime details (decided, not left to the implementer)

- **Tokens:** `b64url(JSON payload) + "." + b64url(HMAC-SHA256(payloadB64, TOKEN_SECRET))`.
  - Payload: `{ p: "confirm" | "unsub", id, exp }` (`exp` in unix seconds; `0` = never expires).
  - Implementation: Web Crypto `crypto.subtle` (typed by the DOM lib) and `btoa`/`atob` with
    `+/=` ↔ `-_` replacement. **No `Buffer`, no Node imports.**
  - Compare signatures in constant time (XOR over bytes).
- **Client IP:** the `x-nf-client-connection-ip` request header, falling back to
  `x-forwarded-for`'s first entry, then `"unknown"`.
- **Env access:** `src/server/runtime/env.ts` contains a module-local
  `declare const process: { env: Record<string, string | undefined> };` (there's no
  `@types/node`; Netlify documents `process.env` for functions). It exports
  `readEnv(): ServerEnv`. Handlers take `env` as an injected dependency, so tests pass plain
  objects.
- **Never log raw emails** (log `emailHash`). Honeypot filled → fake `202`. Double opt-in
  stops the form being used to email strangers.
- **Env vars** (Netlify UI; names-only list in `.env.example`):

  | Group | Variables |
  | --- | --- |
  | Weather | `WEATHERAPI_KEY` (free-plan key; required) |
  | Server | `RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_REPLY_TO` (`hello@surfaceplanner.app`), `LEAD_NOTIFY_TO` (`hello@surfaceplanner.app`), `PHYSICAL_ADDRESS` (Q3; one footer line; never committed), `TOKEN_SECRET`, `ADMIN_TOKEN`, `SITE_URL`, `ALERTS_DRY_RUN`, `POSTHOG_KEY`, `POSTHOG_HOST` (`https://us.i.posthog.com`) |
  | Client | `VITE_POSTHOG_KEY`, `VITE_POSTHOG_HOST` |

  Server values are read only through `readEnv()` at request time, never at module load,
  so tests inject them. `.env.example` lists every name with an empty value, except the
  placeholder `PHYSICAL_ADDRESS="Business Name · PO Box 000, City, ST 00000"`.

---

## 8. Response DTO and UI

### 8.1 `CoatCheckResult` (`src/lib/coatCheck/types.ts`, shared by server and client)

```ts
import type { DryOutRead, DryOutVerdict } from "../dryOut/types.ts";

export type HourBlocker =
  | "rain" | "rain_risk" | "wet_surface" | "too_cold" | "too_hot"
  | "dew_point" | "dark" | "beyond_forecast" | "cure_window_rain";
export type LeadConfidence = "high" | "medium" | "low";
export interface WorkWindow { start: string; end: string; hours: number; leadConfidence: LeadConfidence; cureCoverageHours: number; }
export interface DaylightHour { start: string; workable: boolean; primaryBlocker: HourBlocker | null; }
export interface DayOutlook {
  date: string; verdict: DryOutVerdict; bestRun: WorkWindow | null;
  topBlockers: HourBlocker[]; daylightHours: DaylightHour[]; leadConfidence: LeadConfidence;
}
export interface CoatCheckResult {
  zip: string;
  place: { name: string; stateCode: string; lat: number; lon: number };
  timezone: string; generatedAt: string; asOf: string; profileId: string; degraded: boolean;
  now: DryOutRead; isDaylightNow: boolean; hotSurfaceCaution: boolean;
  currentFilmMm: number; dryBy: string | null; dryHoursFromNow: number | null;
  nextWindow: WorkWindow | null; days: DayOutlook[];   // days.length = provider-limited (3 on WeatherAPI Free)
  radiationEstimated: boolean;     // true when shortwave came from the cloud-cover estimate (§6.2a)
  current: { tempC: number; rhPct: number; dewPointC: number } | null;
  weatherSource: { name: string; url: string; attribution: string } | null;  // from NormalizedForecast.source; null when degraded
}
export type CoatCheckErrorCode = "invalid_zip" | "zip_not_found" | "rate_limited" | "weather_unavailable" | "network";
export interface CoatCheckError { error: CoatCheckErrorCode; }
```

`hotSurfaceCaution` is true when `current.tempC ≥ hotSurfaceCautionAirC` and the current
interval's shortwave is ≥ `hotSurfaceCautionWm2`. It never changes the verdict. JSON must
never contain `Infinity` or `NaN`; a test asserts this.

### 8.2 Page `/can-i-coat-my-court-today` (Direction A, existing primitives)

Top to bottom:

1. **`NavBar`** (reused; T7 fixes its links for non-home routes).
2. **Hero.**
   - `Eyebrow` "FREE TOOL · ACRYLIC COURT COATING". H1 "Can I coat my court today?". One-line sub.
   - `ZipForm`: `DarkInput`, `inputMode="numeric"`, `inputProps={{ maxLength: 5, pattern: "\\d{5}" }}`, plus `AccentButton` "Check my ZIP".
   - Submitting replaces the URL with `?zip=` (shareable). A `?zip=` present on load auto-runs.
3. **`VerdictPanel`** (`SurfaceCard`):
   - Status word + sentence (table below).
   - "Near the center of 60441 · Lockport, IL".
   - Dry-by line; next-window line; "Forecast as of 6:42 AM CST".
   - The always-visible short disclaimer (§11).
   - If `hotSurfaceCaution`: "Hot and sunny: dark court surfaces can exceed 140 °F even when the air is around 90 °F. Check surface temperature before coating."
4. **`GateChecklist`.** Five rows from `now`: a ✓/✕ mark plus the value in °F (°C secondary).
   - "Not raining now"
   - "No rain expected in the next 24 h"
   - "Air temperature at least 50 °F (now 47 °F)"
   - "At least 5 °F above the dew point (now 3 °F)"
   - "Surface dry (estimated)"

   Notes:
   - Revision 2 removed the old "50–140 °F" range, because air temperature can't meaningfully reach 140 °F.
   - The dew-point row value is `cDeltaToF(tempC − dewPointC)`.
5. **`WeekOutlook`** (heading "Next {days.length} days").
   - One column per `days` entry (3 on WeatherAPI Free). Each has a verdict chip, the best run ("10 AM–3 PM · 5 h") or its first top blocker's copy, and a row of daylight-hour ticks colored workable/blocked.
   - Days with `leadConfidence !== "high"` show "lower confidence".
6. **`FeedbackControl`.**
   - "Was this right?" [Yes] [No].
   - No → chips: "It was dry and workable" / "Still wet" / "It was raining" / "Something else", an optional comment (≤ 500), and [Send].
   - Then: "Thanks — this helps us tune the model."
   - Once per ZIP per page session.
7. **`AlertSignupForm`.** Shown only when a non-degraded result is displayed.
   - Heading "Email me when {ZIP} looks workable".
   - Fields: email; role radio ("I'm a surfacing contractor" / "I manage courts or a facility" / "Other"); company (shown only for contractor); hidden honeypot `website`.
   - Consent line (§11), then [Notify me].
   - Success: "Check your inbox to confirm."
   - Query flags `confirmed=1`, `unsubscribed=1` and `confirm_error=1` → react-toastify toast.
8. **`Disclaimer`** (§11) plus attribution links.
9. **`CoatCheckFaq`** (§9) plus a link to the guide page and a CTA "Want this for every job, every crew, every morning?" → `/#waitlist`.
10. **`Footer`** (reused) with links to the tool, the guide and `/privacy`.

**Status mapping** (`src/constants/coatCheckCopy.ts`). Revision 2 softened the words from
"YES/NO" to avoid over-claiming.

| Condition | Status word | Sentence |
| --- | --- | --- |
| `now.verdict = workable` and `isDaylightNow` | **LOOKS WORKABLE** | `dryHoursFromNow > 0` → "Should be dry by {time}." Otherwise: "Conditions look workable now." |
| `workable` and not daylight | **NOT NOW** | "Conditions are OK, but it's dark. Next window: {window}." |
| `marginal` | **ALMOST** | `surface_wet` → "Still drying — estimated dry by {time \| 'later than the forecast shows'}." |
| `not_workable` | **NOT TODAY** if `nextWindow` doesn't start today, otherwise **NOT YET** | First reason's copy + " Next window: {window \| `none in the next ${days.length} days`}." |
| `unknown` | **CAN'T TELL** | "We couldn't get weather for this ZIP right now. Try again in a few minutes." |

**Reason/blocker copy:**

| Key(s) | Copy |
| --- | --- |
| `precipitating`, `rain` | "It's raining." |
| `rain_forecast_in_window`, `cure_window_rain` | "Rain is likely within 24 hours — fresh coating needs to stay dry." |
| `rain_risk` | "Rain is likely ({p}% chance)." |
| `too_cold` | "Too cold — acrylic coatings need at least 50 °F and rising." |
| `too_hot` | "Too hot to coat." |
| `dew_point_margin`, `dew_point` | "Too close to the dew point — condensation risk." |
| `surface_wet`, `wet_surface` | "Surface likely still wet." |
| `dark` | "After dark." |
| `beyond_forecast` | "Beyond the reliable forecast." |

**Window caveat:** if `nextWindow.cureCoverageHours < 24`, append "Rain check only covers
the next {cureCoverageHours} h of the 24 h needed — check again tomorrow." to the
next-window line.

**Colors.** Add `statusCaution: "#e6a23a"` and `statusStop: "#e5533d"` to `COLORS` in
`src/theme/tokens.ts`. In `theme.ts`, extend the module augmentation with
`interface Palette { status: { go: string; caution: string; stop: string } }` and the
optional twin in `PaletteOptions`. Set
`palette.status = { go: COLORS.accent, caution: COLORS.statusCaution, stop: COLORS.statusStop }`.
`unknown` uses `text.tertiary`. The hex values are a design default.

---

## 9. SEO

- **Tool route** `/can-i-coat-my-court-today` → prerendered `dist/can-i-coat-my-court-today/index.html`.
  - `<title>` "Can I Coat My Tennis Court Today? Free Dry-Time & Weather Check | SurfacePlanner"
  - Description: "Enter your ZIP to see if it's dry and warm enough to apply acrylic court coating today, when the surface should be dry after rain, and your next workable window over the next few days. Free."
  - Canonical: no query string.
  - JSON-LD `WebApplication`: `applicationCategory: "UtilitiesApplication"`, `isAccessibleForFree: true`, `offers.price "0"`, `publisher` → `#organization`.
- **Guide route (new in revision 2)** `/guides/how-long-after-rain-to-coat-a-tennis-court` → prerendered.
  - **Why:** a tool page whose H1 is "Can I coat my court today?" is a weak match for the
    query "how long after rain can you paint a tennis court". A dedicated, static
    ~800–1,000-word article with that question as its H1 is the page that can rank, and it
    links to the tool.
  - `<title>` "How Long After Rain Can You Coat a Tennis Court? | SurfacePlanner".
  - **Content outline**, written **only** from `docs/surface-dry-out-read.md` (no new
    claims; link the manufacturer specs it cites, no brand endorsements):
    1. The short answer (sloped hard court, sun and breeze: often touch-dry in ~1–2 h; shade, low spots and dew longer).
    2. Dry isn't enough: the coating gates (≥ 50 °F and rising, surface < 140 °F, above the dew point, no rain during and ~24 h after).
    3. What slows drying (humidity, calm air, cloud, shade, puddles, porous or worn surfaces).
    4. Dew: why mornings can be wet after a dry night.
    5. A worked example (research §5, in °F).
    6. A "Check your ZIP" CTA → tool.
  - JSON-LD `Article` (headline, `datePublished`, `author` = Organization).
- **FAQ on the tool page:** 5 Q&As (strings in `coatCheckCopy.ts`) with `FAQPage` JSON-LD.
  - **Expectation set:** Google has limited FAQ rich results to well-known government and
    health sites since 2023, so this markup won't produce rich snippets. It's kept for
    on-page content and AI/answer engines.
  - Q1 "How long after rain can you coat a tennis court?"
  - Q2 "What temperature do you need to apply acrylic court coating?"
  - Q3 "Why does the dew point matter?" (Say the 5 °F / 3 °C margin is **common coatings practice**, not a cited rule.)
  - Q4 "How long must new coating stay dry?"
  - Q5 "How accurate is this tool?"
- **Sitemap and llms.txt:** `public/sitemap.xml` and `public/llms.txt` add both URLs.
- **Internal links:** NavBar "Free tool" link, plus Footer links to the tool and the guide.
- **Not in v1:** programmatic per-city pages (thin-content risk; revisit with traffic data).

---

## 10. Analytics (lightweight, cookieless)

**Client** (`src/lib/analytics.ts`):

- Exports `initAnalytics()` and `track(event, props?)`. Both are **no-ops** when
  `VITE_POSTHOG_KEY` is unset or `typeof window === "undefined"` (prerender, tests).
- Otherwise `import("posthog-js")` dynamically after first paint and init with:
  - `api_host: VITE_POSTHOG_HOST`
  - `persistence: "memory"` (page-view-scoped state, no cookie or localStorage)
  - `autocapture: false`, `capture_pageview: true`, `disable_session_recording: true`

  `posthog.get_distinct_id()` is passed to `/api/subscribe` as `posthogId`.

**Server** (`src/server/analytics.ts`):

- `POST {POSTHOG_HOST}/i/v0/e/` with body
  `{ api_key: POSTHOG_KEY, event, distinct_id: sub.posthogId ?? emailHash, properties }`.
  This is the verified endpoint; missing fields still return 200 but aren't ingested.
- Fire-and-forget, 2 s timeout, never throws.

| Event | Where | Props |
| --- | --- | --- |
| `$pageview` | client (auto; UTM captured) | — |
| `coat_check_zip_submitted` | client | `zip3` |
| `coat_check_verdict_shown` | client | `verdict`, `hasNextWindow`, `nextWindowLeadHours`, `degraded`, `zip3` |
| `coat_check_verdict_failed` | client | `error` (`CoatCheckErrorCode`) |
| `alert_signup_submitted` | client | `role`, `zip3` |
| `alert_signup_confirmed` | server | `role`, `zip3` |
| `feedback_submitted` | client | `answer`, `observed`, `verdict` |
| `alert_email_sent` | server | `zip3`, `windowLeadHours` |
| `waitlist_cta_clicked` | client | `from: "coat_check"` |

**Funnel:** `$pageview` (tool path) → `coat_check_zip_submitted` → `coat_check_verdict_shown`
→ `alert_signup_submitted` → `alert_signup_confirmed`, broken down by `utm_source` and
`utm_campaign`.

**Privacy:** never send a full ZIP or an email to analytics (`zip3` = the first 3 digits).

**Ground truth** for signups and feedback stays in Blobs (the admin export) if analytics
under-counts.

---

## 11. Honesty / disclaimer copy (verbatim, in `coatCheckCopy.ts`)

- **Short (under the verdict, always visible):**
  > "Best-guess estimate from the forecast near the center of your ZIP — not a measurement of your court. Always check the surface and follow your coating manufacturer's instructions."

- **Full disclaimer block:**
  > "**How this works.** We combine the hourly forecast for your ZIP with standard evaporation physics (FAO-56 Penman–Monteith) and the application limits acrylic court-coating manufacturers publish: at least 50 °F, staying above the dew point, and no rain during application and the following 24 hours.
  >
  > **What it can't see:** your court's actual surface temperature (on hot, sunny days it can pass the 140 °F limit even when the air is far cooler, and at dawn it can sit below the air temperature and collect condensation), shade, puddles and low spots, drainage, how much water your court actually held, whether temperatures are rising, or your product's label. Dry times assume a thin water film on a sloped, non-porous hard court, and tend to be optimistic; after heavy rain, low spots take longer. Forecasts get less reliable after about 2 days. Tuned for acrylic hard-court coatings — not for clay/Har-Tru, crack fillers or cushion systems. This is free guidance, not a guarantee; the call on site is yours."

- **Attribution** (built from `result.weatherSource`, so it follows the active provider):
  > "Powered by WeatherAPI.com · ZIP data © GeoNames (CC BY 4.0)"

  Link to the provider and geonames.org.

- **Also required in the disclaimer block:** render `WEATHERAPI_DISCLAIMER` (§5.1,
  verbatim from WeatherAPI's terms). When `radiationEstimated`, add: "Sunshine is estimated
  from forecast cloud cover, which adds uncertainty to dry times."

- **Email footer:** the short disclaimer + attribution + `PHYSICAL_ADDRESS` (env, Q3) +
  > "You're getting this because you asked for workable-weather alerts for {ZIP}. Unsubscribe."

- **Consent line:**
  > "We'll email you when {ZIP} looks workable (at most once a day, usually after rain clears) and occasionally about SurfacePlanner. Unsubscribe anytime. See our privacy policy."

---

## 12. Risks & mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| **Model accuracy:** unsourced film depths; longwave and G ignored (optimistic drying); air temp used for surface gates; ZIP centroid ≠ court | Wrong calls erode trust | Softened status words and honest copy (§8.2, §11); hot-surface caution; lead-time confidence; **feedback loop** reviewed weekly via the admin export. `observed = "wet"` on a "workable" verdict → raise `rewetFilmMm` or lower `netShortwaveFactor`. |
| **Too pessimistic** (0 mm threshold, 50 % probability, 24 h cure) | Tool says "no" too often | All config; Q8. `observed = "dry"` on a "not workable" verdict → loosen. |
| **Headline vs outlook contradiction** | Confusing | Fixed by design (§6.6): `dryHoursOverride` + shared `isRainy` + a consistency test. |
| **Free quota (100k calls/month, 2 per refresh)** | Quota exhausted mid-month → every lookup "CAN'T TELL" | 30-min CDN cache per ZIP; only valid ZIPs call out; 30/min/IP limit; log `X-RateLimit-Remaining`. If monthly use passes ~70k, raise the CDN TTL to 60 min or buy Starter ($7). |
| **Estimated radiation** (cloud → sunshine, Ångström used hourly) | Dry times off by an hour or more on partly cloudy days | Disclosed (§11). Feedback loop. Starter's measured `short_rad` drops in automatically (the adapter prefers it when present). |
| **3-day horizon** | Thin "next window" when rain persists | Copy says "none in the next 3 days". The soft cure rule (§6.4) keeps day 3 judgeable. Alerts only look 30 h ahead anyway. |
| **WeatherAPI data quality** (unknown models; "maximum" hourly wind; undocumented hour alignment) | Worse calls than Open-Meteo | The provider port. Compare feedback `no` rates over the first 4 weeks; build the deferred Open-Meteo adapter (§5.2, $29) if clearly worse. |
| **Netlify Free hard cap pauses the whole site** | Landing page down | Measured budget below. Previews are free; ≤ 6 production deploys/month; hero image shrink (T16); weekly usage check during ads. |
| **ZIP enumeration** burning the weather budget | Quota exhaustion | Only known ZIPs reach the weather API; 30/min/IP platform limit; CDN cache. |
| **Form abuse / email bombing** | Resend suspension | Double opt-in, honeypot, 5/min/IP limit, 3 ZIPs per email, generic 202. |
| **Resend free 100/day** | Missed alerts | 90/run cap + overflow log; upgrade when active subs exceed ~80. |
| **Scheduled 30 s limit** | Partial runs | Timezone sharding (05:00 local), concurrency, 25 s budget, >1,500-sub warning → background function or Postgres. |
| **Seasonality** | Mostly "too cold" in the north until spring | Q10; northern signups become spring alerts. |
| **Compliance** (CAN-SPAM address, privacy policy) | Legal | `PHYSICAL_ADDRESS` env (Q3); every send refuses while it's empty. The simplemobiledev.com policy must be updated before signups go live (Q6). |
| **GeoNames refresh drift** | New ZIPs missing | README documents a yearly refresh; `zip_not_found` copy suggests a nearby ZIP. |

**Netlify Free credit budget**

Measured from the current `dist/`:
- **JS bundle:** 536 KB raw (≈ 170 KB gzipped).
- **Hero JPG:** 579 KB.
- **Fonts:** ≈ 150 KB (woff2).
- **HTML:** 69 KB raw.

Per first visit, that's ≈ **0.9 MB for the landing page** and ≈ **0.35 MB for the tool page**,
which has no hero image.

Credits per month:

| Item | Credits |
| --- | --- |
| 6 production deploys (15 each) | 90 |
| 10k uncached verdicts (~1 s at 1 GB each) | ≈ 28 |
| Hourly cron | ≈ 2 |
| Requests | ≈ 1 |
| **Left for bandwidth (20 credits/GB)** | **≈ 180 credits ≈ 9 GB** |

9 GB is about 10k landing visits or about 25k tool visits a month, roughly double after T16.
**The user's expectation (Q5) holds for organic traffic and a modest ad test.** The real
risk is the hard pause, not cost, so watch the usage page.

---

## 13. File map

```text
CHANGED  src/lib/dryOut/model.ts            GateConfig/DEFAULT_GATES exported, gates param, dryHoursOverride, dryingHours(0)
CHANGED  src/lib/dryOut/types.ts            DryOutInputs.dryHoursOverride?: number | null
NEW      src/lib/dryOut/profiles.ts         WindowConfig, CoatingProfile, ACRYLIC_HARD_COURT
NEW      src/lib/dryOut/units.ts            windSpeed10mTo2m, wm2ToMJPerHour, cToF, cDeltaToF
NEW      src/lib/dryOut/forecastWindows.ts (+ .test.ts)
NEW      src/lib/coatCheck/types.ts
NEW      scripts/build-zip-data.mjs
NEW      src/server/data/zipData.generated.ts + src/server/data/README.md
NEW      src/server/zip/lookupZip.ts (+ .test.ts)
NEW      src/server/weather/types.ts, provider.ts (+ .test.ts)
NEW      src/lib/dryOut/solar.ts (+ solar.test.ts)
NEW      src/server/weather/weatherApi.ts (+ .test.ts, __fixtures__/weatherapi-60441-{forecast,history}.json)
CHANGED  src/assets/hero-court.jpg → hero-court.webp (T16) + its importing section
NEW      src/server/coatCheck/getCoatCheck.ts (+ .test.ts)
NEW      src/server/runtime/env.ts, src/server/http.ts, src/server/analytics.ts
NEW      src/server/store/kv.ts, subscriptions.ts, feedback.ts
NEW      src/server/security/tokens.ts, hash.ts, clientIp.ts (+ tests)
NEW      src/server/email/resend.ts, templates.ts (+ tests)
NEW      src/server/handlers/{verdict,subscribe,confirm,unsubscribe,feedback,adminExport}.ts (+ tests)
NEW      src/server/alerts/runAlerts.ts (+ test)
NEW      src/test/memoryKv.ts               in-memory KvStore for tests
NEW      netlify/functions/{verdict,subscribe,confirm,unsubscribe,feedback,admin-export,alerts-check}.ts  (entry files only)
CHANGED  netlify.toml, package.json, tsconfig.app.json, .gitignore;  NEW .env.example
NEW      src/api/coatCheckApi.ts, src/constants/coatCheckCopy.ts, src/constants/seo.ts, src/lib/coatCheck/format.ts
CHANGED  src/routing/navigationRoutes.ts, src/routing/router.ts
NEW      src/pages/CoatCheck.tsx, src/pages/CoatGuide.tsx, src/pages/Privacy.tsx, src/hooks/usePageMeta.ts
NEW      src/components/coatCheck/{ZipForm,VerdictPanel,GateChecklist,WeekOutlook,FeedbackControl,AlertSignupForm,Disclaimer,CoatCheckFaq}.tsx
CHANGED  src/components/sections/NavBar.tsx, Footer.tsx
CHANGED  src/theme/tokens.ts, src/theme/theme.ts
CHANGED  src/entry-server.tsx, scripts/prerender.mjs
CHANGED  public/sitemap.xml, public/llms.txt
NEW      src/lib/analytics.ts
CHANGED  docs/mobile-handoff-surface-dry-out.md (T14 notes only)
```

---

## 14. Implementation tasks (ordered; one commit each)

**Rules for every task:**

- Follow `CLAUDE.md`: no raw hex outside `tokens.ts`, reuse primitives, strict TS, import
  order.
- Server/unit tests for non-DOM code start with the line `// @vitest-environment node`.
- **No real network in tests.** Inject `fetch`, the store, `now: () => Date`, `env` and the
  email-send function.
- **Never edit `testVectors.ts`** to make a test pass.
- **Done = `pnpm verify` green AND `pnpm test` green**, plus the task's own acceptance.
- If something in this plan turns out to be factually wrong (an API field, a library API),
  **stop and report** rather than improvising a different design.

### T1 — Configurable gates, `dryHoursOverride`, zero-film fix

- **Files:** `src/lib/dryOut/model.ts`, `src/lib/dryOut/types.ts`,
  `src/lib/dryOut/profiles.ts` (new), `src/lib/dryOut/model.test.ts`.
- **Do:**
  1. In `model.ts`, `export interface GateConfig { minTempC; maxTempC; dewPointMarginC; precipThresholdMm; dryWithinHours }`
     (all `number`). Rename `GATE` to `export const DEFAULT_GATES: GateConfig`, keeping
     the values and comments.
  2. Change the signature to `evaluateDryOut(inputs: DryOutInputs, gates: GateConfig = DEFAULT_GATES)`.
     Replace every `GATE.` with `gates.`. Change `rainExpectedInWindow(forecast, asOf, thresholdMm: number)`
     and pass `gates.precipThresholdMm`.
  3. In `types.ts`, add `dryHoursOverride?: number | null` to `DryOutInputs`, with the doc
     comment: "Caller-supplied dry time in hours (e.g. from an hourly film simulation).
     `undefined` → computed from film/rate; `null` → will not dry within the caller's
     horizon (treated as never)."
  4. In `evaluateDryOut`, replace the `rawDryHours` line with:
     `const rawDryHours = inputs.dryHoursOverride === undefined ? dryingHours(filmMm, ratePerHr) : (inputs.dryHoursOverride ?? Number.POSITIVE_INFINITY);`
  5. In `dryingHours`, add `if (filmMm <= 0) return 0;` as the first line.
  6. Create `profiles.ts` per §6.7, with `rewetFilmMm: SURFACE_PARAMS.hard.defaultResidualFilmMm`.
- **New tests** (append to `model.test.ts`):
  - `dryingHours(0, 0) === 0`.
  - Scenario-1 input with `dryHoursOverride: 0` → `workable`, `dryHoursEstimate === 0`.
  - With `dryHoursOverride: 3` → `marginal`, reasons `["surface_wet"]`, `dryHoursEstimate === 3`.
  - With `dryHoursOverride: null` → `marginal`, `dryHoursEstimate === null`.
  - Scenario 1 with `{ ...DEFAULT_GATES, minTempC: 30 }` → `not_workable` including `too_cold`.
- **Accept:** every pre-existing test passes unchanged, and the 5 new tests pass.

### T2 — Forward-window module (pure)

- **Files:** `src/lib/dryOut/units.ts`, `src/lib/dryOut/solar.ts` (+ `solar.test.ts`),
  `src/lib/dryOut/forecastWindows.ts`, `src/lib/dryOut/forecastWindows.test.ts`,
  `src/lib/coatCheck/types.ts` (§8.1 types).
- **Input type:**

  ```ts
  export interface SimHour { start: string; tempC: number; rhPct: number; windMs2: number;
    pressureKpa: number; precipMm: number; precipProbPct: number; shortwaveWm2: number; daylight: boolean; }
  ```

  Ascending, 1 h steps.
- **Exports** (pure; no `new Date()` without an argument, no `Date.now()`):
  - `windSpeed10mTo2m(u10) = u10 * 4.87 / Math.log(67.8 * 10 - 5.42)`
  - `wm2ToMJPerHour(w) = w * 0.0036`, `cToF(c) = c * 9 / 5 + 32`, `cDeltaToF(d) = d * 9 / 5` (in `units.ts`)
  - `referenceEt0Hourly({ tC, rhPct, windMs, rnMJPerHr, pressureKpa }): number` (§6.2)
  - `hourlyEvapMm(h: SimHour, profile: CoatingProfile): number`
  - `isRainy(h: SimHour, profile): boolean`
  - `simulateFilm(hours, profile): { filmStart: number[]; filmEnd: number[] }` (§6.3)
  - `gateHours(hours, film, asOf, profile): { index: number; blockers: HourBlocker[] }[]` (§6.4)
  - `findRuns(gated, hours): WorkWindow[]` (all runs, any length, with `leadConfidence` vs `asOf`)
  - `findNextWindow(runs, profile): WorkWindow | null`
  - `computeDryBy(hours, film, asOf, profile): { dryBy: string | null; dryHoursFromNow: number | null }`
  - `buildDays(hours, gated, runs, timezone, asOf, profile): DayOutlook[]` (§6.5)
  - `leadConfidence(startIso, asOf): LeadConfidence`
  - `solar.ts`: `extraterrestrialRadiationHourly(startIso, latDeg, lonDeg): number`
    (MJ·m⁻²·h⁻¹, §6.2a) and
    `estimateShortwaveWm2(startIso, latDeg, lonDeg, cloudFrac, angstromA, angstromB): number`.
    Day of year J comes from the interval midpoint's UTC date:
    `Math.floor((Date.UTC(y, m, d) − Date.UTC(y, 0, 0)) / 86_400_000)`.
- **Test helper** (inside the test file): `makeHours({ startIso, count, base, overrides?: Record<number, Partial<SimHour>> })`.
  Daylight is 13:00–23:00 UTC (= 07:00–17:00 America/Chicago in winter). Shortwave is
  `800 · sin(π · (hourOfDaylight + 0.5) / 10)` in daylight and 0 otherwise. Defaults:
  T 24, RH 50, `windMs2` 2.8, P 101.3, 0 mm, 0 %.
- **Required tests:**
  1. ET consistency (§6.2), within 3 %.
  2. Dry sunny horizon matching WeatherAPI Free: 24 h of history, then today + 2 days. Set
     `asOf` at 12:00 UTC on day 1, and the last interval starts 23:00 local on day 3.
     - every `filmStart` is 0
     - `buildDays` returns exactly 3 days, all `workable`
     - `nextWindow.start` = the first daylight interval ≥ asOf
     - intervals with < 12 h of forecast after their start carry `beyond_forecast`; none
       earlier do
     - the day-3 `bestRun` has `cureCoverageHours < 24` and `leadConfidence === "low"`
  2b. The same with a rainy interval 15 h after a day-3 morning interval → that interval has
      `cure_window_rain` (rain inside the visible part of its cure window).
  3. Rain 2 mm/h until 14:00 UTC, then sunny:
     - `filmStart` at 14:00 = 1.0
     - `computeDryBy` gives a `dryBy` between 15:00 and 18:00 UTC
     - every daylight interval before `dryBy` has `wet_surface`
     - `nextWindow.start ≥ dryBy`
  4. Drizzle 0.1 mm at one night hour → film ≤ 0.1 after it (not 1.0). This is the revision-2 rewet rule.
  5. Day 1 at 8 °C, day 2 at 20 °C → day 1 `not_workable` with `topBlockers[0] === "too_cold"`, day 2 `workable`.
  6. One rainy interval starting at asOf + 20 h (2 mm) → every interval with start in [floor(asOf), asOf + 20 h) has `cure_window_rain` in its blockers; the rainy interval itself has `rain`.
  7. Exactly 3 workable hours in a day → `marginal`, and no window starts that day.
  8. Overnight RH 97 % → the first daylight interval has `wet_surface`, cleared within ≤ 2 intervals.
  9. `precipProbPct 60`, `precipMm 0` → `rain_risk`, and `filmEnd` unchanged by that hour.
  10. Grouping with `America/Chicago` puts 05:00 UTC on the previous local date.
  11. `leadConfidence`: +24 h high, +72 h medium, +120 h low.
  12. **Solar (`solar.test.ts`):**
      - Σ over 24 hourly intervals of `extraterrestrialRadiationHourly` for 2026-09-03 at
        lat −20, lon 0 is within 2 % of **32.2** (FAO-56 Example 8).
      - Ra = 0 for an interval at local solar midnight.
      - For lat 41.59, lon −88.05 on 2026-06-21 and 2026-12-21, the max-Ra interval is one
        of the two adjacent to `12 − lonDeg/15 − Sc` hours UTC.
      - `estimateShortwaveWm2(…, 1)` / `estimateShortwaveWm2(…, 0)` = 1/3 (±1e-9) for a
        daylight interval.
      - The result is never negative.
- **Accept:** all tests pass; `grep -n "Date.now\|new Date()" src/lib/dryOut/forecastWindows.ts src/lib/dryOut/solar.ts` finds nothing.

### T3 — ZIP data + lookup

- **Files:** `scripts/build-zip-data.mjs`, `src/server/data/zipData.generated.ts`
  (generated, committed), `src/server/data/README.md`, `src/server/zip/lookupZip.ts`
  (+ `.test.ts`), `.gitignore` (add `.cache/`).
- **Do:**
  1. Download `https://download.geonames.org/export/zip/US.zip` (~619 KB) into a **new empty
     dir** `.cache/geonames/` and extract `US.txt` (`tar -xf US.zip -C .cache/geonames`).
     If your environment blocks the network, stop and ask the user to place `US.txt` there.
  2. Run `node scripts/build-zip-data.mjs .cache/geonames/US.txt`. The script:
     - splits each line on `\t` and uses 0-based indices **1** zip, **2** place, **4**
       state code, **9** lat, **10** lon
     - keeps rows where the zip matches `^\d{5}$` and lat/lon are finite; first row wins on
       duplicates
     - strips `|` and `"` and `\` from place names, sorts by zip, and joins lines
       `zip|place|state|lat(4dp)|lon(4dp)` with `\n`
     - writes `// GENERATED by scripts/build-zip-data.mjs from GeoNames US.txt (CC BY 4.0). Do not edit.\nexport const ZIP_DATA: string = "<escaped>";\n`
       using `JSON.stringify(text)` for the literal
  3. `README.md`: source URL, download date, license + attribution text, refresh steps.
  4. `lookupZip.ts`: `isZipFormat(z) = /^\d{5}$/.test(z)`, and
     `lookupZip(z): { zip; placeName; stateCode; lat; lon } | null`, which lazily builds a
     `Map` from `ZIP_DATA` on first call.
- **Tests:** `60441` → Lockport, IL, lat within ±0.05 of 41.59, lon within ±0.05 of −88.05;
  `00000` → null; `isZipFormat("6044")` false; map size > 30,000.
- **Accept:** the generated file is < 2 MB; `pnpm verify` time doesn't regress noticeably
  (< 15 s added); `check:tokens` still passes.

### T4 — Provider port + WeatherAPI.com (Free) adapter

- **Prerequisite:** the user's free `WEATHERAPI_KEY` (Q1). Without it, do steps 2–5 against
  a hand-written fixture (step 1's fallback) and leave the live check for later.
- **Files:**
  - `src/server/weather/types.ts` (`NormalizedForecast`, `WeatherProvider`,
    `WeatherUnavailableError` with a `reason` string, all from §5.0)
  - `src/server/weather/weatherApi.ts` (+ `.test.ts`)
  - `src/server/weather/__fixtures__/weatherapi-60441-forecast.json` and
    `weatherapi-60441-history.json`
  - `src/server/weather/provider.ts` (`selectProvider(env, fetch)` per §5.0)
  - `src/constants/coatCheckCopy.ts` (`WEATHERAPI_DISCLAIMER`, verbatim from §5.1)
- **Do:**
  1. **Fixtures:** with the free key, fetch both §5.1 URLs for `q=41.59,-88.05` and save the
     raw response bodies.
     - Read the key from `.env` inside the script (e.g. `node --env-file=.env`). Never
       echo it, and never save the request URL or headers.
     - The response bodies don't contain the key. Confirm with
       `grep -c "$WEATHERAPI_KEY" fixture.json` = 0, run from a script that doesn't print
       the variable.
     - Check that `location.tz_id`, `current.last_updated_epoch` and these hour fields are
       present: `time_epoch, temp_c, humidity, wind_kph, pressure_mb, precip_mm,
       chance_of_rain, cloud, is_day`. **If any is missing, stop and report.**
     - Note whether `forecastday.length === 3` and whether `short_rad` is absent (expected
       on Free).
     - No key: hand-write both fixtures with that exact shape. Forecast: 3 `forecastday`
       entries × 24 `hour`, `location.tz_id = "America/Chicago"`. History: 1 × 24. Use
       diurnal `cloud` values.
  2. `buildForecastUrl(lat, lon, key)` (`days=3`, `aqi=no`, `alerts=no`) and
     `buildHistoryUrl(lat, lon, key, ymd)`, both `toFixed(2)`.
  3. `normalizeWeatherApi(forecastRaw, historyRaw | null, latDeg, lonDeg, profile)` →
     `NormalizedForecast`:
     - take the history hours (if any) then the forecast hours; dedupe by `time_epoch`;
       sort ascending
     - `start = new Date(time_epoch*1000).toISOString()` (decided alignment, §5.1)
     - map the fields per the §5.1 table
     - `shortwaveWm2 = hour.short_rad ?? estimateShortwaveWm2(start, latDeg, lonDeg, hour.cloud / 100, profile.window.angstromA, profile.window.angstromB)`
     - `radiationEstimated = true` if any hour used the estimate
     - `source = { name: "WeatherAPI.com", url: "https://www.weatherapi.com/", attribution: "Powered by WeatherAPI.com" }`
     - throws `WeatherUnavailableError("bad_payload")` if `forecast.forecastday` is missing
       or empty
  4. `weatherApiProvider({ fetch, apiKey, profile, timeoutMs = 8000 })`:
     - no `apiKey` → throw `WeatherUnavailableError("missing_key")`
     - forecast call first; non-200, timeout or bad JSON → throw `WeatherUnavailableError`
     - compute yesterday's `YYYY-MM-DD` in `location.tz_id` via `Intl`, then call history
     - a failed history call → `null` (continue)
     - log `X-RateLimit-Remaining` if present
  5. `selectProvider(env, fetch)` → `weatherApiProvider({ fetch, apiKey: env.WEATHERAPI_KEY, profile: DEFAULT_PROFILE })`.
- **Tests (fixtures; `// @vitest-environment node`):**
  - Hours ascending in 3,600,000 ms steps, with ≥ 24 hours before `asOf` when history is
    present.
  - Every `start` ends with `"Z"`.
  - `windMs2 ≈ wind_kph / 3.6 × 0.748` (±0.01); `pressureKpa = pressure_mb / 10`;
    `daylight === (is_day === 1)`.
  - Without `short_rad`: shortwave equals `estimateShortwaveWm2(...)` for that hour and
    `radiationEstimated === true`. With `short_rad` injected into the fixture:
    `radiationEstimated === false`.
  - A history fetch returning 500 still yields forecast hours.
  - A missing key throws `missing_key`; an empty `forecastday` throws `bad_payload`.
  - The forecast URL contains `days=3`.
- **Accept:** tests pass offline. With the key in `netlify dev` (after T6),
  `/api/verdict?zip=60441` returns `weatherSource.name === "WeatherAPI.com"` and
  `days.length === 3`.

### T5 — `getCoatCheck` pipeline

- **Files:** `src/server/coatCheck/getCoatCheck.ts` (+ `.test.ts`).
- **Signature:** `getCoatCheck(zip: string, deps: { weather: WeatherProvider; now: () => Date; profile?: CoatingProfile }): Promise<CoatCheckResult | CoatCheckError>`.
  Tests build the provider with `weatherApiProvider({ fetch: stubFetch, apiKey: "test", profile: DEFAULT_PROFILE })`,
  where `stubFetch` serves the T4 fixtures by URL (`forecast.json` vs `history.json`).
- **Do:**
  1. `isZipFormat` → `lookupZip` → `deps.weather.fetchForecast(lat, lon)` → `simulateFilm`.
  2. `gateHours` → `findRuns` → `findNextWindow` → `computeDryBy` → the now-read exactly as
     §6.6 → `buildDays`.
  3. Then `hotSurfaceCaution`, `isDaylightNow` and `current.dewPointC = dewPoint(tempC, rhPct)`.
  4. `generatedAt = deps.now().toISOString()`.
  5. On `WeatherUnavailableError`: return `degraded: true`,
     `now = evaluateDryOut({ surfaceType: "hard", weather: undefined as never, forecast: { noRainWindowHours: 24, hourly: [] }, dataSource: "unavailable" })`,
     `days: []`, `nextWindow: null`, `current: null`, `timezone: "UTC"`, `asOf = generatedAt`,
     `currentFilmMm: 0`, `dryBy: null`, `dryHoursFromNow: null`, `isDaylightNow: false`,
     `hotSurfaceCaution: false`, `weatherSource: null`, `radiationEstimated: false`.
- **Tests:**
  - With the fixture: 3 `days`; `now.verdict` is valid; `place.name` is `"Lockport"`;
    `radiationEstimated === true`.
  - `JSON.stringify` round-trips with no `null` where a number is required, and the text
    contains no `Infinity`/`NaN`.
  - **Consistency:** if `now.verdict === "workable"`, the current interval's blockers ⊆
    `{wet_surface, dark}`. Also run this across 3 synthetic fixtures built by mutating the
    raw fixture: all-dry, raining now, and rain at +10 h.
  - A rejecting fetch → `degraded: true` + `unknown`.
  - `"abc"` → `invalid_zip`; `"00000"` → `zip_not_found`.
- **Accept:** tests pass.

### T6 — Functions infrastructure + `/api/verdict`

- **Files:** `package.json`, `netlify.toml`, `tsconfig.app.json`, `.gitignore`,
  `.env.example`, `src/server/runtime/env.ts`, `src/server/http.ts`,
  `src/server/handlers/verdict.ts` (+ `.test.ts`), `netlify/functions/verdict.ts`.
- **Do:**
  1. `pnpm add @netlify/blobs` and `pnpm add -D @netlify/functions`.
  2. In `package.json`, add the script `"dev:netlify": "pnpm dlx netlify-cli dev"`. In
     `lint`, `lint:fix`, `verify` and `build`, replace `"./src/**/*.{ts,tsx}"` with
     `"./src/**/*.{ts,tsx}" "./netlify/functions/**/*.ts"`.
  3. In `tsconfig.app.json`, set `"include": ["src", "netlify/functions"]` (keep the excludes).
  4. In `netlify.toml`, add the following and keep everything else:

     ```toml
     [functions]
       directory = "netlify/functions"
       node_bundler = "esbuild"
     [dev]
       command = "pnpm dev"
       targetPort = 3007
       port = 8888
     ```

  5. **Verify** (don't add) that `.gitignore` already contains `.env`, `.netlify/` and the
     outreach rules (`/outreach/config.json`, `/outreach/data/*.csv`,
     `!/outreach/data/*.example.csv`, `/outreach/data/.lock`, `/outreach/out/`). They were
     added on 2026-11-27. If any is missing, stop and report. The committed
     `.env.development`/`.env.production` stay as they are.

     Create `.env.example`: every §7.5 name with an empty value, plus the
     `PHYSICAL_ADDRESS` placeholder. Never read values from `.env` into it.
  6. `runtime/env.ts`: `ServerEnv` type, `readEnv()` as described in §7.5.
  7. `http.ts`: `json(body, status, extraHeaders?)`, `redirect(location)`, and
     `CACHE.verdictOk`, `CACHE.verdictDegraded`, `CACHE.clientError`, `CACHE.noStore`
     (header objects exactly as in §7.2).
  8. `handlers/verdict.ts`:
     `handleVerdict(req: Request, deps: { weather: WeatherProvider; now: () => Date }): Promise<Response>`.
  9. `netlify/functions/verdict.ts`:

     ```ts
     import { handleVerdict } from "../../src/server/handlers/verdict.ts";
     import { readEnv } from "../../src/server/runtime/env.ts";
     import { selectProvider } from "../../src/server/weather/provider.ts";

     import type { Config } from "@netlify/functions"; // type imports last, per the repo's import/order groups

     export default (req: Request) =>
       handleVerdict(req, { weather: selectProvider(readEnv(), fetch), now: () => new Date() });

     export const config: Config = {
       path: "/api/verdict",
       method: ["GET"],
       rateLimit: { windowLimit: 30, windowSize: 60, aggregateBy: ["ip", "domain"] },
     };
     ```

     **Only entry files go in `netlify/functions/`.**
- **Tests:** stubbed fetch with the fixture → 200, and the header
  `Netlify-CDN-Cache-Control` contains `durable` and `max-age=1800`; `Netlify-Vary` is
  `query=zip`. `zip=12` → 400; `00000` → 404; rejecting fetch → 200 with degraded headers.
- **Accept (record the results in the commit message):**
  - `pnpm dev:netlify`, then `curl -i "http://localhost:8888/api/verdict?zip=60441"` → JSON 200.
  - On a deploy preview, the second identical request shows a `Cache-Status: ... hit` header,
    and `curl -i https://<preview>/api/verdict?zip=60441` returns `application/json` (not
    the SPA HTML).

### T7 — Routes, multi-route prerender, SEO head, guide page, nav

- **Files:**
  - `src/routing/navigationRoutes.ts`, `src/routing/router.ts`
  - `src/constants/seo.ts`, `src/constants/coatCheckCopy.ts` (FAQ + guide strings)
  - `src/pages/CoatCheck.tsx` (skeleton: hero heading + FAQ), `src/pages/CoatGuide.tsx`,
    `src/pages/Privacy.tsx` (placeholder heading + "Coming soon"; text in T13),
    `src/hooks/usePageMeta.ts`
  - `src/components/coatCheck/CoatCheckFaq.tsx`
  - `src/entry-server.tsx`, `scripts/prerender.mjs`
  - `src/components/sections/NavBar.tsx`, `Footer.tsx`
  - `public/sitemap.xml`, `public/llms.txt`
- **Do:**
  1. Add `export const ROUTES = { home: "/", coatCheck: "/can-i-coat-my-court-today", coatGuide: "/guides/how-long-after-rain-to-coat-a-tennis-court", privacy: "/privacy" } as const; export type RoutePath = (typeof ROUTES)[keyof typeof ROUTES];`
  2. Add three `createRoute`s under `rootRoute`.
  3. `seo.ts`: `PAGE_META: Record<RoutePath, { title: string; description: string; canonical: string; jsonLd?: Record<string, unknown> }>`.
     The home entry copies today's `index.html` values; the others use §9. Privacy gets
     title "Privacy | SurfacePlanner" and a matching description.
  4. `entry-server.tsx`: `export { PAGE_META } from "./constants/seo"` and
     `export function render(path: RoutePath): string`, picking the page component from a
     `Record<RoutePath, () => JSX.Element>` inside the same `ThemeProvider` + `CssBaseline`
     wrapper used today.
  5. `prerender.mjs`: read the `dist/index.html` template **once**. For each
     `[path, meta]` of `PAGE_META`:
     - render
     - replace `<title>[^<]*</title>`
     - replace the `content` of `name="description"`, `property="og:title"`,
       `property="og:description"`, `property="og:url"`, `name="twitter:title"` and
       `name="twitter:description"`, and the `href` of `rel="canonical"` (each via a regex
       on that tag; **throw if a regex matches 0 times**)
     - if `meta.jsonLd`, insert `<script type="application/ld+json">${JSON.stringify(meta.jsonLd)}</script>` before `</head>`
     - write `dist/index.html` for `/`, otherwise `dist${path}/index.html` (`mkdirSync(..., { recursive: true })`)
     - log one line per page
  6. `usePageMeta(path)`: `useEffect` sets `document.title = PAGE_META[path].title`. Call it
     in each page component, including Landing.
  7. NavBar:
     - `href` values become `/#how-it-works` and `/#features`
     - add a "Free tool" link to `ROUTES.coatCheck`
     - the waitlist button calls the existing `scrollTo` if
       `document.getElementById(SECTION_IDS.waitlist)` exists, otherwise
       `window.location.assign("/#waitlist")`

     Footer: links to the tool, the guide and privacy.
  8. `CoatGuide.tsx`: an ~800–1,000-word article per the §9 outline, **sourced only from
     `docs/surface-dry-out-read.md`**, with a CTA `AccentButton` linking to the tool.
     Use `SectionWrapper`, `Eyebrow` and MUI `Typography` variants only.
  9. Sitemap: add both URLs (`lastmod` = the commit date). `llms.txt`: add both under "Pages".
- **Tests:**
  - `CoatCheck` renders "Can I coat my court today?" and 5 FAQ questions.
  - `CoatGuide` renders the H1 "How long after rain can you coat a tennis court?".
  - The existing `Landing` test passes unchanged.
- **Accept:** after `pnpm verify`:
  - `dist/can-i-coat-my-court-today/index.html` contains the H1 text, the tool `<title>`,
    `https://surfaceplanner.app/can-i-coat-my-court-today` as canonical, and `"FAQPage"`.
  - `dist/guides/how-long-after-rain-to-coat-a-tennis-court/index.html` exists with its title.
  - `dist/index.html` still has the home title and canonical.

### T8 — Tool UI

- **Files:**
  - `src/api/coatCheckApi.ts`, `src/lib/coatCheck/format.ts`
  - `src/theme/tokens.ts`, `src/theme/theme.ts`
  - `src/components/coatCheck/{ZipForm,VerdictPanel,GateChecklist,WeekOutlook,Disclaimer}.tsx`
  - `src/pages/CoatCheck.tsx`
  - tests `src/components/coatCheck/VerdictPanel.test.tsx` and `src/pages/CoatCheck.test.tsx`
- **Do:** follow §8.2 exactly, including all copy tables (strings live in `coatCheckCopy.ts`).
  - `getVerdict(zip)`:
    - `fetch("/api/verdict?zip=" + zip)`
    - 200 → `CoatCheckResult`
    - 400/404 → the JSON error
    - 429 → `{ error: "rate_limited" }`
    - a thrown error → `{ error: "network" }`
  - `format.ts`:
    - `formatTime(iso, tz)` → "10 AM" or "10:30 AM"
    - `formatDay(date, tz)` → "Thu"
    - `formatWindow(w, tz)` → "Thu 10 AM–3 PM (5 h)"
    - `formatTempF(c)` → "47 °F"

    All via `Intl.DateTimeFormat("en-US", { timeZone: tz, ... })`.
  - Loading: the button text is "Checking…" and it's disabled.
  - Error copy:

    | Error | Copy |
    | --- | --- |
    | `invalid_zip` | "Enter a 5-digit US ZIP code." |
    | `zip_not_found` | "We don't have that ZIP. Try a nearby one." |
    | `network`, `rate_limited` | "Couldn't reach the weather service. Try again in a minute." |

  - Status colors via `theme.palette.status.*` (§8.2).
  - The URL is updated with `window.history.replaceState` (no router search-param schema
    needed).
- **Tests (mock `fetch` with canned `CoatCheckResult`s built in the test file):**
  - workable + daylight → "LOOKS WORKABLE"
  - workable + night → "NOT NOW"
  - `not_workable` + `too_cold` → the too-cold sentence
  - 5 checklist rows and one outlook column per `days` entry (3 in the canned result)
  - a `nextWindow` with `cureCoverageHours: 14` shows the "Rain check only covers…" caveat
  - `?zip=60441` set before render → `fetch` called once with that ZIP
  - `hotSurfaceCaution: true` → the caution text is shown
- **Accept:** `pnpm check:tokens` passes; manually in `pnpm dev:netlify`, there's no
  horizontal scroll at 375 px and 1280 px.

### T9 — Feedback

- **Files:**
  - `src/server/store/kv.ts`:
    `export interface KvStore { get(key: string): Promise<unknown | null>; setJSON(key: string, value: unknown): Promise<void>; list(prefix: string): Promise<string[]>; delete(key: string): Promise<void>; }`
    plus `blobsStore(name)`, which uses `getStore({ name, consistency: "strong" })`,
    `get(key, { type: "json" })` and `list({ prefix })` mapped to keys.
  - `src/server/store/feedback.ts`
  - `src/server/security/hash.ts` (`sha256Hex(text)` via `crypto.subtle`)
  - `src/server/security/clientIp.ts` (§7.5)
  - `src/server/handlers/feedback.ts` (+ test), `netlify/functions/feedback.ts`
    (`path: "/api/feedback"`, `method: ["POST"]`, **no `rateLimit`**: the 2 Free-plan rules
    are used by verdict and subscribe)
  - `src/components/coatCheck/FeedbackControl.tsx` (+ test)
  - `src/test/memoryKv.ts`
- **Do:** §7.2, §7.4 and §8.2 item 6. Validation failures → 400 `{ error: "invalid_feedback" }`.
- **Tests:**
  - A valid post stores one record whose key is `{date}/{ipHash}-{zip}`, and the raw IP
    appears nowhere in it.
  - The same IP+ZIP twice on the same day → one record.
  - `answer: "maybe"` → 400.
  - UI: Yes → thanks text; No → chips → Send posts `observed`.
- **Accept:** under `pnpm dev:netlify`, one submission creates a blob (`pnpm dlx netlify-cli blobs:list feedback`).

### T10 — Signup: subscribe / confirm / unsubscribe + Resend

- **Files:**
  - `src/server/security/tokens.ts` (+ test)
  - `src/server/email/resend.ts`, `src/server/email/templates.ts` (+ test)
  - `src/server/store/subscriptions.ts`
  - `src/server/handlers/{subscribe,confirm,unsubscribe}.ts` (+ tests)
  - `netlify/functions/{subscribe,confirm,unsubscribe}.ts`. Subscribe gets the second
    `rateLimit`: `{ windowLimit: 5, windowSize: 60, aggregateBy: ["ip", "domain"] }`.
  - `src/components/coatCheck/AlertSignupForm.tsx` (+ test), `src/pages/CoatCheck.tsx`
- **Do:** §7.2–§7.5, §8.2 item 7 and the §11 consent copy.
  - `sendEmail(deps, { to, subject, html, text, headers? })`:
    `POST https://api.resend.com/emails` with `Authorization: Bearer ${RESEND_API_KEY}`,
    `Content-Type: application/json`, and body
    `{ from: EMAIL_FROM, to: [to], reply_to: EMAIL_REPLY_TO, subject, html, text, headers }`.
    Non-2xx → throw `EmailSendError`. Replies go to `hello@`, which forwards to the
    business Gmail (Q2).
  - Templates are pure functions returning `{ subject, html, text }`: `confirmEmail`,
    `leadNotification` (role, company, ZIP/place, UTM, confirmedAt) and `alertEmail` (used
    in T11). Inline styles use colors imported from `COLORS` in `src/theme/tokens.ts`
    (never hex literals).
  - Subscribe handler order:
    1. Honeypot.
    2. Validate (`emailRegex` from `src/constants/validation.ts`, zip, role).
    3. `lookupZip`.
    4. `getCoatCheck`; degraded → 503.
    5. 3-ZIP cap.
    6. Upsert rules (§7.4).
    7. Send confirm. If `env.PHYSICAL_ADDRESS` is empty, the template throws
       `MissingConfigError("PHYSICAL_ADDRESS")`; the handler returns
       `503 {error:"email_unavailable"}` and logs it. The pending record stays stored, so a
       retry works once the variable is set.
    8. Return 202.
  - Templates take `physicalAddress` as a **parameter** (passed from `env.PHYSICAL_ADDRESS`)
    and throw `MissingConfigError` when it's empty or whitespace. Never hardcode an address
    anywhere in `src/`.
  - UI reuses `DarkInput`, `AccentButton` and `emailRegex`. **The Landing `WaitlistForm`
    and its EmailJS path stay untouched.**
- **Tests:**
  - Token round-trip; a tampered token fails; an expired confirm token fails.
  - Honeypot → 202 with nothing stored.
  - Duplicate email+zip → one record.
  - 4th ZIP not stored.
  - Degraded → 503.
  - Confirm → `active`, the lead-notification send is called once, and a 302 `Location`
    contains `confirmed=1`.
  - Unsubscribe GET → 302 and POST → 200; both set `unsubscribed`.
  - Templates contain the unsubscribe URL, both attributions and the `physicalAddress`
    passed in. Tests use the placeholder `"Test Co · PO Box 1, Town, ST 00000"`.
  - Empty `physicalAddress` → the template throws, and subscribe returns 503
    `email_unavailable` with the record still `pending`.
  - `grep -rn "PO Box\|Ave," src/ --include=*.ts --include=*.tsx` (excluding test files)
    finds no address literal.
- **Accept** (after the user adds Resend's DNS records, `PHYSICAL_ADDRESS` and the Q6
  policy update, on a deploy preview with a real key): signing up your own address delivers the confirm email; the
  link activates it; the lead notification arrives in the Gmail inbox via `hello@`.

### T11 — Scheduled alerts

- **Files:** `src/server/alerts/runAlerts.ts` (+ test), `netlify/functions/alerts-check.ts`
  (`config: Config = { schedule: "@hourly" }`; the handler calls `runAlerts` and returns
  `new Response(null, { status: 204 })`).
- **Do:** exactly §7.3:
  `runAlerts(deps: { store: KvStore; getCoatCheck; sendEmail; now: () => Date; env: ServerEnv; capture?: ServerCapture })`
  returns the summary object.
- **Tests (fake clock, memory store, stub `getCoatCheck` returning canned results):**
  - Sub at local 05:00, window at +6 h, flag false → sent 1, and flags persisted.
  - The same run repeated → sent 0.
  - Next day with a window and flag true → sent 0.
  - Blocked day (no window) then an open day → sent 1.
  - Local 04:00 → not considered.
  - `ALERTS_DRY_RUN=true` → sent 0, `dryRun: true`.
  - Empty `PHYSICAL_ADDRESS` → sent 0, logged `missing_physical_address`.
  - 95 eligible subs → sent 90, overflow 5.
- **Accept:** `pnpm dlx netlify-cli functions:invoke alerts-check` with `ALERTS_DRY_RUN=true`
  in `netlify dev` logs the summary line.

### T12 — Analytics

- **Files:** `src/lib/analytics.ts`, `src/server/analytics.ts`, `src/App.tsx`
  (`initAnalytics()` in a `useEffect`), the firing components (§10), `package.json`
  (`pnpm add posthog-js`). Wire the server capture into the confirm handler and `runAlerts`.
- **Do:** §10 exactly.
- **Tests:**
  - Without a key, `track` doesn't throw and `posthog-js` isn't imported (mock the module
    and assert it isn't called).
  - The ZIP submit calls `track("coat_check_zip_submitted", { zip3: "604" })` (spy).
  - Server capture posts to `/i/v0/e/` with `api_key`, `event` and `distinct_id`.
- **Accept:**
  - With a test key in dev, events show in PostHog Live Events.
  - `pnpm build:static` output shows posthog in a separate chunk (the main chunk grows by
    < 5 KB).

### T13 — Admin export, privacy text, attribution

- **Files:** `src/server/handlers/adminExport.ts` (+ test),
  `netlify/functions/admin-export.ts` (`path: "/api/admin/export"`, GET),
  `src/pages/Privacy.tsx`, `src/components/coatCheck/Disclaimer.tsx`.
- **Do:**
  - CSV per RFC 4180: header row, fields containing `,` `"` or newline are quoted, `"`
    doubled. The bearer check uses a constant-time compare.
  - `/privacy` is a short **SurfacePlanner privacy notice**, not a full policy (Q6):
    - It opens with "SurfacePlanner is a product of Simple Mobile Development. Our full
      privacy policy applies:" and links to `https://simplemobiledev.com/privacyPolicy`.
      Use the trading name only, as shown on simplemobiledev.com; the legal-entity
      details live in the linked policy.
    - What this site collects: waitlist email; tool alert email + ZIP + role + optional
      company; feedback answers and comments; cookieless analytics.
    - Why we collect it.
    - Processors: Netlify (hosting/storage), Resend (email delivery), the weather provider
      (receives only ZIP-center coordinates), PostHog (analytics), EmailJS (waitlist
      form).
    - Retention: until unsubscribe + 30 days.
    - How to unsubscribe or request deletion: `CONTACT_EMAIL`.
    - A last-updated date.

    Footer link label: "Privacy".
- **Tests:** 401 without a token; a CSV with 2 records has 3 lines; a quoted comma survives.
- **Accept:** `curl -H "Authorization: Bearer …" https://<preview>/api/admin/export?type=feedback` returns CSV.

### T14 — Handoff doc touch-up

- **File:** `docs/mobile-handoff-surface-dry-out.md`.
- **Add:**
  - In §4.3: `evaluateDryOut(inputs, gates = DEFAULT_GATES)`.
  - In §3.5: `dryHoursOverride?: number | null` with its semantics.
  - In §4.2: `dryingHours(0, x) = 0`.
  - In §6: a pointer saying `GET /api/verdict?zip=` is a live HTTP gateway returning
    `CoatCheckResult` (embeds `DryOutRead` as `now`) and that `src/lib/dryOut/forecastWindows.ts`
    holds the hourly extension.
- **Accept:** additions only; no existing text changed.

### T15 — Launch checklist (manual, user + implementer)

1. Q4 answered. `WEATHERAPI_KEY` and `PHYSICAL_ADDRESS` set in Netlify (both are already or
   about to be in the local `.env`). The simplemobiledev.com policy updated (Q6).
2. Netlify env vars set; `TOKEN_SECRET`/`ADMIN_TOKEN` generated with `openssl rand -base64 32`.
3. Resend domain verified: DKIM + `send.` subdomain records + DMARC added at the DNS host.
   A test email lands in Gmail (not spam), and replying reaches `hello@`.
4. Production deploy. Smoke test `?zip=60441` (Lockport), `?zip=33101` (Miami, likely
   workable) and `?zip=99701` (Fairbanks, cold).
5. One real alert end-to-end with `ALERTS_DRY_RUN=false` on your own subscription.
6. Search Console: submit the sitemap and request indexing of the tool + guide URLs.
7. Give the outreach session the URLs, UTM convention and event names (§10).

### T16 — Shrink the landing hero image (bandwidth, Q5)

- **Files:** `src/assets/hero-court.jpg` → `src/assets/hero-court.webp`, plus the section
  that imports it (`grep -rn "hero-court" src`).
- **Do:** re-encode at the same pixel dimensions to WebP, quality 75 (e.g.
  `pnpm dlx @squoosh/cli --webp '{"quality":75}' src/assets/hero-court.jpg`, or any local
  encoder). Swap the import and delete the JPG. No visual changes.
- **Accept:** `dist/assets/hero-court-*.webp` < 200 KB (from 579 KB); `pnpm verify` and
  `pnpm test` green; the hero looks unchanged at 1280 px and 375 px.

---

## 15. Out of scope (v1)

Surface selector / clay / fields; address-level geocoding; programmatic city pages; SMS;
feedback links inside emails (link scanners would pollute data); per-product profiles in
the UI (the config exists); historical re-analysis of feedback; mobile-app wiring.

---

## 16. Revision 2 change log (what changed vs revision 1, and why)

1. **"Now" verdict made consistent with the outlook.**
   - Added `DryOutInputs.dryHoursOverride` (T1) and a shared `isRainy` predicate whose
     probability-only hours are fed to the point model as rain (§6.6).
   - **Why:** revision 1 fed only the simulated film into the point model. Its daily-average
     dry rate could say "dry in 1.4 h" while the hourly simulation said 11 AM, and its
     rain gate ignored probability. The headline and the outlook could contradict each other.
2. **Rewet rule changed** from "any rain resets the film to 1.0 mm" to
   `min(cap, film + precipMm)` (§6.3). **Why:** a 0.1 mm drizzle shouldn't count as a
   downpour.
3. **Rate limits:** verified that Netlify Free allows only **2** code-based rules, so they
   go to verdict + subscribe. Feedback uses a deterministic per-IP/ZIP/day key instead
   (§7.2). **Why:** revision 1 specified 3 rules.
4. **ZIP data stored as a generated TS string module**, not JSON + `resolveJsonModule`
   (§4). **Why:** avoids tsc inferring a 41k-property literal type in `pnpm verify`.
   GeoNames columns and license were verified from its readme.
5. **Env access and file layout decided:** there's no `@types/node`, so `runtime/env.ts`
   uses a module-local `process` declaration (Netlify documents `process.env`). Helpers
   live in `src/server`, never in `netlify/functions/`, because every file there deploys as
   a function. Revision 1 left this as "use whichever is typed".
6. **Subscribe no longer falls back to a guessed timezone.** It returns 503 when weather is
   degraded. **Why:** a wrong timezone makes alerts fire at the wrong hour permanently.
7. **Honesty fixes:**
   - The air-temperature "140 °F" gate is disclosed as practically inert, and a
     hot-surface caution was added (UI only).
   - Surface-vs-air dew risk is disclosed.
   - Status words softened ("LOOKS WORKABLE" / "NOT YET" instead of "YES/NO").
   - The checklist no longer shows a "50–140 °F" air range.
   - The optimistic-drying bias is stated.
8. **SEO:**
   - Added a dedicated guide page targeting the actual query.
   - Set the expectation that FAQPage markup no longer yields Google rich results for
     sites like ours.
9. **Verified facts folded in** (revision 1 marked some as unverified):
   - Live Open-Meteo fields/units/240-hour shape and the preceding-hour semantics for
     precipitation and radiation.
   - `current` 15-minute interval.
   - Netlify cache headers (`durable`, `Netlify-Vary: query=zip`, `Cache-Status`).
   - Function path precedence over redirects, the 60 s sync timeout, the 30 s scheduled limit.
   - PostHog `persistence: "memory"` and the `/i/v0/e/` capture endpoint (revision 1 said `/capture/`).
10. **"Now" logic keyed to `asOf`** (Open-Meteo `current.time`), not the wall clock. **Why:**
    fixture-deterministic tests and no clock skew between cached and fresh responses.
11. **Tasks tightened for a cheaper executor:** exact function signatures, the netlify.toml
    block, prerender regex rules, theme augmentation code, test-helper definitions,
    numeric acceptance thresholds, and a "stop and report if a fact is wrong" rule.

### Revision 3 (user answers, same day)

1. **Weather provider.** The production default moved from Open-Meteo ($29/month) to
   **WeatherAPI.com Starter ($7/month)** behind a `WeatherProvider` port, with Open-Meteo
   kept for dev and as a config-only fallback (§5.0, T4a/T4b).
   - NWS was rejected: it's free but has no solar radiation and coarse rain blocks.
   - Others were rejected for unclear commercial terms or quotas.
   - WeatherAPI's hourly time alignment isn't documented, so T4b starts with a
     probe-and-compare against verified Open-Meteo data.
2. **Q2 email.** `hello@` is a forwarding alias. Alerts use `Reply-To: hello@`, and lead
   notifications go to `hello@`. Resend's DNS records live on a `send.` subdomain and
   DKIM, so they don't touch the forwarding MX.
3. **Q3 address.** *(Superseded by revision 5: the address is now the `PHYSICAL_ADDRESS`
   env var, and the refuse-to-send guard is back.)*
4. **Q5 Netlify.** Stay on Free. Added a credit budget from measured `dist/` sizes, plus
   T16 (hero image to WebP) to roughly halve landing bandwidth. Moving to GoDaddy was
   advised against: there are no functions, storage or cron there.
5. **Q6 privacy.**
   - The operator is the company named in the simplemobiledev.com policy. `/privacy`
     becomes a short notice linking to that policy.
   - I read that policy in a browser. It's scoped to the NextPlant app, says email
     addresses are **not** collected, and lists no email-delivery processor.
   - The user needs to update it before signups go live. This also affects the existing
     waitlist.
6. **Days shown are provider-agnostic.** Dates are kept while at least one daylight hour
   is judgeable, so WeatherAPI's 7-day horizon yields 6 columns instead of a
   mostly-"unknown" 7th (§6.5).

### Revision 4 (user chose the free weather API)

1. **Provider:** **WeatherAPI.com Free** is the only v1 adapter: $0, commercial use allowed,
   100k calls/month. This supersedes revision 3 item 1. Open-Meteo dev use and the
   T4a/T4b split were removed, leaving one adapter task (T4). The Open-Meteo spec is kept
   as a deferred upgrade (§5.2).
2. **No `short_rad` on Free:** added `src/lib/dryOut/solar.ts`, which estimates hourly
   shortwave from sun geometry (FAO-56 Eqs. 23–33) and `cloud` % (FAO-56 Ångström Eq. 35),
   with FAO-56 Example 8 as the golden check (§6.2a). The adapter prefers a real `short_rad`
   when present, so upgrading to Starter improves accuracy with no code change.
3. **3-day horizon:**
   - Added the soft cure-window rule. An interval is judgeable with ≥ 12 h of rain-check
     coverage, and such windows are flagged `low` confidence with `cureCoverageHours`
     (§6.4).
   - The outlook, copy and tests now use `days.length` (3) instead of a fixed 7.
   - The SEO description says "next few days".
4. **Hour alignment decided rather than probed:** start = `time_epoch`. The original probe
   compared against `short_rad`, which Free doesn't return.
5. **Disclosures:** WeatherAPI's mandatory end-user disclaimer is now quoted verbatim, and
   an "estimated sunshine" line is shown when `radiationEstimated`.

### Revision 5 (key in place; address out of the repo)

1. **Weather key:**
   - `WEATHERAPI_KEY` is in the root `.env` (gitignored), so T4's local prerequisite is met.
   - Still to do: the user adds it in Netlify. The key hasn't been used yet, so T4 step 1's
     live field check is still first.
   - Key values must never appear in docs, logs or fixtures.
2. **Address:**
   - The street address and legal-entity string were **removed from this doc** and will
     never be committed.
   - They're replaced by the env var **`PHYSICAL_ADDRESS`**, matching the outreach plan's
     `physical_address`: set in `.env` and Netlify, with a placeholder in `.env.example`.
   - Email templates take it as a parameter and throw when it's empty. Subscribe returns
     503 `email_unavailable`, and alerts send nothing.
   - Swapping in a PO box is a value change, not a code change.
3. **T6 step 5** now *verifies* the `.gitignore` lines (`.env`, `.netlify/`, outreach rules)
   that were already added, instead of adding them.

---

## Sources (verified 2026-11-27)

- Open-Meteo: live API response (Lockport), [docs](https://open-meteo.com/en/docs) (variable valid-time semantics, 15-min current, limits), [pricing](https://open-meteo.com/en/pricing), [terms](https://open-meteo.com/en/terms).
- GeoNames postal [readme](https://download.geonames.org/export/zip/readme.txt) and [directory](https://download.geonames.org/export/zip/) (US.zip 619 KB, CC BY 4.0).
- Netlify: [caching overview](https://docs.netlify.com/build/caching/caching-overview/), [functions configuration](https://docs.netlify.com/build/functions/configuration/), [functions API](https://docs.netlify.com/build/functions/api/), [request chain](https://docs.netlify.com/resources/troubleshooting/request-chain/), [rate limiting](https://docs.netlify.com/manage/security/secure-access-to-sites/rate-limiting/), [environment variables](https://docs.netlify.com/build/functions/environment-variables/), [scheduled functions](https://docs.netlify.com/build/functions/scheduled-functions/), [Blobs](https://docs.netlify.com/build/data-and-storage/netlify-blobs/), [credits](https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/how-credits-work/).
- Resend [sending limits](https://resend.com/docs/knowledge-base/resend-sending-limits).
- PostHog [JS config](https://posthog.com/docs/libraries/js/config), [persistence](https://posthog.com/docs/libraries/js/persistence), [capture API](https://posthog.com/docs/api/capture), [pricing](https://posthog.com/pricing).
- Census [Gazetteer](https://www.census.gov/geographies/reference-files/time-series/geo/gazetteer-files.2024.html) (fallback).
- Weather alternatives (revision 3): [WeatherAPI pricing](https://www.weatherapi.com/pricing.aspx), [WeatherAPI forecast docs](https://www.weatherapi.com/docs/forecast-api/), [WeatherAPI terms](https://www.weatherapi.com/terms), [NWS API](https://www.weather.gov/documentation/services-web-api), [Visual Crossing editions](https://www.visualcrossing.com/weather-data-editions), [Pirate Weather](https://pirateweather.net/), [OpenWeather One Call 3](https://openweathermap.org/api/one-call-3), [MET Norway terms](https://api.met.no/doc/TermsOfService).
- [Simple Mobile Development privacy policy](https://simplemobiledev.com/privacyPolicy) (read in-browser; last updated May 16, 2026).
- Revision 4: WeatherAPI [forecast](https://www.weatherapi.com/docs/forecast-api/), [realtime](https://www.weatherapi.com/docs/realtime-api/), [location](https://www.weatherapi.com/docs/location-object/), [history](https://www.weatherapi.com/docs/history-api/) and [request-parameter](https://www.weatherapi.com/docs/request-parameters/) docs (fields, paid-only markings, free-plan limits); FAO-56 [chapter 3](https://www.fao.org/4/x0490e/x0490e07.htm) (Eqs. 23–25, 32, 37, Gsc, Example 8 = 32.2 MJ·m⁻²·day⁻¹). The Kasten–Czeplak cloud formula could **not** be confirmed from a primary source, so FAO-56's own Ångström Eq. 35 is used instead.
- **Still unverified:** WeatherAPI hourly time alignment (decided as `[t, t+1h)`, §5.1) and wind height; Netlify Blobs free-plan quotas (not stated in the docs read).
