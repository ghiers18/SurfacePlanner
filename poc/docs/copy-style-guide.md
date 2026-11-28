# SurfacePlanner copy style guide

> **What this covers:** every word a person outside the team reads, which is:
> - the ZIP tool's UI and guide page, and its disclaimers
> - alert and confirmation emails
> - outreach emails
> - the call and text scripts
> - ad copy
>
> **Who uses it:** the ZIP tool plan (`docs/plan-zip-tool.md`), the outreach plan (`docs/plan-outreach-automation.md`), and anyone
> writing or reviewing copy for either.
>
> **Status:** written 2026-11-27. Research notes and sources are in §9.

---

## 1. The voice in one paragraph

Write like a sharp person who knows the trade, talking to a contractor they respect. Use plain words, short sentences, and the answer
first. A bit of personality is fine, and so are contractions. Use the words crews use: crews, jobs, coat, dry, push, rain day, roll.
Never hype, never gush, never pile up adjectives. If you wouldn't say it on the phone to a crew lead, don't write it.

**Five tests:**
1. **Answer first.** The verdict, the number or the ask comes before the explanation.
2. **One idea per sentence.** If a sentence has two "and"s, split it.
3. **Concrete beats clever.** "Should be dry by 10:30" beats "Dry time insights".
4. **Say the consequence.** "Water can condense on the court" tells a crew lead more than "condensation risk".
5. **Honest about limits, without groveling.** Say the limit once, in plain words, and move on.

---

## 2. AI tells to avoid

This copy has to read like a person wrote it. Each item below is a pattern readers now associate with machine text. T7 in the outreach
plan and the ZIP plan's copy tests should grep for the mechanical ones (§8).

**Punctuation and shape**
- **Em dashes (—).** None, anywhere in user-facing copy. Use a period, a comma, or a colon. For time ranges, write "10 AM to 3 PM".
- **Exclamation marks.** None in emails, ads or UI. One is allowed in a spoken call script if you'd actually say it that way.
- **Emoji.** None.
- **Every sentence the same length.** Mix short and medium sentences. A three-word sentence now and then is good.
- **Tidy, symmetrical parallelism.** Avoid "Plan smarter. Work faster. Waste less." and "every job, every crew, every morning".
- **Reflexive rule-of-three lists.** Don't group things in threes for rhythm. A list of three is fine *only* when there are exactly three
  real things, like the tool's three weather checks (rain, temperature, dew point).
- **Colon-title formula.** Avoid "Topic: The Subtitle That Explains It" headings.
- **Ellipses for drama**, ALL CAPS slogans, and Title Case Everywhere.

**Phrases**
- "Whether you're X or Y…"
- "It's not just X, it's Y." / "Not only X, but also Y."
- "In today's fast-paced world" / "In the ever-changing landscape of…"
- "Here's the thing", "Here's how", "Let's dive in", "Quick answer"
- "I hope this email finds you well", "Just checking in", "Just circling back", "I wanted to reach out"
- "Truly", "genuinely", "honestly", "absolutely", "simply"
- Stacked hedges: "may potentially", "could possibly help", "very likely".
- An ending that sums up what you just said ("In short, …").
- A rhetorical question as the opener ("Tired of wasted trips?"). A real question you want answered is fine.

**Words** (cut or replace with the plain word)

| Avoid | Say instead |
|---|---|
| seamless, seamlessly | (cut it, or say what actually happens) |
| leverage | use |
| unlock, unleash | get, see |
| elevate, supercharge, transform | (cut, or name the change) |
| streamline | cut steps, save time |
| game-changer, revolutionary, cutting-edge | (cut) |
| delve, dive into | look at |
| robust, comprehensive | (cut, or say what it covers) |
| empower | help, let |
| solution(s) | tool, app, check |
| hassle-free, effortless, peace of mind | (cut) |
| navigate, journey, landscape | (cut) |
| ensure | make sure |
| utilize | use |
| insights | (name the number) |

**Proof without basis.** Never write "#1", "all-in-one", or a stat cluster ("10,000+ crews") unless it's true and the basis is stated.
The contractor-software homepages studied lean on unexplained stats, and it reads as salesy (§9).

---

## 3. Length limits per surface

These are hard caps. Shorter is better. Where a platform sets the limit, the source is noted.

