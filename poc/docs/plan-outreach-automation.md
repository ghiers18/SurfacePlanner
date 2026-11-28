# Plan: Automated Outreach + Small Ads Test for SurfacePlanner

> **Status:** PLANNING ONLY. Nothing in this doc has been built, sent, or paid for.
>
> **History:** written 2026-11-27, then revised the same day:
> - **v2:** an Opus second pass re-verified the sources and reworked the trigger, the ads test and the exit milestone.
> - **v3:** your decisions (new domain, street address, WeatherAPI.com Free, Arizona time).
> - **v4:** secrets and the footer address live only in the root `.env`, and the `.gitignore` entries are already in place.
> - **v5:** the footer-address setting is renamed to `PHYSICAL_ADDRESS`.
> - **v6:** all user-facing copy rewritten to [`docs/copy-style-guide.md`](copy-style-guide.md).
>
> See the revision log at the end.
>
> **Executor:** a later Sonnet session works through §9 task by task. Every decision a task needs is written down here. If a task
> seems to need a new decision, **stop and ask the user**. Don't improvise.
>
> **Sibling plan:** [`docs/plan-zip-tool.md`](plan-zip-tool.md), the free tool "Can I coat my court today?". This plan **only links to**
> that tool, reuses its ZIP data, and reads its signup export. It never edits the tool's code, except optional task T17, which is gated.
>
> **Not legal advice.** Compliance rules are quoted from the primary sources listed. Get a lawyer's read before scaling past ~500 contacts.

---

## 0. Open questions (decisions only the user can make)

Each question has a **default** that the build uses if you don't answer. Tasks that depend on an answer say `BLOCKED-ON: Qn` in §9.

| # | Question | Default if unanswered |
|---|---|---|
| ~~Q1~~ | **DECIDED 2026-11-27: a new outreach domain.** It must not be a day-job mailbox, and the Gmail connector here may currently be signed in to one. The ZIP tool sends its opt-in alerts from `surfaceplanner.app` via Resend (zip plan Q2). Cold outreach uses its own domain, so a cold-email reputation hit can't hurt alert delivery. | You buy the domain (name still open, e.g. `getsurfaceplanner.com`) with one Google Workspace mailbox. Re-point the Gmail connector to it before T11. T11 checks the connected account before drafting anything. |
| ~~Q2~~ | **DECIDED 2026-11-27: your street address.** The FTC allows "your current street address, a post office box you've registered with the U.S. Postal Service, or a private mailbox…". **Setting name for both plans: `PHYSICAL_ADDRESS`**, one line in the gitignored root `.env`, exactly as it should appear in the footer. It's proposed to the ZIP-tool session so its server code and this outreach plan read the same variable. `.env.example` (committed) carries only the placeholder `PHYSICAL_ADDRESS=`. **The address is never written as a literal in this doc, in `config.example.json`, in fixtures or in logs.** | To swap in a PO box or virtual mailbox later, edit that one `.env` line. No code change. |
| ~~Q3~~ | **DECIDED 2026-11-27: WeatherAPI.com Free plan**, shared with the ZIP tool (zip plan §5.0: Free "covers light use, including commercial apps", 100k calls/month, 3-day forecast). **The key already exists**: you saved `WEATHERAPI_KEY` in the root `.env`, and both plans read it from there, so the secret lives in one place. It hasn't been used yet. Outreach needs only daily rain total, chance of rain and max temperature, so the Free plan's missing solar-radiation field (`short_rad`) **doesn't affect outreach**. If the ZIP tool moves to Starter ($7/mo), outreach keeps working unchanged on the same key. Open-Meteo is no longer used. | Development uses hand-written fixtures and makes no live calls. The live run uses the shared key, capped at 200 calls per run (§2.3). T6 step 1 (check the field names and terms) still applies. |
| **Q4** | **Geography and timing.** It's late November. Acrylic coating needs ≥ 50 °F and rising (`docs/surface-dry-out-read.md`), so the North is off-season until ~March or April. You're in the Phoenix area, so Phoenix is the metro you can visit in person, but it's a heat market more than a rain market. | Build and warm up the mailbox in Dec–Jan. Wave 1 (Phoenix, Southeast and Texas) goes live in **Feb 2027**. Phoenix uses the generic e1 straight away (§2.4). Wave 2 (Midwest, including Lockport) is approved for **mid-March 2027**, but the season gate holds e1 until highs reach ≥ 55 °F. |
| **Q5** | **Ads test.** Budget, timing, and whether to run it at all (see §5: the audience is tiny, and the test is designed mainly to find out whether search demand exists). | **$300 cap**, staged at $100 and then $300. Launch in **early March 2027**, only after the §5.2 prerequisites, including the volume check. Google Search only: no Meta, no LinkedIn. |
| **Q6** | **Design-partner offer** (§4). | Free for the partner's first **90 days of in-season use** (counting from their first 2027 job). After that, a founding price of 50% off list, locked for 24 months. Max 5 partners. |
| **Q7** | **List price and your monthly income need** (these drive the §7 milestone). | List $199/mo (≤ 5 crews) and $399/mo (6+), which averages about $250. Your need: $6,000/mo after tax. |
| **Q8** | **Phone number for calls and voicemail.** | A free Google Voice number. |
| **Q9** | **Can the copy mention the Lockport contractor?** Only if it's true and they agree. | No mention until they say yes in writing (a text or email is enough). |
| **Q10** | **Employment agreement.** Confirm your day-job contract allows an outside business and claims no IP in it. | You check this. T13 (go-live) is blocked until you confirm. |
| **Q11** | **ASBA directory use.** The site blocks automated access (§1.2) and its usage terms couldn't be read. Will you browse it by hand only, or also email `info@sportsbuilders.org` to ask whether contacting listed members about a product is acceptable? | Manual browsing for discovery only. All contact details still come from each company's own website. Don't use the PDF directories until you've read their usage terms. |
| **Q12** | **Netlify plan before ads** (zip plan Q5). The Free plan pauses the **whole site** when its 300 credits run out. | Upgrade to a paid plan with auto-recharge before any ad spend. This is a §5.2 prerequisite. |
| **Q13** | **Google Ads conversion tag.** Our own metric (§5.7) comes from the ZIP tool's signup export, so no Google tag is needed to measure. Google's help says "At least one conversion goal is required to create a Search campaign". If the account forces one, a Google tag is added (T17). That tag is a third-party script in a cookieless page, so the privacy page must disclose it. | Try creating the campaign without a goal first. Do T17 only if Google blocks it. |

---

## 1. Part 1: Lead list pipeline

### 1.1 What counts as a lead

A **lead** is a US company that applies acrylic coatings to tennis, pickleball, basketball, or multi-sport courts. Companies that also do
tracks or fields count too. The best leads run **2+ crews**: one-person shops feel the rain-call problem less and will pay less.

**Excluded:**
- coating manufacturers and distributors
- lead aggregators (Angi, HomeAdvisor, Houzz, Thumbtack)
- general paving companies whose own site shows no court work

### 1.2 Sources, re-verified 2026-11-27

"Verified" below means I read the page itself, in a browser or with a fetch. "Search-only" means the claim rests on search-result
snippets or titles.

| Source | What exists | Terms / constraints | Status | How this plan uses it |
|---|---|---|---|---|
| **ASBA** (sportsbuilders.org) | Search-result titles show public search pages: "Find a Member" (`/search/custom.asp?id=6548`) and "Certified Tennis Court Builder" (`/search/custom.asp?id=6549`). A 2020 *SportsField Management* article describes the free directory as "categorized by state, as well as by profession", available 24/7, with a printed copy "by request" (866-501-2722, info@sportsbuilders.org). Member directory PDFs (2021–22, 2022–23, 2023–24) are hosted under `cdn.ymaws.com/sportsbuilders.org/…`. | **Bot-protected.** Automated fetches of the homepage and robots.txt returned **HTTP 403**. In a real browser, both the homepage and `/search/custom.asp?id=6549` stayed on "Performing security verification… protect against malicious bots." I didn't try to get past it. Terms of use and directory usage terms are **unread**. | Pages exist: search-only. Bot wall: **verified**. Terms: **unknown**. | **Manual only (Q11).** You browse it in a normal browser and note company names (`source=asba_manual`). An agent then fills contact fields from *the company's own site*. No agent ever loads sportsbuilders.org. |
| **Laykold** (laykold.com) | The "FIND A COURT BUILDER" link goes to `/contact`, a general inquiry page with regional phone numbers. | No list exists. robots.txt doesn't block `/contact`. | **Verified** | Not a lead source. It's a partnership channel later (F2). |
| **Plexipave / DecoTurf** (California Sports Surfaces; `plexipave.com` redirects to `californiasportssurfaces.com`) | Brand pages with info-request forms. A "Contractor ProProgram" page exists, but its body didn't render. | No public locator found. | **Verified** (that there's no locator) | Not a lead source. Partnership later (F2). |
| **SportMaster** (sportmaster.net) | "LOCATE INSTALLERS" (`/locate-installers/`) is a **referral request form** (name, email, ZIP, work phone…), not a list. | Not a directory. | **Verified** | Not a lead source. Partnership later (F2). |
| **Nova Sports** and other coating brands | n/a | | **Not checked** | None in v1. |
| **Google Maps Platform / Places API** | Text Search (New): `POST https://places.googleapis.com/v1/places:searchText`, field mask required, ≤ 20 results per page, ≤ 60 results per query. Pricing: Pro $32/1k with 5,000 free per month; Enterprise (website, phone) $35/1k with 1,000 free per month. | **Maps Platform ToS §3.2.3(a), verbatim:** "Customer will not export, extract, or otherwise scrape Google Maps Content for use outside the Services. For example, Customer will not… (iii) copy and save business names, addresses, or user reviews". The only storage exceptions are place IDs ("store place ID values indefinitely") and lat/lng for ≤ 30 days. | **Verified** | **Not used.** A stored lead list built from Places is exactly what §3.2.3 forbids. An agent also must not automate maps.google.com. You may glance at Google Maps by hand to spot company names, but every stored fact comes from the company's own site. |
| **Web search + the company's own website** | The agent uses its WebSearch tool, then reads the company's site, where the company publishes contact details for business inquiries. | Read one page at a time and honor robots.txt. **Never** guess or pattern-generate emails, use enrichment tools, or buy lists. Google's sender guidelines say "Don't purchase email addresses from other companies." | Standard practice | **Primary source.** Leads arrive as `approved=pending`; you approve them (CP1). |
| **BBB category pages** | A search result shows `bbb.org/us/category/tennis-court-construction` ("308 results"). | Terms not checked. | Search-only | Manual name-spotting only. Never fetched by an agent. |
| **Public bid records** (park districts, cities, school districts) | Bid tabulations for court resurfacing name the contractors who bid. | Public records. Contact details still come from the company's site. | Category is well known. No specific site checked. | Agent-assisted via WebSearch (`source=bid_record`). These are **highest-intent** leads, so they get priority in e1 ordering (§2.5). |

**Data hygiene (all sources):**
1. Every contact field carries a `*_source_url`.
2. Only business contact info the company published itself.
3. One contact per company in an active sequence.
4. Nothing is sendable until you set `approved=yes` (CP1).

**Market-size signal.** Lead research doubles as market sizing. `metrics.mjs` (T12) reports qualified companies found per metro, so after
waves 1 and 2 you'll have a measured count of companies per metro, which feeds the §7 assumption.

### 1.3 Lead record schema

