# Surface Dry-Out Read — The Math, the Sources, and a Worked Example

> **What this document is.** A feasibility + design note for the SurfacePlanner
> "Surface dry-out read" feature: _"A best-guess call on whether each court or
> field has dried out enough to work after rain. The rain stopping isn't the same
> as the surface being ready."_
>
> The claim we're testing: **can we actually compute this from facts and math, and
> does anyone already do something like it?** Short answer: **yes.** The drying
> half is standard atmospheric science (evaporation as an energy/mass balance,
> ~1948–1998 settled physics). The "dry enough to coat" half is published
> manufacturer spec — hard numbers we can gate on.
>
> Every quantitative claim below is tagged with a confidence level and a citation.
> See [Confidence & caveats](#confidence--caveats) for what's rock-solid vs.
> approximate — read it before shipping any of these numbers.

---

## 1. The two questions, separated

"Is this court workable?" is really **two** questions, and they have different math:

| Question | What it is | How we answer it |
| --- | --- | --- |
| **Is the surface dry yet?** | Has the rain water-film evaporated? | Estimate an **evaporation rate** (Penman-style energy balance), divide the residual water depth by it. |
| **Are conditions inside the coating envelope?** | Even if dry, can you legally/safely apply acrylic? | **Gate** against manufacturer thresholds (temperature, dew-point margin, no-rain window). |

A surface can be dry but too cold to coat, or warm enough but about to get re-wet by
forecast rain or morning dew. The feature needs **both**.

---

## 2. The physics of drying (well-established)

Evaporation is an **energy + mass balance**: it takes energy (mostly sunlight) to
turn liquid water into vapor, and the rate also depends on how "thirsty" and how
windy the air is (how fast vapor is carried away).

### 2.1 The Penman–Monteith equation

The reference standard is the **FAO‑56 Penman–Monteith** equation — the FAO's
"sole standard method" for reference evapotranspiration. It combines a
**radiation/energy term** and an **aerodynamic/drying-power term**:

```
        0.408·Δ·(Rn − G) + γ·(900/(T+273))·u₂·(es − ea)
ET₀ =  ───────────────────────────────────────────────────     [mm/day]
                  Δ + γ·(1 + 0.34·u₂)
```

| Symbol | Meaning | Units |
| --- | --- | --- |
| `ET₀` | reference evapotranspiration (our proxy for drying rate) | mm/day |
| `Rn` | net radiation at the surface (the energy driving evaporation) | MJ·m⁻²·d⁻¹ |
| `G` | ground/surface heat flux (≈ 0 over a day) | MJ·m⁻²·d⁻¹ |
| `Δ` | slope of the saturation-vapor-pressure curve | kPa·°C⁻¹ |
| `γ` | psychrometric constant | kPa·°C⁻¹ |
| `T` | mean air temperature at 2 m | °C |
| `u₂` | wind speed at 2 m | m·s⁻¹ |
| `es − ea` | vapor pressure deficit (how "thirsty" the air is) | kPa |
| `0.408` | unit coefficient = 1/λ, with λ = 2.45 MJ/kg (latent heat) | — |

The general form (any surface, not just grass) is
`λET = [Δ(Rn − G) + ρa·cp·(es − ea)/ra] / [Δ + γ(1 + rs/ra)]`, where `rs`/`ra` are
the surface and aerodynamic resistances.

> **Confidence: HIGH (verified, 3‑0).** Verified verbatim against the primary FAO‑56
> source, UF/IFAS, and the US Army Corps of Engineers HEC‑HMS docs.
> Sources: [FAO‑56 ch.4](https://www.fao.org/4/x0490e/x0490e06.htm) ·
> [UF/IFAS AE459](https://ask.ifas.ufl.edu/publication/AE459) ·
> [USACE HEC‑HMS](https://www.hec.usace.army.mil/confluence/hmsdocs/hmstrm/evaporation-and-transpiration/penman-monteith-method)

### 2.2 The supporting closed-form formulas (all implementable)

Every term above is computable from `T`, `RH`, wind, and radiation using closed-form
equations a developer can code directly:

**Saturation vapor pressure** (Magnus/Tetens form, FAO‑56 Eq. 11):
```
es(T) = 0.6108 · exp( 17.27·T / (T + 237.3) )        [kPa]
```

**Slope of that curve** (FAO‑56 Eq. 13):
```
Δ = 4098 · es(T) / (T + 237.3)²                       [kPa/°C]
```

**Psychrometric constant** (FAO‑56 Eq. 8):
```
γ = (cp·P)/(ε·λ) ≈ 0.665×10⁻³ · P                     [kPa/°C]   (P = pressure, kPa)
```

**Actual vapor pressure** from RH (or dew point):
```
ea = (RH/100) · es(T)        =  es(Tdew)              [kPa]
```

**Dew point** from `T` and `RH` (invert the Magnus form):
```
α    = ln(RH/100) + 17.27·T/(237.3 + T)
Tdew = 237.3·α / (17.27 − α)                          [°C]
```

**Vapor pressure deficit:** `VPD = es − ea`.

> **Confidence: HIGH (verified, 3‑0).** All confirmed verbatim against FAO‑56 ch.3
> and independently reproduced in working code (PyETo, CRAN `FAO56`).
> Sources: [FAO‑56 ch.3](https://www.fao.org/3/x0490e/x0490e07.htm) ·
> [Andrews Forest dew-point/VPD PDF](https://andrewsforest.oregonstate.edu/data/studies/ms01/dewpt_vpd_calculations.pdf) ·
> [PyETo reference impl.](https://pyeto.readthedocs.io/en/latest/fao56_penman_monteith.html)

**Higher-accuracy dew point (optional):** Alduchov & Eskridge (1996) "improved Magnus"
coefficients `a = 17.625`, `b = 243.04 °C` give ±0.35 °C accuracy over −40…+50 °C —
drop-in replacements for `17.27`/`237.3` if you want tighter numbers.
> **Confidence: HIGH (verified, 3‑0).** Source:
> [Alduchov & Eskridge 1996, *J. Appl. Meteorol.*](https://journals.ametsoc.org/view/journals/apme/35/4/1520-0450_1996_035_0601_imfaos_2_0_co_2.xml) ·
> [U. Miami / McNoldy humidity reference](https://bmcnoldy.earth.miami.edu/Humidity.html)

### 2.3 You don't need a full weather station

Valiantzas (2006) derived a **simplified Penman that matches the full equation using
only routinely measured data** — air temperature, solar radiation, relative humidity,
and wind speed. That's exactly the set a typical weather API returns, and the
open-water `E` variant is the one that applies to a thin water film on a court (not
the grass-crop `ET₀`).
> **Confidence: HIGH (verified, 3‑0).** Source:
> [Valiantzas 2006, *J. Hydrology* 331:690‑702](https://www.sciencedirect.com/science/article/abs/pii/S002216940600326X)

### 2.4 The simple drying model (and where it breaks)

Once you have an evaporation rate `E` (mm/hr), the first-order estimate is:

```
drying_time ≈ residual_water_film_depth / E
```

This is a **first-order approximation.** It is reasonable for a **non-porous,
sloped hard court** (acrylic over asphalt/concrete) where rain mostly runs off and
leaves a thin film. It **breaks down** for:

- **Porous / infiltrating surfaces** — worn asphalt, clay/Har‑Tru, athletic fields,
  running tracks. Water soaks in; the surface can look dry while pore moisture
  remains (and pore moisture can still ruin a coating — it's why manufacturers
  require a 28‑day concrete cure + vapor barrier).
- **Shading** — a tree-shaded or north-facing corner gets a fraction of `Rn` and
  dries far slower than the open court.
- **Dew re‑deposition** — clear, calm nights drop the surface below dew point and
  **re‑wet** an already-dry court before dawn.
- **Puddling** — low spots hold several mm; they dry long after the general surface.

> **Confidence: MEDIUM (reasoned, not separately verified).** The breakdown modes are
> standard hydrology and were flagged in scoping, but specific infiltration /
> pore-moisture thresholds were **not** pinned to a source in this pass — see
> [open questions](#open-questions).

---

## 3. "Dry enough to coat" — the industry thresholds (well-established)

This is the part that makes the feature concrete: acrylic sport-surface
manufacturers publish **hard application gates**. These are the numbers to gate on.

| Gate | Threshold | Source(s) |
| --- | --- | --- |
| **Surface state** | Must be **clean and DRY** ("Fortified Plexipave shall be applied to a clean, dry surface") | Plexipave, SportMaster, Nova |
| **Min temperature** | **Air *and* surface ≥ 50 °F (10 °C) and rising** before application (SportMaster: and for ≥ 24 h after) | SportMaster, Plexipave, Nova |
| **Max surface temp** | **Surface < 140 °F (60 °C)** | Plexipave, Nova |
| **No-rain window** | Do **not** apply during, when imminent, or when rain is forecast (SportMaster: 24 h after) | SportMaster, Plexipave, Nova |

> **Confidence: HIGH (verified, 3‑0).** Confirmed verbatim from the manufacturers'
> own specs (the Plexipave numbers were extracted directly from the installation-guide
> PDF, rev. 2022).
> Sources: [SportMaster Acrylic Resurfacer](https://www.sportmaster.net/acrylicresurfacer/) ·
> [Plexipave Installation Guide (PDF)](https://www.californiasportssurfaces.com/wp-content/uploads/2022/04/Plexipave-Installation-Guide-Field-Mix-for-concrete.pdf) ·
> [Nova Sports combo-concrete spec](https://www.novasports.com/combo-concrete/) ·
> [cold-weather application notes](https://localtenniscourtresurfacing.com/cold-application-tennis-court-surfaces/)

**The dew-point margin (coating best practice).** Beyond "≥ 10 °C and rising," the
broader coatings industry gates on **surface temperature staying several degrees
above the dew point** (commonly cited as **3 °C / 5 °F**) so condensation doesn't
form under or on fresh coating. This is the domain of ISO 8502‑4 ("estimation of the
probability of condensation prior to paint application") and SSPC practice, and is
exactly what handheld coating-inspection gauges measure.
> **Confidence: MEDIUM.** The dew-point *math* is fully verified (§2.2), so the check
> is computable today. The specific **3 °C margin** is well-known industry practice
> but was **not** pinned to an exact quote in this verification pass — confirm before
> citing it as a hard rule.
> Sources (retrieved, treat as leads):
> [ISO 8502‑4:2017 (sample PDF)](https://cdn.standards.iteh.ai/samples/58061/20d4cd06c72743258e9f9df5a188d0ba/ISO-8502-4-2017.pdf) ·
> [DeFelsko — measuring environmental conditions](https://www.defelsko.com/resources/measuring-environmental-conditions)

---

## 4. Prior art — others already compute "surface drying"

We are not inventing the category. Surface-water drying and "can we work yet"
modeling is established in several adjacent industries:

- **Road weather (RWIS).** Road Weather Information Systems and winter-maintenance
  research run **pavement water-film and drying models** to predict when a road
  surface is wet/dry/icy. Weather vendors expose this directly —
  [**Tomorrow.io** has a Road / road-risk API](https://docs.tomorrow.io/reference/road),
  and [**DTN**](https://www.dtn.com/resources/api-data-integrations/weather-api/)
  sells surface-condition weather data.
- **Motorsport.** Formula 1 and other series use track-drying predictions (how long
  until the racing line is dry after rain) for tire/strategy calls — the same
  film-evaporation problem.
- **Agriculture — "field workability."** A large literature models **workable days /
  trafficability / soil-moisture** — when equipment can get on a field after rain.
  This is the closest analogue to "can the crew work this site today."
  Retrieved leads: [Soil & Tillage Research](https://www.sciencedirect.com/science/article/abs/pii/S0167198796010720) ·
  [Soil & Tillage Research (2022)](https://www.sciencedirect.com/science/article/pii/S0167198722000022) ·
  [Agricultural Systems (2023)](https://www.sciencedirect.com/science/article/abs/pii/S0308521X23000082) ·
  [PMC review](https://pmc.ncbi.nlm.nih.gov/articles/PMC11825053/)
- **Coatings/painting.** Dew-point / surface-condition gating (ISO 8502‑4, SSPC) is
  standard practice across industrial painting — see §3.

> **Confidence: LOW–MEDIUM.** These sources were **retrieved** during research but
> their specific claims were **not carried through adversarial verification** in this
> pass (the verifier's budget went to the physics and manufacturer numbers). Treat
> this section as **well-supported leads to confirm**, not verified fact. The
> existence of RWIS, F1 track-drying, ag workability models, and coating dew-point
> standards is not in doubt; the exact details should be re-checked against each
> source before quoting.

---

## 5. Worked example

> **Scenario.** 0.5 in (12.7 mm) of rain falls overnight on an acrylic hard court.
> By mid-morning: **air 24 °C, RH 50 %, wind ~10 km/h, clear sky.** When is it
> workable, and is it inside the coating envelope?

**Assumptions (flagged):** sea-level pressure `P = 101.3 kPa`; net radiation
`Rn ≈ 14 MJ·m⁻²·d⁻¹` (clear summer day, illustrative); `G ≈ 0`; wind treated as a
2 m value, `u₂ = 10 km/h ÷ 3.6 ≈ 2.8 m/s` (if your API gives 10 m wind, scale by
≈ 0.75: `u₂ = u₁₀ · 4.87/ln(67.8·10 − 5.42)`).

### Step 1 — Humidity terms

```
es(24)  = 0.6108·exp(17.27·24 / (24+237.3)) = 0.6108·exp(1.586) = 2.984 kPa
ea      = 0.50 · 2.984                                          = 1.492 kPa
VPD     = es − ea                                               = 1.492 kPa
```

### Step 2 — Dew point

```
α    = ln(0.50) + 17.27·24/(237.3+24) = −0.693 + 1.586 = 0.893
Tdew = 237.3·0.893 / (17.27 − 0.893)  = 211.9 / 16.38  = 12.9 °C
```
_(Verified intermediate: Tdew ≈ 12.9 °C at 24 °C / 50 % RH.)_

### Step 3 — Curve slope & psychrometric constant

```
Δ = 4098 · 2.984 / (24+237.3)²  = 12 231 / 68 278 = 0.179 kPa/°C
γ = 0.665×10⁻³ · 101.3                            = 0.067 kPa/°C
```

### Step 4 — Evaporation rate (Penman–Monteith)

```
Numerator   = 0.408·0.179·14  +  0.067·(900/297)·2.8·1.492
            = 1.023           +  0.847
            = 1.870
Denominator = 0.179 + 0.067·(1 + 0.34·2.8) = 0.179 + 0.131 = 0.310

ET₀ = 1.870 / 0.310 ≈ 6.0 mm/day
```

Open-water evaporation runs ~1.2× reference → **≈ 7 mm/day**. Evaporation is
concentrated in daylight, so over ~10 effective sun hours the average rate is
**≈ 0.7 mm/hr** (higher at midday).

### Step 5 — Residual film → drying time

12.7 mm fell, but on a sloped, impermeable court **most runs off.** The number that
matters is the **residual film/puddle depth**, not the rainfall total. Using an
illustrative residual film of ~1 mm:

```
drying_time ≈ residual_depth / rate
```

| Residual depth | ≈ Drying time @ 0.7 mm/hr |
| --- | --- |
| 0.5 mm (thin film) | ~0.7 h (~45 min) |
| 1.0 mm (general wetness) | ~1.4 h |
| 2–3 mm (low-spot puddles) | ~3–4 h |

So the **open court is touch-dry within ~1–2 h** of good morning sun and wind;
**shaded corners and low-spot puddles lag** (push them, or squeegee).
> ⚠️ The residual-depth input is the model's **biggest uncertainty** and was **not**
> sourced in this pass — see [open questions](#open-questions). This is why the
> feature is a _"best-guess read,"_ not a guarantee.

### Step 6 — Coating gate (does it pass?)

| Check | Value | Verdict |
| --- | --- | --- |
| Surface dry? | yes, after ~1–2 h | ✅ |
| Air & surface ≥ 10 °C **and rising**? | 24 °C, morning warming | ✅ |
| Surface < 60 °C? | yes | ✅ |
| Surface above dew point by ≥ ~3 °C? | surface ≥ 24 °C vs Tdew 12.9 °C → **~11 °C margin** | ✅ |
| No rain in application + 24 h window? | **check the forecast** | ⚠️ depends |

**Verdict: GO** — once low-spot puddles are cleared and the forecast is clean for the
application window. Conditions sit comfortably inside the manufacturer envelope (well
above 10 °C and rising, ~11 °C above dew point, far below 140 °F).

---

## 6. Implementation sketch

```ts
// Inputs from a weather API: tempC, rhPct, windMs (@2 m), rnMJ, pressureKPa
function dryOutRead(w: Weather, residualFilmMm = 1.0) {
  const es   = 0.6108 * Math.exp((17.27 * w.tempC) / (w.tempC + 237.3));
  const ea   = (w.rhPct / 100) * es;
  const vpd  = es - ea;
  const a    = Math.log(w.rhPct / 100) + (17.27 * w.tempC) / (237.3 + w.tempC);
  const tDew = (237.3 * a) / (17.27 - a);
  const delta = (4098 * es) / (w.tempC + 237.3) ** 2;
  const gamma = 0.665e-3 * w.pressureKPa;

  // FAO-56 reference ET0 (mm/day) → open-water rate → hourly daytime average
  const et0 = (0.408 * delta * w.rnMJ + gamma * (900 / (w.tempC + 273)) * w.windMs * vpd)
            / (delta + gamma * (1 + 0.34 * w.windMs));
  const ratePerHr = (et0 * 1.2) / 10;             // ~open water, ~10 sun-hours
  const dryHours  = residualFilmMm / ratePerHr;

  // Coating gate (manufacturer + dew-point practice)
  const tempOk    = w.tempC >= 10 && w.tempC < 60;     // ≥50°F & rising, <140°F
  const dewPointOk = w.tempC - tDew >= 3;               // ISO 8502-4 / SSPC practice
  return { dryHours, tDew, vpd, workable: tempOk && dewPointOk /* && noRainForecast */ };
}
```

A production version layers in: per-site **Rn** (cloud cover, time of day, latitude),
**shading**, **surface porosity / infiltration** for clay & fields, **dew
re-wetting** overnight, a real **residual-depth** estimate, and the **rain
forecast** for the work window.

---

## 7. Confidence & caveats

**Solid (verified against primary sources, 25/25 claims confirmed, 0 refuted):**
- The evaporation physics — Penman–Monteith and all its closed-form sub-formulas
  (es, Δ, γ, ea, dew point, VPD). Settled 1948–1998 science.
- The Magnus dew-point / saturation-vapor-pressure math (incl. the improved
  Alduchov–Eskridge coefficients).
- The manufacturer coating gates — clean/dry surface, **≥ 50 °F (10 °C) and rising**,
  **< 140 °F (60 °C)**, and **no-rain windows.**

**Approximate / to confirm before relying on it:**
- **FAO‑56 is defined for a grass crop, not open water.** FAO explicitly rejected
  open water as the reference surface, so applying it to a court water-film is a
  **Penman-*style* adaptation**; the Valiantzas (2006) open-water `E` form is the
  more directly correct variant. _(Verified caveat.)_
- **`drying_time ≈ depth / rate` is first-order** and fails on porous surfaces,
  shade, dew, and puddles (§2.4).
- The **3 °C surface-above-dew-point margin** is industry practice but wasn't pinned
  to an exact quote here (§3).
- **Prior-art details** (RWIS, F1, ag workability) are well-supported leads, not
  verified facts (§4).

### Open questions

1. **Surface-above-dew-point margin:** confirm the citable number (3 °C / 5 °F) and
   its authoritative source (ISO 8502‑4 / SSPC / NACE).
2. **Prior-art citations:** pin down specific RWIS road-drying, F1 track-drying, and
   USDA/extension "workable-days" references to cite as precedent.
3. **Porous surfaces:** what infiltration / residual-pore-moisture / dew-redeposition
   corrections are needed for asphalt, clay/Har‑Tru, fields, and tracks?
4. **Residual water depth:** what's a realistic post-runoff film/puddle depth on a
   hard court after ~0.5 in of rain? This is the model's largest unsourced input.

---

## Sources

**Physics (primary):**
- FAO Irrigation & Drainage Paper 56 — [ch.4 (PM equation)](https://www.fao.org/4/x0490e/x0490e06.htm) · [ch.3 (es, Δ, γ, dew point)](https://www.fao.org/3/x0490e/x0490e07.htm)
- [UF/IFAS AE459](https://ask.ifas.ufl.edu/publication/AE459)
- [USACE HEC‑HMS — Penman‑Monteith](https://www.hec.usace.army.mil/confluence/hmsdocs/hmstrm/evaporation-and-transpiration/penman-monteith-method)
- [Valiantzas 2006, *J. Hydrology* — simplified Penman from routine data](https://www.sciencedirect.com/science/article/abs/pii/S002216940600326X)
- [Alduchov & Eskridge 1996 — improved Magnus form](https://journals.ametsoc.org/view/journals/apme/35/4/1520-0450_1996_035_0601_imfaos_2_0_co_2.xml)
- [Andrews Forest LTER — dew point / VPD calc PDF](https://andrewsforest.oregonstate.edu/data/studies/ms01/dewpt_vpd_calculations.pdf)
- [PyETo — reference implementation](https://pyeto.readthedocs.io/en/latest/fao56_penman_monteith.html) · [U. Miami / McNoldy humidity reference](https://bmcnoldy.earth.miami.edu/Humidity.html)

**Manufacturer specs (primary):**
- [SportMaster Acrylic Resurfacer](https://www.sportmaster.net/acrylicresurfacer/)
- [Plexipave / California Sports Surfaces — Installation Guide PDF](https://www.californiasportssurfaces.com/wp-content/uploads/2022/04/Plexipave-Installation-Guide-Field-Mix-for-concrete.pdf)
- [Nova Sports — combo-concrete spec](https://www.novasports.com/combo-concrete/)
- [Cold-weather application notes](https://localtenniscourtresurfacing.com/cold-application-tennis-court-surfaces/)

**Standards & prior art (retrieved leads — confirm before quoting):**
- [ISO 8502‑4:2017 — probability of condensation before painting](https://cdn.standards.iteh.ai/samples/58061/20d4cd06c72743258e9f9df5a188d0ba/ISO-8502-4-2017.pdf)
- [DeFelsko — measuring environmental conditions (dew point / surface temp)](https://www.defelsko.com/resources/measuring-environmental-conditions)
- [Tomorrow.io — Road API](https://docs.tomorrow.io/reference/road) · [DTN — weather API](https://www.dtn.com/resources/api-data-integrations/weather-api/)
- Agricultural workability/trafficability: [Soil & Tillage Research](https://www.sciencedirect.com/science/article/abs/pii/S0167198796010720) · [(2022)](https://www.sciencedirect.com/science/article/pii/S0167198722000022) · [Agricultural Systems (2023)](https://www.sciencedirect.com/science/article/abs/pii/S0308521X23000082) · [PMC review](https://pmc.ncbi.nlm.nih.gov/articles/PMC11825053/)

---

_Generated from a deep-research pass (5 search angles, 24 sources fetched, 25 claims
adversarially verified — 25 confirmed, 0 refuted). Physics and manufacturer numbers
are verified; prior-art and the dew-point margin are flagged leads. Re-verify
manufacturer thresholds against current specs before shipping._