| Surface | Limit | Notes |
|---|---|---|
| Button / CTA | **1–3 words**, verb first, sentence case | "Check my ZIP", "Notify me", "Send". Every product site studied uses 1–3 word, verb-first CTAs. |
| Reassurance line under a CTA | ≤ 6 words | "No signup needed." |
| Verdict status word | 1–2 words | e.g. "Looks workable", "Not today". Not shouted: style it big, don't write it in caps. |
| Verdict sentence | ≤ 12 words | Answer, then time: "Should be dry by 10:30 AM." |
| Reason line | ≤ 14 words, ≤ 2 short sentences | Say what's wrong, then the consequence or the limit. |
| Checklist row | ≤ 8 words + value | "At least 5°F above dew point (now 3°F)" |
| Error message | ≤ 2 sentences | What happened, then what to do. No blame, no "Oops". |
| Toast | ≤ 8 words | "You're in. Alerts for 60441 are on." |
| Heading (UI, guide page) | ≤ 8 words, sentence case | FAQ headings are the question as a contractor would type it. |
| Email subject: alerts, transactional | ≤ 45 characters | Lead with the ZIP or the result. |
| Email subject: outreach | **2–5 words**, ≤ 40 characters (measured with a 15-character city), no "?" or "!", no numbers, no first names | Lavender's vendor data favors very short, neutral, internal-looking subjects and says questions and punctuation hurt opens. Treat that as directional (§9). |
| Email body: outreach first touch | **≤ 80 words** before the footer | Lavender's data points to ~25–50 word openers. We allow a bit more because the link needs one line of context. |
| Email body: outreach follow-up | ≤ 50 words | Restate why you're writing in the first line. |
| Email body: outreach last touch (offer) | ≤ 100 words | |
| Email body: alerts and confirmation | ≤ 60 words before the footer | |
| Ad headline | **≤ 30 characters** (Google) | Put a keyword in at least one headline. Write H1 to H3 so they read well together (Google RSA guidance). |
| Ad description | **≤ 90 characters** (Google) | One clear next step. No generic "Learn more". |
| Ad display path | ≤ 15 characters each (Google) | |
| Voicemail | ≤ 20 seconds spoken (~50 words) | |
| Text message (only when they asked for one) | ≤ 160 characters, 1 link | |

---

## 4. Style rules

**Sentences and paragraphs**
- Aim for 8–16 words per sentence on average, and vary it. The best pages studied sit around 12–18 words.
- Paragraphs are 1–3 sentences in email and UI, and ≤ 4 on the guide page.
- Write "you" and "your". Outreach email is first person singular ("I built…"), because it's one person writing. Product UI is "we".

**Headings**
- Sentence case everywhere, including ad headlines. (Ads often use Title Case by convention; we don't, to stay consistent and
  less salesy. That's a style choice, not a Google rule.)
- FAQ and guide headings are questions in the searcher's words: "How long after rain can you coat a court?"

**Numbers and units**
- Use digits: "5 °F", "24 hours", "10:30 AM".
- Units: °F first, °C in parentheses only where the ZIP tool shows both. Write the degree sign with no space: **50°F**. Ranges use "to":
  "50°F to 90°F".
- Times: "10:30 AM", "Tue 10 AM to 3 PM". No "10:30am" and no 24-hour clock.
- Percent: "70% chance".
- Every number in marketing copy needs a source you can point to. Numbers in the tool come from the forecast and the published coating limits.

**Verdicts** (pattern borrowed from weather-decision tools; see §9)
1. **A one- or two-word lead:** "Looks workable." / "Not today." / "Almost."
2. **The reason, with the number:** "Rain's likely before 2 PM (70%)."
3. **The window:** "Next window: Thu 10 AM to 3 PM."
4. **The action, if any:** "Check again tomorrow morning."

Define what each verdict word means once, on the guide page, so "Almost" always means the same thing.

**Warnings and disclaimers**
- Lead with the consequence, not the legal frame. SportMaster's crack-repair how-to explains *why* rain matters (moisture wicks up and the
  repair fails early). Copy that move.
- Place them next to the thing they qualify (under the verdict), not only in a footer.
- Say each limit once. Don't sprinkle "may" and "might" through every line.

**CTAs**
- Verb first, sentence case, 1–3 words. Put the reassurance under the button, not in it.
- In email, the CTA is the bare link on its own line, plus one plain ask. No "Click here".

**Email (outreach)**
- The first line is about *their* morning, not about you or the product.
- One link, plain text. No images, tracking pixels or bold.
- Ask for one thing.
- Sign off with your name, then the product name. No title, no tagline, no "Best regards". Just your name.

---

## 5. Legally required text: keep the substance, plain-speak the rest