**`outreach/data/leads.csv`** is the single source of truth: UTF-8, a header row, one row per company. You may hand-edit only `approved`,
`notes`, and the contact fields. **Use Google Sheets or a text editor, not Excel.** Excel strips leading zeros from ZIPs (`02134` becomes
`2134`). The validator left-pads 3–4 digit ZIPs and warns when it does. **Don't edit while a run is in progress:** scripts create
`outreach/data/.lock` while running and refuse to start if it exists.

| Column | Type | Req | Rule / example |
|---|---|---|---|
| `lead_id` | string | ✔ | `L` + 5 digits, e.g. `L00042`. Never reused. |
| `company` | string | ✔ | As written on their site. |
| `website` | url | ✔ | Homepage, `https://…` |
| `city` | string | ✔ | |
| `state` | string | ✔ | 2-letter USPS code. |
| `zip` | string | ✔ | 5 digits, from their site's address. If they only list a service area, use the main city's ZIP from the ZIP table. |
| `metro` | string | ✔ | Must exactly equal a `metro` value in `metros.csv` (validator error otherwise). This is the metro the lead was researched under. |
| `lat`, `lon` | number | ✔ after T5 | From the ZIP tool's `zipCentroids.json`, 4 decimals. |
| `geo_source` | enum | ✔ after T5 | `geonames_zip` |
| `segment` | enum | ✔ | `tennis` \| `pickleball` \| `multi_sport` \| `fields_tracks` |
| `crew_size_hint` | enum | ✔ | `1` \| `2-4` \| `5+` \| `unknown` |
| `contact_name` | string | | Only if published. |
| `contact_role` | string | | e.g. Owner |
| `email` | string | | A published business email. |
| `email_source_url` | url | if email | |
| `phone` | string | | `(XXX) XXX-XXXX` |
| `phone_source_url` | url | if phone | |
| `contact_form_url` | url | | **You** submit forms by hand. Agents never do. |
| `source` | enum | ✔ | `websearch` \| `asba_manual` \| `bid_record` \| `bbb_manual` \| `referral` \| `inbound` |
| `source_ref` | string | ✔ | URL where the company was discovered. For manual sources, a short note such as `ASBA directory, manual`. |
| `discovered_at` | date | ✔ | `YYYY-MM-DD` |
| `approved` | enum | ✔ | `pending` \| `yes` \| `no`. Only you set `yes`. |
| `approved_at` | date | if yes | You set it, or `validate --stamp` fills it in for rows newly set to `yes`. |
| `status` | enum | ✔ | See the state machine below. |
| `touch_count` | int | ✔ | Emails **sent**, 0–3. |
| `last_sent_at` | date | | |
| `last_touch` | enum | | `e1` \| `e2` \| `e3` |
| `last_trigger` | string | | e.g. `rain_day:0.42in` |
| `notes` | string | | |

**Status state machine:**

```
new ──(approved=yes)──▶ approved ──(e1 sent)──▶ contacted ──(e2/e3 sent)──▶ contacted ──(3 sent, no reply)──▶ exhausted
                                                   │
           ┌───────────────────────────────────────┼──────────────────────────────┐
           ▼                                       ▼                              ▼
       replied ──▶ interested ──▶ design_partner ──▶ customer      unsubscribed | bounced
           └────▶ not_interested
```

The terminal email states are `unsubscribed`, `bounced`, `not_interested` and `exhausted`. All except `exhausted` also add the address to
the suppression list. **Automation never emails `replied` or any later state.**

**Other files:**

| File | Columns |
|---|---|
| `suppression.csv` | `value,type,reason,added_at`. `type` is `email` or `domain`. `reason` is `unsubscribed`, `bounced`, `complaint` or `manual`. Checked before every draft. Never pruned. |
| `events.csv` (append-only) | `ts,lead_id,event,touch,detail,actor`. `event` is `drafted`, `sent`, `draft_expired`, `replied`, `positive`, `not_interested`, `unsubscribed`, `bounced`, `call`, `voicemail`, `meeting_booked`, `design_partner`, `paid` or `note`. |
| `metros.csv` | `metro,state,priority,wave,trigger_mode`. `trigger_mode` is `weather` (the default) or `generic`. `generic` sends the generic e1 without waiting for a trigger; it's used for Phoenix. Each lead takes its mode and wave from the `metros.csv` row whose `metro` equals the lead's `metro` column. |
| `design-partners.csv` | See §4.3. |
| `ads-weekly.csv` | See §5.7. |
| `zip-signups.csv` | The ZIP tool's subscriptions export, which **you** download (§5.7). |
| `revenue.csv` | `month,mrr,paying_companies,churned_companies` |

---

## 2. Part 2a: Weather-triggered email outreach

### 2.1 What the trigger is for, and how far it can be trusted

**The hypothesis.** A cold email that arrives *on a rained-out morning*, when crews are stood down and the owner is in the office, and that
links to a free answer for "when can we get back on?", gets read and gets a reply more often than the same email on a random Tuesday.

**Arguments for:**
- Rain days are the days the owner has time.
- The email's first line is concretely true about their morning.
- The CTA is genuinely useful that day.
- The trigger costs nothing: it's a timing rule on emails we'd send anyway.

**Arguments against, and what the plan does about each:**
1. **Forecast error.** The draft is written the evening before. If the rain doesn't come, "Rained out today?" is wrong.
   → The `rain_day` trigger needs a *strong* forecast (§2.3), and the copy says "looks like".
2. **Dry climates rarely trigger.** Phoenix gets little rain outside the summer monsoon, and its coating problem is heat.
   → Phoenix metros use `trigger_mode=generic` (generic e1 straight away). Phoenix stays in wave 1 because it's your home market,
   where you can meet contractors in person. Everywhere else, a **generic e1** goes to any lead that's been approved for 21 days without
   a trigger.
3. **Off-season.** Below ~55 °F highs, the "can we coat?" answer is "no" for reasons that have nothing to do with rain.
   → A season gate holds e1 back.
4. **Unmeasurable at this scale.** With ~150–300 contacts, a trigger-vs-random A/B test can't reach significance.
   → Don't pretend otherwise. `metrics.mjs` reports the reply rate by `e1` variant (`rain_day`, `wet_morning`, `generic`) for directional
   reading only. Revisit after 300 contacts.

**The real conversion step is the ZIP tool's alert signup**, not a reply. The tool offers "Email me when {ZIP} is workable" with double
opt-in (zip plan §7). A contractor who subscribes has moved from cold to opted-in, and the tool's own weather-triggered alerts take over.
Cold outreach therefore stays **short (3 touches max)**, and a confirmed alert signup counts as a success, the same as a positive reply.

### 2.2 How it runs

```
[Scheduled task "SurfacePlanner outreach drafts" — Sun–Thu 17:00 America/Phoenix (your local time; Arizona has no DST) — prompt: outreach/tasks/daily-draft-task.md]
  0. Identity check  → Gmail: confirm connected account == config.sender_mailbox, else STOP
  1. Reconcile       → node outreach/scripts/reconcile-list.mjs   (script decides which Gmail searches to run)
                       agent runs those searches, writes raw observations JSON
                       node outreach/scripts/apply-observations.mjs (script classifies + updates state)
  2. Plan            → node outreach/scripts/plan-drafts.mjs --live (weather, rules, caps, rendering — all deterministic)
  3. Draft           → Gmail create_draft per item (DRAFT ONLY), then record-event.mjs drafted
  4. Report          → summary incl. per-draft "suggested send time (AZ)"
[You, same evening, ~15 min] read each draft, edit or discard, then Gmail "Schedule send" at the suggested time. You are the sender.
```

**Rule of thumb for the implementer:** every *decision* (who, what, when, classification, caps) lives in tested Node code. The agent only
carries data between Gmail and the scripts.

### 2.3 Trigger rule (exact)

**Weather request** (WeatherAPI.com Free, the same provider and key as the ZIP tool, zip plan §5.1). There's **one request per unique
point**: the Free plan has no multi-location batching. Lat/lon are rounded to 0.1° first, so leads in one metro share a point.

```
GET https://api.weatherapi.com/v1/forecast.json?key=<WEATHERAPI_KEY from .env>&q=<lat1dp>,<lon1dp>&days=2&aqi=no&alerts=no
```

**Fields used**, all daily aggregates, so `short_rad` isn't needed:

| WeatherAPI field | Meaning | Used as |
|---|---|---|
| `forecast.forecastday[0]` | today, lead-local | the "today" values |
| `forecast.forecastday[1]` | tomorrow | the "tomorrow" values |
| `.day.totalprecip_in` | daily rain total, inches | `precip` |
| `.day.daily_chance_of_rain` | chance of rain, % | `prob` |
| `.day.maxtemp_f` | daily high, °F | `high` |
| `location.tz_id` | IANA timezone | suggested send time |

- **Verify every field name** against `https://www.weatherapi.com/docs/` before coding (T6 step 1), and record the check in the README.
  If `daily_chance_of_rain` is missing or not numeric, drop the `prob` clauses below and note it in the README. **Don't substitute
  another field.**
- **Quota:** the Free plan's 100k calls/month is **shared with the ZIP tool.** Outreach makes at most `config.max_weather_calls_per_run`
  (default **200**) calls per run. Above that, the script fetches weather for the highest-priority candidates first (same order as
  §2.5) and marks the rest `skipped: weather_budget`. Worst case is 200 × ~22 runs = 4,400 calls/month (≈ 4% of the quota). Realistic use
  is a few dozen calls per run.
- Rate limiting: send requests one at a time with no parallelism, which keeps well under the plan's per-second limit.

**Kinds**, evaluated per lead on the evening run (thresholds live in `config.trigger`):

| Kind | Condition | Defaults | Email lands |
|---|---|---|---|
| `season_ok` (gate) | `high[1] >= season_min_high_f` | 55 | n/a |
| **`rain_day`** | `season_ok && precip[1] >= rain_day_in && prob[1] >= rain_day_prob_pct` | 0.20 in **and** 70 % | 09:30 lead-local **tomorrow** (crews stood down, owner in the office) |
| **`wet_morning`** | `season_ok && precip[0] >= wet_morning_in && precip[1] < wet_morning_next_max_in` | 0.25 in / 0.05 in | 07:00 lead-local **tomorrow** (the "is it dry yet?" morning) |

If both apply, `rain_day` wins. If neither applies, e1 isn't drafted for that lead tonight unless it qualifies for `generic` (§2.4).

**Caveat on `wet_morning`:** "today" is a full-day forecast total fetched at 17:00, not observed rain, so evening rain after the run
also counts. That's acceptable for a timing heuristic.

**`suggested_send_local`** is the lead-local send time converted to `config.timezone` (America/Phoenix) with `Intl.DateTimeFormat` and the
lead's `tz_id`. The report shows it as `HH:MM AZ`.

**Sentences** (the template token `{{weather_line}}`). **No forecast numbers appear in emails.** That keeps the copy right even when the
forecast is off by a bit, and means no weather data is displayed, so WeatherAPI's display and attribution rules don't come into play
(§3.2):
- `rain_day`: `Looks like a wet one in {city} today.`
- `wet_morning`: `{city} got a good soaking yesterday.`
- No trigger: the empty string, so templates use their generic variant.

### 2.4 Cadence (exact)

| Touch | Eligible when | Template | Suggested send |
|---|---|---|---|
| **e1 (triggered)** | `approved`, `touch_count=0`, and `rain_day` or `wet_morning` fires | `email-1-rain.txt` | per §2.3 |
| **e1 (generic)** | `approved`, `touch_count=0`, no trigger tonight, and **either** the lead's metro has `trigger_mode=generic` **or** (`approved_at` ≥ 21 calendar days ago **and** (`season_ok` **or** the lead is in wave 1)) | `email-1-generic.txt` | 09:30 lead-local next business day |
| **e2** | ≥ 5 business days after e1 was sent. With a trigger, eligible from ≥ 3. Forced at 8. | `email-2-followup.txt` | per trigger, else 09:30 |
| **e3** | ≥ 10 business days after e2 was sent | `email-3-offer.txt` | 09:30 |
| stop | 3 sent with no reply → `exhausted` | n/a | You may still phone (§3.1). |