| Text | What's required | Rule |
|---|---|---|
| **CAN-SPAM footer** (outreach and any marketing email) | The FTC requires three things: a clear and conspicuous statement that the message is an advertisement, a valid physical postal address, and a clear explanation of how to opt out. The law sets no wording. | Plain speak is fine and preferred. Use exactly these three facts and nothing else: "This is a sales email from SurfacePlanner, {PHYSICAL_ADDRESS}." plus the opt-out line. The address comes from the `PHYSICAL_ADDRESS` env var. Never type it into copy files. |
| **Opt-out line** | Must clearly explain how to opt out, and the mechanism can't ask for more than a reply or one page visit. | Outreach: "Reply "no thanks" and I won't email you again." Alerts: an "Unsubscribe" link plus one-click headers (ZIP plan §7.3). Never hide it, shrink it, or add a survey. |
| **WeatherAPI.com attribution** | The Free plan requires crediting "WeatherAPI.com by name or brand logo" (ZIP plan §5.1). | "Powered by WeatherAPI.com", linked. Don't reword the brand name. |
| **WeatherAPI end-user disclaimer** | Required on all plans. The ZIP plan copies it **verbatim** from WeatherAPI's terms into `WEATHERAPI_DISCLAIMER`. | **Don't edit a word of it**, even where it's stiff. You may put one plain sentence of your own *before* it, e.g. "Forecasts can be wrong. Here's our weather provider's notice:". Never rewrite it to match this guide. |
| **GeoNames attribution** | CC BY 4.0 attribution | "ZIP data © GeoNames (CC BY 4.0)", linked. Keep it as is. |
| **"Best guess" disclaimer** (our own text) | No external wording requirement. It's ours, for honesty and liability. | Keep the substance: (1) it's an estimate from the forecast near the middle of the ZIP, (2) it's not a reading from their court, (3) check the surface, (4) follow the product's label, (5) the call on site is theirs. Write it in plain words per §6 rewrite 8. |
| **Privacy and consent line** | Must say what we'll send and how to stop. | Short and specific: frequency, content, and how to unsubscribe. |

---

## 6. Before and after (real strings from both plans)

The "before" strings are the current drafts in `docs/plan-zip-tool.md` (ZIP) or `docs/plan-outreach-automation.md` (outreach), as of
2026-11-27. Rewrite 9 is a typical first draft, since the ZIP plan doesn't script that email's body yet. The owning session should adopt
the "after" versions.

| # | Where | Before | After | Why |
|---|---|---|---|---|
| 1 | ZIP verdict, `marginal` | Still drying — estimated dry by {time}. | Still drying. Should be dry by {time}. | No em dash. "Should be" is the honest estimate word, said once. |
| 2 | ZIP reason, `too_cold` | Too cold — acrylic coatings need at least 50 °F and rising. | Too cold to coat. Acrylic needs 50°F and climbing. | Answer first, then the rule. Trade wording. |
| 3 | ZIP reason, `cure_window_rain` | Rain is likely within 24 hours — fresh coating needs to stay dry. | Rain's likely in the next 24 hours. Fresh coating needs a dry day to cure. | Two short sentences, and it says the consequence. |
| 4 | ZIP reason, `dew_point` | Too close to the dew point — condensation risk. | Too close to the dew point. Water can condense on the court. | "Condensation risk" is jargon. Say what happens. |
| 5 | ZIP window caveat | Rain check only covers the next {h} h of the 24 h needed — check again tomorrow. | We can only see {h} of the 24 dry hours it needs. Check again tomorrow. | Plain, with one action. |
| 6 | ZIP hot-surface caution | Hot and sunny: dark court surfaces can exceed 140 °F even when the air is around 90 °F. Check surface temperature before coating. | Hot sun can push a dark court past 140°F, even when the air's only 90°F. Check the surface temp before you coat. | Shorter words, contractor phrasing, same facts. |
| 7 | ZIP feedback thanks | Thanks — this helps us tune the model. | Thanks. We use these to fix the dry-time math. | No em dash. "The model" is our word, not theirs. |
| 8 | ZIP short disclaimer | Best-guess estimate from the forecast near the center of your ZIP — not a measurement of your court. Always check the surface and follow your coating manufacturer's instructions. | This is a best guess from the forecast near the middle of your ZIP. It's not a reading from your court. Check the surface and follow your product's label. | Keeps all the required substance, in three short sentences. |
| 9 | ZIP double opt-in email (typical first draft) | Subject: Please confirm your subscription! / Thanks for signing up! Click the button below to confirm your email address and start receiving alerts. We're excited to have you! | Subject: Confirm alerts for 60441 / Tap the link to turn on workable-weather alerts for 60441 (Lockport, IL). {link} / Didn't ask for this? Ignore it and you won't hear from us. | No exclamation marks, no fake excitement. Specific ZIP, and one line for the person who didn't sign up. |
| 10 | ZIP consent line | We'll email you when {ZIP} looks workable (at most once a day, usually after rain clears) and occasionally about SurfacePlanner. Unsubscribe anytime. See our privacy policy. | We'll email you when {ZIP} opens up after rain, at most once a day, plus the odd SurfacePlanner update. Unsubscribe any time. Privacy policy. | No parenthetical. Says the frequency in plain words. |
| 11 | ZIP alert subject | Looks workable near {ZIP}: {Day} {start}–{end} | {ZIP} looks workable {Day} {start} to {end} | Result first, no dash, under 45 characters. |
| 12 | ZIP waitlist CTA line | Want this for every job, every crew, every morning? | Want this for all your jobs, every morning? Join the waitlist. | Breaks the tidy triple, and adds a concrete next step. |
| 13 | Outreach e1 subject | Rained out in {city} today? | Rain day in {city} | Short, neutral, no question mark (§3). |
| 14 | Outreach e1 body | I built a free check for that call: put in a job ZIP and it tells you whether conditions are workable now, when the surface should be dry, and the next workable window this week. It checks rain, temperature and dew point against acrylic coating limits. … I'm building SurfacePlanner for court surfacing contractors, so if the read is off for your area I'd like to hear why. | I built a free tool for that call. Put in a job ZIP and it tells you if you can coat, when the court should be dry, and your next good window this week. … It's built for court surfacing contractors, so if it's off for your area, tell me what it missed. | Shorter sentences. "If you can coat" is how they'd say it. The ask is specific. |
| 15 | Google ad description | Checks rain, temperature and dew point and shows the next workable window this week. | Checks rain, temp and dew point against acrylic limits, then shows your next window. | "Against acrylic limits" is the actual value, and it's still under 90 characters. |
| 16 | Google ad headline | Enter a ZIP, Get an Answer | Check any job ZIP, free | Breaks the tidy parallel. Sentence case. |
| 17 | Call script opener | Griffin with SurfacePlanner — got 60 seconds? | Hey, it's Griffin with SurfacePlanner. Got a minute? | Spoken rhythm, no dash. |

---

## 7. Examples of good copy already in the plans (keep these)

- "We couldn't get weather for this ZIP right now. Try again in a few minutes." This is what an error should be: what happened, then what to do.
- "Check my ZIP" / "Notify me": verb-first, 2–3 words.
- "Near the center of 60441 · Lockport, IL": a specific, honest limit, said once.
- "No signup needed." A reassurance line in the right place.

---

## 8. Pre-ship checklist

Run this on every new or changed string before it ships.

1. **Read it out loud**, at talking speed. If you stumble or run out of breath, cut or split it. If you wouldn't say it to a crew lead
   on the phone, rewrite it.
2. **Answer first?** The first 5 words carry the verdict, the number or the ask.
3. **Length** is within §3. Count characters for subjects and ads.
4. **Mechanical lint.** This must find nothing in user-facing copy:
   ```
   —|!|\b(seamless\w*|leverag\w*|unlock\w*|unleash\w*|elevat\w*|streamlin\w*|game-?changer|delv\w*|robust|empower\w*|supercharg\w*|revolutioni[sz]\w*|cutting-edge|hassle-free|effortless\w*|utiliz\w*|solutions?|insights?|journey|landscape|navigat\w*|genuinely|truly|honestly|absolutely)\b|whether you're|in today's|it's not just|not only .* but also|here's how|let's dive|hope this (email )?finds you|just checking in|circling back
   ```
   Case-insensitive. Each match is either rewritten or justified in the PR description. "Navigate" in a UI instruction like "navigate to
   the page" doesn't apply here; there's no such string.
5. **Rhythm.** Do three sentences in a row have the same length or shape? Change one.
6. **Lists of three.** Is each one three *real* things? If not, cut to two or say it another way.
7. **Numbers** have units in the §4 format and a source.
8. **Legal pieces** are present and unedited where §5 says verbatim: the ad statement, the address variable, the opt-out, attribution,
   and `WEATHERAPI_DISCLAIMER`.
9. **Mobile.** Check the email and the verdict panel at phone width. No line should be a lone word.
10. **A second reader.** Someone who isn't the author reads it once, cold, and says what it's asking them to do. If they can't, rewrite it.

---

## 9. Research notes (read 2026-11-27)

These are patterns, paraphrased. Nothing is copied beyond a few words.