More rules:
- Any reply, bounce, unsubscribe or alert signup **stops the sequence**. Alert signups come from the `zip-signups.csv` import (§5.7), matched on
  email or email domain.
- Business days are Mon–Fri, with no holiday calendar in v1.
- Runs happen Sun–Thu only, so drafts are for Mon–Fri.
- **Threading:** if the Gmail connector's `create_draft` accepts a thread or reply-to parameter (check the tool schema), e2 and e3 go into
  e1's thread with e1's subject. Otherwise use the standalone subjects below. **Never add "Re:" to a message that isn't a reply**, because
  the FTC says "The subject line must accurately reflect the content of the message."

### 2.5 Volume caps and auto-pause

The caps live in `config.json`, and only you change them.

| Weeks since `live_start_date` | Max new e1 drafts per run | Max total drafts per run |
|---|---|---|
| Pre-live: ≥ 14 days of mailbox warm-up with normal 1:1 mail | 0 | 0 |
| 1–2 | 10 | 15 |
| 3–4 | 20 | 30 |
| 5+ (hard ceiling) | 30 | 40 |

**Ordering:**
1. Follow-ups (e2, e3).
2. Then triggered e1, with `source=bid_record` first, then leads with `contact_name`, then oldest `approved_at`.
3. Then generic e1.

No more than 1 draft per recipient domain per run.

**Auto-pause.** The script plans **0** drafts and the report starts with `PAUSED: <reason>` when:

| Condition | Default |
|---|---|
| Hard bounces in the last `window_sends` sent | ≥ 3 %. Or ≥ 3 bounces in 7 days when fewer than 100 have been sent. |
| Any `complaint` suppression row | within 14 days |
| Unsubscribes in the last `window_sends` sent | ≥ 3 % |
| Manual | `config.paused = true` |

To unpause, you set `paused=false`. For a bounce or complaint pause you also set `pause_ack` to today's date (CP4).

**Unsent drafts:** after 48 h with no matching send, the lead gets `draft_expired` and the draft is listed in the report for **you** to
discard. The agent never deletes anything.

**Why the volume is this low.** Google's sender guidelines say "Don't send messages to people who didn't sign up to get messages from you",
and Gmail "tracks volume, feedback, and limits per domain and IP address." Cold email always runs against that guidance, and the plan
discloses that rather than hiding it. What keeps the risk manageable:
- a separate domain (Q1)
- low daily volume
- plain text, one link, no images or pixels
- every email reviewed and sent by a person
- immediate opt-out handling

Google's bulk-sender rules (one-click unsubscribe headers, DMARC) apply only above 5,000/day. The plan sets up SPF, DKIM and DMARC anyway.

### 2.6 Compliance (CAN-SPAM, re-verified against the FTC guide on 2026-11-27)

The FTC's guide says the law "covers all commercial messages… including email that promotes content on commercial websites. The law makes
no exception for business-to-business email." A link to a free tool on the SurfacePlanner site is therefore commercial email. The guide's
stated penalty is "up to $53,088" per email, which is the 2025 inflation level. A Federal Register notice found in search says the FTC made
no 2026 adjustment (search-only).

| Requirement (FTC guide wording) | How this plan meets it |
|---|---|
| "Don't use false or misleading header information." | Your real name plus the product name, sent from the real outreach mailbox. |
| "Don't use deceptive subject lines." | Subjects match the content. No fake "Re:" (§2.4). |
| "Identify the message as an ad… you must disclose clearly and conspicuously that your message is an advertisement." | The footer's first line says this is a promotional message. Before scaling past ~500 contacts, get legal confirmation that a footer counts as "clear and conspicuous" (F4). |
| "Your message must include your valid physical postal address." | The `PHYSICAL_ADDRESS` env var from the root `.env` (Q2). Rendering throws if it's empty. |
| A "clear and conspicuous explanation of how the recipient can opt out"; the opt-out can't require more than "sending a reply email or visiting a single page" | "Reply 'no thanks' and I won't email you again." |
| "Honor opt-out requests promptly… within 10 business days"; the mechanism must work "for at least 30 days after you send" | Reconcile runs before every plan. The worst-case gap is Thu evening to Sun evening. The mailbox stays live. |
| "Monitor what others are doing on your behalf." | You send everything. No third-party senders. |

**Deliverability setup (T0, done by you):**
- SPF, DKIM (Workspace Admin) and DMARC `p=none` with an `rua` address. Google: "Your DMARC enforcement policy can be set to none".
- Plain text only. No tracking pixels or link tracking. One link.
- No "warm-up network" services.
- Gmail sending quotas aren't the constraint (Workspace limits are in the thousands per day; a summary, not verified verbatim). The caps
  above are reputation limits.

**State law:** Illinois or other state email and telemarketing statutes weren't researched. CAN-SPAM largely preempts state commercial-email
law, except rules against falsity, but confirm under F4.

### 2.7 Email templates (exact copy)

**Format** (files in `outreach/templates/`): line 1 is `Subject: …`, then a blank line, then the body. Tokens are `{{name}}`, and rendering
fails on any unresolved `{{`. `{{product_name}}` comes from `src/constants/copy.ts` → `PRODUCT_NAME` (CLAUDE.md rule: never hardcode it).

**Voice:** all copy below follows [`docs/copy-style-guide.md`](copy-style-guide.md), the shared guide for both plans:
- subjects are 2–5 words with no "?" or "!"
- bodies stay within the guide's word caps (e1 ≤ 80, e2 ≤ 50, e3 ≤ 100, not counting the footer)
- no em dashes
- the guide's §8 lint must pass (T7 enforces this)

**Feature claims are limited to what the ZIP tool plan specifies** (zip plan §1 and §8.2): verdict now, estimated dry time, next workable
window this week, and checks of rain, temperature and dew point. If the shipped tool differs, update the copy before CP2.

**`_footer.txt`** (appended to every email; style guide §5):

```
--
This is a sales email from {{product_name}}, {{physical_address}}.
I found {{company}} listed as a court surfacing contractor. Reply "no thanks" and I won't email you again.
```

**`email-1-rain.txt`** (`e1_subject`: `rain_day` → `Rain day in {{city}}`; `wet_morning` → `Wet courts in {{city}}`)

```
Subject: {{e1_subject}}

Hi {{first_name}},

{{weather_line}} That's the morning someone has to figure out when crews can get back on.

I built a free tool for that call. Put in a job ZIP and it tells you if you can coat, when the court should be dry, and your next good window this week.

{{tool_url}}

No signup. It's built for court surfacing contractors, so if it's off for your area, tell me what it missed.

{{sender_name}}
{{product_name}}
```

**`email-1-generic.txt`**

```
Subject: Dry-time check for {{city}} jobs

Hi {{first_name}},

Rain days are when someone has to decide which crews roll and which jobs get pushed.

I built a free tool for that call. Put in a job ZIP and it tells you if you can coat, when the court should be dry, and your next good window this week.

{{tool_url}}

No signup. It's built for court surfacing contractors, so if it's off for your area, tell me what it missed.

{{sender_name}}
{{product_name}}
```