| Source | Patterns observed | What we took |
|---|---|---|
| Jobber homepage, https://www.getjobber.com/ | Body lines of ~14–18 words in short blocks. Sentence-case outcome headings. 2–3 word verb-first CTAs with a reassurance line under the main one. Leans on big unexplained stats and "all-in-one" language. | CTA shape and reassurance line. Avoid the stat cluster. |
| Housecall Pro homepage, https://www.housecallpro.com/ | Short sentence-case headings built on job-lifecycle verbs. Plain second person. "Pros" as the audience noun. Testimonials name a real owner and a concrete change. Pop-ups and "powered by AI" hype. | Lifecycle-verb headings. Testimonials only with names and specifics. |
| Housecall Pro resource article, https://www.housecallpro.com/resources/modernize-leads/ | ~16–18 word sentences, 2–4 sentence paragraphs. H2s are owner questions. Contractions. A worked dollar example. Overused "Here's how" lead-ins, and one CTA repeated many times. | Question headings and worked examples on the guide page. Ban "Here's how". |
| ServiceTitan homepage, https://www.servicetitan.com/ | Corporate tone. Slogan fragments. Mixed Title and sentence case. "#1" superlatives, "seamless" and "stay ahead" phrasing. Metrics footnoted with their basis. | A counterexample for tone. The one good habit is footnoting the basis of any metric. |
| SportMaster crack-repair how-to, https://www.sportmaster.net/how-to-fill-cracks-on-a-tennis-court/ | ~20–30 word sentences. Weather advice is qualitative, but it explains the consequence of ignoring it. Title Case headings with pipes. | "Say the consequence." Avoid the vague intensifiers it uses. |
| SportMaster FAQs, https://www.sportmaster.net/faqs/ | Each FAQ is a full question in sentence case, phrased the way a contractor would ask it. | Question-as-heading. |
| SportMaster maintenance, https://www.sportmaster.net/maintenance/ | Short imperative H2s. Ranges given as numbers ("5 to 8 years"). Flat rules stated plainly. Warnings buried mid-paragraph with "very". | Imperative headings and "X to Y" ranges. Put warnings next to the action, without "very". |
| Laykold, https://laykold.com/ | A question-then-short-answer pattern. ALL CAPS slogans. "Up to" claims with no conditions. | Q-then-A. Avoid "up to" claims and caps. |
| California Sports Surfaces, https://www.californiasportssurfaces.com/applications/ | States a working range with the unit ("from X° to Y°F"). ALL CAPS slogans. A trademarked tagline next to an unqualified percentage claim. | The degree-plus-°F range format. |
| Tomorrow.io, https://www.tomorrow.io/ | Decision demos answer with a one-word lead, then the reason with numbers, then a time window, then an action. | The four-part verdict pattern (§4). |
| WeatherBug outdoor sports, https://www.weatherbug.com/life/outdoor-sports/ | A score plus label ladder where every band is defined. A bare "Safe" label elsewhere with no stated threshold. | Define each verdict word once. Never show a label without its meaning. |
| Lavender, cold email length, https://www.lavender.ai/blog/best-length-cold-email (2023) | Vendor data favors ~25–50 word openers that start with an observation about the reader. Follow-ups must restate context. | The outreach body caps, and the first line about their morning. Vendor data, directional. |
| Lavender, subject lines, https://www.lavender.ai/blog/cold-email-subject-line-tips (2023) | Vendor data: very short, neutral subjects that read like internal mail. It reports that questions, numbers, punctuation and first names hurt opens or replies. Internally inconsistent on the exact word count. | 2–5 word subjects with no "?". Vendor data, directional. |
| Google Ads, About responsive search ads, https://support.google.com/google-ads/answer/7684791 | Headlines ≤ 30, descriptions ≤ 90, paths ≤ 15. Up to 15 headlines and 4 descriptions. Keyword in a headline. First three should read together. Pinning discouraged for most. | The ad limits and the headline approach. |
| Google Ads, RSA best practices, https://support.google.com/google-ads/answer/6167122 | Specific next steps over generic CTAs. Match the landing page. Vary headline length. | No "Learn more". Ads mirror the tool page's words. |

**Couldn't verify:**
- No Jobber article on weather or rain days was found. The Jobber pattern notes come from the homepage only.
- `usta.com` returned 403, and a spray-weather tool site didn't resolve.
- Gong's subject-line study URL returned 404, so there's no Gong data.
- Google's editorial policy on capitalization and exclamation marks in ads wasn't read. Our no-"!" and sentence-case rules are a style
  choice, not a claim about Google policy.
- No coating manufacturer page read stated numeric application thresholds. The 50°F and dew-point figures come from
  `docs/surface-dry-out-read.md`, not from these pages.
- The Lavender numbers are vendor-reported, with no method published on the pages read.