**`email-2-followup.txt`** (the standalone subject; when threaded, e1's subject is used instead)

```
Subject: Court dry-time check

Hi {{first_name}},

{{e2_opener}} Did you get a chance to try the ZIP check? I'm curious if it matched what you saw on the court.

{{tool_url}}

Even "it was a day off" helps me tune it for {{state}}.

{{sender_name}}
```

`e2_opener` is the `weather_line` when there's a trigger. Otherwise it's `Following up on the dry-time tool I sent last week.`

**`email-3-offer.txt`**

```
Subject: Founding partners

Hi {{first_name}},

Last one from me. I'm looking for five court surfacing contractors to help shape {{product_name}}. It's a morning plan: which jobs run, which get pushed, and where each crew goes, based on the weather and dry-out at each site.

Partners get their first 90 days in season free, then a locked-in founding price. In return I'd ask for about 10 minutes a week of straight feedback and a look at your upcoming jobs.

If that's worth a 15-minute call, reply with a time that works. If not, no problem. I won't email again.

{{sender_name}}
{{product_name}}
```

**Token rules:**
- `first_name` is the first word of `contact_name`, or `there`.
- `tool_url` uses **the ZIP tool's URL and UTM convention** (zip plan §10, which captures `utm_*` on pageview and stores them with the signup):
  ```
  {{config.tool_url}}?zip={{zip}}&utm_source=outreach&utm_medium=email&utm_campaign=sp_outreach_{{wave}}&utm_content={{touch}}_{{variant}}
  ```
  - `config.tool_url` defaults to `https://surfaceplanner.app/can-i-coat-my-court-today`.
  - `wave` is the lead's metro wave (`w1`, `w2`).
  - `variant` is `rain_day`, `wet_morning` or `generic`.
  - **No per-recipient identifier in the URL.** Attribution joins on the signup's own email and domain (§5.7). That keeps the links free of
    tracking codes and matches the tool's privacy stance (zip3 only in analytics).
- Weather attribution: the emails show no weather values (§2.3), and the linked tool page carries the WeatherAPI.com credit and
  disclaimer (zip plan §5.1 and §11). So there's no weather credit line in the email footer.

### 2.8 Reconcile (deterministic)

1. **`reconcile-list.mjs --today D`** writes `outreach/out/reconcile-D.json`. It covers every lead with an open draft (a `drafted` event with
   no later `sent` or `draft_expired`), plus every `contacted` lead:
   ```json
   [{ "lead_id": "L00042", "email": "x@y.com",
      "checks": [
        { "kind": "sent",   "query": "in:sent to:x@y.com after:2027/03/09" },
        { "kind": "reply",  "query": "from:x@y.com after:2027/03/09" },
        { "kind": "bounce", "query": "from:mailer-daemon \"x@y.com\" after:2027/03/09" } ] }]
   ```
   - The `sent` check appears only when there's an open draft. Its `after:` date is the draft date.
   - The `reply` and `bounce` checks use the first `sent` date, or the draft date if nothing has been sent.
   - Gmail date format is `YYYY/MM/DD`.
2. **The agent** runs each `query` with the Gmail connector's `search_threads`, using no other search terms. For each result thread it
   records:
   ```json
   { "lead_id": "...", "kind": "sent|reply|bounce", "date": "YYYY-MM-DD", "snippet": "<≤ 500 chars of the newest matching message>" }
   ```
   It writes these to `outreach/out/observations-D.json`. An empty array is valid.
3. **`apply-observations.mjs --file …`**:
   - `sent` → a `sent` event for the open draft's touch.
   - `bounce` → `bounced`.
   - `reply`, classified on the lowercase snippet:
     - `spam` or `reported` → `unsubscribed`, detail `complaint`
     - else `unsubscribe`, `stop`, `remove`, `no thanks`, `not interested` or `take me off` → `unsubscribed`
     - else → `replied`
   - Then the expiry sweep: open drafts older than `draft_expiry_hours` → `draft_expired`.
   - Idempotent: running it twice with the same file changes nothing.

Over-suppressing is the safe direction. You can reverse a wrong match by hand.

### 2.9 Human-approval checkpoints

| ID | When | Who | What | Enforced by |
|---|---|---|---|---|
| **CP0** | Before T11 | You | Domain, mailbox, DNS, the `PHYSICAL_ADDRESS` line in `.env`, connector pointed at the outreach mailbox, Q10 done. The **WeatherAPI key is already done** (`WEATHERAPI_KEY` in `.env`). | T11 step 0 identity check. `plan-drafts --live` refuses if a required config field or `.env` variable is missing. |
| **CP1** | Each lead batch | You | Set `approved` to `yes` or `no` | The script plans only `approved=yes`. |
| **CP2** | Before go-live | You | Read 4 rendered dry-run drafts (one per template) and approve the copy | `config.copy_approved_at` must be set for `--live`. |
| **CP3** | Every draft | **You** | Read, edit, discard, **and send or schedule it yourself** | The task prompt forbids `send_message`, `reply`, `forward` and any delete or trash tool. The agent creates drafts only. |
| **CP4** | Any pause | You | Investigate, then unpause | Auto-pause in the script. |
| **CP5** | Sundays | You | Read `pnpm outreach:metrics`, then apply the §5.7 and §6 rules | Only you edit caps and config. |
| **CP6** | Every reply | You | Answer it personally and set the status | Automation never emails `replied`+. |
| **CP7** | Ads | You | Create the account, add payment, set the budget, publish, pause | No agent touches the Ads UI or payment. |
| **CP8** | Scheduled-task creation and test runs | You | Approve the tool prompts and confirm the test draft | Tool permission prompts. |

---

## 3. Part 2b: Phone, text, and the weather licence

### 3.1 Calls (yours, by hand)

**When:** 1–3 pm lead-local on weekdays, or late morning on a `rain_day`. Never during the 6–8 am rain call.

**Who:** `contacted` leads (after e2) with a phone number, `exhausted` leads, and form-only leads.

**Log every call:** `pnpm outreach:record --lead L00042 --event call --detail "owner; interested"`.

**Legal basis (verified):** the FTC's Telemarketing Sales Rule page says "Most phone calls between a telemarketer and a business are
exempt from the TSR". The non-exempt exception covers nondurable office or cleaning supplies, and software counts as durable. Dial by
hand: no autodialer, no prerecorded messages.

**Texts: no cold texts.** FCC materials say text messages are "calls" under the TCPA, and that prior express written consent is
required for autodialed texts that include or introduce an advertisement. Rules for hand-sent texts to business mobiles weren't verified
to a primary source. So text only someone who gave you their number **and** asked you to text (e.g. "text me the link"), and log their
words in `notes`.

**Script** (spoken, so it's looser than email; still no hype, per the style guide):

```
"Hey, is this {first_name}? It's Griffin with SurfacePlanner. Got a minute?"   [No → "No problem. When's better?" Log it, call back]
"I'm building a tool for court surfacing contractors. It's for rain mornings, when someone has to decide
 which crews roll and which jobs get pushed. Who makes that call at {company}?"
   [Listen.] "How do you make it now? Weather app, driving by the site?"
   "When a crew drives out and can't work, what does that cost you?"        ← write the number in notes (pricing input, §7)
"I built a free check for it. You put in a job ZIP and it tells you if the court should be dry enough to coat,
 and when your next good window is. Want me to text or email you the link?"   ← a 'yes, text me' is the only basis for a text
"One more thing. I'm picking five contractors as founding partners. Your first 90 days in season are free, then you
 lock in a founding price. All I ask is about ten minutes a week of feedback. Worth a 15-minute call this week?"   [Book → meeting_booked]
```

**Text** (only after they asked for one; ≤ 160 characters):

```
Here's the court dry-time check I mentioned: {tool_url} (Griffin, SurfacePlanner)
```

**Voicemail (≤ 20 s):**

```
"Hi {first_name}, it's Griffin with SurfacePlanner. I made a free tool that tells you if a job ZIP will be dry
enough to coat, and when the next window is. I emailed you the link from {sender_mailbox}. Call or text me at {phone}. Thanks."
```

**Objections:**

| They say | You say |
|---|---|
| "I just check the weather app." | "Most people do. The tricky part is dry-out. Rain quits at 6, but is the court ready at 9? That's what this estimates." |
| "Too busy." | "I get it. Can I send the link and check back after the next rain day?" |
| "What does it cost?" | "The ZIP check is free. The full planner isn't priced yet. Founding partners get a locked-in discount for helping shape it." |
| "Send me info." | "Sure. What's the best email?" Log their words: that's consent to email that address. |

### 3.2 Weather-data licence

**Decided (Q3): WeatherAPI.com Free, shared with the ZIP tool.** The zip plan (§5.0–5.1, read 2026-11-27) found that:
- the Free plan "covers light use, including commercial apps" (100,000 calls/month)
- the free-plan terms require crediting "WeatherAPI.com by name or brand logo as the source of the data"
- an end-user disclaimer is required where the data is displayed

Outreach emails use the forecast only to decide *when* to send. They show no numbers (§2.3), and the linked tool page carries the credit
and the disclaimer.

**Gap I haven't verified myself:** whether WeatherAPI's terms restrict using forecast data to trigger marketing. T6 step 1 has the
implementer read `https://www.weatherapi.com/terms.aspx` and **stop and ask the user** if anything restricts it.

**Open-Meteo is not used.** Its free tier is "non-commercial purposes" only (verified), which is why it was dropped.

---

## 4. Design-partner offer

### 4.1 Offer text (`outreach/templates/design-partner-offer.md`, verbatim; numbers per Q6)

```markdown
# SurfacePlanner founding partners (5 spots)

**What you get**
- Your first 90 days of in-season use in 2027, free.
- After that, a founding price: 50% off list, locked for 24 months.
- A direct line to me. Your requests go to the top of the list.

**What I'm asking**
- About 10 minutes a week during those 90 days. A quick call or a voice memo on what the morning plan got right or wrong.
- A look at your upcoming jobs each week: addresses and planned dates. A spreadsheet or a photo of the whiteboard is fine.
- A few questions about pricing at the end.

**The fine print**
- No contract. Either of us can stop any time.
- Your job data is yours. I don't share it, and I'll delete it if you ask.
- I won't use your name or logo unless you say so.
```

The weekly job list is the honest answer to "we have no contractor data": partners supply it voluntarily, in whatever format suits them.
**Why 90 in-season days, not "free through 2027":** the v1 wording meant no partner could pay before late 2027, which contradicted
milestone M2.

### 4.2 Qualifying a partner (15-minute call)

Partners must meet all of these:
- 2+ crews
- do acrylic coating in-house
- weather calls at least weekly in season
- willing to share the weekly job list

**Aim for:** ≥ 2 partners in the Phoenix area (so you can visit) and ≥ 2 in rain-driven markets (Texas, the Southeast, the Midwest).

**Ask and log on every call:**
1. Cost of a wasted crew trip.
2. Number of weather calls per month in season.
3. What tool they use today.

### 4.3 Tracking

**`design-partners.csv`** columns:
`lead_id,company,contact_name,start_date,offer_version,checkin_day,last_checkin,feedback_link,wasted_trip_cost,weather_calls_per_month,wtp_monthly,status,price_after,converted_at,notes`

- `status` is `active`, `paused`, `churned` or `converted`.
- `wtp_monthly` is the answer to "At what monthly price would this be a no-brainer / getting expensive / too expensive?", stored as `a/b/c`.

**Gmail labels** (the agent creates them in T11; you apply them): `SP/Replied`, `SP/Interested`, `SP/Partner`.

---

## 5. Part 3: Small paid-ads test

### 5.1 What the test can and can't tell you

**Honest sizing:**
- The target audience is perhaps several hundred to ~1,000 US companies (§7; unverified).
- The keywords are long-tail and informational.
- Google gives keywords with "very little to no search history" a **"Low search volume"** status, and such a keyword "is not eligible to show
  ads" until traffic rises (Google Ads Help, search-only).
- Many of the §5.4 keywords will probably end up with that status.
- Most clickers will be homeowners and facility managers, not contractors.

**So the test answers two questions, in this order:**
1. **Is there search demand at all?** This is the volume check before any spend, plus the impressions you get on the first $100.
2. **If there is, what does a contractor signup cost?**

The likely outcome is "too little volume". That's a useful result: it means outbound (Part 2) is the channel and the money stays unspent.

### 5.2 Prerequisites (all required before spend; you do these, CP7)

- [ ] The ZIP tool is live at `/can-i-coat-my-court-today` (zip plan T15 done), with role on signup and `utm_*` stored with the signup (zip plan §7.2).
- [ ] The Netlify plan is upgraded with auto-recharge (Q12). The Free plan's hard cap pauses the whole site.
- [ ] `/privacy` is live (zip plan T13).
- [ ] **Volume check.** In the Google Ads account, run Keyword Planner on the §5.4 list, US-wide. **Stop and spend nothing** if the combined
  average monthly searches across all keywords is **under 300**, or if more than 70% of the keywords show no volume. Record the numbers in
  `outreach/ads/volume-check.md`.
- [ ] Create the account and set up billing (you). If onboarding pushes a "Smart" campaign, choose the option for a standard (expert) Search
  campaign. The exact labels aren't verified, so confirm in the UI.

### 5.3 Campaign settings

| Setting | Value |
|---|---|
| Type | Search only. Search Partners **off**, Display **off**. |
| Goal | Try "without a goal's guidance" first. If Google requires a conversion goal, do T17 (Q13). |
| Locations | US, people *in* the location. Feb: wave-1 states only. Mar+: all states. |
| Budget | $10/day. Stage gates at $100 and $300 (§5.7). |
| Bidding | A clicks-oriented strategy with a max CPC limit of **$3.00**. If that's not offered, manual CPC at $2.50. (Strategy names aren't verified; pick the clicks-oriented one.) |
| Match types | Phrase `" "` and exact `[ ]` only. Never broad (Google's default). |
| Final URL | `https://surfaceplanner.app/can-i-coat-my-court-today` |
| Final URL suffix | `utm_source=google&utm_medium=cpc&utm_campaign=sp_ads_test&utm_content={adgroupid}&utm_term={keyword}` |
| Brand keywords | **None.** Don't bid on Laykold, Plexipave, SportMaster or Nova. They're future partners (F2). |

### 5.4 Keywords (`outreach/ads/keywords.csv`, columns `ad_group,keyword,match`)

| Ad group | Keywords |
|---|---|
| **AG1 rain / dry time** | `"how long after rain can you paint a tennis court"`, `"tennis court dry after rain"`, `"resurface tennis court after rain"`, `"tennis court paint dry time"`, `"acrylic court coating dry time"`, `[tennis court resurfacing weather]`, `[pickleball court resurfacing weather]` |
| **AG2 coating conditions** | `"minimum temperature for acrylic court coating"`, `"tennis court resurfacing temperature"`, `"court coating dew point"`, `"pickleball court coating temperature"`, `"best weather to resurface tennis court"` |
| **AG3 contractor tools** | `"court surfacing scheduling software"`, `"rain delay crew scheduling"`, `"weather app for contractors"`, `"coating contractor weather app"` |

### 5.5 Negative keywords (`outreach/ads/negatives.csv`, campaign level, phrase match)

| Category | Negatives |
|---|---|
| Legal "court" (critical) | `court date`, `court case`, `court hearing`, `courthouse`, `lawyer`, `attorney`, `judge`, `supreme court`, `traffic court`, `small claims` |
| DIY / homeowner | `diy`, `do it yourself`, `backyard`, `home depot`, `lowes`, `kit` |
| Hiring a contractor | `near me`, `cost`, `price`, `how much`, `quote` |
| Jobs | `jobs`, `hiring`, `salary`, `careers`, `employment` |
| Wrong sport or surface | `clay court`, `grass court`, `wimbledon`, `table tennis`, `ping pong`, `shoes`, `racket`, `lessons` |
| Other | `free download`, `game`, `video game`, `pressure washing` |

### 5.6 Responsive search ad assets

Limits: headlines ≤ 30 chars, descriptions ≤ 90, paths ≤ 15. The lengths below are already counted, and T15's checker re-checks them.

**Voice:** follows [`docs/copy-style-guide.md`](copy-style-guide.md):
- sentence case, as a style choice (no Google rule was verified)
- no "!"
- no tidy parallel slogans
- every claim matches the ZIP tool's real features

**Headlines:**

| # | Headline | Length |
|---|---|---|
| H1 | Can I coat my court today? | 26 |
| H2 | Free court dry-time check | 25 |
| H3 | Check any job ZIP, free | 23 |
| H4 | Built for court contractors | 27 |
| H5 | Rain last night? Check first | 28 |
| H6 | See your next workable window | 29 |
| H7 | Rain, temp and dew point | 24 |
| H8 | Stop wasted crew trips | 22 |
| H9 | Acrylic coating weather check | 29 |
| H10 | No signup needed | 16 |
| H11 | Dry enough to resurface? | 24 |
| H12 | Tennis and pickleball courts | 28 |

**Descriptions:**

| # | Description | Length |
|---|---|---|
| D1 | Put in a job ZIP. See if the court will be dry and in the coating window today. | 79 |
| D2 | Checks rain, temp and dew point against acrylic limits, then shows your next window. | 84 |
| D3 | Free from {{product_name}}. We're building job planning for court surfacing crews. | 80 when `product_name` is "SurfacePlanner" |
| D4 | Made for court surfacing contractors. No account needed to check a ZIP. | 71 |

- Paths: `court-weather` / `dry-time`.
- Pin H1 for AG1 and H11 for AG2.
- H6 and D2 were changed from v1 to match the ZIP tool's actual features. v1 claimed an "hour-by-hour" display, which the tool shows only
  as day-strip ticks.

### 5.7 Measurement, success metric, stop/go

**Source of truth.** This is the ZIP tool's subscriptions export (zip plan §7.2: `GET /api/admin/export?type=subscriptions`, bearer token).
Each Sunday **you** download it and save it as `outreach/data/zip-signups.csv`. The agent never handles the admin token. You also paste the
Ads UI numbers into `ads-weekly.csv` (`week,spend,clicks,impressions,low_volume_keywords`).

From those, `metrics.mjs` computes:
- **Contractor signups from ads:** confirmed subscriptions with `utm.source=google` and `role=contractor`. (Exact column names: read them from
  the export header when T12 runs, and map them in `metrics.mjs` with a single `COLUMN_MAP` constant.)
- **CPCS** (cost per contractor signup) = cumulative spend ÷ contractor signups from ads.
- **Outreach matches:** signups whose email or email domain matches a lead. These set the lead to `interested` (actor `agent`, detail
  `alert_signup`), which stops the sequence.

**Where the threshold comes from:**

```
allowable CPCS = P(contractor signup → paying) × ARPA × gross margin × payback months
               = 10%                           × $250 × 0.8          × 3              = $60
```

Every factor is an assumption from §7. Change them there and this number follows.

**Stop/go rules** (you apply them at CP5):

| Gate | Rule |
|---|---|
| **After 21 days**, if under $100 has been spent | **STOP: volume.** Search demand is too thin. Write the impression counts into `volume-check.md`. |
| **At $100 spent** | 0 contractor signups and CTR < 2% → **STOP**. 0 contractor signups and CTR ≥ 2% → continue to $300 (people click, so test whether they sign up). |
| **At $300 spent** | Fewer than 3 contractor signups → **STOP: inconclusive.** CPCS ≤ $60 → **GO**: $15–20/day, and consider importing into Microsoft Ads. $60–150 → **ITERATE once**: rewrite the lowest-CTR ad group, then run another $150 maximum. > $150 → **STOP**. |

**Meta and LinkedIn: not in v1.** Interest targeting can't isolate court contractors, and retargeting needs traffic the site won't have.
LinkedIn costs weren't verified, but they're generally high for a $300 test. Revisit only if the tool passes 1,000 monthly visitors.

---

## 6. Funnel metrics and the "is it working?" rule

`pnpm outreach:metrics` (T12) prints these each Sunday. The targets are **planning judgments, not sourced benchmarks.**

| Stage | Metric | Target |
|---|---|---|
| Sourcing | Approved leads with email (and qualified companies per metro, for §7 sizing) | 300 by live week 6 |
| Review load | Sent ÷ drafted | ≥ 90% (if lower, the evening review is too heavy, so lower the caps) |
| Delivery | 1 − hard-bounce rate | ≥ 97% |
| Engagement | Pageviews with `utm_source=outreach` (from PostHog) ÷ e1 sent | ≥ 10% (you read PostHog; optional field in `ads-weekly.csv`) |
| Response | Any reply ÷ contacted | ≥ 8% |
| **Response** | **Positive** ÷ contacted, where positive = a question, "tried it", a call agreed, **or a confirmed alert signup** | **≥ 4%** |
| Conversation | Calls booked ÷ positive | ≥ 40% |
| Partner | Active design partners | 5 by 2027-05-31 |
| Revenue | Partners paying | ≥ 3 by 2027-09-30 |

**Decision rule** (evaluated at CP5 once **150 leads are contacted**):

| Verdict | Condition | Action |
|---|---|---|
| **Working** | ≥ 6 positive **and** ≥ 2 partner calls booked | Raise caps per §2.5 and source the next metros. |
| **Iterate** | 2–5 positive | Change one variable (subject, segment such as `bid_record` only, or the e1 angle), then run 100 more. |
| **Not working** | ≤ 1 positive after **250** contacted across 2 copy variants | Stop cold email. Move effort to calls (§3.1), ASBA events and manufacturer partnerships (F2). |

**Small-number caveat:** 6 positives out of 150 has a wide error bar. The rule exists to force a decision, not to prove anything.

---

## 7. Milestone for leaving the day job

**Leave when all six hold:**
1. **MRR ≥ required MRR** (the formula below; ≈ **$10k** at the defaults) for 3 consecutive months, *including one off-season month*. With
   annual contracts, ≥ 12 × required MRR in contracted annual revenue also counts.
2. **≥ 40 paying companies**, none more than 15% of revenue.
3. **Logo churn ≤ 3%/month**, averaged over those 3 months. A seasonal pause on a monthly plan counts as churn.
4. **A repeatable channel:** ≥ 3 new paying companies/month for 3 months from the automated funnel, not your personal network.
5. **No hidden manual work:** the product runs every morning without you doing the planning by hand for customers.
6. **Runway:** ≥ 9 months of personal expenses saved outside the business.

**The formula:**

```
required MRR = (personal monthly need after tax ÷ (1 − tax_and_benefits_rate)) + monthly business costs
             = ($6,000 ÷ 0.65) + $800  ≈ $10,000
customers    = required MRR ÷ ARPA = $10,000 ÷ $250 = 40
```

**Assumptions, and how each gets tested:**

| Assumption | Default | Confidence | Tested by / when |
|---|---|---|---|
| Personal need after tax | $6,000/mo | Your number (Q7) | You, now |
| Taxes + self-paid health insurance ≈ 35% of gross | 0.35 | Rough. It varies by state and family. | Check with an accountant before M3 |
| Business costs (APIs, Workspace, domains, hosting, ads) | $800/mo | Rough | Real bills by M2 |
| ARPA | $250/mo | **Low**: unvalidated | `wtp_monthly` from ≥ 5 partners by end of 90-day trials, plus first invoices by M2 |
| Value to the customer | One avoided wasted crew trip pays for a month | **Unvalidated**. The `wasted_trip_cost` answers will confirm or kill it. | Every call (§3.1, §4.2) |
| Paid conversion of contractor signups | 10% | **Low** | First 50 contractor signups |
| **Market size** | ~1,000 US court-surfacing companies; 40 customers ≈ 4% | **Lowest.** Only a search snippet of "308" BBB listings exists. | The `metrics.mjs` per-metro counts after waves 1–2: scale qualified companies per metro by metro population share. **If the projected US total is under 600, condition 2 needs an adjacent segment (F3) before it's credible.** |

**Earlier checkpoints:**

| Milestone | Target | Signal |
|---|---|---|
| **M1** | 2027-05-31 | 5 active design partners |
| **M2** | 2027-09-30 | ≥ 3 partners paying, ARPA measured |
| **M3** | MRR ≥ $3,000 | Negotiate a 4-day week or part-time. Don't quit yet. |
| **M4** | All six conditions hold | Leave |

Realistically, M4 is unlikely before 2028 at this market size. Plan your personal finances on that assumption.

---

## 8. Folder layout (to be created by §9)

```
outreach/
  README.md                 commands, checkpoints (§2.9), lock-file rule, "edit CSVs in Sheets not Excel"
  config.example.json       committed; real config.json gitignored
  lib/   env.mjs csv.mjs store.mjs zip.mjs weather.mjs trigger.mjs cadence.mjs render.mjs productName.mjs observations.mjs  (+ *.test.mjs)
  scripts/ validate-leads.mjs geocode-leads.mjs plan-drafts.mjs reconcile-list.mjs apply-observations.mjs
           record-event.mjs metrics.mjs check-ads.mjs
  templates/ _footer.txt email-1-rain.txt email-1-generic.txt email-2-followup.txt email-3-offer.txt
             phone-script.md design-partner-offer.md
  tasks/   lead-research-task.md daily-draft-task.md weekly-metrics-task.md
  ads/     keywords.csv negatives.csv ads.md volume-check.md
  data/    (gitignored except *.example.csv) leads.csv suppression.csv events.csv metros.csv design-partners.csv
           ads-weekly.csv zip-signups.csv revenue.csv
  out/     (gitignored) reconcile-*.json observations-*.json drafts-*.json report-*.md metrics-*.md
  test/fixtures/  weatherapi-forecast-*.json weather-fixtures.json leads-fixture.csv zip-centroids-fixture.json zip-signups-fixture.csv
```

- Plain Node ESM with built-ins and global `fetch`. **No new dependencies.**
- `outreach/` sits outside `src/`, so the token check and ESLint don't cover it.
- Vitest's default include **does** run `outreach/**/*.test.mjs`. Every test starts with `// @vitest-environment node` and never calls the
  network: pass `fetch` in as a parameter.

---

## 9. Implementation tasks (ordered)

**Rules for every task:**
- **Never:** send email; call Gmail `send_message`, `reply` or `forward`; delete or trash anything; submit forms; create accounts; spend
  money; edit `src/` (T17 is the only exception, and it's gated); handle admin tokens; open, print, echo, `cat` or copy the contents of
  `.env` (scripts read it only through `lib/env.mjs`); put `WEATHERAPI_KEY` or `PHYSICAL_ADDRESS` values into docs, config examples,
  fixtures, logs, reports or chat.
- Done = the task's acceptance criteria met, `pnpm test` green, and `pnpm verify` still green.
- Format with `pnpm exec prettier --write outreach`.
- If a step needs a choice this doc doesn't make, **stop and ask the user**.

### T0 (USER, not an agent): Accounts and infrastructure. `BLOCKED-ON: Q8, Q10` (Q1–Q3 decided)

- [ ] Choose and register the outreach domain.
- [ ] Set up a Google Workspace mailbox on it.
- [ ] Add SPF, DKIM and DMARC (`p=none` with an `rua` address).
- [ ] Get a Google Voice number.
- [ ] Do ≥ 14 days of normal mailbox use.
- [ ] Point the Gmail connector at the outreach mailbox.
- [ ] Confirm Q10.
- [x] `WEATHERAPI_KEY` saved in the root `.env` (done, shared with the ZIP tool).
- [ ] Add a `PHYSICAL_ADDRESS=` line to the root `.env`: your street address on one line, exactly as it should appear in the footer.
  If the ZIP-tool session has already added it, check that it's there instead.
- [ ] Fill in `outreach/config.json`: `sender_name`, `sender_mailbox`, `phone`.

You type all of these yourself. The agent never reads, prints or copies `.env` values.

**Accept:** you say "T0 done".

### T1: Scaffold

**Files:**
- `outreach/README.md`
- `outreach/config.example.json` (below, exactly)
- `outreach/data/*.example.csv`: header rows exactly as in §1.3, §4.3 and §5.7
- `outreach/lib/env.mjs`: `loadEnv()` calls `process.loadEnvFile(<repo root>/.env)` (built into Node; the installed version is 24) inside
  try/catch, so a missing file is fine. Values already in `process.env` win. It exports `getSecret(name)`, which returns
  `process.env[name] ?? ""`. **This module must never log, print or return env values in error messages.** Errors name only the missing
  variable, e.g. `PHYSICAL_ADDRESS is not set`. Test it with a temporary fixture `.env` in the OS temp dir, never the real one.
- `.gitignore`: **verify only, don't edit.** These lines are already present (added 2026-11-27):
  ```
  .env
  .netlify/
  /outreach/config.json
  /outreach/data/*.csv
  !/outreach/data/*.example.csv
  /outreach/data/.lock
  /outreach/out/
  ```
  If one is missing, stop and tell the user rather than adding it.
- `.env.example`: if the ZIP-tool plan has already created it, check it contains the placeholder lines `WEATHERAPI_KEY=` and
  `PHYSICAL_ADDRESS=` (names only, no values). If it doesn't exist yet, create it with exactly those two lines. The ZIP plan will add
  its own names later.
- `package.json` scripts:
  ```json
  "outreach:validate": "node outreach/scripts/validate-leads.mjs",
  "outreach:geocode": "node outreach/scripts/geocode-leads.mjs",
  "outreach:plan": "node outreach/scripts/plan-drafts.mjs",
  "outreach:reconcile-list": "node outreach/scripts/reconcile-list.mjs",
  "outreach:apply-observations": "node outreach/scripts/apply-observations.mjs",
  "outreach:record": "node outreach/scripts/record-event.mjs",
  "outreach:metrics": "node outreach/scripts/metrics.mjs",
  "outreach:check-ads": "node outreach/scripts/check-ads.mjs"
  ```

`config.example.json`:

```json
{
  "sender_name": "",
  "sender_mailbox": "",
  "phone": "",
  "tool_url": "https://surfaceplanner.app/can-i-coat-my-court-today",
  "zip_centroids_path": "src/server/data/zipCentroids.json",
  "max_weather_calls_per_run": 200,
  "timezone": "America/Phoenix",
  "live_start_date": "",
  "copy_approved_at": "",
  "paused": false,
  "pause_ack": "",
  "trigger": { "season_min_high_f": 55, "rain_day_in": 0.2, "rain_day_prob_pct": 70, "wet_morning_in": 0.25, "wet_morning_next_max_in": 0.05 },
  "send_local": { "rain_day": "09:30", "wet_morning": "07:00", "default": "09:30" },
  "generic_after_days": 21,
  "caps": [
    { "from_week": 1, "max_new": 10, "max_total": 15 },
    { "from_week": 3, "max_new": 20, "max_total": 30 },
    { "from_week": 5, "max_new": 30, "max_total": 40 }
  ],
  "hard_ceiling": { "max_new": 30, "max_total": 40 },
  "cadence": { "e2_min_bd": 5, "e2_min_bd_with_trigger": 3, "e2_force_bd": 8, "e3_min_bd": 10, "draft_expiry_hours": 48 },
  "pause_rules": { "bounce_pct": 3, "bounce_abs_7d": 3, "unsub_pct": 3, "complaint_lookback_days": 14, "window_sends": 100 },
  "ads_thresholds": { "allowable_cpcs": 60, "iterate_max_cpcs": 150, "min_signups": 3 }
}
```

**Stub behavior.** Each script stub prints `not implemented (T<n>)` and exits with code 2.

**Accept:**
- The files exist and the stubs run.
- `pnpm verify` and `pnpm test` are green.
- The `.gitignore` lines are present. Check by reading the file: this isn't a git repo yet.
- `config.example.json` has no secret or address fields. Secrets and the address come only from `.env` through `lib/env.mjs`.

### T2: CSV library

**Files:** `outreach/lib/csv.mjs` and its test.

**API:**
- `parseCsv(text) → {header, rows}`
- `stringifyCsv(header, rows)`

**Behavior:**
- RFC 4180: quotes, `""` escapes, embedded commas and newlines.
- Strips a BOM. Accepts CRLF or LF, and writes LF.
- Quotes a field only when needed.
- Preserves unknown columns.

**Accept:** the tests cover each of these behaviors, plus a round-trip deep-equal check.

### T3: Store, validation, lock

**Files:** `outreach/lib/store.mjs`, `outreach/scripts/validate-leads.mjs`, tests.

**`store.mjs` exports:**
- `withLock(fn)`: creates `outreach/data/.lock`. It throws `LOCKED` if the file exists and is less than 2 h old; a lock older than 2 h is
  deleted, with a warning. It always removes the lock in a `finally`.
- `loadLeads(path?)`, `saveLeads(rows, path?)`: writes are atomic (`.tmp` file, then rename).
- `loadSuppression`, `addSuppression`, `isSuppressed(email, list)`: matches both the email and its domain.
- `appendEvent`, `loadEvents`.
- `validateLead(row) → string[]`: implements exactly the §1.3 rules.
- `nextLeadId(rows)`.

**`validate-leads.mjs [--file path] [--stamp]`:**
- Left-pads 3–4 digit ZIPs, with a warning.
- Errors:
  - a missing required column
  - a bad enum value
  - an `email` without `email_source_url`
  - a `phone` without `phone_source_url`
  - `approved=yes` without `approved_at`, unless `--stamp` is passed (`--stamp` writes today's date)
- Warnings:
  - duplicate website or email
  - more than 1 active lead per domain
  - an approved lead with no `lat`
- Output and exit code: `OK n leads` with exit 0, or `ERRORS:` plus one line per error (`L00042 email: …`) and exit 1.

**Accept:**
- There's a test per rule.
- `pnpm outreach:validate --file outreach/data/leads.example.csv` prints `OK 0 leads`.

### T4: Lead-research prompt and metros

**Files:** `outreach/tasks/lead-research-task.md` and `outreach/data/metros.example.csv`.

**Metros** (`metros.example.csv` columns `metro,state,priority,wave,trigger_mode`; `trigger_mode` is `weather` unless stated):
- **Wave 1** (`w1`): Phoenix AZ (including Mesa, Gilbert, Chandler, Queen Creek and San Tan Valley; **priority 1**, `trigger_mode=generic`,
  your home market), Dallas–Fort Worth TX, Houston TX, Austin TX, San Antonio TX, Atlanta GA, Orlando FL, Tampa FL, Miami FL,
  Jacksonville FL, Charlotte NC, Nashville TN.
- **Wave 2** (`w2`): Chicago IL (including Lockport, Joliet and Naperville; priority 1), Indianapolis IN, St. Louis MO, Milwaukee WI,
  Detroit MI, Columbus OH, Kansas City MO, Minneapolis MN.
- Priority is 1–3. Everything not marked is 2.

**The prompt must contain these rules verbatim, numbered:**
1. Work on one metro per run, taken from `metros.csv`.
2. Use only the WebSearch tool for discovery, with these queries:
   - `tennis court resurfacing {metro}`
   - `tennis court contractor {metro}`
   - `pickleball court resurfacing {metro}`
   - `sport court surfacing {state}`
   - `{metro} park district tennis court resurfacing bid`
   - `{metro} pickleball court resurfacing bid tabulation`
3. Never load sportsbuilders.org, maps.google.com, the Google Places API, bbb.org, Angi, HomeAdvisor, Houzz or Thumbtack.
4. Visit only the candidate company's own website, one page at a time, and honor its robots.txt.
5. Include a company only if its own site shows court resurfacing or acrylic court coating work.
6. Apply the §1.1 exclusions.
7. Fill the §1.3 fields from the company's site, with a source URL for every contact field.
8. Never guess, construct or enrich an email address. If no email is published, leave it blank and fill `phone` and `contact_form_url`.
9. Never submit a form or send anything.
10. Add at most 25 rows per run, with `approved=pending`, `status=new`, `touch_count=0`, `geo_source` blank and `metro` set to the
    exact `metro` value from `metros.csv`.
11. Run `pnpm outreach:validate` and fix any errors in the rows you added.
12. Finish with a markdown table of the added rows (company, city, email yes/no, phone yes/no, source) for the user's CP1 review, plus a
    count of qualified companies found for this metro.

**Accept:** a rehearsal on one wave-2 metro, writing to `outreach/out/research-rehearsal.csv`, passes
`pnpm outreach:validate --file outreach/out/research-rehearsal.csv`.

### T5: Geocode from the ZIP tool's table. `BLOCKED-ON: zip plan T3` (`src/server/data/zipCentroids.json` exists)

**Files:** `outreach/lib/zip.mjs`, `outreach/scripts/geocode-leads.mjs`, a test with `test/fixtures/zip-centroids-fixture.json`.

**Format** (zip plan §4): an object keyed by 5-digit ZIP, with `[placeName, stateCode, lat, lon]` tuples.

**Behavior:**
- For each lead with an empty `lat` and a valid `zip`, set `lat` and `lon` and set `geo_source=geonames_zip`.
- If the ZIP isn't found, warn and leave the lead blank.
- Never overwrite without `--force`. `--dry-run` prints the changes only.
- **Read-only** access to the `src/` file. Don't copy it into `outreach/`. Attribution isn't needed, because the coordinates aren't
  displayed.

**Accept:**
- The fixture ZIP `60441` resolves.
- An unknown ZIP leaves the lead blank.

### T6: Weather client and trigger

**Files:**
- `outreach/lib/weather.mjs`, `outreach/lib/trigger.mjs`, and tests
- `test/fixtures/weatherapi-forecast-<case>.json` (one file per case below), and `test/fixtures/weather-fixtures.json`, which maps
  `"lat,lon"` to a case file name

**Step 1: check the docs before coding.**
- Read `https://www.weatherapi.com/docs/` and confirm the §2.3 field names and that `days=2` is allowed on Free.
- Read `https://www.weatherapi.com/terms.aspx` and check that nothing restricts using forecasts to time marketing email.
- Record both in `outreach/README.md`. **If the terms restrict it, or a field is missing, stop and ask the user.**

**`fetchDaily(points, {apiKey, fetchImpl, fixturesPath, maxCalls})`:**
- Rounds coordinates to 0.1° and dedupes, keeping input order, which is priority order.
- Makes at most `maxCalls` requests, one at a time, using the §2.3 URL.
- Returns `Map<"lat,lon", {tzId, today: {precip, prob, high}, tomorrow: {precip, prob, high}}>`. Points past the budget are absent from the map.
- On a network error or HTTP 5xx it retries once after 2 s, then throws.
- On HTTP 4xx it throws immediately, including the error body's `error.message`. That covers a bad key or an exceeded quota.
- Throws `WEATHERAPI_KEY is not set` if `apiKey` is empty and `fixturesPath` is unset. Callers pass `getSecret("WEATHERAPI_KEY")` from
  `lib/env.mjs`. There is no key field in `config.json`.
- **Never logs the URL or the key**, and never includes them in thrown errors or reports, because the URL contains the key.
- Tests use a dummy key string (`"test-key"`) and an injected `fetchImpl`. They never read the real `.env`.

**Fixtures** are hand-written in the documented forecast.json shape, with these cases:
1. A rain day: tomorrow 0.42 in / 80% / 68 °F.
2. Rain forecast but weak: tomorrow 0.15 in / 50%.
3. A wet morning: today 0.6 in, tomorrow 0.0 in / 64 °F.
4. Cold rain: tomorrow 0.5 in / 90% / 48 °F.
5. Dry.

Don't call the live API to make them.

**`evaluate(daily, cfg, city) → {kind: 'rain_day'|'wet_morning'|null, seasonOk, weatherLine}`** implements §2.3 exactly, including the
both-apply precedence.

**Accept, one test per fixture:**
1. → `rain_day`
2. → `null`
3. → `wet_morning`
4. → `null` with `seasonOk=false`
5. → `null`

The `weatherLine` strings match §2.3 exactly.

### T7: Templates and renderer

**Files:**
- `outreach/templates/*.txt`: §2.7, **verbatim**
- `outreach/lib/render.mjs` and `outreach/lib/productName.mjs`, plus tests
- `outreach/lib/copyLint.mjs`: exports `lintCopy(text) → string[]`, using the regex in `docs/copy-style-guide.md` §8 (copied exactly, case-insensitive), plus subject and word-count caps from guide §3

**`render(touch, variant, lead, trig, cfg) → {subject, body, toolUrl}`:**
- `variant` is one of `rain_day`, `wet_morning` or `generic`.
- It applies the §2.7 token rules and appends the footer.
- `{{physical_address}}` comes from `getSecret("PHYSICAL_ADDRESS")`. It throws if that or `sender_name` is empty.
- Tests set the address through an injected value (e.g. `"PO Box 0, Test, ZZ 00000"`), never the real address.

**`productName.mjs`** regex-reads `export const PRODUCT_NAME = "…"` from `src/constants/copy.ts`, and throws if there's no match.

**Accept**, with these tests:
- There's no `{{` in any output.
- The footer has the address and "no thanks".
- `toolUrl` has no `@` and no lead id.
- The product name equals the value in `copy.ts`.
- e2 without a trigger uses the generic opener.
- No subject starts with `Re:`.
- The `utm_content` value equals `<touch>_<variant>`.
- **Copy lint:** `lintCopy` returns `[]` for every rendered template (all touches and variants, rendered with fixture values). It also checks:
  - subjects are ≤ 40 characters and contain no `?` or `!` (test with a 15-character city, e.g. "Fort Lauderdale")
  - bodies, footer excluded, are within e1 ≤ 80, e2 ≤ 50 and e3 ≤ 100 words
  - if a template fails, **fix the test fixture, not the copy**, unless the copy is wrong. A copy change needs the user's CP2 approval.

### T8: Cadence, caps, pause (pure)

**Files:** `outreach/lib/cadence.mjs` and its test.

**Exports:**
- `businessDaysBetween(a, b)`
- `currentCaps(cfg, today)`: clamped to `hard_ceiling`, and 0 before `live_start_date`.
- `pauseState(events, suppression, cfg, today)`: implements §2.5.
- `nextTouch(lead, events, today, cfg, trig) → {touch, variant} | null`: implements §2.4, including generic e1 and the stop conditions.
- `selectDrafts(candidates, caps)`: applies §2.5 ordering, the per-domain limit, and the caps.

**Accept:** the tests cover every row of the §2.4 and §2.5 tables, including:
- the 21-day generic rule
- the forced e2 at 8 business days
- 3/100 bounces → paused
- a complaint → paused
- the clamp to the ceiling
- an alert-signup `interested` lead → `null`

### T9: `plan-drafts.mjs`

**Flags:** `--today YYYY-MM-DD` (default: now in `cfg.timezone`), `--live`, `--fixtures <path>`, `--leads <path>`. Without `--live` the
run is a dry run.

**Flow** (all inside `withLock`):
1. Run validation. If there are errors, abort with exit 1.
2. **Live-mode preconditions.** `--live` requires:
   - `sender_mailbox`, `sender_name` and `copy_approved_at` set in config
   - `PHYSICAL_ADDRESS` and `WEATHERAPI_KEY` set in `.env` (checked via `getSecret`; only the missing *names* are reported)
   - `live_start_date ≤ today`

   If any is missing, exit 1 and name the missing items.
3. Check pause. If paused, write the report and exit 0.
4. Build candidates in §2.5 priority order. Fetch weather for candidates in that order, up to `max_weather_calls_per_run`. Fetch it for
   generic sends too, because that gives the timezone.
5. Evaluate, run `nextTouch`, `selectDrafts` and `render`, and compute `suggested_send_local`. A candidate with no weather is skipped
   with reason `weather_budget`.
6. Write `outreach/out/drafts-<today>.json`, an array of
   `{lead_id, touch, variant, to, subject, body, suggested_send_local, thread_hint}`. `thread_hint` is the e1 subject for e2 and e3, or null.
7. Write `outreach/out/report-<today>.md` with these sections:
   - Pause
   - Caps used / available, and weather calls used
   - Drafts (company, touch, variant, send time AZ)
   - Skipped counts by reason
   - Reply needed
   - Expired drafts to discard
8. **Never modify `leads.csv`.**

**Accept:**
- A Vitest integration test runs the exported `main()` against `leads-fixture.csv` (8 leads covering each §2.4 row) plus the T6 fixtures,
  and checks the expected drafts.
- `--live` with an empty config exits 1 and lists the missing items.

**Verify:**
1. Run `pnpm outreach:plan --today 2027-03-10 --fixtures outreach/test/fixtures/weather-fixtures.json --leads outreach/test/fixtures/leads-fixture.csv`.
2. **CP2:** show the user one rendered draft per template.

### T10: Events, reconcile list, observations

**Files:** `record-event.mjs`, `reconcile-list.mjs`, `apply-observations.mjs`, `lib/observations.mjs`, tests.

**`record-event.mjs`**
- Usage: `--lead --event [--touch] [--detail] [--actor agent|user] [--date]`, or `--batch file.json` with an array of the same fields.
- Transitions:

| Event | Effect |
|---|---|
| `sent` | `touch_count+1`, set `last_sent_at` and `last_touch`, `approved→contacted`. A third send moves the lead to `exhausted` unless a reply exists. |
| `replied` | `replied` |
| `positive` | `interested` |
| `not_interested` | `not_interested` + suppress (`manual`) |
| `unsubscribed` | `unsubscribed` + suppress (`unsubscribed`, or `complaint` if the detail is `complaint`) |
| `bounced` | `bounced` + suppress |
| `design_partner` | `design_partner` + a row in `design-partners.csv` |
| `paid` | `customer` |
| everything else | log only |

- Idempotent on `(lead, event, touch, date)`.

**`reconcile-list.mjs` and `apply-observations.mjs`** implement §2.8 exactly.

**Accept:**
- There's a test per transition.
- A reconcile test: one open draft, one contacted lead and one replied lead produce exactly the expected queries.
- Each classification keyword has a test, and the complaint case beats the plain-unsubscribe case.
- The expiry sweep is tested.
- Applying the same file twice is idempotent.

### T11: The scheduled daily task. `BLOCKED-ON: T0, T13 checklist items 1–4`

**File:** `outreach/tasks/daily-draft-task.md`. It's the full prompt and must contain this, verbatim:

> You prepare outreach **drafts only**. Never call Gmail `send_message`, `reply`, `forward`, or any delete/trash tool; never submit
> forms; never edit `outreach/config.json` or `leads.csv` by hand. On any error: stop, and report the error.
> 0. Identity: `search_threads` with `in:sent` (max 1 result) and read its From address. If it is not exactly `sender_mailbox` from
>    `outreach/config.json`, STOP and report "Gmail connector is not the outreach mailbox".
> 1. Run `pnpm outreach:reconcile-list`. For every `query` in `outreach/out/reconcile-<today>.json` run `search_threads` with exactly
>    that query; write observations per §2.8 to `outreach/out/observations-<today>.json`; run
>    `pnpm outreach:apply-observations --file outreach/out/observations-<today>.json`.
> 2. Run `pnpm outreach:plan --live`. If it exits non-zero or the report starts with `PAUSED`, skip step 3.
> 3. For each item in `outreach/out/drafts-<today>.json`, in order: `create_draft` (plain text; `to`, `subject`, `body`; if the tool
>    supports threading and `thread_hint` is set, thread it onto the sent message with that subject to the same recipient). After each
>    success run `pnpm outreach:record --lead <lead_id> --event drafted --touch <touch> --detail <draft id> --actor agent`.
> 4. Reply with: pause state; drafts created (company · touch · suggested send time AZ); "Reply needed"; expired drafts to discard.

**Setup:**
1. Find the Gmail and scheduled-task tools with ToolSearch (keywords `gmail create_draft`, `scheduled task`) and read their schemas. Use
   the exact tool names the search returns.
2. Create the task "SurfacePlanner outreach drafts", **Sun–Thu 17:00 America/Phoenix**, with the prompt file content and this repo as the
   working directory.
3. Record in the README whether the task needs the desktop app running.
4. **Test 1** (after CP8): the user sets `paused=true`, then you trigger one manual run. Expect: identity OK, reconcile ran, `PAUSED`, 0 drafts.
5. **Test 2** (after CP8): the user adds a test lead whose email is **their own second address**, approves it, and sets
   `live_start_date` and `paused=false`. Run with a fixture forcing `rain_day`. Expect: exactly 1 draft in the outreach mailbox, nothing in
   Sent, a `drafted` event logged. The user then deletes the draft and the test row by hand.
6. `create_label`: `SP/Replied`, `SP/Interested`, `SP/Partner`.

**Accept:**
- `list_scheduled_tasks` shows the task.
- Both tests pass as described.
- `events.csv` has the test `drafted` row.

**Fixture forcing for Test 2:** add a `--fixtures` passthrough only for the test run (an env var `OUTREACH_FIXTURES` read by
`plan-drafts.mjs`). Document it, and **remove the env var after the test**.

### T12: Metrics

**Files:** `metrics.mjs` and its test, with `zip-signups-fixture.csv`.

**Output:** `metrics-<date>.md` and stdout, containing:
- every §6 metric with its target and ✅/⚠️
- the §6 verdict once ≥ 150 have been contacted
- the reply rate by e1 variant, labeled "directional"
- qualified companies per metro (for §7 sizing)
- the §5.7 ads numbers and gate verdict, from `ads-weekly.csv` and `zip-signups.csv`
- §7 progress, from `revenue.csv`

**Signup matching:**
- Map the export columns with one `COLUMN_MAP` constant, using the header of the real export once the user provides one. Until then, use
  the fixture with these headers: `email,zip,role,company,status,createdAt,confirmedAt,utm_source,utm_medium,utm_campaign,utm_content,utm_term`.
- Signups matched to a lead (by email, or email domain) write a `positive` event with detail `alert_signup`, once per lead.

**Accept:** the fixture produces known numbers and verdicts.

### T13: Go-live checklist (the agent prints it; the user does it). `BLOCKED-ON: T0–T12, Q10`

1. `pnpm outreach:validate` → OK.
2. ≥ 50 approved, geocoded wave-1 leads.
3. `copy_approved_at` set (CP2 done).
4. The ZIP tool is live (zip plan T15), and `tool_url` opens with `?zip=60441` and shows a verdict.
5. `live_start_date` set to a Sunday ≥ 14 days after the mailbox warm-up began.
6. `paused=false`.
7. The first live evening: you read every draft before sending it.

### T14: Phone and partner kits

**Files:** `outreach/templates/phone-script.md` (§3.1, verbatim) and `design-partner-offer.md` (§4.1, verbatim, Q6 numbers).

**Accept:** the text matches this doc.

### T15: Ads kit. `BLOCKED-ON: Q5`

**Files:**
- `outreach/ads/keywords.csv` and `negatives.csv` (§5.4 and §5.5)
- `outreach/ads/ads.md`: §5.3 settings, §5.6 assets, the final URL and suffix, the §5.7 gates, and a numbered "you click" checklist covering
  §5.2 and §5.3
- `outreach/ads/volume-check.md`: an empty table with columns `keyword | avg monthly searches | status`
- `check-ads.mjs`: substitutes `{{product_name}}` and checks lengths (headline ≤ 30, description ≤ 90, path ≤ 15), duplicate keywords, and
  no keyword containing a negative as a whole phrase

**Accept:** `pnpm outreach:check-ads` → `OK`.

### T16: Weekly metrics task (optional)

**File:** `outreach/tasks/weekly-metrics-task.md`.

**What it does:** a scheduled task every Sunday at 18:00 America/Phoenix runs `pnpm outreach:metrics` and summarizes the verdicts. It changes nothing.

**Accept:** one manual run produces the report.

### T17: Google Ads conversion tag. **Only if Google blocks campaign creation without a conversion goal (Q13).** `BLOCKED-ON: zip plan T12, user OK`

**Edits:**
- `src/lib/analytics.ts` (owned by the zip plan): add a gtag loader that runs **only when** `VITE_GOOGLE_ADS_ID` is set, plus
  `trackAdsConversion()`, called where `alert_signup_submitted` fires.
- `src/pages/Privacy.tsx`: one sentence disclosing Google Ads measurement.

**Accept:**
- `pnpm verify` and `pnpm test` are green.
- With the env var unset, the bundle loads no gtag (check with a test on the wrapper).

---

## 10. Follow-ups (not in scope)

- **F1:** A one-click opt-out page plus `List-Unsubscribe` headers, if volume ever approaches bulk levels.
- **F2:** Manufacturer partnerships (Laykold, California Sports Surfaces, SportMaster, Nova). Their referral desks see every applicator, so
  a "recommended tool" deal beats any list. ASBA meetings and exhibiting are the in-person version.
- **F3:** Adjacent segments with the same dry-out problem (athletic fields and tracks, pavement sealcoating and striping). Size them before
  relying on §7.
- **F4:** A legal review: the footer ad-disclosure, state law, and Canada (CASL is opt-in) before scaling past ~500 contacts or leaving the US.

---

## Sources (checked 2026-11-27)

**Compliance**
- FTC, *CAN-SPAM Act: A Compliance Guide for Business* (quotes verified in a browser): https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business
- FTC civil penalty adjustments (2025 levels; no 2026 adjustment per a Federal Register notice; search-only): https://www.federalregister.gov/documents/2025/01/17/2025-01361/adjustments-to-civil-penalty-amounts
- Google, *Email sender guidelines*: https://support.google.com/a/answer/81126
- FTC, *Complying with the Telemarketing Sales Rule*: https://www.ftc.gov/business-guidance/resources/complying-telemarketing-sales-rule
- FCC TCPA (texts are calls; written consent for autodialed ad texts; search-only): https://docs.fcc.gov/public/attachments/DA-24-910A1_Rcd.pdf · https://www.govinfo.gov/content/pkg/FR-2024-01-26/html/2023-28832.htm

**Weather**
- WeatherAPI.com, the provider used here. The zip plan read its pricing, terms and docs on 2026-11-27 (zip plan §5.0–5.1). T6 re-reads them:
  https://www.weatherapi.com/docs/ · https://www.weatherapi.com/terms.aspx · https://www.weatherapi.com/pricing.aspx
- Open-Meteo terms, the reason it was dropped (free tier is non-commercial only): https://open-meteo.com/en/terms

**Google Maps Platform**
- Terms of Service §3.2.3 (verified in a browser): https://cloud.google.com/maps-platform/terms
- Places policies: https://developers.google.com/maps/documentation/places/web-service/policies
- Text Search (New): https://developers.google.com/maps/documentation/places/web-service/text-search
- Pricing: https://developers.google.com/maps/billing-and-pricing/pricing

**Google Ads**
- *Create a Search campaign*: https://support.google.com/google-ads/answer/9510373
- *Low search volume*: https://support.google.com/google-ads/answer/2616014
- Policies: https://support.google.com/adwordspolicy/

**Lead sources**
- Laykold: https://laykold.com/contact
- California Sports Surfaces: https://www.californiasportssurfaces.com/our-brands/plexipave/
- SportMaster locator (verified to be a form): https://www.sportmaster.net/locate-installers/
- ASBA (bot-protected; search results): https://sportsbuilders.org/search/custom.asp?id=6548 · https://sportsbuilders.org/search/custom.asp?id=6549 · *SportsField Management*, "Need Expert Advice? Get Away from Google" (2020): https://sportsfieldmanagementonline.com/2020/12/23/need-expert-advice-get-away-from-google/12237/
- BBB category (search result): https://bbb.org/us/category/tennis-court-construction

**Internal**
- Coating thresholds: `docs/surface-dry-out-read.md`
- Tool URL, UTM, signup fields, ZIP data, export: `docs/plan-zip-tool.md` §§4, 7, 10

---

## Revision log

**v6: copy voice, 2026-11-27**

- Rewrote all user-facing copy to the new shared [`docs/copy-style-guide.md`](copy-style-guide.md): the email templates and subjects, the CAN-SPAM footer, follow-ups, the call script, the voicemail, the objections, a new text template, the design-partner offer, and the ad headlines and descriptions.
- **Subjects:** now 2–5 words with no "?" (`Rain day in {city}`, `Wet courts in {city}`, `Founding partners`).
- **Footer:** says "This is a sales email" in plain words, with the same three legally required facts.
- **Email bodies:** shorter (e1 ≈ 75 words, e2 ≈ 40, e3 ≈ 95).
- **Punctuation and phrasing:** no em dashes, no "genuinely" or "honestly", and no tidy parallel slogans.
- **Ads:** switched to sentence case. Lengths re-counted.
- **T7:** gains a `copyLint.mjs` test that runs the guide's §8 regex and word and character caps over every rendered template.
- **Still the same as the ZIP plan:** the feature claims (verdict, dry time, next window, rain/temp/dew point), the tool URL and UTMs, and the address setting `PHYSICAL_ADDRESS`.

**v5: one setting name, 2026-11-27**

- Renamed the footer-address env var from `MAILING_ADDRESS` to **`PHYSICAL_ADDRESS`** everywhere in this doc (including the
  `{{physical_address}}` template token) to match `docs/plan-zip-tool.md` revision 5. Both plans now read one variable from the single
  root `.env`.

**v4: secrets in one place, 2026-11-27**

- **Weather key:** `WEATHERAPI_KEY` already exists in the root `.env`, so CP0 and T0 mark it done. The outreach config has no key field;
  scripts read the key through a new `outreach/lib/env.mjs` (`process.loadEnvFile`, Node 24) with strict no-print rules.
- **Footer address:** stored as `PHYSICAL_ADDRESS` in `.env`, the setting name proposed for both plans. It's removed from
  `config.example.json`. `.env.example` holds only placeholder names. A PO box swap is a one-line `.env` edit with no code change.
- **`.gitignore`:** the entries are already present, so T1 now only verifies them.
- **Stale text fixed:** the header History line, the v2 log line about the "Open-Meteo key and PO box", and the v3 Q2 storage note. The
  ZIP code was removed from the doc.

**v3: user decisions, 2026-11-27**

- **Q1 decided:** a new outreach domain.
- **Q2 decided:** your street address goes in the footer. v4 superseded the v3 storage choice (`config.json`); it now lives in `.env` as
  `PHYSICAL_ADDRESS`.
- **Q3 decided:** WeatherAPI.com Free, shared with the ZIP tool. Open-Meteo is dropped.
  - The outreach weather client now calls WeatherAPI `forecast.json` (`days=2`), one call per point, capped at 200 calls per run so it
    doesn't eat the ZIP tool's 100k/month.
  - The trigger uses only daily `totalprecip_in`, `daily_chance_of_rain` and `maxtemp_f`, so the Free plan's missing `short_rad` doesn't
    matter for outreach.
  - Forecast numbers are removed from the email copy.
- **Arizona-based:**
  - Scheduler and report times are now in America/Phoenix.
  - Phoenix is back in wave 1 as the home market, with `trigger_mode=generic`.
  - A `metro` column is added to leads, and `trigger_mode` to `metros.csv`.
  - The in-person partner target moves from Chicago to Phoenix.

**v2: second-pass review (Opus), 2026-11-27**

1. **Aligned with `plan-zip-tool.md`:**
   - Tool URL `/can-i-coat-my-court-today`, and its UTM convention.
   - Removed the per-recipient `ref` code.
   - Geocoding reuses its GeoNames `zipCentroids.json` instead of a separate Census download.
   - Measurement uses its subscriptions export, and an alert signup now counts as a positive outcome.
   - Its Netlify credit-cap risk is now an ads prerequisite.
   - A shared weather key and a shared footer address with the ZIP tool. (At v2 these were an Open-Meteo key and a PO box; v3 and v4
     replaced them with WeatherAPI.com and `PHYSICAL_ADDRESS` in `.env`.)
   - The outreach domain stays separate from its Resend alert domain.
2. **Re-verified sources:**
   - Quoted Google Maps ToS §3.2.3 verbatim.
   - SportMaster's locator is confirmed to be a referral form.
   - ASBA's public search pages are identified, and the bot wall was re-confirmed in a real browser. Its terms are still unknown, so it's
     marked manual-only and added as Q11.
   - CAN-SPAM quotes checked in a browser, including the PO box wording and the "promotes content on commercial websites" scope.
   - Penalty labeled as the 2025 level.
   - TCPA text rule sourced to FCC documents.
   - Illinois or other state law flagged as not researched.
3. **Trigger rework:**
   - Emails now land on the rain day itself (09:30 local) or the wet morning (07:00), instead of 06:15 on the day before.
   - `rain_day` needs a stronger forecast.
   - Generic e1 after 21 days covers dry climates; Phoenix dropped.
   - Honest note that the trigger's effect can't be measured at this scale.
4. **Ads realism:**
   - A pre-spend volume check.
   - Staged $100 and $300 gates.
   - Threshold derived from unit economics ($60 instead of an arbitrary $40).
   - "Inconclusive" and "volume" exits.
   - No brand keywords.
   - Copy fixed to match the tool's real features.
   - Budget cut to $300.
5. **Exit milestone:**
   - Formula and assumption table, with confidence and a test for each.
   - Added a market-sizing check from lead research.
   - Added a "no hidden manual work" condition.
   - Fixed a contradiction: "free through 2027" made M2 impossible, so it's now 90 in-season days.
6. **Sonnet executability:**
   - Reconcile is now deterministic (script-generated Gmail queries plus script-side classification).
   - Gmail identity check before any draft.
   - Lock file.
   - Excel ZIP-zero rule.
   - `approved_at` added for the 21-day rule.
   - Exact fixtures and expected outputs per test.
   - No live API calls without a key.
   - Tool names discovered by schema, not hardcoded.
   - A stop-and-ask rule.
