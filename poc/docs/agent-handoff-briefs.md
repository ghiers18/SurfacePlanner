# Agent handoff briefs: ZIP tool T9.5 to T16

> **What this is.** One strict, self-contained brief per remaining task of `docs/plan-zip-tool.md`. Hand each brief, as is, to its own
> Sonnet session. Every brief is written against the code **as built** in T1–T9 (master `f452828`, `pnpm verify` green, 160 tests),
> not against the plan's pre-build guesses. Where the build deviated from the plan, the brief follows the code and says so.
>
> **Paths.** The repo root is `C:\Users\griff\code\SurfacePlanner` and the default branch is **`master`** (there is no `main`). The web app is
> `poc/`. Every path in a brief is relative to `poc/` unless it starts with the repo root. Run every `pnpm` command inside `poc/`.

Contents: [A. Parallelism plan](#a-parallelism-plan) · [B. Conflict map](#b-conflict-map) · [C. Git workflow](#c-git-workflow) ·
[D. Global rules](#d-global-rules) · [E. Decisions that belong to the user](#e-decisions-that-belong-to-the-user) ·
[T9.5](#t95-shared-scaffolding) · [T10](#t10-alert-signup-subscribe-confirm-unsubscribe) · [T11](#t11-scheduled-alerts) ·
[T12](#t12-client-analytics) · [T13](#t13-admin-export-and-privacy-notice) · [T14](#t14-mobile-handoff-doc-touch-up) ·
[T15](#t15-launch-checklist) · [T16](#t16-shrink-the-landing-hero-image) · [Summary](#summary-what-to-launch-first)

---

## A. Parallelism plan

```text
Step 0 (alone):              T9.5 scaffold  →  fast-forwarded onto master (12 atomic commits) BEFORE any other branch is cut
Wave 1 (6 in parallel):      T10 signup   T11 alerts   T12 analytics   T13 export + privacy   T14 handoff doc   T16 hero image
                                  │ (merge all of wave 1, one at a time)
Wave 2 (after everything):   T15 launch checklist
```

| Task | Base it on | Can run alongside | Must wait for |
| --- | --- | --- | --- |
| **T9.5** shared scaffolding | `master` now | nothing (it runs alone) | nothing |
| **T10** signup | `master` **after T9.5 is on master** | T11, T12, T13, T14, T16 | T9.5 on master |
| **T11** alerts | `master` after T9.5 is on master | T10, T12, T13, T14, T16 | T9.5 on master |
| **T12** analytics | `master` after T9.5 is on master | T10, T11, T13, T14, T16 | T9.5 on master |
| **T13** export + privacy | `master` after T9.5 is on master | T10, T11, T12, T14, T16 | T9.5 on master |
| **T14** handoff doc | `master` after T9.5 is on master | everything in wave 1 | T9.5 on master |
| **T16** hero image | `master` after T9.5 is on master | everything in wave 1 | T9.5 on master |
| **T15** launch checklist | `master` after **all** others merged | nothing | T9.5–T14, T16 merged |

T14 and T16 don't use T9.5's code. They still wait for it, so every wave-1 branch is cut from the same `master` commit.

**Why T9.5 exists.** T10, T11 and T13 all need the subscription record, the HMAC tokens, the email sender, the email footer and the
server-side analytics call. T10 and T12 both need the client `track()` API and a mount point on `src/pages/CoatCheck.tsx`.

T9.5 builds those shared pieces once, as a short series of atomic commits with their final interfaces, and that series lands on
`master` first. After it, each parallel task owns separate files, so merges are trivial.

**How T9.5 lands on master.**
1. The T9.5 agent works on `task/T9.5-scaffold` and reports.
2. After the user says "merge T9.5", the parent session runs `git merge --ff-only task/T9.5-scaffold` in the main checkout on `master`.
   That keeps the 12 commits linear, with no merge commit.
3. It runs `pnpm verify && pnpm test`.
4. Only then are the wave-1 worktrees created.

**Merge order for wave 1** (the user or the parent session merges, never an agent; each with `git merge --no-ff task/<branch>`):
`T14` → `T16` → `T13` → `T12` → `T10` → `T11`, then `T15`. After each merge, run `pnpm verify && pnpm test` on `master`.

The order puts the least-coupled tasks first. By construction, no two wave-1 branches change the same file (section B), so any order
also works.

---

## B. Conflict map

One owner per shared file. "Frozen" means no task edits it after T9.5. Everything not listed belongs only to the task that creates it.

| Shared file | T9.5 | T10 | T11 | T12 | T13 | T14 | T15 | T16 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `package.json`, `pnpm-lock.yaml` | **owner**: adds `posthog-js` only | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| `netlify.toml` | ✗ (frozen: functions declare `path`/`schedule` inline) | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| `.env.example` | **owner**: one line change (`ALERTS_DRY_RUN=true`) | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| `.gitignore` | ✗ (frozen; already has `.env`, `.netlify/`, `.cache/`, outreach rules) | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| `tsconfig*.json`, `eslint.config.mjs`, `vite.config.ts` | ✗ (frozen) | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| `src/server/runtime/env.ts` | ✗ (frozen: every needed var already exists) | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| `src/App.tsx` | **owner**: adds `initAnalytics()` call | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| `src/pages/CoatCheck.tsx` | **owner** of the two mount lines | ✗ | ✗ | **owner** after T9.5: tracking calls only, never the mount lines | ✗ | ✗ | ✗ | ✗ |
| `src/constants/coatCheckCopy.ts` | ✗ | ✗ (own file `signupCopy.ts`) | ✗ (own file `alertCopy.ts`) | ✗ | **owner**: may delete `PRIVACY_PLACEHOLDER` only | ✗ | ✗ | ✗ |
| `src/lib/analytics.ts` | **owner**: creates the no-op stub with the final API | ✗ (imports only) | ✗ | **owner** after T9.5: replaces internals, keeps every exported signature | ✗ | ✗ | ✗ | ✗ |
| `src/vite-env.d.ts` | ✗ | ✗ | ✗ | **owner**: adds 2 optional `VITE_POSTHOG_*` lines | ✗ | ✗ | ✗ | ✗ |
| `src/components/coatCheck/AlertSignupForm.tsx`, `SignupStatusToasts.tsx` | **owner**: creates null placeholders | **owner** after T9.5 | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| `src/components/coatCheck/FeedbackControl.tsx`, `CoatCheckFaq.tsx` | ✗ | ✗ | ✗ | **owner**: one `track()` call each | ✗ | ✗ | ✗ | ✗ |
| `src/server/store/subscriptions.ts`, `security/tokens.ts`, `email/resend.ts`, `email/shared.ts`, `server/analytics.ts` | **owner** | ✗ (imports only) | ✗ (imports only) | ✗ | ✗ (imports only) | ✗ | ✗ | ✗ |
| `src/test/*` helpers | **owner**: adds `subscriptionFixtures.ts`, `emailStubs.ts`, `copyLint.ts` | ✗ (use them) | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| `src/pages/Privacy.tsx` | ✗ | ✗ | ✗ | ✗ | **owner** | ✗ | ✗ | ✗ |
| `src/components/sections/Hero.tsx`, `src/assets/hero-court.*` | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | **owner** |
| `docs/mobile-handoff-surface-dry-out.md` | ✗ | ✗ | ✗ | ✗ | ✗ | **owner** (additions only) | ✗ | ✗ |
| `docs/launch-checklist.md` (new) | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | **owner** | ✗ |

**Additive-only rule.** Only one pair of tasks edits the same file in sequence: **T9.5 then T12** on `src/pages/CoatCheck.tsx`. T12 may
add lines anywhere in that file **except** the two lines T9.5 adds, which are marked `{/* T9.5 mount: do not edit */}`, and the two
import lines for those components. No two parallel tasks share a file.

---

## C. Git workflow

From the repo root (`C:\Users\griff\code\SurfacePlanner`), the launcher, or the agent as its step 0, creates **one worktree and one
branch per task**:

```bash
git worktree add ../SurfacePlanner-wt/T9.5 -b task/T9.5-scaffold master
```

| Task | Branch | Worktree |
| --- | --- | --- |
| T9.5 | `task/T9.5-scaffold` | `C:\Users\griff\code\SurfacePlanner-wt\T9.5` |
| T10 | `task/T10-signup` | `C:\Users\griff\code\SurfacePlanner-wt\T10` |
| T11 | `task/T11-alerts` | `C:\Users\griff\code\SurfacePlanner-wt\T11` |
| T12 | `task/T12-analytics` | `C:\Users\griff\code\SurfacePlanner-wt\T12` |
| T13 | `task/T13-export-privacy` | `C:\Users\griff\code\SurfacePlanner-wt\T13` |
| T14 | `task/T14-handoff-doc` | `C:\Users\griff\code\SurfacePlanner-wt\T14` |
| T15 | `task/T15-launch-checklist` | `C:\Users\griff\code\SurfacePlanner-wt\T15` |
| T16 | `task/T16-hero-image` | `C:\Users\griff\code\SurfacePlanner-wt\T16` |

- Each worktree needs its own install: `cd <worktree>\poc` then `pnpm install --frozen-lockfile`. T9.5 is the one exception: it runs
  `pnpm add`, which updates the lockfile.
- `.env` is gitignored, so it is **not** in worktrees. Don't copy it in. No task needs it, because every test uses stubs.
- **Commits are wanted.** Make them on your task branch only, following the COMMIT RULES (section D), and end with exactly your brief's
  planned commit sequence. Messages are Conventional Commits with the `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`
  trailer.
- **Never** commit to, merge into, rebase or reset `master`. Never push. Never force. Never delete branches or worktrees. Rewriting
  your **own** task branch (fixup + autosquash, COMMIT RULES 6) is the only rewrite allowed.
- The main checkout has uncommitted changes in root files (`README.md`, `CONTRIBUTING.md`, `PROJECT_SUMMARY.md`, `kmp-app`). They
  belong to the user. Worktrees start from the committed `master`, so you won't see them. Leave them alone.
- **Merging is the user's call** (section E, D1). The parent session merges only after the user says so: T9.5 with
  `git merge --ff-only`, everything else with `git merge --no-ff task/<branch>`. It runs `pnpm verify && pnpm test` after each merge.

---

## D. Global rules

Every brief repeats both blocks below, the GLOBAL RULES and the COMMIT RULES, word for word. If you change one, change it here and in
all eight briefs.

<a id="global-rules-block"></a>

> **GLOBAL RULES (identical in every brief)**
>
> 1. **Secrets.** Never print, log, echo, copy, commit or paste the value of any secret: `WEATHERAPI_KEY`, `RESEND_API_KEY`,
>    `TOKEN_SECRET`, `ADMIN_TOKEN`, `POSTHOG_KEY`. Treat `PHYSICAL_ADDRESS` the same way: the real address is never written into code,
>    docs, tests, fixtures or commits. Never open, read, copy or edit `.env`. It isn't in your worktree; don't copy it there. Tests use
>    made-up values such as `"test-secret"` and `"Test Co · PO Box 1, Town, ST 00000"`.
> 2. **No outside effects.** No deploys and no `netlify deploy`, `netlify link` or `netlify env:*`. No account sign-ups. No creating
>    API keys. No spending. No sending email or SMS. No live calls to WeatherAPI, Resend or PostHog. Tests stub `fetch`. If a step seems
>    to need any of these, STOP-AND-ASK.
> 3. **Dry-run defaults.** Alerts are in dry-run unless `ALERTS_DRY_RUN` is exactly `"false"`. Any code path that sends email fails
>    closed: a missing `RESEND_API_KEY`, `EMAIL_FROM`, `PHYSICAL_ADDRESS`, `TOKEN_SECRET` or `SITE_URL` means no send, a log line, and a
>    clean error response. Never default these to real values.
> 4. **Weather key.** `WEATHERAPI_KEY` belongs to this web tool only. WeatherAPI's terms allow one key per online or mobile
>    application/service. Never wire it into the outreach scripts, the mobile app or anything else. Never make live weather calls; use
>    `src/test/weatherFixtures.ts`.
> 5. **Git.** Work only in your own worktree on your own branch `task/<ID>-<slug>`. Commits are wanted: make them on that branch,
>    following the COMMIT RULES below. Never commit to, merge into, rebase or reset `master`. Never push. Never force anything
>    (`--force`, `-f`, `reset --hard`). Never delete other branches or worktrees. Leave the repo-root files (`README.md`,
>    `CONTRIBUTING.md`, `PROJECT_SUMMARY.md`) and `kmp-app/` alone.
> 6. **Scope.** Touch only the files your brief allows. Anything else, including "small fixes", goes in your report as a follow-up.
>    Only T9.5 adds dependencies. Don't edit `package.json`, `pnpm-lock.yaml`, `netlify.toml`, `tsconfig*.json`, `.gitignore`,
>    `.env.example` or `src/server/runtime/env.ts` unless your brief owns them.
> 7. **Conventions.** Follow `poc/CLAUDE.md`: no raw hex outside `src/theme/tokens.ts`, reuse the styled primitives, strict TS, and the
>    import order. Server test files start with `// @vitest-environment node`. Server code imports siblings with `.ts` extensions, like
>    the existing files. Only entry files go in `netlify/functions/`, because every file there deploys as a function.
> 8. **Copy.** Every string a visitor or email reader sees follows `poc/docs/copy-style-guide.md`: no em dashes, no exclamation marks,
>    sentence case, the length limits in §3, `50°F`, `10 AM to 3 PM`. Legal text stays verbatim: `WEATHERAPI_DISCLAIMER`,
>    "Powered by WeatherAPI.com", "ZIP data © GeoNames (CC BY 4.0)", the unsubscribe link, and the postal address read from
>    `PHYSICAL_ADDRESS` at send time. Never hardcode an address.
> 9. **Done means** `pnpm verify` and `pnpm test` pass in `poc/` at every commit and at the tip, your brief's extra checks pass, your
>    history matches your planned commit sequence, and you return the final report.
>    If you can't get there, return the report with what's missing. Never claim done.
> 10. **Stop and ask.** When a STOP-AND-ASK trigger fires, stop working, commit nothing more, and send the exact wording from your brief,
>     filled in.

> **COMMIT RULES (identical in every brief)**
>
> 1. **One logical change per commit.** A commit does one thing, and its summary says it in one line without "and". Never mix a
>    feature with a refactor, formatting, a dependency change or docs.
> 2. **Every commit is green.** `pnpm verify` and `pnpm test` pass at every commit, so reverting or bisecting any single commit is safe.
>    Tests go in the same commit as the code they cover, never later.
> 3. **Order.** Types and interfaces first, then implementation, then wiring (function entry files), then UI, then copy-only changes.
>    No commit depends on a later one. Copy strings that a commit's code imports go in that same commit.
> 4. **Message format.** Conventional Commits: `type(scope): imperative summary`, at most 72 characters, no trailing period.
>    - Types: `feat`, `fix`, `test`, `docs`, `refactor`, `chore`, `build`.
>    - Scope is the area, e.g. `signup`, `alerts`, `analytics`, `admin`, `email`, `privacy`, `config`, `deps`, `app`, `types`,
>      `copy`, `coat-check`, `handoff`, `launch`, `landing`.
>    - Add a body wrapped at about 72 characters when the why isn't obvious.
>    - End every message with this trailer line, after a blank line:
>      `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`
> 5. **Stage deliberately.** Use `git add <explicit paths>` or `git add -p`. Never `git add -A` or `git add .`. Review
>    `git diff --cached` before each commit. Never commit `.env`, keys, tokens, an address literal, build output (`dist/`,
>    `dist-ssr/`, `.netlify/`, `.cache/`) or files outside your brief.
> 6. **No leftovers.** No WIP, "fix typo" or "address review" commits may remain. Fold each fixup into the commit it belongs to with
>    `git commit --fixup <sha>`. Then, on your task branch only and before reporting, run (Git Bash):
>    `base=$(git merge-base master HEAD)`, then `GIT_SEQUENCE_EDITOR=: git rebase -i --autosquash "$base"`, then prove every commit is
>    green with `git rebase --exec "pnpm verify && pnpm test" "$base"`. Never amend, rebase or rewrite a commit that isn't on your own
>    task branch. Never push, never force-push, never merge into `master`. The user or the parent session merges task branches.
> 7. **One branch and worktree per task** (`task/<ID>-<slug>`, section C). Your final report pastes `git log --oneline master..HEAD`
>    and confirms `pnpm verify` and `pnpm test` were green at the tip. (This repo's default branch is `master`; there is no `main`.)
> 8. **Shared files get their own tiny commit.** An edit to a shared file from the conflict map (section B), e.g. `package.json`,
>    `.env.example`, `src/App.tsx`, `src/pages/CoatCheck.tsx` or `src/constants/coatCheckCopy.ts`, goes in its own small commit,
>    e.g. `chore(config): default ALERTS_DRY_RUN to true`, so merge conflicts stay trivial.
> 9. **Match the plan.** Your branch ends with exactly the commits in your brief's "Planned commit sequence", in that order, with those
>    messages. If you can't, say why in the report's Deviations line.

---

## E. Decisions that belong to the user

Agents use the default and never decide these themselves.

| # | Decision | Default the agents use |
| --- | --- | --- |
| D1 | **Who merges, and when.** | Nobody merges until the user says "merge Tn". The parent session then merges in the section A order: T9.5 first with `--ff-only`, before any wave-1 branch exists. |
| D2 | **WeatherAPI key sharing.** The terms (read 2026-11-27) allow one key per application. The outreach plan currently reuses `WEATHERAPI_KEY`. | The ZIP tool keeps `WEATHERAPI_KEY`. No agent here wires it anywhere else. The user should get a **second free key** for outreach, and the outreach plan should read a separate variable; that's for the outreach session to change. |
| D3 | **Trial vs Free tier.** The current key behaves like a paid trial (`short_rad`, 5 days). | No change. The code handles both: it prefers `short_rad`, and the day count follows the provider. |
| D4 | **Resend account + DNS** (plan Q2). | Code ships complete and fails closed: subscribe returns `503 email_unavailable` until `RESEND_API_KEY`, `EMAIL_FROM` and `PHYSICAL_ADDRESS` are set in Netlify. |
| D5 | **PostHog account** (plan Q4). | No key means every `track()` and server capture is a no-op. |
| D6 | **`TOKEN_SECRET` and `ADMIN_TOKEN`.** | The user generates them (`openssl rand -base64 32`) and sets them in Netlify. While unset: feedback, subscribe and confirm return 503 (or the error redirect), and export returns 503. |
| D7 | **`ALERTS_DRY_RUN`.** | Dry-run **on** (anything other than `"false"`). The user sets `false` in Netlify after one successful dry run on a deploy. |
| D8 | **Alert policy** (plan Q7). | Ongoing and edge-triggered: at most 1 email a day, sent when an area opens up after a blocked morning. |
| D9 | **Lead notifications.** | One notification per **confirmed** signup, any role, to `LEAD_NOTIFY_TO`. The role is in the subject. |
| D10 | **simplemobiledev.com privacy policy update** (plan Q6). | `/privacy` links to it as is. The user updates that policy before signups go live (T15 lists it). |
| D11 | **Subscriptions CSV columns.** | Exactly the 12 columns the outreach plan already expects (T13), so its import works without a mapping change. |
| D12 | **Hero image encoder** (T16). | Try `sharp-cli` via `pnpm dlx`. If it can't run, the user exports the WebP by hand. |

---

<a id="t95-shared-scaffolding"></a>

## T9.5: Shared scaffolding

### 1. ID, title, goal

**T9.5 · Shared scaffolding.** Add the dependency, shared server modules, client analytics stub, page mount points and test helpers that
T10–T13 build on, with their **final** interfaces, so the four can run in parallel without touching each other's files.

### 2. Depends on / blocks

- Depends on: nothing (base: `master` now). **It runs alone.**
- Blocks: every other task. After your report, the parent session fast-forwards `master` onto your branch (`git merge --ff-only`). Only
  then are the wave-1 branches (T10–T14, T16) cut from `master`. That's why your 12 commits must each be green and atomic: they land on
  `master` exactly as you made them.

### 3. Allowed files

**Create:**
- `src/server/store/subscriptions.ts` (+ `subscriptions.test.ts`)
- `src/server/security/tokens.ts` (+ `tokens.test.ts`)
- `src/server/email/resend.ts` (+ `resend.test.ts`)
- `src/server/email/shared.ts` (+ `shared.test.ts`)
- `src/server/analytics.ts` (+ `analytics.test.ts`)
- `src/lib/analytics.ts`
- `src/components/coatCheck/AlertSignupForm.tsx` (placeholder)
- `src/components/coatCheck/SignupStatusToasts.tsx` (placeholder)
- `src/test/subscriptionFixtures.ts`, `src/test/emailStubs.ts`, `src/test/copyLint.ts`

**Edit:**
- `package.json` and `pnpm-lock.yaml` (only via `pnpm add posthog-js@1`)
- `.env.example` (only the `ALERTS_DRY_RUN` line)
- `src/App.tsx` (only the `initAnalytics` call)
- `src/pages/CoatCheck.tsx` (only 2 imports + 2 mount lines)

**FORBIDDEN:** everything else, including:
- `src/pages/Landing*`, `src/components/WaitlistForm*`, `src/constants/emailjs.ts` (the waitlist/EmailJS path)
- `docs/plan-*.md`, `.env`, `.env.development`, `.env.production`
- `netlify.toml`, `tsconfig*.json`, `.gitignore`, `src/server/runtime/env.ts`
- `netlify/functions/*` (no new functions in this task)
- `src/constants/coatCheckCopy.ts`, `kmp-app/`, repo-root files

### 4. Exact interfaces to implement

Existing code you'll use (don't change it):
- `src/server/runtime/env.ts`: `ServerEnv` (already has `RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_REPLY_TO`, `LEAD_NOTIFY_TO`,
  `PHYSICAL_ADDRESS`, `TOKEN_SECRET`, `ADMIN_TOKEN`, `SITE_URL`, `ALERTS_DRY_RUN`, `POSTHOG_KEY`, `POSTHOG_HOST`) and `readEnv()`.
- `src/server/store/kv.ts`: `KvStore { get(key): Promise<unknown|null>; setJSON(key, value): Promise<void>; list(prefix): Promise<string[]>; delete(key): Promise<void> }`,
  plus `blobsStore(name)`.
- `src/server/security/hash.ts`: `sha256Hex(text): Promise<string>`.
- `src/constants/copy.ts`: `CONTACT_EMAIL`. `src/constants/coatCheckCopy.ts`: `SHORT_DISCLAIMER`.
- `src/test/memoryKv.ts`: `createMemoryKv(): MemoryKv` (with a `.data` map).

**`src/server/store/subscriptions.ts`**

```ts
import type { KvStore } from "./kv.ts";

export const SUBSCRIPTIONS_STORE = "subscriptions";
export type SignupRole = "contractor" | "facility" | "other";
export type SubscriptionStatus = "pending" | "active" | "unsubscribed";
export interface SignupUtm { source?: string; medium?: string; campaign?: string; content?: string; term?: string }

export interface Subscription {
  id: string;                    // `${emailHash}/${zip}`
  email: string;                 // trimmed, lowercased
  zip: string; placeName: string; stateCode: string; lat: number; lon: number;
  timezone: string;              // IANA, from getCoatCheck at subscribe time (never a fallback)
  role: SignupRole;
  company?: string;              // trimmed, ≤ 120 chars
  status: SubscriptionStatus;
  createdAt: string; confirmedAt?: string; unsubscribedAt?: string;   // ISO Z
  lastEvalAt?: string; lastEvalHadSoonWindow?: boolean;
  lastAlertAt?: string; lastAlertWindowStart?: string;
  posthogId?: string;            // ≤ 200 chars
  utm?: SignupUtm;               // each value ≤ 100 chars
}

export function normalizeEmail(email: string): string;                 // trim + toLowerCase
export function emailHash(email: string): Promise<string>;             // first 32 hex of sha256Hex(normalizeEmail(email))
export function subscriptionId(emailHash: string, zip: string): string; // `${emailHash}/${zip}`
export function subscriptionKey(id: string): string;                    // `sub/${id}`
export function getSubscription(kv: KvStore, id: string): Promise<Subscription | null>;
export function putSubscription(kv: KvStore, sub: Subscription): Promise<void>;          // setJSON(subscriptionKey(sub.id), sub)
export function listSubscriptions(kv: KvStore): Promise<Subscription[]>;                 // list("sub/"), get each (max 20 in flight), drop nulls, sort by createdAt asc
export function listSubscriptionsForEmail(kv: KvStore, emailHash: string): Promise<Subscription[]>; // prefix `sub/${emailHash}/`
```

**`src/server/security/tokens.ts`**

```ts
export type TokenPurpose = "confirm" | "unsub";
export interface TokenPayload { p: TokenPurpose; id: string; exp: number }   // exp: unix seconds; 0 = never expires
export const CONFIRM_TOKEN_TTL_S = 7 * 24 * 3600;
export function signToken(payload: TokenPayload, secret: string): Promise<string>;
export function verifyToken(token: string, purpose: TokenPurpose, secret: string, nowMs: number): Promise<TokenPayload | null>;
```

- Format: `b64url(JSON.stringify(payload)) + "." + b64url(HMAC-SHA256(key = secret, message = the first part as a string))`.
- Use Web Crypto (`crypto.subtle.importKey("raw", …, { name: "HMAC", hash: "SHA-256" }, false, ["sign"])`). `b64url` means `btoa` with
  `+`→`-`, `/`→`_` and the `=` padding stripped. **No `Buffer`, no Node imports.**
- `verifyToken` returns `null` in any of these cases:
  - the token is malformed
  - the signature doesn't match (compare in constant time: equal length, XOR over every byte, never early exit)
  - `p` isn't `purpose`
  - `id` isn't a string
  - `exp !== 0 && nowMs / 1000 > exp`

**`src/server/email/resend.ts`**

```ts
import type { ServerEnv } from "../runtime/env.ts";

export interface EmailMessage { to: string; subject: string; html: string; text: string; headers?: Record<string, string> }
export type SendEmail = (message: EmailMessage) => Promise<void>;
export class MissingConfigError extends Error { readonly variable: string; constructor(variable: string) }  // message `missing_config:${variable}`
export class EmailSendError extends Error { readonly status: number; constructor(status: number) }       // message `email_send_failed:${status}`
export function resendSender(env: ServerEnv, fetchFn: typeof fetch): SendEmail;
```

- `resendSender` returns a function.
- Each call first throws `MissingConfigError("RESEND_API_KEY")` or `MissingConfigError("EMAIL_FROM")` if the variable is unset.
- It then sends `POST https://api.resend.com/emails` with these headers:
  - `Authorization: Bearer ${RESEND_API_KEY}`
  - `Content-Type: application/json`
- The JSON body is `{ from: EMAIL_FROM, to: [to], subject, html, text, reply_to?: EMAIL_REPLY_TO, headers? }`. Omit `reply_to` and `headers`
  when unset.
- 10 s timeout via `AbortController`.
- A non-2xx status, or a timeout, throws `EmailSendError` (status `0` for a timeout).
- Never log the API key or the body. On failure, log only `email_send_failed:<status>`.

**`src/server/email/shared.ts`**

```ts
export const EMAIL_FOOTER_COPY = {
  attribution: "Powered by WeatherAPI.com · ZIP data © GeoNames (CC BY 4.0)",
  unsubscribe: "Unsubscribe",
} as const;
export function requirePhysicalAddress(env: ServerEnv): string;   // trimmed value; throws MissingConfigError("PHYSICAL_ADDRESS") when unset/blank
export function requireSiteUrl(env: ServerEnv): string;           // SITE_URL without trailing "/"; throws MissingConfigError("SITE_URL")
export function escapeHtml(text: string): string;                 // & < > " ' → entities
export interface FooterInput { physicalAddress: string; reason: string; includeDataNotes: boolean; unsubscribeUrl?: string }
export function emailFooter(input: FooterInput): { html: string; text: string };
export function unsubscribeHeaders(unsubscribeUrl: string): Record<string, string>;
export function toolUrl(siteUrl: string, params: Record<string, string>): string; // `${siteUrl}/can-i-coat-my-court-today?` + URLSearchParams(params)
export function renderParagraphs(paragraphs: readonly string[]): { html: string; text: string };
```

- **`emailFooter` text**: lines joined by `\n`, in this order:
  1. `SHORT_DISCLAIMER` (only if `includeDataNotes`)
  2. `EMAIL_FOOTER_COPY.attribution` (only if `includeDataNotes`)
  3. `reason`
  4. `physicalAddress`
  5. `Unsubscribe: ${unsubscribeUrl}` (only if `unsubscribeUrl`)

  The text is preceded by a blank line and `--`.
- **`emailFooter` html**: the same lines as escaped `<p>` elements.
  - "WeatherAPI.com" links to `https://www.weatherapi.com/`.
  - "GeoNames" links to `https://www.geonames.org/`.
  - The unsubscribe line is `<a href="…">Unsubscribe</a>`.
  - No inline colors, no images.
- **`unsubscribeHeaders`** returns:
  - `List-Unsubscribe`: `<${url}>, <mailto:${CONTACT_EMAIL}?subject=unsubscribe>`
  - `List-Unsubscribe-Post`: `List-Unsubscribe=One-Click`
- **`renderParagraphs`**: html is each paragraph escaped in `<p>`, except paragraphs that are a bare `http(s)://` URL, which become
  `<p><a href="url">url</a></p>`. Text is the paragraphs joined with `\n\n`.

**`src/server/analytics.ts`**

```ts
export type CaptureProps = Record<string, string | number | boolean | null>;
export type ServerCapture = (event: string, distinctId: string, properties?: CaptureProps) => Promise<void>;
export const noopCapture: ServerCapture;
export function posthogCapture(env: ServerEnv, fetchFn: typeof fetch): ServerCapture;
```

- With `POSTHOG_KEY` or `POSTHOG_HOST` unset, it's a no-op.
- Otherwise it sends `POST ${POSTHOG_HOST without trailing "/"}/i/v0/e/` with JSON
  `{ api_key: POSTHOG_KEY, event, distinct_id, properties }`.
- 2 s timeout. **Never throws, never awaits longer than the timeout**, and logs `capture_failed` on error.

**`src/lib/analytics.ts`** (a stub now; T12 fills it in, and these signatures are frozen)

```ts
export type AnalyticsEvent =
  | "coat_check_zip_submitted" | "coat_check_verdict_shown" | "coat_check_verdict_failed"
  | "alert_signup_submitted" | "feedback_submitted" | "waitlist_cta_clicked";
export type AnalyticsProps = Record<string, string | number | boolean | null>;
export function initAnalytics(): void {}                                   // no-op in T9.5
export function track(event: AnalyticsEvent, props?: AnalyticsProps): void {} // no-op in T9.5
export function getAnalyticsId(): string | undefined { return undefined; }
export function zip3(zip: string): string { return zip.slice(0, 3); }
```

(Name unused parameters with a leading `_`, e.g. `_event`, so `noUnusedParameters` passes.)

**Placeholders:**

```ts
// src/components/coatCheck/AlertSignupForm.tsx
import type { CoatCheckResult } from "../../lib/coatCheck/types";
export interface AlertSignupFormProps { result: CoatCheckResult }
// Placeholder (T9.5). T10 implements the alert signup form here.
const AlertSignupForm = (_props: AlertSignupFormProps) => null;
export default AlertSignupForm;

// src/components/coatCheck/SignupStatusToasts.tsx
// Placeholder (T9.5). T10 shows toasts for ?confirmed=1 / ?unsubscribed=1 / ?confirm_error=1 / ?unsubscribe_error=1 here.
const SignupStatusToasts = () => null;
export default SignupStatusToasts;
```

**Test helpers:**
- `src/test/subscriptionFixtures.ts`: `makeSubscription(overrides?: Partial<Subscription>): Subscription`.
  - Defaults: email `crew@example.com`, zip `60441`, Lockport/IL, lat 41.59, lon −88.05, `America/Chicago`, role `contractor`,
    status `active`, `createdAt 2026-06-01T12:00:00.000Z`.
  - The `id` is computed with a fixed fake hash `"a".repeat(32)`, so it's synchronous.
- `src/test/emailStubs.ts`:
  - `createSendRecorder(): { send: SendEmail; sent: EmailMessage[]; failNext(status: number): void }`
  - `createCaptureRecorder(): { capture: ServerCapture; calls: { event: string; distinctId: string; properties?: CaptureProps }[] }`
- `src/test/copyLint.ts`:
  - `export const COPY_LINT = /—|!|\b(seamless\w*|leverag\w*|unlock\w*|unleash\w*|elevat\w*|streamlin\w*|game-?changer|delv\w*|robust|empower\w*|supercharg\w*|revolutioni[sz]\w*|cutting-edge|hassle-free|effortless\w*|utiliz\w*|solutions?|insights?|journey|landscape|navigat\w*|genuinely|truly|honestly|absolutely)\b|whether you're|in today's|it's not just|not only .* but also|here's how|let's dive|hope this (email )?finds you|just checking in|circling back/i;`
    (copied from `docs/copy-style-guide.md` §8.4)
  - `export function collectStrings(value: unknown, sample = "60441"): string[]`: walks objects and arrays. It calls functions with
    `sample` for every parameter (`fn(...Array(fn.length).fill(sample))`) and collects the returned strings.

### 5. Steps

0. Create the worktree (section C) on `task/T9.5-scaffold` from `master`. Run `cd poc` then `pnpm install --frozen-lockfile`. Run
   `pnpm test` and note the baseline (expect 160 passed).
1. Run `pnpm add posthog-js@1` and record the exact version it resolved.
2. In `.env.example`, change `ALERTS_DRY_RUN=` to `ALERTS_DRY_RUN=true`. Put this comment line above it:
   `# Alerts send nothing unless this is exactly "false".`
3. Create the five server modules exactly as in §4, each with its test file.
4. Create `src/lib/analytics.ts` (stub) and the two placeholders.
5. In `src/App.tsx`:
   - add `import { useEffect } from "react";` and `import { initAnalytics } from "./lib/analytics";`
   - inside `App`, add `useEffect(() => { initAnalytics(); }, []);`
   - change nothing else.
6. In `src/pages/CoatCheck.tsx`:
   - add the 2 imports (`AlertSignupForm`, `SignupStatusToasts`) in import-order position
   - add `<SignupStatusToasts /> {/* T9.5 mount: do not edit */}` directly after `<NavBar />`
   - inside the non-degraded fragment, add `<AlertSignupForm result={result} /> {/* T9.5 mount: do not edit */}` between
     `<FeedbackControl … />` and `<Disclaimer … />`
   - change nothing else.
7. Create the three test helpers.
8. Commit as you go, following §5a exactly: one commit per row, each one green before the next. Finish with COMMIT RULES 6 (autosquash
   + `rebase --exec`), then report. The parent session fast-forwards `master` to your branch; you never touch `master`.

### 5a. Planned commit sequence

Your branch ends with exactly these commits, oldest first. Each one is green on its own (COMMIT RULES 2).

| # | Commit message (summary line) | Files in this commit |
| --- | --- | --- |
| 1 | `build(deps): add posthog-js for client analytics` | `package.json`, `pnpm-lock.yaml` |
| 2 | `chore(config): default ALERTS_DRY_RUN to true in env example` | `.env.example` |
| 3 | `feat(signup): add subscription store` | `src/server/store/subscriptions.ts` + `.test.ts`, `src/test/subscriptionFixtures.ts` |
| 4 | `feat(signup): add HMAC tokens for signup links` | `src/server/security/tokens.ts` + `.test.ts` |
| 5 | `feat(email): add fail-closed Resend sender` | `src/server/email/resend.ts` + `.test.ts` |
| 6 | `feat(email): add shared email footer helpers` | `src/server/email/shared.ts` + `.test.ts`, `src/test/copyLint.ts` |
| 7 | `feat(analytics): add server-side PostHog capture` | `src/server/analytics.ts` + `.test.ts` |
| 8 | `test(email): add recorder stubs for email tests` | `src/test/emailStubs.ts` |
| 9 | `feat(analytics): add no-op client analytics API` | `src/lib/analytics.ts` |
| 10 | `chore(app): initialize analytics on startup` | `src/App.tsx` |
| 11 | `feat(signup): add placeholder signup components` | `src/components/coatCheck/AlertSignupForm.tsx`, `SignupStatusToasts.tsx` |
| 12 | `chore(coat-check): mount signup placeholders on tool page` | `src/pages/CoatCheck.tsx` |

### 6. Tests (all `// @vitest-environment node` except where noted)

- **`subscriptions.test.ts`:**
  - `normalizeEmail` trims and lowercases.
  - `emailHash` is 32 lowercase hex, and the same for `" A@B.com "` and `"a@b.com"`.
  - `subscriptionKey(subscriptionId(h, "60441")) === "sub/" + h + "/60441"`.
  - put then get round-trips.
  - `getSubscription` of a missing id → null.
  - `listSubscriptions` returns 3 stored records sorted by `createdAt`, ignoring a non-`sub/` key.
  - `listSubscriptionsForEmail` returns only that hash's records.
- **`tokens.test.ts`:**
  - round-trip: `verifyToken(await signToken(p, s), p.p, s, now)` deep-equals `p`.
  - a tampered payload character → null.
  - a tampered signature → null.
  - the wrong secret → null.
  - the wrong purpose → null.
  - an expired `exp` → null.
  - `exp: 0` is valid far in the future.
  - garbage `"abc"` → null.
  - the token contains only `[A-Za-z0-9_.-]`.
- **`resend.test.ts`:**
  - Posts to `https://api.resend.com/emails` with the bearer header and the body fields listed in §4.
  - `reply_to` is present only when `EMAIL_REPLY_TO` is set.
  - A missing `RESEND_API_KEY` throws `MissingConfigError` with `variable === "RESEND_API_KEY"`, and `fetch` isn't called.
  - The same for `EMAIL_FROM`.
  - A 422 throws `EmailSendError` with status 422.
  - The API key never appears in any `console.error` call (spy).
- **`shared.test.ts`:**
  - `requirePhysicalAddress` throws on `undefined` and on `"  "`, and returns the trimmed value.
  - `requireSiteUrl` strips one trailing slash.
  - `escapeHtml` escapes all 5 characters.
  - The footer with `includeDataNotes: true` contains `SHORT_DISCLAIMER`, the attribution, the reason, the address and
    `Unsubscribe: <url>`, in that order.
  - With `includeDataNotes: false`, it has neither the disclaimer nor the attribution.
  - The html footer escapes `<script>` in the address.
  - `unsubscribeHeaders` matches exactly.
  - `toolUrl("https://x.test", { zip: "60441", utm_source: "alert" })` equals
    `https://x.test/can-i-coat-my-court-today?zip=60441&utm_source=alert`.
  - `renderParagraphs` turns a bare URL into a link.
  - `collectStrings(EMAIL_FOOTER_COPY)` has no `COPY_LINT` match.
- **`analytics.test.ts`** (server):
  - No key → `fetch` not called.
  - With key and host `https://us.i.posthog.com/` → posts to `https://us.i.posthog.com/i/v0/e/` with `api_key`, `event`,
    `distinct_id`, `properties`.
  - A rejecting fetch resolves without throwing.
  - A fetch that never resolves returns within 2.5 s (use fake timers).

### 7. Acceptance

| Command / check | Expected |
| --- | --- |
| `pnpm verify` | Exit 0 |
| `pnpm test` | All pass. Count = 160 + your new tests (report the number). |
| `git diff master --stat` | Only §3 files |
| `git diff master -- src/pages/CoatCheck.tsx` | Exactly 2 import lines + 2 mount lines added |
| `git diff master -- src/App.tsx` | Only the `useEffect`/`initAnalytics` lines |
| `grep -rn "process.env" src/server --include=*.ts` | Only `src/server/runtime/env.ts` |

**NOT done looks like:** any interface named differently from §4; a placeholder that renders something; `posthog-js` imported anywhere
(T12 does that); a new env var; any change to `env.ts`.

### 8. STOP-AND-ASK triggers

- `pnpm add` fails or wants to change other dependencies →
  "STOP T9.5: `pnpm add posthog-js@1` failed or changed other packages: <output summary>. Nothing committed for step 1. Proceed without
  posthog-js (T12 then adds it), or retry?"
- Resend's API docs (only if you read them) name the body fields differently from `from, to, subject, html, text, reply_to, headers` →
  "STOP T9.5: Resend's send-email fields differ from the brief: <diff>. Which should the sender use?"
- Anything requires editing a forbidden file → "STOP T9.5: step <n> needs <file>, which my brief forbids, because <reason>. Approve the
  edit or tell me another way."
- The baseline isn't 160 passing tests on `master` → "STOP T9.5: master baseline is <result>, not 160 passing. Should I start anyway?"

### 9. Copy rules

The only strings here are `EMAIL_FOOTER_COPY` (verbatim as given) and the reused `SHORT_DISCLAIMER`. The footer must carry the
unsubscribe link (when given), the postal address from `PHYSICAL_ADDRESS` passed in by the caller, and both attributions. Never
hardcode an address. In tests, use `"Test Co · PO Box 1, Town, ST 00000"`.

> **GLOBAL RULES (identical in every brief)**
>
> 1. **Secrets.** Never print, log, echo, copy, commit or paste the value of any secret: `WEATHERAPI_KEY`, `RESEND_API_KEY`,
>    `TOKEN_SECRET`, `ADMIN_TOKEN`, `POSTHOG_KEY`. Treat `PHYSICAL_ADDRESS` the same way: the real address is never written into code,
>    docs, tests, fixtures or commits. Never open, read, copy or edit `.env`. It isn't in your worktree; don't copy it there. Tests use
>    made-up values such as `"test-secret"` and `"Test Co · PO Box 1, Town, ST 00000"`.
> 2. **No outside effects.** No deploys and no `netlify deploy`, `netlify link` or `netlify env:*`. No account sign-ups. No creating
>    API keys. No spending. No sending email or SMS. No live calls to WeatherAPI, Resend or PostHog. Tests stub `fetch`. If a step seems
>    to need any of these, STOP-AND-ASK.
> 3. **Dry-run defaults.** Alerts are in dry-run unless `ALERTS_DRY_RUN` is exactly `"false"`. Any code path that sends email fails
>    closed: a missing `RESEND_API_KEY`, `EMAIL_FROM`, `PHYSICAL_ADDRESS`, `TOKEN_SECRET` or `SITE_URL` means no send, a log line, and a
>    clean error response. Never default these to real values.
> 4. **Weather key.** `WEATHERAPI_KEY` belongs to this web tool only. WeatherAPI's terms allow one key per online or mobile
>    application/service. Never wire it into the outreach scripts, the mobile app or anything else. Never make live weather calls; use
>    `src/test/weatherFixtures.ts`.
> 5. **Git.** Work only in your own worktree on your own branch `task/<ID>-<slug>`. Commits are wanted: make them on that branch,
>    following the COMMIT RULES below. Never commit to, merge into, rebase or reset `master`. Never push. Never force anything
>    (`--force`, `-f`, `reset --hard`). Never delete other branches or worktrees. Leave the repo-root files (`README.md`,
>    `CONTRIBUTING.md`, `PROJECT_SUMMARY.md`) and `kmp-app/` alone.
> 6. **Scope.** Touch only the files your brief allows. Anything else, including "small fixes", goes in your report as a follow-up.
>    Only T9.5 adds dependencies. Don't edit `package.json`, `pnpm-lock.yaml`, `netlify.toml`, `tsconfig*.json`, `.gitignore`,
>    `.env.example` or `src/server/runtime/env.ts` unless your brief owns them.
> 7. **Conventions.** Follow `poc/CLAUDE.md`: no raw hex outside `src/theme/tokens.ts`, reuse the styled primitives, strict TS, and the
>    import order. Server test files start with `// @vitest-environment node`. Server code imports siblings with `.ts` extensions, like
>    the existing files. Only entry files go in `netlify/functions/`, because every file there deploys as a function.
> 8. **Copy.** Every string a visitor or email reader sees follows `poc/docs/copy-style-guide.md`: no em dashes, no exclamation marks,
>    sentence case, the length limits in §3, `50°F`, `10 AM to 3 PM`. Legal text stays verbatim: `WEATHERAPI_DISCLAIMER`,
>    "Powered by WeatherAPI.com", "ZIP data © GeoNames (CC BY 4.0)", the unsubscribe link, and the postal address read from
>    `PHYSICAL_ADDRESS` at send time. Never hardcode an address.
> 9. **Done means** `pnpm verify` and `pnpm test` pass in `poc/` at every commit and at the tip, your brief's extra checks pass, your
>    history matches your planned commit sequence, and you return the final report.
>    If you can't get there, return the report with what's missing. Never claim done.
> 10. **Stop and ask.** When a STOP-AND-ASK trigger fires, stop working, commit nothing more, and send the exact wording from your brief,
>     filled in.

> **COMMIT RULES (identical in every brief)**
>
> 1. **One logical change per commit.** A commit does one thing, and its summary says it in one line without "and". Never mix a
>    feature with a refactor, formatting, a dependency change or docs.
> 2. **Every commit is green.** `pnpm verify` and `pnpm test` pass at every commit, so reverting or bisecting any single commit is safe.
>    Tests go in the same commit as the code they cover, never later.
> 3. **Order.** Types and interfaces first, then implementation, then wiring (function entry files), then UI, then copy-only changes.
>    No commit depends on a later one. Copy strings that a commit's code imports go in that same commit.
> 4. **Message format.** Conventional Commits: `type(scope): imperative summary`, at most 72 characters, no trailing period.
>    - Types: `feat`, `fix`, `test`, `docs`, `refactor`, `chore`, `build`.
>    - Scope is the area, e.g. `signup`, `alerts`, `analytics`, `admin`, `email`, `privacy`, `config`, `deps`, `app`, `types`,
>      `copy`, `coat-check`, `handoff`, `launch`, `landing`.
>    - Add a body wrapped at about 72 characters when the why isn't obvious.
>    - End every message with this trailer line, after a blank line:
>      `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`
> 5. **Stage deliberately.** Use `git add <explicit paths>` or `git add -p`. Never `git add -A` or `git add .`. Review
>    `git diff --cached` before each commit. Never commit `.env`, keys, tokens, an address literal, build output (`dist/`,
>    `dist-ssr/`, `.netlify/`, `.cache/`) or files outside your brief.
> 6. **No leftovers.** No WIP, "fix typo" or "address review" commits may remain. Fold each fixup into the commit it belongs to with
>    `git commit --fixup <sha>`. Then, on your task branch only and before reporting, run (Git Bash):
>    `base=$(git merge-base master HEAD)`, then `GIT_SEQUENCE_EDITOR=: git rebase -i --autosquash "$base"`, then prove every commit is
>    green with `git rebase --exec "pnpm verify && pnpm test" "$base"`. Never amend, rebase or rewrite a commit that isn't on your own
>    task branch. Never push, never force-push, never merge into `master`. The user or the parent session merges task branches.
> 7. **One branch and worktree per task** (`task/<ID>-<slug>`, section C). Your final report pastes `git log --oneline master..HEAD`
>    and confirms `pnpm verify` and `pnpm test` were green at the tip. (This repo's default branch is `master`; there is no `main`.)
> 8. **Shared files get their own tiny commit.** An edit to a shared file from the conflict map (section B), e.g. `package.json`,
>    `.env.example`, `src/App.tsx`, `src/pages/CoatCheck.tsx` or `src/constants/coatCheckCopy.ts`, goes in its own small commit,
>    e.g. `chore(config): default ALERTS_DRY_RUN to true`, so merge conflicts stay trivial.
> 9. **Match the plan.** Your branch ends with exactly the commits in your brief's "Planned commit sequence", in that order, with those
>    messages. If you can't, say why in the report's Deviations line.

### 10. Final report template

```text
## T9.5 report
- Branch / worktree / last commit: task/T9.5-scaffold / C:\Users\griff\code\SurfacePlanner-wt\T9.5 / <sha>
- Status: DONE | PARTIAL | STOPPED (<reason>)
- Commits (`git log --oneline master..HEAD`, oldest last): <paste>
- Green: tip `pnpm verify` <ok|fail> · tip `pnpm test` <ok|fail, N passed> · every commit via `rebase --exec` <ok|fail>
- Matches the planned commit sequence: yes | no (<which and why>)
- posthog-js version resolved: <x.y.z>
- Files created: …
- Files edited: …
- Tests: pnpm test → <N> passed (baseline 160; new: <list of test names>) · pnpm verify → <green|red>
- Task checks: <each §7 row with its result>
- Deviations from this brief (and why): none | …
- Interface changes others must know about: none | …
- User must do: …
- Follow-ups noticed (not done): …
```

---

<a id="t10-alert-signup-subscribe-confirm-unsubscribe"></a>

## T10: Alert signup (subscribe, confirm, unsubscribe)

### 1. ID, title, goal

**T10 · Alert signup.** Visitors can ask to be emailed when their ZIP looks workable. Double opt-in through Resend, one-click
unsubscribe, and a lead notification on confirm.

### 2. Depends on / blocks

- Depends on: **T9.5 merged** (branch from `master` after the merge).
- Blocks: T15. Runs in parallel with T11, T12, T13, T14 and T16.

### 3. Allowed files

**Create:**
- `src/constants/signupCopy.ts`
- `src/lib/coatCheck/signupTypes.ts`
- `src/api/signupApi.ts` (+ `signupApi.test.ts`)
- `src/server/email/signupTemplates.ts` (+ `.test.ts`)
- `src/server/handlers/subscribe.ts` (+ `.test.ts`)
- `src/server/handlers/confirm.ts` (+ `.test.ts`)
- `src/server/handlers/unsubscribe.ts` (+ `.test.ts`)
- `netlify/functions/subscribe.ts`, `netlify/functions/confirm.ts`, `netlify/functions/unsubscribe.ts`
- `src/components/coatCheck/AlertSignupForm.test.tsx`, `src/components/coatCheck/SignupStatusToasts.test.tsx`

**Edit (owned after T9.5):** `src/components/coatCheck/AlertSignupForm.tsx`, `src/components/coatCheck/SignupStatusToasts.tsx`

**FORBIDDEN:** everything else, including:
- `src/pages/CoatCheck.tsx` (the mount lines already exist)
- `src/pages/Landing*`, `src/components/WaitlistForm*`, `src/constants/emailjs.ts`
- `src/constants/coatCheckCopy.ts`, `src/lib/coatCheck/types.ts`
- `src/server/store/*`, `src/server/security/*`, `src/server/email/resend.ts`, `src/server/email/shared.ts`, `src/server/analytics.ts`,
  `src/lib/analytics.ts`, `src/server/runtime/env.ts`
- `package.json`, `netlify.toml`, `.env*`, `docs/plan-*.md`, `kmp-app/`

### 4. Exact interfaces

**Uses (from T9.5 and earlier; import, don't change):**
- `Subscription`, `SignupRole`, `SignupUtm`, `SUBSCRIPTIONS_STORE`, `normalizeEmail`, `emailHash`, `subscriptionId`,
  `getSubscription`, `putSubscription`, `listSubscriptionsForEmail` (`src/server/store/subscriptions.ts`)
- `signToken`, `verifyToken`, `CONFIRM_TOKEN_TTL_S` (`security/tokens.ts`)
- `SendEmail`, `resendSender`, `MissingConfigError`, `EmailSendError` (`email/resend.ts`)
- `requirePhysicalAddress`, `requireSiteUrl`, `emailFooter`, `renderParagraphs`, `toolUrl` (`email/shared.ts`)
- `ServerCapture`, `posthogCapture` (`server/analytics.ts`)
- `track`, `getAnalyticsId`, `zip3` (`src/lib/analytics.ts`)
- `getCoatCheck(zip, { weather, now })` (`src/server/coatCheck/getCoatCheck.ts`)
- `selectProvider(env, fetch)` (`weather/provider.ts`)
- `lookupZip(zip)` (`zip/lookupZip.ts`)
- `json`, `redirect`, `CACHE` (`http.ts`)
- `readEnv`, `ServerEnv` (`runtime/env.ts`)
- `blobsStore` (`store/kv.ts`)
- `emailRegex` (`src/constants/validation.ts`)
- `CoatCheckResult`, `CoatCheckError` (`src/lib/coatCheck/types.ts`)
- `DarkInput`, `AccentButton`, `SurfaceCard` (`src/styles/ComponentStyles.tsx`)

**`src/lib/coatCheck/signupTypes.ts`** (shared client/server):

```ts
import type { SignupRole, SignupUtm } from "../../server/store/subscriptions.ts"; // type-only import is fine for the client bundle
export interface SubscribeRequest {
  email: string; zip: string; role: SignupRole;
  company?: string; website?: string /* honeypot, must be empty */; posthogId?: string; utm?: SignupUtm;
}
export type SubscribeErrorCode =
  | "invalid_signup" | "weather_unavailable" | "email_unavailable" | "unavailable" | "rate_limited" | "network";
export type SubscribeResult = { ok: true } | { error: SubscribeErrorCode };
```

**`POST /api/subscribe`** (`netlify/functions/subscribe.ts`):
- Config: `path: "/api/subscribe"`, `method: ["POST"]`, `rateLimit: { windowLimit: 5, windowSize: 60, aggregateBy: ["ip", "domain"] }`.
  This is the second of the two Free-plan rules; verdict holds the first.
- Handler: `handleSubscribe(req: Request, deps: SignupDeps): Promise<Response>`, where:

```ts
export interface SignupDeps {
  store: KvStore; env: ServerEnv; now: () => Date;
  getCoatCheck: (zip: string) => Promise<CoatCheckResult | CoatCheckError>;
  sendEmail: SendEmail; capture: ServerCapture;
}
```

All responses carry `CACHE.noStore`.

| Case | Status | Body |
| --- | --- | --- |
| Not POST | 405 | `{ error: "method_not_allowed" }`, `Allow: POST` |
| Body > 4,000 chars, bad JSON, or fails validation | 400 | `{ error: "invalid_signup" }` |
| Honeypot `website` non-empty (after trim) | **202** | `{ ok: true }` (nothing stored, nothing sent) |
| `TOKEN_SECRET` or `SITE_URL` unset | 503 | `{ error: "unavailable" }` (log `subscribe: missing_config`) |
| `getCoatCheck` returns an error or `degraded: true` | 503 | `{ error: "weather_unavailable" }` |
| Already 3 records for this email hash and none is this ZIP | **202** | `{ ok: true }` (nothing stored) |
| Existing record `active` | **202** | `{ ok: true }` (no change, no email) |
| New, `pending` or `unsubscribed` → upsert as `pending`, then send the confirm email | 202 | `{ ok: true }` |
| Confirm email fails (`MissingConfigError` or `EmailSendError`) | 503 | `{ error: "email_unavailable" }` (the record stays `pending`; log `subscribe: email_unavailable:<variable or status>`) |

Validation:
- `email`: a string ≤ 254 chars matching `emailRegex`.
- `zip`: `lookupZip(zip) !== null`.
- `role` ∈ `contractor | facility | other`.
- `company`: optional string, trimmed, ≤ 120 chars (drop it if empty).
- `posthogId`: optional string ≤ 200.
- `utm`: optional object with only the keys `source|medium|campaign|content|term`, each a string ≤ 100. Drop unknown keys, and drop
  values that are empty after trim.

Upsert:
- New record: `id = subscriptionId(await emailHash(email), zip)`, `email = normalizeEmail(email)`, place fields from `lookupZip`,
  `timezone = result.timezone`, `status: "pending"`, `createdAt = now`, plus `role`, `company`, `posthogId`, `utm`.
- Existing `pending` or `unsubscribed` record: keep `createdAt`, refresh `role/company/posthogId/utm`, set `status: "pending"`, and
  delete `unsubscribedAt`.

**`GET /api/confirm?token=…`** (`netlify/functions/confirm.ts`, `path: "/api/confirm"`, `method: ["GET"]`, no rateLimit):
- `handleConfirm(req, deps: SignupDeps)`.

| Case | Response |
| --- | --- |
| `TOKEN_SECRET` unset, token invalid or expired, or record missing | `302 Location: /can-i-coat-my-court-today?confirm_error=1` |
| Record already `active` | `302 Location: /can-i-coat-my-court-today?zip=<zip>&confirmed=1` (no notification, no capture) |
| Otherwise: set `active`, `confirmedAt = now`, delete `unsubscribedAt`, save; send the lead notification (failure → log only); capture `alert_signup_confirmed` | `302 Location: /can-i-coat-my-court-today?zip=<zip>&confirmed=1` |

- The capture call is `capture("alert_signup_confirmed", sub.posthogId ?? sub.id.split("/")[0], { role, zip3: zip.slice(0, 3) })`.
- The lead notification goes to `LEAD_NOTIFY_TO`. If that's unset, log `confirm: missing_lead_notify_to` and skip it.

**`GET` / `POST /api/unsubscribe?token=…`** (`netlify/functions/unsubscribe.ts`, `path: "/api/unsubscribe"`, `method: ["GET", "POST"]`):
- `handleUnsubscribe(req, deps: Pick<SignupDeps, "store" | "env" | "now">)`.
- **Valid unsub token and record found:** set `unsubscribed` and set `unsubscribedAt` if it was unset (idempotent). Then:
  - GET → `302 /can-i-coat-my-court-today?zip=<zip>&unsubscribed=1`
  - POST (RFC 8058 one-click, body `List-Unsubscribe=One-Click`, which is ignored) → `200 { ok: true }`
- **Invalid token, missing record, or `TOKEN_SECRET` unset:**
  - GET → `302 /can-i-coat-my-court-today?unsubscribe_error=1`
  - POST → `400 { error: "invalid_token" }`

**Function wiring** (entry files only, each like `netlify/functions/feedback.ts`):

```ts
const env = readEnv();
handleSubscribe(req, {
  store: blobsStore(SUBSCRIPTIONS_STORE), env, now: () => new Date(),
  getCoatCheck: (zip) => getCoatCheck(zip, { weather: selectProvider(env, fetch), now: () => new Date() }),
  sendEmail: resendSender(env, fetch), capture: posthogCapture(env, fetch),
});
```

**`src/server/email/signupTemplates.ts`:**

```ts
export function confirmEmail(input: { sub: Subscription; confirmUrl: string; physicalAddress: string }): { subject: string; html: string; text: string };
export function leadNotification(input: { sub: Subscription }): { subject: string; html: string; text: string };
export function confirmUrl(siteUrl: string, token: string): string;   // `${siteUrl}/api/confirm?token=${encodeURIComponent(token)}`
```

- `confirmEmail`:
  - Body is `renderParagraphs([CONFIRM_EMAIL.intro(place, zip), confirmUrl, CONFIRM_EMAIL.ignore])`.
  - Then `emailFooter({ physicalAddress, reason: CONFIRM_EMAIL.reason, includeDataNotes: false })`, with no unsubscribe link (not
    subscribed yet).
  - `place` is `${sub.placeName}, ${sub.stateCode}`.
  - The caller gets `physicalAddress` from `requirePhysicalAddress(env)`. If it throws, there's no send → `503 email_unavailable`.
- `leadNotification` is internal: plain `key: value` lines (email, role, company, zip, place, utm source/medium/campaign/content/term,
  confirmedAt). It has no footer and no address. Its subject is `LEAD_EMAIL.subject(roleLabel, zip)`.
- The confirm token is `signToken({ p: "confirm", id, exp: nowS + CONFIRM_TOKEN_TTL_S }, TOKEN_SECRET)`.
- The unsubscribe token (T11 builds the link) is `{ p: "unsub", id, exp: 0 }`. Nothing in T10 sends it.

**Client:**
- `src/api/signupApi.ts`: `subscribe(body: SubscribeRequest): Promise<SubscribeResult>`. It calls
  `fetch("/api/subscribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })`, like
  `sendFeedback` in `src/api/coatCheckApi.ts`, and never throws:
  - 202 → `{ ok: true }`
  - 400/503 with a known code → that code
  - 429 → `rate_limited`
  - anything else or a throw → `network`
- `AlertSignupForm` (`{ result: CoatCheckResult }`):
  - Fields: email (`DarkInput`, `type="email"`); role as a radio group of 3; company `DarkInput`, shown only when role is
    `contractor`; a hidden honeypot `<input name="website" tabIndex={-1} autoComplete="off" aria-hidden>` positioned off-screen with
    `sx`; the consent line with a link to `/privacy`; submit `AccentButton`.
  - It collects `utm` from `window.location.search` (`utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term` → keys
    without the `utm_` prefix) and `posthogId = getAnalyticsId()`.
  - On submit it calls `track("alert_signup_submitted", { role, zip3: zip3(result.zip) })`, then `subscribe(...)`.
  - On success it replaces the form with `SIGNUP_FORM.success`. On error it shows the `SIGNUP_ERRORS` message for the code.
  - Disabled while sending. One signup per ZIP per page session (local state keyed by `result.zip`).
- `SignupStatusToasts`:
  - On mount, reads `confirmed`, `unsubscribed`, `confirm_error` and `unsubscribe_error` from `window.location.search`.
  - Shows one toast with `react-toastify`: `toast.success` for confirmed and unsubscribed, `toast.error` for the error flags.
  - Then removes those params with `history.replaceState`, keeping `zip` and the hash.
  - Uses a ref guard so StrictMode shows it once.

### 5. Steps

0. Create the worktree on `task/T10-signup` from `master` **after T9.5 is merged**. Run `pnpm install --frozen-lockfile`, then
   `pnpm test` for the baseline.
1. Write `src/constants/signupCopy.ts` with exactly the §9 strings.
2. Write `signupTypes.ts`, then `signupTemplates.ts` + tests.
3. Write the three handlers + tests (TDD: tests first).
4. Write the three function entry files.
5. Write `signupApi.ts`, then replace the two placeholders + their tests.
6. Run the §7 greps. Commit as you go following §5a, then finish with COMMIT RULES 6.

### 5a. Planned commit sequence

Your branch ends with exactly these commits, oldest first. Each one is green on its own (COMMIT RULES 2).

| # | Commit message (summary line) | Files in this commit |
| --- | --- | --- |
| 1 | `feat(signup): add subscribe request types` | `src/lib/coatCheck/signupTypes.ts` |
| 2 | `feat(email): add signup email templates` | `src/server/email/signupTemplates.ts` + `.test.ts`, `src/constants/signupCopy.ts` (`CONFIRM_EMAIL`, `LEAD_EMAIL` only) |
| 3 | `feat(signup): add subscribe handler` | `src/server/handlers/subscribe.ts` + `.test.ts` |
| 4 | `feat(signup): add confirm handler` | `src/server/handlers/confirm.ts` + `.test.ts` |
| 5 | `feat(signup): add unsubscribe handler` | `src/server/handlers/unsubscribe.ts` + `.test.ts` |
| 6 | `feat(signup): expose signup endpoints as functions` | `netlify/functions/subscribe.ts`, `confirm.ts`, `unsubscribe.ts` |
| 7 | `feat(signup): add subscribe API client` | `src/api/signupApi.ts` + `signupApi.test.ts` |
| 8 | `feat(signup): add alert signup form` | `AlertSignupForm.tsx` + `.test.tsx`, `signupCopy.ts` (adds `SIGNUP_FORM`, `SIGNUP_ERRORS`) |
| 9 | `feat(signup): show signup status toasts` | `SignupStatusToasts.tsx` + `.test.tsx`, `signupCopy.ts` (adds `SIGNUP_TOASTS`) |

### 6. Tests

Fixtures:
- Stores: `createMemoryKv()`.
- Sending: `createSendRecorder()`; capture: `createCaptureRecorder()`.
- `getCoatCheck` stub: `async () => makeResult()` from `src/test/cannedResult.ts`, or `makeResult({ degraded: true })`.
- Clock: fixed `2026-06-10T16:00:00.000Z`.
- Env:
  `{ TOKEN_SECRET: "test-secret", SITE_URL: "https://surfaceplanner.test", RESEND_API_KEY: "re_test", EMAIL_FROM: "SurfacePlanner <alerts@surfaceplanner.test>", PHYSICAL_ADDRESS: "Test Co · PO Box 1, Town, ST 00000", LEAD_NOTIFY_TO: "leads@surfaceplanner.test" }`

**`subscribe.test.ts`:**
1. `valid signup stores a pending record and sends one confirm email`. The record matches the `Subscription` shape:
   `timezone === "America/Chicago"`, `email` lowercased. Exactly 1 email, to the subscriber, whose text contains
   `https://surfaceplanner.test/api/confirm?token=` and the test address.
2. `honeypot returns 202 and stores nothing`.
3. `invalid email, unknown zip, bad role, unknown utm key value too long → 400 invalid_signup` (one `it.each`).
4. `missing TOKEN_SECRET → 503 unavailable`, and `missing SITE_URL → 503 unavailable`.
5. `degraded weather → 503 weather_unavailable and nothing stored`.
6. `duplicate email+zip keeps one record`.
7. `a 4th ZIP for the same email is not stored (202)`.
8. `active record → 202, no email, record unchanged`.
9. `unsubscribed record re-subscribes as pending and resends confirm`.
10. `missing PHYSICAL_ADDRESS → 503 email_unavailable, record stays pending, no email`.
11. `Resend failure → 503 email_unavailable, record stays pending`.
12. `405 on GET`.
13. `body over 4,000 chars → 400`.

**`confirm.test.ts`:**
1. `valid token activates, notifies once, captures once, redirects with confirmed=1`.
2. `expired token → confirm_error redirect, record unchanged`.
3. `tampered token → confirm_error`.
4. `unsub token used on confirm → confirm_error`.
5. `already active → confirmed redirect, no notification`.
6. `lead notification failure still activates and redirects`.
7. `missing LEAD_NOTIFY_TO → activates, no notification`.

**`unsubscribe.test.ts`:**
1. `GET valid → unsubscribed + 302 with unsubscribed=1`.
2. `POST valid → 200`.
3. `idempotent: second call keeps the first unsubscribedAt`.
4. `GET invalid → 302 unsubscribe_error=1`.
5. `POST invalid → 400`.
6. `confirm token rejected`.

**`signupTemplates.test.ts`:**
- The confirm subject is ≤ 45 chars for a 5-digit ZIP.
- The confirm body before the footer is ≤ 60 words.
- It contains the confirm URL as a link.
- The footer contains the address and no unsubscribe line.
- `[CONFIRM_EMAIL, LEAD_EMAIL].flatMap((v) => collectStrings(v))` has no `COPY_LINT` match. Each later commit lints the copy it adds:
  the form test lints `SIGNUP_FORM` and `SIGNUP_ERRORS`, and the toasts test lints `SIGNUP_TOASTS` (COMMIT RULES 2).
- No string contains a digit sequence that looks like a street address (`/\d+ [A-Z][a-z]+ (St|Ave|Rd|Blvd)/`).

**`signupApi.test.ts`** (jsdom; `vi.stubGlobal("fetch", …)`):
- 202 → `{ ok: true }`.
- 400 `{ error: "invalid_signup" }` → that code.
- 503 `{ error: "email_unavailable" }` → that code.
- 429 → `rate_limited`.
- 500 → `network`.
- A rejected fetch → `network`.
- The request is a `POST` to `/api/subscribe` with a JSON body.

**`AlertSignupForm.test.tsx`** (jsdom; mock `fetch`; `vi.mock("../../lib/analytics")`):
- Renders the heading with the ZIP.
- Company shows only for the contractor role.
- Submitting posts `utm` parsed from `?utm_source=outreach&utm_campaign=sp_outreach_w1`.
- 202 → success text.
- 503 `weather_unavailable` → its error text.
- `track` called with `alert_signup_submitted`.

**`SignupStatusToasts.test.tsx`** (`vi.mock("react-toastify")`):
- `?zip=60441&confirmed=1` → `toast.success` with `"You're in. Alerts for 60441 are on."`, and the URL afterwards is
  `?zip=60441`.
- `?confirm_error=1` → `toast.error`.
- No flags → no toast.

### 7. Acceptance

| Command / check | Expected |
| --- | --- |
| `pnpm verify` | Exit 0 |
| `pnpm test` | All pass. Count = baseline + your new tests. |
| `git diff master --stat` | Only §3 files |
| Address-literal grep (command below) | No matches |
| `git grep -n "process.env" -- src netlify` | Only `src/server/runtime/env.ts` |
| `git grep -n "@emailjs" -- src/server src/components/coatCheck` | No matches |

Address-literal grep, run in `poc/`:

```bash
git grep -n -e "PO Box" -e "Ave," -e "Street" -- src ':!src/**/*.test.*' ':!src/test/*'
```

**NOT done looks like:**
- an email path that sends without `PHYSICAL_ADDRESS`
- a 500 for any expected failure
- `CoatCheck.tsx` edited
- a third `rateLimit` rule
- a live call to Resend
- `Subscription` re-declared instead of imported
- copy that differs from §9

### 8. STOP-AND-ASK triggers

- A needed export from T9.5 is missing or differs from this brief → "STOP T10: T9.5's `<export>` is <actual>, my brief expects <expected>.
  I haven't worked around it. Fix T9.5, or should I adapt?"
- You think a third rate-limit rule or a new env var is needed → "STOP T10: I need <rule/var> because <reason>. The brief allows only 2
  Free-plan rules and no new env vars. Approve?"
- Anything requires editing `src/pages/CoatCheck.tsx` or another forbidden file → "STOP T10: <file> must change because <reason>.
  Approve or advise."
- Resend's send-email fields don't match `resendSender` (only if you read Resend's docs) → "STOP T10: Resend's API differs from
  `resendSender`: <diff>."

### 9. Copy rules (exact strings for `src/constants/signupCopy.ts`)

```ts
export const SIGNUP_FORM = {
  heading: (zip: string) => `Email me when ${zip} looks workable`,
  emailLabel: "Email",
  emailPlaceholder: "you@company.com",
  roleLabel: "I'm",
  roles: { contractor: "A surfacing contractor", facility: "A court or facility manager", other: "Something else" },
  companyLabel: "Company (optional)",
  button: "Notify me",
  sending: "Sending",
  consent: (zip: string) =>
    `We'll email you when ${zip} looks workable, at most once a day. Now and then we'll write about SurfacePlanner too. Unsubscribe anytime.`,
  privacyLink: "Privacy",
  success: "Check your inbox to confirm.",
} as const;
export const SIGNUP_ERRORS = {
  invalid_signup: "Enter an email like you@company.com.",
  weather_unavailable: "We couldn't check this ZIP just now. Try again in a minute.",
  rate_limited: "Too many tries. Wait a minute and try again.",
  email_unavailable: "Signups aren't working right now. Try again later.",
  unavailable: "Signups aren't working right now. Try again later.",
  network: "Couldn't reach us. Check your connection and try again.",
} as const;
export const SIGNUP_TOASTS = {
  confirmed: (zip: string) => `You're in. Alerts for ${zip} are on.`,
  unsubscribed: "You're unsubscribed. No more alerts.",
  confirmError: "That link expired. Sign up again below.",
  unsubscribeError: "That link didn't work. Email us to unsubscribe.",
} as const;
export const CONFIRM_EMAIL = {
  subject: (zip: string) => `Confirm alerts for ${zip}`,
  intro: (place: string, zip: string) =>
    `Confirm and we'll email you when ${place} (${zip}) looks workable for acrylic coating. At most one email a day.`,
  ignore: "Didn't ask for this? Ignore this email and nothing happens.",
  reason: "You're getting this because this address was entered at surfaceplanner.app.",
} as const;
export const LEAD_EMAIL = {
  subject: (role: string, zip: string) => `New alert signup: ${role}, ${zip}`,
} as const;
```

- Legal text: the confirm email footer carries the address from `PHYSICAL_ADDRESS` via `requirePhysicalAddress`, never a literal.
- Every alert email's unsubscribe link and headers are built by T11; T10 builds the endpoint they hit.

> **GLOBAL RULES (identical in every brief)**
>
> 1. **Secrets.** Never print, log, echo, copy, commit or paste the value of any secret: `WEATHERAPI_KEY`, `RESEND_API_KEY`,
>    `TOKEN_SECRET`, `ADMIN_TOKEN`, `POSTHOG_KEY`. Treat `PHYSICAL_ADDRESS` the same way: the real address is never written into code,
>    docs, tests, fixtures or commits. Never open, read, copy or edit `.env`. It isn't in your worktree; don't copy it there. Tests use
>    made-up values such as `"test-secret"` and `"Test Co · PO Box 1, Town, ST 00000"`.
> 2. **No outside effects.** No deploys and no `netlify deploy`, `netlify link` or `netlify env:*`. No account sign-ups. No creating
>    API keys. No spending. No sending email or SMS. No live calls to WeatherAPI, Resend or PostHog. Tests stub `fetch`. If a step seems
>    to need any of these, STOP-AND-ASK.
> 3. **Dry-run defaults.** Alerts are in dry-run unless `ALERTS_DRY_RUN` is exactly `"false"`. Any code path that sends email fails
>    closed: a missing `RESEND_API_KEY`, `EMAIL_FROM`, `PHYSICAL_ADDRESS`, `TOKEN_SECRET` or `SITE_URL` means no send, a log line, and a
>    clean error response. Never default these to real values.
> 4. **Weather key.** `WEATHERAPI_KEY` belongs to this web tool only. WeatherAPI's terms allow one key per online or mobile
>    application/service. Never wire it into the outreach scripts, the mobile app or anything else. Never make live weather calls; use
>    `src/test/weatherFixtures.ts`.
> 5. **Git.** Work only in your own worktree on your own branch `task/<ID>-<slug>`. Commits are wanted: make them on that branch,
>    following the COMMIT RULES below. Never commit to, merge into, rebase or reset `master`. Never push. Never force anything
>    (`--force`, `-f`, `reset --hard`). Never delete other branches or worktrees. Leave the repo-root files (`README.md`,
>    `CONTRIBUTING.md`, `PROJECT_SUMMARY.md`) and `kmp-app/` alone.
> 6. **Scope.** Touch only the files your brief allows. Anything else, including "small fixes", goes in your report as a follow-up.
>    Only T9.5 adds dependencies. Don't edit `package.json`, `pnpm-lock.yaml`, `netlify.toml`, `tsconfig*.json`, `.gitignore`,
>    `.env.example` or `src/server/runtime/env.ts` unless your brief owns them.
> 7. **Conventions.** Follow `poc/CLAUDE.md`: no raw hex outside `src/theme/tokens.ts`, reuse the styled primitives, strict TS, and the
>    import order. Server test files start with `// @vitest-environment node`. Server code imports siblings with `.ts` extensions, like
>    the existing files. Only entry files go in `netlify/functions/`, because every file there deploys as a function.
> 8. **Copy.** Every string a visitor or email reader sees follows `poc/docs/copy-style-guide.md`: no em dashes, no exclamation marks,
>    sentence case, the length limits in §3, `50°F`, `10 AM to 3 PM`. Legal text stays verbatim: `WEATHERAPI_DISCLAIMER`,
>    "Powered by WeatherAPI.com", "ZIP data © GeoNames (CC BY 4.0)", the unsubscribe link, and the postal address read from
>    `PHYSICAL_ADDRESS` at send time. Never hardcode an address.
> 9. **Done means** `pnpm verify` and `pnpm test` pass in `poc/` at every commit and at the tip, your brief's extra checks pass, your
>    history matches your planned commit sequence, and you return the final report.
>    If you can't get there, return the report with what's missing. Never claim done.
> 10. **Stop and ask.** When a STOP-AND-ASK trigger fires, stop working, commit nothing more, and send the exact wording from your brief,
>     filled in.

> **COMMIT RULES (identical in every brief)**
>
> 1. **One logical change per commit.** A commit does one thing, and its summary says it in one line without "and". Never mix a
>    feature with a refactor, formatting, a dependency change or docs.
> 2. **Every commit is green.** `pnpm verify` and `pnpm test` pass at every commit, so reverting or bisecting any single commit is safe.
>    Tests go in the same commit as the code they cover, never later.
> 3. **Order.** Types and interfaces first, then implementation, then wiring (function entry files), then UI, then copy-only changes.
>    No commit depends on a later one. Copy strings that a commit's code imports go in that same commit.
> 4. **Message format.** Conventional Commits: `type(scope): imperative summary`, at most 72 characters, no trailing period.
>    - Types: `feat`, `fix`, `test`, `docs`, `refactor`, `chore`, `build`.
>    - Scope is the area, e.g. `signup`, `alerts`, `analytics`, `admin`, `email`, `privacy`, `config`, `deps`, `app`, `types`,
>      `copy`, `coat-check`, `handoff`, `launch`, `landing`.
>    - Add a body wrapped at about 72 characters when the why isn't obvious.
>    - End every message with this trailer line, after a blank line:
>      `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`
> 5. **Stage deliberately.** Use `git add <explicit paths>` or `git add -p`. Never `git add -A` or `git add .`. Review
>    `git diff --cached` before each commit. Never commit `.env`, keys, tokens, an address literal, build output (`dist/`,
>    `dist-ssr/`, `.netlify/`, `.cache/`) or files outside your brief.
> 6. **No leftovers.** No WIP, "fix typo" or "address review" commits may remain. Fold each fixup into the commit it belongs to with
>    `git commit --fixup <sha>`. Then, on your task branch only and before reporting, run (Git Bash):
>    `base=$(git merge-base master HEAD)`, then `GIT_SEQUENCE_EDITOR=: git rebase -i --autosquash "$base"`, then prove every commit is
>    green with `git rebase --exec "pnpm verify && pnpm test" "$base"`. Never amend, rebase or rewrite a commit that isn't on your own
>    task branch. Never push, never force-push, never merge into `master`. The user or the parent session merges task branches.
> 7. **One branch and worktree per task** (`task/<ID>-<slug>`, section C). Your final report pastes `git log --oneline master..HEAD`
>    and confirms `pnpm verify` and `pnpm test` were green at the tip. (This repo's default branch is `master`; there is no `main`.)
> 8. **Shared files get their own tiny commit.** An edit to a shared file from the conflict map (section B), e.g. `package.json`,
>    `.env.example`, `src/App.tsx`, `src/pages/CoatCheck.tsx` or `src/constants/coatCheckCopy.ts`, goes in its own small commit,
>    e.g. `chore(config): default ALERTS_DRY_RUN to true`, so merge conflicts stay trivial.
> 9. **Match the plan.** Your branch ends with exactly the commits in your brief's "Planned commit sequence", in that order, with those
>    messages. If you can't, say why in the report's Deviations line.

### 10. Final report template

```text
## T10 report
- Branch / worktree / last commit: task/T10-signup / C:\Users\griff\code\SurfacePlanner-wt\T10 / <sha>
- Status: DONE | PARTIAL | STOPPED (<reason>)
- Commits (`git log --oneline master..HEAD`, oldest last): <paste>
- Green: tip `pnpm verify` <ok|fail> · tip `pnpm test` <ok|fail, N passed> · every commit via `rebase --exec` <ok|fail>
- Matches the planned commit sequence: yes | no (<which and why>)
- Files created: …
- Files edited: …
- Tests: pnpm test → <N> passed (baseline <B>; new: <names>) · pnpm verify → <green|red>
- Task checks: <each §7 row with its result>
- Deviations from this brief (and why): none | …
- Interface changes others must know about: none | …
- User must do: Resend account + DNS for surfaceplanner.app; set RESEND_API_KEY, EMAIL_FROM, EMAIL_REPLY_TO, LEAD_NOTIFY_TO,
  PHYSICAL_ADDRESS, TOKEN_SECRET, SITE_URL in Netlify; update the simplemobiledev.com privacy policy (D10)
- Follow-ups noticed (not done): …
```

---

<a id="t11-scheduled-alerts"></a>

## T11: Scheduled alerts

### 1. ID, title, goal

**T11 · Scheduled alerts.** An hourly scheduled function emails each active subscriber at about 5 AM local time when their area opens
up after a blocked morning. It runs in dry-run by default.

### 2. Depends on / blocks

- Depends on: **T9.5 merged**. It doesn't need T10: it reads the same `Subscription` records through T9.5's store, and tests create
  them with `makeSubscription`.
- Blocks: T15. Runs in parallel with T10, T12, T13, T14 and T16.

### 3. Allowed files

**Create:**
- `src/server/alerts/runAlerts.ts` (+ `runAlerts.test.ts`)
- `src/server/email/alertCopy.ts`
- `src/server/email/alertTemplate.ts` (+ `alertTemplate.test.ts`)
- `netlify/functions/alerts-check.ts`

**FORBIDDEN:** everything else, including:
- `src/pages/*` (all of them, including `src/pages/Landing*`), `src/components/*`, `src/components/WaitlistForm*`
- `src/constants/*` (import only)
- `src/server/store/*`, `src/server/security/*`, `src/server/email/resend.ts`, `src/server/email/shared.ts`, `src/server/analytics.ts`
- `src/server/runtime/env.ts`, `package.json`, `netlify.toml`, `.env*`, `docs/plan-*.md`, `kmp-app/`

### 4. Exact interfaces

**Uses:**
- `listSubscriptions`, `putSubscription`, `Subscription`, `SUBSCRIPTIONS_STORE` (T9.5)
- `signToken` (T9.5)
- `SendEmail`, `resendSender`, `MissingConfigError` (T9.5)
- `requirePhysicalAddress`, `requireSiteUrl`, `emailFooter`, `unsubscribeHeaders`, `toolUrl`, `renderParagraphs` (T9.5)
- `ServerCapture`, `posthogCapture` (T9.5)
- `getCoatCheck`, `selectProvider`, `readEnv`, `blobsStore`
- `formatWindow`, `formatTime`, `formatWeekday` (`src/lib/coatCheck/format.ts`)
- `VERDICT_LINES.partialRainCheck` (`src/constants/coatCheckCopy.ts`)
- `CoatCheckResult` (`src/lib/coatCheck/types.ts`)

```ts
// src/server/alerts/runAlerts.ts
export const ALERT_LOCAL_HOUR = 5;
export const ALERT_LOOKAHEAD_HOURS = 30;
export const MIN_HOURS_BETWEEN_ALERTS = 20;
export const MAX_SENDS_PER_RUN = 90;
export const RUN_BUDGET_MS = 25_000;
export const ZIP_CONCURRENCY = 5;

export interface AlertDeps {
  store: KvStore; env: ServerEnv; now: () => Date;
  getCoatCheck: (zip: string) => Promise<CoatCheckResult | CoatCheckError>;
  sendEmail: SendEmail; capture: ServerCapture;
}
export interface AlertSummary {
  considered: number;    // active subs whose local hour === ALERT_LOCAL_HOUR
  evaluatedZips: number; // ZIPs whose getCoatCheck returned a non-degraded result
  sent: number;          // emails actually sent (always 0 in dry-run)
  wouldSend: number;     // sends that passed the rule (counted in dry-run and live)
  skipped: number;       // considered subs not evaluated (weather error/degraded, timeout, bad timezone)
  overflow: number;      // wouldSend beyond MAX_SENDS_PER_RUN
  errors: number;        // send failures
  timedOut: boolean;
  dryRun: boolean;
  configError: string | null;  // "missing_physical_address" | "missing_site_url" | "missing_token_secret" | "missing_email_config" | null
}
export function isDryRun(env: ServerEnv): boolean;   // env.ALERTS_DRY_RUN !== "false"
export function localHour(nowMs: number, timeZone: string): number | null;  // Intl hourCycle h23; null on an invalid zone
export function runAlerts(deps: AlertDeps): Promise<AlertSummary>;
```

```ts
// src/server/email/alertTemplate.ts
export function alertEmail(input: {
  sub: Subscription; result: CoatCheckResult; unsubscribeUrl: string; siteUrl: string; physicalAddress: string;
}): { subject: string; html: string; text: string; headers: Record<string, string> };
```

`netlify/functions/alerts-check.ts`:
- `export const config: Config = { schedule: "@hourly" };`
- `export default async () => { const env = readEnv(); const summary = await runAlerts({ … }); console.log(JSON.stringify({ alerts: summary })); return new Response(null, { status: 204 }); }`
- Wire it like T10: `blobsStore(SUBSCRIPTIONS_STORE)`, `getCoatCheck` with `selectProvider(env, fetch)`, `resendSender(env, fetch)`,
  `posthogCapture(env, fetch)`.

### 5. Steps (the run algorithm, exactly)

0. Create the worktree on `task/T11-alerts` from `master` after T9.5 is merged. Install and record the baseline.
1. `dryRun = isDryRun(env)`; `start = now().getTime()`.
2. If **not** dryRun, check config before anything else. On the first missing item, set `configError` and log
   `alerts: <configError>`, then return the summary with everything else 0:
   - `requirePhysicalAddress` → `missing_physical_address`
   - `requireSiteUrl` → `missing_site_url`
   - `TOKEN_SECRET` → `missing_token_secret`
   - `RESEND_API_KEY` or `EMAIL_FROM` → `missing_email_config`
   In dry-run, these are not required.
3. `subs = (await listSubscriptions(store)).filter(s => s.status === "active")`.
4. `considered` = subs where `localHour(start, s.timezone) === ALERT_LOCAL_HOUR`. A `null` hour (bad zone) counts as `skipped` and isn't
   considered.
5. Group the considered subs by `zip`. Process ZIPs with at most `ZIP_CONCURRENCY` in flight. Before starting each ZIP, if
   `now().getTime() − start ≥ RUN_BUDGET_MS`, set `timedOut = true`, count the remaining subs as `skipped`, and stop starting new ZIPs.
6. Per ZIP: `result = await getCoatCheck(zip)`. If it returns an error or `degraded`, add those subs to `skipped`, don't touch their
   flags, and continue. Otherwise `evaluatedZips++`.
7. Per sub in that ZIP:
   - `soon = result.nextWindow !== null && Date.parse(result.nextWindow.start) < Date.parse(result.asOf) + ALERT_LOOKAHEAD_HOURS * 3_600_000`
   - `send = soon && sub.lastEvalHadSoonWindow !== true && (!sub.lastAlertAt || nowMs − Date.parse(sub.lastAlertAt) ≥ MIN_HOURS_BETWEEN_ALERTS * 3_600_000)`
   - If `send`: `wouldSend++`.
     - `wouldSend > MAX_SENDS_PER_RUN` → `overflow++`, no send, flags still updated as if it hadn't been sent.
     - Otherwise, if not dryRun: build `unsubscribeUrl = ${siteUrl}/api/unsubscribe?token=${encodeURIComponent(await signToken({ p: "unsub", id: sub.id, exp: 0 }, TOKEN_SECRET))}`,
       then `sendEmail({ to: sub.email, ...alertEmail(...) })`.
       - On success: `sent++`, `lastAlertAt = now`, `lastAlertWindowStart = result.nextWindow.start`, and
         `capture("alert_email_sent", sub.posthogId ?? sub.id.split("/")[0], { zip3, windowLeadHours })`, where `windowLeadHours` is
         `round((start − asOf) / 3.6e6)`.
       - On a throw: `errors++` and log `alerts: send_failed` (no email address in the log).
   - Always set `lastEvalAt = now` and `lastEvalHadSoonWindow = soon`, then `putSubscription` (dry-run too). Dry-run never sets
     `lastAlertAt`.
8. Log nothing per sub that contains an email address.
9. Return the summary.

`alertEmail` contents, using the `ALERT_EMAIL` strings (§9) and `tz = result.timezone`, `w = result.nextWindow!`:
- `subject = ALERT_EMAIL.subject(zip, formatWeekday(w.start, tz), formatTime(w.start, tz))`, which must be ≤ 45 chars.
- Paragraphs:
  1. `ALERT_EMAIL.lead(`${placeName}, ${stateCode}`, zip, formatWindow(w, tz))`
  2. If `result.dryBy && result.dryHoursFromNow && result.dryHoursFromNow > 0`: `ALERT_EMAIL.dryBy(formatTime(result.dryBy, tz))`
  3. If `w.cureCoverageHours < 24`: `VERDICT_LINES.partialRainCheck(Math.round(w.cureCoverageHours))`
  4. `ALERT_EMAIL.check`
  5. `toolUrl(siteUrl, { zip, utm_source: "alert", utm_medium: "email", utm_campaign: "workable_alert" })`

  Render them with `renderParagraphs`.
- Footer: `emailFooter({ physicalAddress, reason: ALERT_EMAIL.reason(zip), includeDataNotes: true, unsubscribeUrl })`.
- `headers = unsubscribeHeaders(unsubscribeUrl)`.

### 5a. Planned commit sequence

Your branch ends with exactly these commits, oldest first. Each one is green on its own (COMMIT RULES 2).

| # | Commit message (summary line) | Files in this commit |
| --- | --- | --- |
| 1 | `feat(email): add workable alert email template` | `src/server/email/alertCopy.ts`, `alertTemplate.ts` + `.test.ts` |
| 2 | `feat(alerts): add alert run with dry-run default` | `src/server/alerts/runAlerts.ts` + `.test.ts` |
| 3 | `feat(alerts): schedule hourly alert check` | `netlify/functions/alerts-check.ts` |

### 6. Tests

Fixtures:
- Store: `createMemoryKv()` + `makeSubscription()`, with `putSubscription` to seed.
- Stub `getCoatCheck` returning `makeResult({ asOf, nextWindow: makeWindow({ start, end }) })`, or `nextWindow: null`, or
  `{ degraded: true }`.
- `createSendRecorder`, `createCaptureRecorder`.
- Clock: `2026-06-10T10:00:00.000Z` = 05:00 CDT for `America/Chicago`.
- Live env: `{ ALERTS_DRY_RUN: "false", TOKEN_SECRET: "test-secret", SITE_URL: "https://surfaceplanner.test", RESEND_API_KEY: "re_test", EMAIL_FROM: "x@surfaceplanner.test", PHYSICAL_ADDRESS: "Test Co · PO Box 1, Town, ST 00000" }`

**`runAlerts.test.ts`:**
1. `sends one alert at 05:00 local when a window starts within 30 h and last eval had none`: sent 1, flags persisted, capture called once.
2. `same run twice → second sends 0 (lastEvalHadSoonWindow true)`.
3. `next morning still open → 0`.
4. `blocked morning then open morning → 1 on the open morning`.
5. `window at +31 h → 0 sent, lastEvalHadSoonWindow false`.
6. `04:00 local → not considered`.
7. `dry-run (ALERTS_DRY_RUN unset) → sent 0, wouldSend 1, dryRun true, lastEvalAt set, lastAlertAt unset`.
8. `ALERTS_DRY_RUN = "true" also dry-run; only "false" is live`.
9. `live + missing PHYSICAL_ADDRESS → configError missing_physical_address, sent 0, store untouched`.
10. `live + missing SITE_URL → missing_site_url`.
11. `95 eligible subs → sent 90, overflow 5`.
12. `degraded weather → skipped, flags untouched`.
13. `send failure → errors 1, lastAlertAt unset`.
14. `budget: clock advanced past 25 s before the 2nd ZIP → timedOut true, remaining counted as skipped`.
15. `invalid timezone → skipped`.
16. `pending and unsubscribed subs are ignored`.
17. `20 h guard: lastAlertAt 19 h ago blocks even after a blocked morning`.

**`alertTemplate.test.ts`:**
- The subject is ≤ 45 chars for the canned window, and also for a window starting at 10:30 AM.
- The text has the tool link with `utm_source=alert&utm_medium=email&utm_campaign=workable_alert`.
- The footer has the disclaimer, both attributions, the reason, the test address and the `Unsubscribe:` URL.
- The headers equal `unsubscribeHeaders(url)`.
- The body before the footer is ≤ 60 words.
- The partial-rain-check line appears only when `cureCoverageHours < 24`.
- `collectStrings(ALERT_EMAIL)` has no `COPY_LINT` match.

### 7. Acceptance

| Command / check | Expected |
| --- | --- |
| `pnpm verify` | Exit 0 |
| `pnpm test` | All pass. Count = baseline + your new tests. |
| `git diff master --stat` | Only §3 files |
| `git grep -n "ALERTS_DRY_RUN" -- src` | `isDryRun` compares with exactly `"false"` |
| `git grep -n -e "PO Box" -e "Ave," -- src ':!src/**/*.test.*' ':!src/test/*'` | No matches |

**NOT done looks like:**
- a live default (anything other than exactly `"false"` sending mail)
- email addresses in logs
- `lastAlertAt` set in dry-run
- a send without the unsubscribe link and headers
- a `netlify.toml` schedule instead of the inline `config.schedule`

### 8. STOP-AND-ASK triggers

- T9.5 exports differ from §4 → "STOP T11: T9.5's `<export>` is <actual>, expected <expected>. Not worked around."
- You believe the run needs more than 30 s, a background function, or a `netlify.toml` change → "STOP T11: <reason>. This needs
  <change>, which my brief forbids. Approve?"
- The send rule in §5 seems to send more than 1 email per sub per day in some case you found → "STOP T11: found a case that sends
  twice in 24 h: <case>. Brief rule kept; please confirm or change."

### 9. Copy rules (exact strings for `src/server/email/alertCopy.ts`)

```ts
export const ALERT_EMAIL = {
  subject: (zip: string, weekday: string, start: string) => `Looks workable near ${zip}: ${weekday} ${start}`,
  lead: (place: string, zip: string, window: string) => `${place} (${zip}) looks workable ${window}.`,
  dryBy: (time: string) => `The court should be dry by ${time}.`,
  check: "Check the forecast and your court before you go:",
  reason: (zip: string) => `You're getting this because you asked for workable-weather alerts for ${zip}.`,
} as const;
```

Legal text in every alert: the unsubscribe link (`emailFooter` + `List-Unsubscribe` headers), the address from `PHYSICAL_ADDRESS`,
"Powered by WeatherAPI.com" and "ZIP data © GeoNames (CC BY 4.0)" (both via `includeDataNotes: true`), and `SHORT_DISCLAIMER`.
Never hardcode an address.

> **GLOBAL RULES (identical in every brief)**
>
> 1. **Secrets.** Never print, log, echo, copy, commit or paste the value of any secret: `WEATHERAPI_KEY`, `RESEND_API_KEY`,
>    `TOKEN_SECRET`, `ADMIN_TOKEN`, `POSTHOG_KEY`. Treat `PHYSICAL_ADDRESS` the same way: the real address is never written into code,
>    docs, tests, fixtures or commits. Never open, read, copy or edit `.env`. It isn't in your worktree; don't copy it there. Tests use
>    made-up values such as `"test-secret"` and `"Test Co · PO Box 1, Town, ST 00000"`.
> 2. **No outside effects.** No deploys and no `netlify deploy`, `netlify link` or `netlify env:*`. No account sign-ups. No creating
>    API keys. No spending. No sending email or SMS. No live calls to WeatherAPI, Resend or PostHog. Tests stub `fetch`. If a step seems
>    to need any of these, STOP-AND-ASK.
> 3. **Dry-run defaults.** Alerts are in dry-run unless `ALERTS_DRY_RUN` is exactly `"false"`. Any code path that sends email fails
>    closed: a missing `RESEND_API_KEY`, `EMAIL_FROM`, `PHYSICAL_ADDRESS`, `TOKEN_SECRET` or `SITE_URL` means no send, a log line, and a
>    clean error response. Never default these to real values.
> 4. **Weather key.** `WEATHERAPI_KEY` belongs to this web tool only. WeatherAPI's terms allow one key per online or mobile
>    application/service. Never wire it into the outreach scripts, the mobile app or anything else. Never make live weather calls; use
>    `src/test/weatherFixtures.ts`.
> 5. **Git.** Work only in your own worktree on your own branch `task/<ID>-<slug>`. Commits are wanted: make them on that branch,
>    following the COMMIT RULES below. Never commit to, merge into, rebase or reset `master`. Never push. Never force anything
>    (`--force`, `-f`, `reset --hard`). Never delete other branches or worktrees. Leave the repo-root files (`README.md`,
>    `CONTRIBUTING.md`, `PROJECT_SUMMARY.md`) and `kmp-app/` alone.
> 6. **Scope.** Touch only the files your brief allows. Anything else, including "small fixes", goes in your report as a follow-up.
>    Only T9.5 adds dependencies. Don't edit `package.json`, `pnpm-lock.yaml`, `netlify.toml`, `tsconfig*.json`, `.gitignore`,
>    `.env.example` or `src/server/runtime/env.ts` unless your brief owns them.
> 7. **Conventions.** Follow `poc/CLAUDE.md`: no raw hex outside `src/theme/tokens.ts`, reuse the styled primitives, strict TS, and the
>    import order. Server test files start with `// @vitest-environment node`. Server code imports siblings with `.ts` extensions, like
>    the existing files. Only entry files go in `netlify/functions/`, because every file there deploys as a function.
> 8. **Copy.** Every string a visitor or email reader sees follows `poc/docs/copy-style-guide.md`: no em dashes, no exclamation marks,
>    sentence case, the length limits in §3, `50°F`, `10 AM to 3 PM`. Legal text stays verbatim: `WEATHERAPI_DISCLAIMER`,
>    "Powered by WeatherAPI.com", "ZIP data © GeoNames (CC BY 4.0)", the unsubscribe link, and the postal address read from
>    `PHYSICAL_ADDRESS` at send time. Never hardcode an address.
> 9. **Done means** `pnpm verify` and `pnpm test` pass in `poc/` at every commit and at the tip, your brief's extra checks pass, your
>    history matches your planned commit sequence, and you return the final report.
>    If you can't get there, return the report with what's missing. Never claim done.
> 10. **Stop and ask.** When a STOP-AND-ASK trigger fires, stop working, commit nothing more, and send the exact wording from your brief,
>     filled in.

> **COMMIT RULES (identical in every brief)**
>
> 1. **One logical change per commit.** A commit does one thing, and its summary says it in one line without "and". Never mix a
>    feature with a refactor, formatting, a dependency change or docs.
> 2. **Every commit is green.** `pnpm verify` and `pnpm test` pass at every commit, so reverting or bisecting any single commit is safe.
>    Tests go in the same commit as the code they cover, never later.
> 3. **Order.** Types and interfaces first, then implementation, then wiring (function entry files), then UI, then copy-only changes.
>    No commit depends on a later one. Copy strings that a commit's code imports go in that same commit.
> 4. **Message format.** Conventional Commits: `type(scope): imperative summary`, at most 72 characters, no trailing period.
>    - Types: `feat`, `fix`, `test`, `docs`, `refactor`, `chore`, `build`.
>    - Scope is the area, e.g. `signup`, `alerts`, `analytics`, `admin`, `email`, `privacy`, `config`, `deps`, `app`, `types`,
>      `copy`, `coat-check`, `handoff`, `launch`, `landing`.
>    - Add a body wrapped at about 72 characters when the why isn't obvious.
>    - End every message with this trailer line, after a blank line:
>      `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`
> 5. **Stage deliberately.** Use `git add <explicit paths>` or `git add -p`. Never `git add -A` or `git add .`. Review
>    `git diff --cached` before each commit. Never commit `.env`, keys, tokens, an address literal, build output (`dist/`,
>    `dist-ssr/`, `.netlify/`, `.cache/`) or files outside your brief.
> 6. **No leftovers.** No WIP, "fix typo" or "address review" commits may remain. Fold each fixup into the commit it belongs to with
>    `git commit --fixup <sha>`. Then, on your task branch only and before reporting, run (Git Bash):
>    `base=$(git merge-base master HEAD)`, then `GIT_SEQUENCE_EDITOR=: git rebase -i --autosquash "$base"`, then prove every commit is
>    green with `git rebase --exec "pnpm verify && pnpm test" "$base"`. Never amend, rebase or rewrite a commit that isn't on your own
>    task branch. Never push, never force-push, never merge into `master`. The user or the parent session merges task branches.
> 7. **One branch and worktree per task** (`task/<ID>-<slug>`, section C). Your final report pastes `git log --oneline master..HEAD`
>    and confirms `pnpm verify` and `pnpm test` were green at the tip. (This repo's default branch is `master`; there is no `main`.)
> 8. **Shared files get their own tiny commit.** An edit to a shared file from the conflict map (section B), e.g. `package.json`,
>    `.env.example`, `src/App.tsx`, `src/pages/CoatCheck.tsx` or `src/constants/coatCheckCopy.ts`, goes in its own small commit,
>    e.g. `chore(config): default ALERTS_DRY_RUN to true`, so merge conflicts stay trivial.
> 9. **Match the plan.** Your branch ends with exactly the commits in your brief's "Planned commit sequence", in that order, with those
>    messages. If you can't, say why in the report's Deviations line.

### 10. Final report template

```text
## T11 report
- Branch / worktree / last commit: task/T11-alerts / C:\Users\griff\code\SurfacePlanner-wt\T11 / <sha>
- Status: DONE | PARTIAL | STOPPED (<reason>)
- Commits (`git log --oneline master..HEAD`, oldest last): <paste>
- Green: tip `pnpm verify` <ok|fail> · tip `pnpm test` <ok|fail, N passed> · every commit via `rebase --exec` <ok|fail>
- Matches the planned commit sequence: yes | no (<which and why>)
- Files created: …
- Tests: pnpm test → <N> passed (baseline <B>; new: <names>) · pnpm verify → <green|red>
- Task checks: <each §7 row with its result>
- Deviations from this brief (and why): none | …
- Interface changes others must know about: none | …
- User must do: keep ALERTS_DRY_RUN unset/true until one deploy-preview "Run now" shows a sane summary; then set "false" in Netlify
- Follow-ups noticed (not done): …
```

---

<a id="t12-client-analytics"></a>

## T12: Client analytics

### 1. ID, title, goal

**T12 · Client analytics.** Make `track()` real (cookieless PostHog, lazy-loaded) and fire the funnel events on the tool page, so
visits, verdicts, signups and feedback can be measured.

### 2. Depends on / blocks

- Depends on: **T9.5 merged** (the `posthog-js` dependency, the `src/lib/analytics.ts` stub and the `initAnalytics()` call in `App.tsx`).
- Blocks: T15. Parallel with T10, T11, T13, T14 and T16.
- **Server-side capture is already done in T9.5. T10 and T11 call it. T12 is client-only.**

### 3. Allowed files

**Edit:**
- `src/lib/analytics.ts` (owner after T9.5; keep every exported signature)
- `src/vite-env.d.ts` (add 2 optional vars)
- `src/pages/CoatCheck.tsx` (tracking calls only; **never** the two `T9.5 mount` lines or their imports)
- `src/components/coatCheck/FeedbackControl.tsx` (one `track` call)
- `src/components/coatCheck/CoatCheckFaq.tsx` (one `onClick` with `track`)

**Create:** `src/lib/analytics.test.ts`, `src/pages/CoatCheck.analytics.test.tsx`

**FORBIDDEN:** everything else, including:
- `src/pages/Landing*`, `src/components/WaitlistForm*`, `src/constants/emailjs.ts`
- `src/App.tsx` (already calls `initAnalytics`), `package.json`, `pnpm-lock.yaml`
- `src/components/coatCheck/AlertSignupForm.tsx`, `SignupStatusToasts.tsx` (T10's)
- `src/server/**`, `src/constants/*`, `netlify.toml`, `.env*`, `docs/plan-*.md`, `kmp-app/`

### 4. Exact interfaces

Keep these signatures exactly (they're frozen by T9.5):

```ts
export type AnalyticsEvent =
  | "coat_check_zip_submitted" | "coat_check_verdict_shown" | "coat_check_verdict_failed"
  | "alert_signup_submitted" | "feedback_submitted" | "waitlist_cta_clicked";
export type AnalyticsProps = Record<string, string | number | boolean | null>;
export function initAnalytics(): void;
export function track(event: AnalyticsEvent, props?: AnalyticsProps): void;
export function getAnalyticsId(): string | undefined;
export function zip3(zip: string): string;
```

**Behaviour:**
- **When it's a no-op:** `initAnalytics` does nothing if any of these hold: `typeof window === "undefined"`,
  `import.meta.env.MODE === "test"`, or `import.meta.env.VITE_POSTHOG_KEY` is falsy.
- **Loading:** otherwise, after `window.requestIdleCallback ?? setTimeout(…, 1)`, it runs `const { default: posthog } = await import("posthog-js")`
  and calls:
  `posthog.init(VITE_POSTHOG_KEY, { api_host: VITE_POSTHOG_HOST || "https://us.i.posthog.com", persistence: "memory", autocapture: false, capture_pageview: true, disable_session_recording: true })`.
  It's idempotent: a second call does nothing.
- **`track` before load** queues up to 50 events (dropping the oldest) and flushes them in order on load. When analytics is disabled it
  does nothing. It never throws (wrap in try/catch).
- **`getAnalyticsId`** returns `posthog.get_distinct_id()` once loaded, else `undefined`.
- **Privacy:** never pass a full ZIP, an email, a company or free text to `track`.

**`src/vite-env.d.ts`:** add `readonly VITE_POSTHOG_KEY?: string;` and `readonly VITE_POSTHOG_HOST?: string;` inside `ImportMetaEnv`.

**Events to wire:**

| Event | Where | Props |
| --- | --- | --- |
| `coat_check_zip_submitted` | `CoatCheck.tsx`, inside `runCheck` before the fetch | `{ zip3, source: "form" \| "link" }` (`"link"` for the `?zip=` auto-run) |
| `coat_check_verdict_shown` | `CoatCheck.tsx`, after a successful response | `{ verdict: result.now.verdict, hasNextWindow, nextWindowLeadHours, degraded: result.degraded, zip3 }` |
| `coat_check_verdict_failed` | `CoatCheck.tsx`, on `{ error }` (including the client-side `invalid_zip` in `handleSubmit`) | `{ error }` |
| `feedback_submitted` | `FeedbackControl.tsx`, after `sendFeedback` resolves `true` | `{ answer, observed: observed ?? null, verdict: result.now.verdict }` |
| `waitlist_cta_clicked` | `CoatCheckFaq.tsx`, the waitlist `AccentButton` | `{ from: "coat_check" }` |

- `nextWindowLeadHours = result.nextWindow ? Math.round((Date.parse(result.nextWindow.start) - Date.parse(result.asOf)) / 3_600_000) : null`.
- `alert_signup_submitted` is fired by T10's form, not here.
- The server events `alert_signup_confirmed` and `alert_email_sent` come from T10/T11.

**Code note:** `runCheck(zip)` gains a second parameter: `runCheck(zip: string, source: "form" | "link")`. Update its two call sites.

### 5. Steps

0. Create the worktree on `task/T12-analytics` from `master` after T9.5 is merged. Install and record the baseline.
1. Implement `src/lib/analytics.ts` per §4.
2. Update `vite-env.d.ts`.
3. Add the 5 tracking points. Leave the `T9.5 mount` lines untouched.
4. Write the tests.
5. Run `pnpm verify` and `pnpm test`, then check the bundle (§7).

### 5a. Planned commit sequence

Your branch ends with exactly these commits, oldest first. Each one is green on its own (COMMIT RULES 2).

| # | Commit message (summary line) | Files in this commit |
| --- | --- | --- |
| 1 | `chore(types): declare optional PostHog env vars` | `src/vite-env.d.ts` |
| 2 | `feat(analytics): load PostHog lazily without cookies` | `src/lib/analytics.ts` + `src/lib/analytics.test.ts` |
| 3 | `feat(analytics): track tool page funnel events` | `src/pages/CoatCheck.tsx`, `src/pages/CoatCheck.analytics.test.tsx` (cases 1–4 and 7) |
| 4 | `feat(analytics): track feedback submissions` | `src/components/coatCheck/FeedbackControl.tsx`, test case 5 added |
| 5 | `feat(analytics): track waitlist CTA clicks` | `src/components/coatCheck/CoatCheckFaq.tsx`, test case 6 added |

### 6. Tests

**`src/lib/analytics.test.ts`:**
- Use `vi.mock("posthog-js", () => ({ default: { init: vi.fn(), capture: vi.fn(), get_distinct_id: () => "ph-123" } }))` and
  `vi.stubEnv`.
- Cases:
  1. In test mode, `initAnalytics` doesn't import posthog (init not called).
  2. With no key, it's a no-op.
  3. With a key and `MODE` stubbed to `"production"`: init called once with `persistence: "memory"` and `autocapture: false`; a second
     `initAnalytics` call doesn't re-init.
  4. Events tracked before load are flushed in order after load.
  5. The queue caps at 50.
  6. `getAnalyticsId` returns `"ph-123"` after load and `undefined` before.
  7. `track` never throws when `capture` throws.
  8. `zip3("60441") === "604"`.

**`src/pages/CoatCheck.analytics.test.tsx`:**
- Use `vi.mock("../lib/analytics", …)` with spies, mocked `fetch`, and `makeResult` from `src/test/cannedResult.ts`.
- Cases:
  1. Submitting 60441 tracks `coat_check_zip_submitted` `{ zip3: "604", source: "form" }`, then `coat_check_verdict_shown` with
     `verdict: "workable"` and `hasNextWindow: true`.
  2. `?zip=60441` on load tracks `source: "link"`.
  3. A 404 tracks `coat_check_verdict_failed` `{ error: "zip_not_found" }`.
  4. An invalid ZIP typed in tracks `{ error: "invalid_zip" }` without fetching.
  5. Feedback "Yes" success tracks `feedback_submitted` `{ answer: "yes", observed: null, verdict: "workable" }`.
  6. Clicking the waitlist CTA tracks `waitlist_cta_clicked`.
  7. No `track` call has a 5-digit value or an `@` in any prop.

### 7. Acceptance

| Command / check | Expected |
| --- | --- |
| `pnpm verify` | Exit 0 |
| `pnpm test` | All pass. Count = baseline + your new tests. Existing `CoatCheck.test.tsx` passes unchanged. |
| `pnpm build:static` output | `posthog` appears only in a separate lazy chunk. The main `index-*.js` grows by < 5 KB vs `master` (compare the `dist/assets` sizes). |
| `git diff master -- src/pages/CoatCheck.tsx` | No changed lines containing `T9.5 mount`. Only additions/edits around `runCheck`, `handleSubmit`, the effect, and imports. |
| `git diff master --stat` | Only §3 files |

**NOT done looks like:** `posthog-js` in the main chunk; cookies or localStorage (`persistence` not `"memory"`); a full ZIP or email
in props; tracking in Landing; edits to T10's components.

### 8. STOP-AND-ASK triggers

- `posthog-js` isn't installed after T9.5 → "STOP T12: posthog-js missing from package.json on master. T9.5 should have added it.
  Not adding it myself."
- The lazy chunk can't be split and the main bundle grows ≥ 5 KB → "STOP T12: posthog-js lands in the main chunk (+<n> KB). Options:
  load PostHog's snippet from its CDN instead, or accept the size. Which?"
- A tracking point would need a forbidden file → "STOP T12: event <name> needs <file>, which is forbidden. Skip the event or approve
  the edit?"

### 9. Copy rules

T12 adds no visitor-facing strings. If one seems necessary, STOP-AND-ASK. Legal text is unaffected.

> **GLOBAL RULES (identical in every brief)**
>
> 1. **Secrets.** Never print, log, echo, copy, commit or paste the value of any secret: `WEATHERAPI_KEY`, `RESEND_API_KEY`,
>    `TOKEN_SECRET`, `ADMIN_TOKEN`, `POSTHOG_KEY`. Treat `PHYSICAL_ADDRESS` the same way: the real address is never written into code,
>    docs, tests, fixtures or commits. Never open, read, copy or edit `.env`. It isn't in your worktree; don't copy it there. Tests use
>    made-up values such as `"test-secret"` and `"Test Co · PO Box 1, Town, ST 00000"`.
> 2. **No outside effects.** No deploys and no `netlify deploy`, `netlify link` or `netlify env:*`. No account sign-ups. No creating
>    API keys. No spending. No sending email or SMS. No live calls to WeatherAPI, Resend or PostHog. Tests stub `fetch`. If a step seems
>    to need any of these, STOP-AND-ASK.
> 3. **Dry-run defaults.** Alerts are in dry-run unless `ALERTS_DRY_RUN` is exactly `"false"`. Any code path that sends email fails
>    closed: a missing `RESEND_API_KEY`, `EMAIL_FROM`, `PHYSICAL_ADDRESS`, `TOKEN_SECRET` or `SITE_URL` means no send, a log line, and a
>    clean error response. Never default these to real values.
> 4. **Weather key.** `WEATHERAPI_KEY` belongs to this web tool only. WeatherAPI's terms allow one key per online or mobile
>    application/service. Never wire it into the outreach scripts, the mobile app or anything else. Never make live weather calls; use
>    `src/test/weatherFixtures.ts`.
> 5. **Git.** Work only in your own worktree on your own branch `task/<ID>-<slug>`. Commits are wanted: make them on that branch,
>    following the COMMIT RULES below. Never commit to, merge into, rebase or reset `master`. Never push. Never force anything
>    (`--force`, `-f`, `reset --hard`). Never delete other branches or worktrees. Leave the repo-root files (`README.md`,
>    `CONTRIBUTING.md`, `PROJECT_SUMMARY.md`) and `kmp-app/` alone.
> 6. **Scope.** Touch only the files your brief allows. Anything else, including "small fixes", goes in your report as a follow-up.
>    Only T9.5 adds dependencies. Don't edit `package.json`, `pnpm-lock.yaml`, `netlify.toml`, `tsconfig*.json`, `.gitignore`,
>    `.env.example` or `src/server/runtime/env.ts` unless your brief owns them.
> 7. **Conventions.** Follow `poc/CLAUDE.md`: no raw hex outside `src/theme/tokens.ts`, reuse the styled primitives, strict TS, and the
>    import order. Server test files start with `// @vitest-environment node`. Server code imports siblings with `.ts` extensions, like
>    the existing files. Only entry files go in `netlify/functions/`, because every file there deploys as a function.
> 8. **Copy.** Every string a visitor or email reader sees follows `poc/docs/copy-style-guide.md`: no em dashes, no exclamation marks,
>    sentence case, the length limits in §3, `50°F`, `10 AM to 3 PM`. Legal text stays verbatim: `WEATHERAPI_DISCLAIMER`,
>    "Powered by WeatherAPI.com", "ZIP data © GeoNames (CC BY 4.0)", the unsubscribe link, and the postal address read from
>    `PHYSICAL_ADDRESS` at send time. Never hardcode an address.
> 9. **Done means** `pnpm verify` and `pnpm test` pass in `poc/` at every commit and at the tip, your brief's extra checks pass, your
>    history matches your planned commit sequence, and you return the final report.
>    If you can't get there, return the report with what's missing. Never claim done.
> 10. **Stop and ask.** When a STOP-AND-ASK trigger fires, stop working, commit nothing more, and send the exact wording from your brief,
>     filled in.

> **COMMIT RULES (identical in every brief)**
>
> 1. **One logical change per commit.** A commit does one thing, and its summary says it in one line without "and". Never mix a
>    feature with a refactor, formatting, a dependency change or docs.
> 2. **Every commit is green.** `pnpm verify` and `pnpm test` pass at every commit, so reverting or bisecting any single commit is safe.
>    Tests go in the same commit as the code they cover, never later.
> 3. **Order.** Types and interfaces first, then implementation, then wiring (function entry files), then UI, then copy-only changes.
>    No commit depends on a later one. Copy strings that a commit's code imports go in that same commit.
> 4. **Message format.** Conventional Commits: `type(scope): imperative summary`, at most 72 characters, no trailing period.
>    - Types: `feat`, `fix`, `test`, `docs`, `refactor`, `chore`, `build`.
>    - Scope is the area, e.g. `signup`, `alerts`, `analytics`, `admin`, `email`, `privacy`, `config`, `deps`, `app`, `types`,
>      `copy`, `coat-check`, `handoff`, `launch`, `landing`.
>    - Add a body wrapped at about 72 characters when the why isn't obvious.
>    - End every message with this trailer line, after a blank line:
>      `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`
> 5. **Stage deliberately.** Use `git add <explicit paths>` or `git add -p`. Never `git add -A` or `git add .`. Review
>    `git diff --cached` before each commit. Never commit `.env`, keys, tokens, an address literal, build output (`dist/`,
>    `dist-ssr/`, `.netlify/`, `.cache/`) or files outside your brief.
> 6. **No leftovers.** No WIP, "fix typo" or "address review" commits may remain. Fold each fixup into the commit it belongs to with
>    `git commit --fixup <sha>`. Then, on your task branch only and before reporting, run (Git Bash):
>    `base=$(git merge-base master HEAD)`, then `GIT_SEQUENCE_EDITOR=: git rebase -i --autosquash "$base"`, then prove every commit is
>    green with `git rebase --exec "pnpm verify && pnpm test" "$base"`. Never amend, rebase or rewrite a commit that isn't on your own
>    task branch. Never push, never force-push, never merge into `master`. The user or the parent session merges task branches.
> 7. **One branch and worktree per task** (`task/<ID>-<slug>`, section C). Your final report pastes `git log --oneline master..HEAD`
>    and confirms `pnpm verify` and `pnpm test` were green at the tip. (This repo's default branch is `master`; there is no `main`.)
> 8. **Shared files get their own tiny commit.** An edit to a shared file from the conflict map (section B), e.g. `package.json`,
>    `.env.example`, `src/App.tsx`, `src/pages/CoatCheck.tsx` or `src/constants/coatCheckCopy.ts`, goes in its own small commit,
>    e.g. `chore(config): default ALERTS_DRY_RUN to true`, so merge conflicts stay trivial.
> 9. **Match the plan.** Your branch ends with exactly the commits in your brief's "Planned commit sequence", in that order, with those
>    messages. If you can't, say why in the report's Deviations line.

### 10. Final report template

```text
## T12 report
- Branch / worktree / last commit: task/T12-analytics / C:\Users\griff\code\SurfacePlanner-wt\T12 / <sha>
- Status: DONE | PARTIAL | STOPPED (<reason>)
- Commits (`git log --oneline master..HEAD`, oldest last): <paste>
- Green: tip `pnpm verify` <ok|fail> · tip `pnpm test` <ok|fail, N passed> · every commit via `rebase --exec` <ok|fail>
- Matches the planned commit sequence: yes | no (<which and why>)
- Files created / edited: …
- Tests: pnpm test → <N> passed (baseline <B>; new: <names>) · pnpm verify → <green|red>
- Bundle: main index-*.js <before> → <after> KB; posthog chunk <name>, <size> KB
- Deviations from this brief (and why): none | …
- User must do: create a PostHog Cloud US project; set VITE_POSTHOG_KEY, VITE_POSTHOG_HOST (client) and POSTHOG_KEY, POSTHOG_HOST
  (server) in Netlify; build the funnel described in docs/plan-zip-tool.md §10
- Follow-ups noticed (not done): …
```

---

<a id="t13-admin-export-and-privacy-notice"></a>

## T13: Admin export and privacy notice

### 1. ID, title, goal

**T13 · Admin export + privacy notice.** A bearer-protected CSV export of subscriptions and feedback, in exactly the format the
outreach plan imports, plus the real `/privacy` notice.

### 2. Depends on / blocks

- Depends on: **T9.5 merged** (the `Subscription` type + `listSubscriptions`).
- Blocks: T15. Parallel with T10, T11, T12, T14 and T16.

### 3. Allowed files

**Create:**
- `src/server/handlers/adminExport.ts` (+ `adminExport.test.ts`)
- `netlify/functions/admin-export.ts`
- `src/constants/privacyCopy.ts`
- `src/pages/Privacy.test.tsx`

**Edit:**
- `src/pages/Privacy.tsx` (owner)
- `src/constants/coatCheckCopy.ts` (**only** to delete the `PRIVACY_PLACEHOLDER` export once `Privacy.tsx` stops using it)

**FORBIDDEN:** everything else, including:
- `src/pages/Landing*`, `src/components/WaitlistForm*`, `src/constants/emailjs.ts`
- `src/server/store/*`, `src/server/runtime/env.ts`, `src/server/http.ts`
- `src/components/sections/Footer.tsx` (the Privacy link already exists)
- `src/constants/seo.ts` (the privacy meta already exists)
- `package.json`, `netlify.toml`, `.env*`, `docs/plan-*.md`, `kmp-app/`

### 4. Exact interfaces

**Uses:**
- `listSubscriptions`, `Subscription`, `SUBSCRIPTIONS_STORE` (T9.5)
- `FeedbackRecord` (`src/server/store/feedback.ts`); the feedback store name is `"feedback"`
- `KvStore`, `blobsStore`, `readEnv`, `ServerEnv`
- `json`, `CACHE` (`http.ts`)
- `CONTACT_EMAIL` (`src/constants/copy.ts`)
- `usePageMeta`, `ROUTES`, `Eyebrow`, `SectionWrapper`

```ts
// src/server/handlers/adminExport.ts
export interface AdminExportDeps { subscriptions: KvStore; feedback: KvStore; env: ServerEnv; now: () => Date }
export const SUBSCRIPTION_COLUMNS = [
  "email", "zip", "role", "company", "status", "createdAt", "confirmedAt",
  "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term",
] as const;   // exactly the header the outreach plan's COLUMN_MAP fixture expects (docs/plan-outreach-automation.md T12)
export const FEEDBACK_COLUMNS = [
  "id", "createdAt", "zip", "answer", "observed", "comment", "verdict", "reasons",
  "asOf", "currentFilmMm", "dryHoursFromNow", "nextWindowStart", "profileId",
] as const;
export function toCsv(header: readonly string[], rows: readonly (readonly (string | number | null | undefined)[])[]): string;
export function handleAdminExport(req: Request, deps: AdminExportDeps): Promise<Response>;
```

**`GET /api/admin/export?type=subscriptions|feedback`** (`netlify/functions/admin-export.ts`, `path: "/api/admin/export"`,
`method: ["GET"]`, no rateLimit):

| Case | Status | Body / headers |
| --- | --- | --- |
| Not GET | 405 | `{ error: "method_not_allowed" }` |
| `ADMIN_TOKEN` unset | 503 | `{ error: "unavailable" }` |
| `Authorization` isn't `Bearer <ADMIN_TOKEN>` (constant-time compare) | 401 | `{ error: "unauthorized" }`, `WWW-Authenticate: Bearer` |
| `type` missing or other | 400 | `{ error: "invalid_type" }` |
| OK | 200 | CSV body; `Content-Type: text/csv; charset=utf-8`; `Content-Disposition: attachment; filename="<type>-<YYYY-MM-DD>.csv"`; `Cache-Control: no-store` |

- JSON errors use `CACHE.noStore`.
- The auth check runs before the type check.
- **Subscriptions rows:**
  - one per record from `listSubscriptions`, in `createdAt` order
  - `utm_*` from `sub.utm?.source`, etc.
  - missing values → empty cell
- **Feedback rows:**
  - `feedback.list("")`, then get each, skip nulls, sort by `createdAt`
  - `reasons` joined with `|`
  - `observed` and `comment` empty when absent
- **`toCsv` (RFC 4180):**
  - CRLF line endings; the header is the first line
  - a field containing `,`, `"`, CR or LF is quoted, with `"` doubled
  - **string** cells whose first character is `=`, `+`, `-`, `@`, tab or CR get a leading `'` (spreadsheet formula injection); numbers
    are never prefixed
  - `null`/`undefined` → empty
  - the body ends with CRLF
- Wiring:
  `handleAdminExport(req, { subscriptions: blobsStore(SUBSCRIPTIONS_STORE), feedback: blobsStore("feedback"), env: readEnv(), now: () => new Date() })`.

**Privacy page:**
- `Privacy.tsx` renders `PRIVACY_NOTICE` (§9): an eyebrow, an H1, the intro with a link to the full policy, then `sections` as H2 +
  paragraphs, then the last-updated line.
- Use the existing layout (`NavBar`, `SectionWrapper`, `Footer`, `usePageMeta(ROUTES.privacy)`) and theme typography only (no hex).

### 5. Steps

0. Create the worktree on `task/T13-export-privacy` from `master` after T9.5 is merged. Install and record the baseline.
1. Write `toCsv` + its tests, then the handler + tests, then the function entry.
2. Write `privacyCopy.ts` (§9 verbatim). Rewrite `Privacy.tsx`, delete `PRIVACY_PLACEHOLDER` from `coatCheckCopy.ts`, and write
   `Privacy.test.tsx`.
3. Run `pnpm verify` and `pnpm test`. Check the prerendered `dist/privacy/index.html` (§7).

### 5a. Planned commit sequence

Your branch ends with exactly these commits, oldest first. Each one is green on its own (COMMIT RULES 2).

| # | Commit message (summary line) | Files in this commit |
| --- | --- | --- |
| 1 | `feat(admin): add CSV encoder for exports` | `src/server/handlers/adminExport.ts` (`toCsv` + column constants) + `.test.ts` (cases 8–9) |
| 2 | `feat(admin): add bearer-protected export handler` | `adminExport.ts` (`handleAdminExport`) + `.test.ts` (cases 1–7, 10–12) |
| 3 | `feat(admin): expose export as a function` | `netlify/functions/admin-export.ts` |
| 4 | `feat(privacy): replace privacy placeholder with notice` | `src/constants/privacyCopy.ts`, `src/pages/Privacy.tsx`, `src/pages/Privacy.test.tsx` |
| 5 | `refactor(copy): remove unused privacy placeholder` | `src/constants/coatCheckCopy.ts` |

### 6. Tests

**`adminExport.test.ts`** (`// @vitest-environment node`; `createMemoryKv` ×2; `makeSubscription`; feedback records built inline
following `FeedbackRecord`; env `{ ADMIN_TOKEN: "test-admin" }`):
1. `401 without Authorization`.
2. `401 with the wrong token` (also one differing only in the last character).
3. `503 when ADMIN_TOKEN unset`.
4. `400 invalid_type`.
5. `405 on POST`.
6. `subscriptions CSV header equals SUBSCRIPTION_COLUMNS joined by ","`.
7. `2 subscriptions → 3 lines (+ trailing CRLF), utm columns filled from sub.utm`.
8. `company with comma and quote survives (quoted, doubled quote)`.
9. `formula injection: company "=HYPERLINK(...)" becomes "'=HYPERLINK(...)"`.
10. `feedback CSV joins reasons with |, empty observed when absent`.
11. `Content-Disposition filename uses the injected date`.
12. `rows sorted by createdAt`.

**`Privacy.test.tsx`:**
- Renders the H1 "Privacy".
- The full-policy link has `href="https://simplemobiledev.com/privacyPolicy"`.
- Every `PRIVACY_NOTICE.sections` heading is rendered.
- `collectStrings(PRIVACY_NOTICE)` has no `COPY_LINT` match.
- No text contains "LLC" or a street-address pattern.

### 7. Acceptance

| Command / check | Expected |
| --- | --- |
| `pnpm verify` | Exit 0. `dist/privacy/index.html` contains "What we collect" and the simplemobiledev.com link. |
| `pnpm test` | All pass. Count = baseline + your new tests. |
| `git grep -n PRIVACY_PLACEHOLDER -- src` | No matches |
| `git diff master --stat` | Only §3 files |

**NOT done looks like:** a different column order or extra subscription columns; an export without auth; a 500 on a missing token;
the LLC string or an address on the page.

### 8. STOP-AND-ASK triggers

- The outreach plan's expected header (`docs/plan-outreach-automation.md`, "Signup matching") differs from `SUBSCRIPTION_COLUMNS` →
  "STOP T13: outreach expects <header>, my brief says <header>. Which wins?"
- A fact in the §9 privacy text seems untrue of the code you see (e.g. a processor not used) → "STOP T13: privacy text says <claim>
  but the code shows <fact>. Change the text or keep it?"
- T9.5 exports differ → "STOP T13: `<export>` is <actual>, expected <expected>."

### 9. Copy rules (exact strings for `src/constants/privacyCopy.ts`)

```ts
export const PRIVACY_NOTICE = {
  eyebrow: "Legal",
  title: "Privacy",
  intro: "SurfacePlanner is a product of Simple Mobile Development. Our full privacy policy covers everything we do. This page sums up what this site collects and why.",
  fullPolicyLink: { text: "Read the full privacy policy", href: "https://simplemobiledev.com/privacyPolicy" },
  sections: [
    { heading: "What we collect", paragraphs: [
      "Join the waitlist and we keep your email.",
      "Sign up for alerts and we keep your email, your ZIP code, your role and your company name if you give it.",
      "Answer \"Was this right?\" and we keep your answer, any comment, and what the tool showed you. Feedback has no email attached.",
      "We count page visits and button clicks without cookies.",
    ] },
    { heading: "Why we collect it", paragraphs: [
      "To send the alerts and updates you asked for, and to check how accurate the tool is.",
    ] },
    { heading: "Who handles it", paragraphs: [
      "Netlify hosts the site and stores signups and feedback. Resend sends our emails. EmailJS delivers waitlist signups to us. PostHog counts visits.",
      "WeatherAPI.com gets the coordinates of your ZIP code's center. It never sees your email.",
    ] },
    { heading: "How long we keep it", paragraphs: [
      "Alert signups stay until you unsubscribe, then 30 more days. Feedback stays so we can keep improving the tool.",
    ] },
    { heading: "Unsubscribe or delete your data", paragraphs: [
      `Every alert email has an unsubscribe link. To delete everything we hold about you, email ${CONTACT_EMAIL}.`,
    ] },
  ],
  lastUpdated: (date: string) => `Last updated ${date}`,
} as const;
```

- `lastUpdated` takes the date of your final commit, e.g. `"December 1, 2026"`. Import `CONTACT_EMAIL` from `./copy`.
- Use the trading name only. **Never** "LLC" and never an address.
- The CSV has no visitor copy.

> **GLOBAL RULES (identical in every brief)**
>
> 1. **Secrets.** Never print, log, echo, copy, commit or paste the value of any secret: `WEATHERAPI_KEY`, `RESEND_API_KEY`,
>    `TOKEN_SECRET`, `ADMIN_TOKEN`, `POSTHOG_KEY`. Treat `PHYSICAL_ADDRESS` the same way: the real address is never written into code,
>    docs, tests, fixtures or commits. Never open, read, copy or edit `.env`. It isn't in your worktree; don't copy it there. Tests use
>    made-up values such as `"test-secret"` and `"Test Co · PO Box 1, Town, ST 00000"`.
> 2. **No outside effects.** No deploys and no `netlify deploy`, `netlify link` or `netlify env:*`. No account sign-ups. No creating
>    API keys. No spending. No sending email or SMS. No live calls to WeatherAPI, Resend or PostHog. Tests stub `fetch`. If a step seems
>    to need any of these, STOP-AND-ASK.
> 3. **Dry-run defaults.** Alerts are in dry-run unless `ALERTS_DRY_RUN` is exactly `"false"`. Any code path that sends email fails
>    closed: a missing `RESEND_API_KEY`, `EMAIL_FROM`, `PHYSICAL_ADDRESS`, `TOKEN_SECRET` or `SITE_URL` means no send, a log line, and a
>    clean error response. Never default these to real values.
> 4. **Weather key.** `WEATHERAPI_KEY` belongs to this web tool only. WeatherAPI's terms allow one key per online or mobile
>    application/service. Never wire it into the outreach scripts, the mobile app or anything else. Never make live weather calls; use
>    `src/test/weatherFixtures.ts`.
> 5. **Git.** Work only in your own worktree on your own branch `task/<ID>-<slug>`. Commits are wanted: make them on that branch,
>    following the COMMIT RULES below. Never commit to, merge into, rebase or reset `master`. Never push. Never force anything
>    (`--force`, `-f`, `reset --hard`). Never delete other branches or worktrees. Leave the repo-root files (`README.md`,
>    `CONTRIBUTING.md`, `PROJECT_SUMMARY.md`) and `kmp-app/` alone.
> 6. **Scope.** Touch only the files your brief allows. Anything else, including "small fixes", goes in your report as a follow-up.
>    Only T9.5 adds dependencies. Don't edit `package.json`, `pnpm-lock.yaml`, `netlify.toml`, `tsconfig*.json`, `.gitignore`,
>    `.env.example` or `src/server/runtime/env.ts` unless your brief owns them.
> 7. **Conventions.** Follow `poc/CLAUDE.md`: no raw hex outside `src/theme/tokens.ts`, reuse the styled primitives, strict TS, and the
>    import order. Server test files start with `// @vitest-environment node`. Server code imports siblings with `.ts` extensions, like
>    the existing files. Only entry files go in `netlify/functions/`, because every file there deploys as a function.
> 8. **Copy.** Every string a visitor or email reader sees follows `poc/docs/copy-style-guide.md`: no em dashes, no exclamation marks,
>    sentence case, the length limits in §3, `50°F`, `10 AM to 3 PM`. Legal text stays verbatim: `WEATHERAPI_DISCLAIMER`,
>    "Powered by WeatherAPI.com", "ZIP data © GeoNames (CC BY 4.0)", the unsubscribe link, and the postal address read from
>    `PHYSICAL_ADDRESS` at send time. Never hardcode an address.
> 9. **Done means** `pnpm verify` and `pnpm test` pass in `poc/` at every commit and at the tip, your brief's extra checks pass, your
>    history matches your planned commit sequence, and you return the final report.
>    If you can't get there, return the report with what's missing. Never claim done.
> 10. **Stop and ask.** When a STOP-AND-ASK trigger fires, stop working, commit nothing more, and send the exact wording from your brief,
>     filled in.

> **COMMIT RULES (identical in every brief)**
>
> 1. **One logical change per commit.** A commit does one thing, and its summary says it in one line without "and". Never mix a
>    feature with a refactor, formatting, a dependency change or docs.
> 2. **Every commit is green.** `pnpm verify` and `pnpm test` pass at every commit, so reverting or bisecting any single commit is safe.
>    Tests go in the same commit as the code they cover, never later.
> 3. **Order.** Types and interfaces first, then implementation, then wiring (function entry files), then UI, then copy-only changes.
>    No commit depends on a later one. Copy strings that a commit's code imports go in that same commit.
> 4. **Message format.** Conventional Commits: `type(scope): imperative summary`, at most 72 characters, no trailing period.
>    - Types: `feat`, `fix`, `test`, `docs`, `refactor`, `chore`, `build`.
>    - Scope is the area, e.g. `signup`, `alerts`, `analytics`, `admin`, `email`, `privacy`, `config`, `deps`, `app`, `types`,
>      `copy`, `coat-check`, `handoff`, `launch`, `landing`.
>    - Add a body wrapped at about 72 characters when the why isn't obvious.
>    - End every message with this trailer line, after a blank line:
>      `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`
> 5. **Stage deliberately.** Use `git add <explicit paths>` or `git add -p`. Never `git add -A` or `git add .`. Review
>    `git diff --cached` before each commit. Never commit `.env`, keys, tokens, an address literal, build output (`dist/`,
>    `dist-ssr/`, `.netlify/`, `.cache/`) or files outside your brief.
> 6. **No leftovers.** No WIP, "fix typo" or "address review" commits may remain. Fold each fixup into the commit it belongs to with
>    `git commit --fixup <sha>`. Then, on your task branch only and before reporting, run (Git Bash):
>    `base=$(git merge-base master HEAD)`, then `GIT_SEQUENCE_EDITOR=: git rebase -i --autosquash "$base"`, then prove every commit is
>    green with `git rebase --exec "pnpm verify && pnpm test" "$base"`. Never amend, rebase or rewrite a commit that isn't on your own
>    task branch. Never push, never force-push, never merge into `master`. The user or the parent session merges task branches.
> 7. **One branch and worktree per task** (`task/<ID>-<slug>`, section C). Your final report pastes `git log --oneline master..HEAD`
>    and confirms `pnpm verify` and `pnpm test` were green at the tip. (This repo's default branch is `master`; there is no `main`.)
> 8. **Shared files get their own tiny commit.** An edit to a shared file from the conflict map (section B), e.g. `package.json`,
>    `.env.example`, `src/App.tsx`, `src/pages/CoatCheck.tsx` or `src/constants/coatCheckCopy.ts`, goes in its own small commit,
>    e.g. `chore(config): default ALERTS_DRY_RUN to true`, so merge conflicts stay trivial.
> 9. **Match the plan.** Your branch ends with exactly the commits in your brief's "Planned commit sequence", in that order, with those
>    messages. If you can't, say why in the report's Deviations line.

### 10. Final report template

```text
## T13 report
- Branch / worktree / last commit: task/T13-export-privacy / C:\Users\griff\code\SurfacePlanner-wt\T13 / <sha>
- Status: DONE | PARTIAL | STOPPED (<reason>)
- Commits (`git log --oneline master..HEAD`, oldest last): <paste>
- Green: tip `pnpm verify` <ok|fail> · tip `pnpm test` <ok|fail, N passed> · every commit via `rebase --exec` <ok|fail>
- Matches the planned commit sequence: yes | no (<which and why>)
- Files created / edited: …
- Tests: pnpm test → <N> passed (baseline <B>; new: <names>) · pnpm verify → <green|red>
- Task checks: <each §7 row with its result>
- Deviations from this brief (and why): none | …
- User must do: set ADMIN_TOKEN in Netlify; update the simplemobiledev.com policy so it covers SurfacePlanner, emails, ZIPs,
  feedback, Resend and the weather provider (D10)
- Follow-ups noticed (not done): …
```

---

<a id="t14-mobile-handoff-doc-touch-up"></a>

## T14: Mobile handoff doc touch-up

### 1. ID, title, goal

**T14 · Handoff doc touch-up.** Tell the mobile team what changed in the shared model and where the web gateway lives, using
additions only.

### 2. Depends on / blocks

- Depends on: **T9.5 on `master`**. It doesn't use T9.5's code, but every wave-1 branch is cut from the same `master` commit (section A).
  Parallel with T10–T13 and the other docs/asset task.
- Blocks: T15.

### 3. Allowed files

**Edit:** `docs/mobile-handoff-surface-dry-out.md` (additions only; no existing line changed or removed).

**FORBIDDEN:** every other file, including `src/**`, `src/pages/Landing*`, `src/components/WaitlistForm*`, `docs/plan-*.md`, `.env`,
`kmp-app/`.

### 4. Exact interfaces (facts to document, verified in code on `master`)

| Fact | Where it is in code |
| --- | --- |
| `evaluateDryOut(inputs, gates = DEFAULT_GATES)`, with an exported `GateConfig` and `DEFAULT_GATES` (same values as the old private `GATE`) | `src/lib/dryOut/model.ts` |
| `DryOutInputs.dryHoursOverride?: number \| null` (`undefined` → computed from film/rate; `null` → won't dry within the caller's horizon, treated as never) | `src/lib/dryOut/types.ts` |
| `dryingHours(0, x) === 0` for any rate | `model.ts` |
| `OPEN_WATER_FACTOR` is now exported | `model.ts` |
| Hourly extension: `simulateFilm`, `gateHours`, `findRuns(gated, hours, asOf, profile)`, `findNextWindow`, `computeDryBy`, `buildDays`, `localDateKey` | `src/lib/dryOut/forecastWindows.ts` |
| Radiation estimate from cloud cover (FAO-56 Eqs. 23–33 + Ångström Eq. 35) | `src/lib/dryOut/solar.ts` |
| Coating profile config | `src/lib/dryOut/profiles.ts` |
| Live HTTP gateway `GET /api/verdict?zip=NNNNN` returning `CoatCheckResult`, which embeds `DryOutRead` as `now`. It's CDN-cached 30 min per ZIP. | `src/server/handlers/verdict.ts`, `src/lib/coatCheck/types.ts` |
| The web tool's weather provider is **WeatherAPI.com**, not Open-Meteo. The web key is licensed to the web tool only (one key per application under WeatherAPI's terms), so the mobile app needs its own key or must call `/api/verdict`. | `src/server/weather/weatherApi.ts` |

### 5. Steps

0. Create the worktree on `task/T14-handoff-doc` from `master`. No install is needed.
1. Confirm every fact in the §4 table against the code. If one is false, STOP.
2. Append one blockquote note, starting `> **Update (2026-11, web build T1–T9):**`, at the end of each of these sections:
   - **§3.5:** `dryHoursOverride`
   - **§4.2:** `dryingHours(0, x) = 0` and the exported `OPEN_WATER_FACTOR`
   - **§4.3:** the `gates` argument, `GateConfig` and `DEFAULT_GATES`
   - **§5.1:** the web tool uses WeatherAPI.com; the key licensing note
   - **§6:** the live `/api/verdict` endpoint, `CoatCheckResult`, `forecastWindows.ts`, `solar.ts`, `profiles.ts`
3. Each note is ≤ 6 lines, plain, no em dashes. Make the single commit in §5a.

### 5a. Planned commit sequence

Your branch ends with exactly these commits, oldest first. Each one is green on its own (COMMIT RULES 2).

| # | Commit message (summary line) | Files in this commit |
| --- | --- | --- |
| 1 | `docs(handoff): note web build changes for mobile team` | `docs/mobile-handoff-surface-dry-out.md` |

### 6. Tests

None. Docs only. Still run `pnpm test` to prove nothing else changed.

### 7. Acceptance

Run in `poc/`; expected results are in the comments:

```bash
git diff master --stat                                                             # only docs/mobile-handoff-surface-dry-out.md
git diff master -- docs/mobile-handoff-surface-dry-out.md | grep '^-[^-]'           # no output (additions only)
git diff master -- docs/mobile-handoff-surface-dry-out.md | grep -c '^+> \*\*Update' # 5
pnpm install --frozen-lockfile && pnpm verify && pnpm test                         # green, same count as master
```

**NOT done looks like:** any removed or reworded line; a note claiming something the code doesn't do; a WeatherAPI key value.

### 8. STOP-AND-ASK triggers

- A §4 fact doesn't match the code → "STOP T14: the brief says <fact>, the code shows <actual> in <file>. Document the code or wait?"
- The section numbers in the doc don't exist as named → "STOP T14: section <n> not found. Where should the note go?"

### 9. Copy rules

Plain technical English following the style guide's mechanics: no em dashes, no exclamation marks, short sentences. No legal text
involved. Never include a key or an address.

> **GLOBAL RULES (identical in every brief)**
>
> 1. **Secrets.** Never print, log, echo, copy, commit or paste the value of any secret: `WEATHERAPI_KEY`, `RESEND_API_KEY`,
>    `TOKEN_SECRET`, `ADMIN_TOKEN`, `POSTHOG_KEY`. Treat `PHYSICAL_ADDRESS` the same way: the real address is never written into code,
>    docs, tests, fixtures or commits. Never open, read, copy or edit `.env`. It isn't in your worktree; don't copy it there. Tests use
>    made-up values such as `"test-secret"` and `"Test Co · PO Box 1, Town, ST 00000"`.
> 2. **No outside effects.** No deploys and no `netlify deploy`, `netlify link` or `netlify env:*`. No account sign-ups. No creating
>    API keys. No spending. No sending email or SMS. No live calls to WeatherAPI, Resend or PostHog. Tests stub `fetch`. If a step seems
>    to need any of these, STOP-AND-ASK.
> 3. **Dry-run defaults.** Alerts are in dry-run unless `ALERTS_DRY_RUN` is exactly `"false"`. Any code path that sends email fails
>    closed: a missing `RESEND_API_KEY`, `EMAIL_FROM`, `PHYSICAL_ADDRESS`, `TOKEN_SECRET` or `SITE_URL` means no send, a log line, and a
>    clean error response. Never default these to real values.
> 4. **Weather key.** `WEATHERAPI_KEY` belongs to this web tool only. WeatherAPI's terms allow one key per online or mobile
>    application/service. Never wire it into the outreach scripts, the mobile app or anything else. Never make live weather calls; use
>    `src/test/weatherFixtures.ts`.
> 5. **Git.** Work only in your own worktree on your own branch `task/<ID>-<slug>`. Commits are wanted: make them on that branch,
>    following the COMMIT RULES below. Never commit to, merge into, rebase or reset `master`. Never push. Never force anything
>    (`--force`, `-f`, `reset --hard`). Never delete other branches or worktrees. Leave the repo-root files (`README.md`,
>    `CONTRIBUTING.md`, `PROJECT_SUMMARY.md`) and `kmp-app/` alone.
> 6. **Scope.** Touch only the files your brief allows. Anything else, including "small fixes", goes in your report as a follow-up.
>    Only T9.5 adds dependencies. Don't edit `package.json`, `pnpm-lock.yaml`, `netlify.toml`, `tsconfig*.json`, `.gitignore`,
>    `.env.example` or `src/server/runtime/env.ts` unless your brief owns them.
> 7. **Conventions.** Follow `poc/CLAUDE.md`: no raw hex outside `src/theme/tokens.ts`, reuse the styled primitives, strict TS, and the
>    import order. Server test files start with `// @vitest-environment node`. Server code imports siblings with `.ts` extensions, like
>    the existing files. Only entry files go in `netlify/functions/`, because every file there deploys as a function.
> 8. **Copy.** Every string a visitor or email reader sees follows `poc/docs/copy-style-guide.md`: no em dashes, no exclamation marks,
>    sentence case, the length limits in §3, `50°F`, `10 AM to 3 PM`. Legal text stays verbatim: `WEATHERAPI_DISCLAIMER`,
>    "Powered by WeatherAPI.com", "ZIP data © GeoNames (CC BY 4.0)", the unsubscribe link, and the postal address read from
>    `PHYSICAL_ADDRESS` at send time. Never hardcode an address.
> 9. **Done means** `pnpm verify` and `pnpm test` pass in `poc/` at every commit and at the tip, your brief's extra checks pass, your
>    history matches your planned commit sequence, and you return the final report.
>    If you can't get there, return the report with what's missing. Never claim done.
> 10. **Stop and ask.** When a STOP-AND-ASK trigger fires, stop working, commit nothing more, and send the exact wording from your brief,
>     filled in.

> **COMMIT RULES (identical in every brief)**
>
> 1. **One logical change per commit.** A commit does one thing, and its summary says it in one line without "and". Never mix a
>    feature with a refactor, formatting, a dependency change or docs.
> 2. **Every commit is green.** `pnpm verify` and `pnpm test` pass at every commit, so reverting or bisecting any single commit is safe.
>    Tests go in the same commit as the code they cover, never later.
> 3. **Order.** Types and interfaces first, then implementation, then wiring (function entry files), then UI, then copy-only changes.
>    No commit depends on a later one. Copy strings that a commit's code imports go in that same commit.
> 4. **Message format.** Conventional Commits: `type(scope): imperative summary`, at most 72 characters, no trailing period.
>    - Types: `feat`, `fix`, `test`, `docs`, `refactor`, `chore`, `build`.
>    - Scope is the area, e.g. `signup`, `alerts`, `analytics`, `admin`, `email`, `privacy`, `config`, `deps`, `app`, `types`,
>      `copy`, `coat-check`, `handoff`, `launch`, `landing`.
>    - Add a body wrapped at about 72 characters when the why isn't obvious.
>    - End every message with this trailer line, after a blank line:
>      `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`
> 5. **Stage deliberately.** Use `git add <explicit paths>` or `git add -p`. Never `git add -A` or `git add .`. Review
>    `git diff --cached` before each commit. Never commit `.env`, keys, tokens, an address literal, build output (`dist/`,
>    `dist-ssr/`, `.netlify/`, `.cache/`) or files outside your brief.
> 6. **No leftovers.** No WIP, "fix typo" or "address review" commits may remain. Fold each fixup into the commit it belongs to with
>    `git commit --fixup <sha>`. Then, on your task branch only and before reporting, run (Git Bash):
>    `base=$(git merge-base master HEAD)`, then `GIT_SEQUENCE_EDITOR=: git rebase -i --autosquash "$base"`, then prove every commit is
>    green with `git rebase --exec "pnpm verify && pnpm test" "$base"`. Never amend, rebase or rewrite a commit that isn't on your own
>    task branch. Never push, never force-push, never merge into `master`. The user or the parent session merges task branches.
> 7. **One branch and worktree per task** (`task/<ID>-<slug>`, section C). Your final report pastes `git log --oneline master..HEAD`
>    and confirms `pnpm verify` and `pnpm test` were green at the tip. (This repo's default branch is `master`; there is no `main`.)
> 8. **Shared files get their own tiny commit.** An edit to a shared file from the conflict map (section B), e.g. `package.json`,
>    `.env.example`, `src/App.tsx`, `src/pages/CoatCheck.tsx` or `src/constants/coatCheckCopy.ts`, goes in its own small commit,
>    e.g. `chore(config): default ALERTS_DRY_RUN to true`, so merge conflicts stay trivial.
> 9. **Match the plan.** Your branch ends with exactly the commits in your brief's "Planned commit sequence", in that order, with those
>    messages. If you can't, say why in the report's Deviations line.

### 10. Final report template

```text
## T14 report
- Branch / worktree / last commit: task/T14-handoff-doc / C:\Users\griff\code\SurfacePlanner-wt\T14 / <sha>
- Status: DONE | PARTIAL | STOPPED (<reason>)
- Commits (`git log --oneline master..HEAD`, oldest last): <paste>
- Green: tip `pnpm verify` <ok|fail> · tip `pnpm test` <ok|fail, N passed> · every commit via `rebase --exec` <ok|fail>
- Matches the planned commit sequence: yes | no (<which and why>)
- Notes added (section → first line): …
- Checks: <each §7 row with its result>
- Deviations from this brief (and why): none | …
- User must do: tell the mobile team the web WeatherAPI key can't be reused (D2)
```

---

<a id="t15-launch-checklist"></a>

## T15: Launch checklist

### 1. ID, title, goal

**T15 · Launch checklist.** Run the final local checks on the merged code and write `docs/launch-checklist.md`, the exact steps the
user does to go live. **The agent deploys nothing.**

### 2. Depends on / blocks

- Depends on: **T9.5, T10, T11, T12, T13, T14 and T16 all merged into `master`.**
- Blocks: launch (a user action).

### 3. Allowed files

**Create:** `docs/launch-checklist.md`

**FORBIDDEN:** every other file, including all of `src/**`, `netlify/**`, `src/pages/Landing*`, `src/components/WaitlistForm*`,
`docs/plan-*.md`, `.env*`, `package.json`, `kmp-app/`.

### 4. Exact interfaces (what the checklist must contain)

1. **Netlify environment variables.** List every variable in `src/server/runtime/env.ts` `KEYS`, plus `VITE_POSTHOG_KEY` and
   `VITE_POSTHOG_HOST`. Give each a "Required for", a "Missing means" column, and how to generate it where relevant
   (`openssl rand -base64 32` for `TOKEN_SECRET` and `ADMIN_TOKEN`). Mark `ALERTS_DRY_RUN`: leave it unset (dry-run) until step 6
   passes.
2. **Resend.** Verify `surfaceplanner.app`: DKIM on `resend._domainkey`, SPF/MX on the `send.` subdomain, and `_dmarc` `p=none`. Add the
   records at the DNS host. Send a test only from Resend's dashboard, to yourself.
3. **WeatherAPI.** The key is in Netlify. It may be on a paid trial (`short_rad`, 5 days); the code handles the drop to Free. One key
   per application (D2).
4. **Privacy.** The simplemobiledev.com policy is updated (D10).
5. **Deploy preview checks**, which the user runs and records the results of:
   - `/api/verdict?zip=60441` returns JSON
   - a 2nd request shows `Cache-Status: … hit`
   - `/api/feedback` writes a blob
   - subscribe → confirm → unsubscribe with your own address
   - the lead notification arrives via `hello@`
   - `/api/admin/export?type=subscriptions` with the bearer token returns the 12-column CSV
6. **Alerts.** In the Netlify UI, "Run now" on `alerts-check` with dry-run on. Read the summary log line. Then set
   `ALERTS_DRY_RUN=false`.
7. **Production.** Deploy, then smoke-test `?zip=60441`, `?zip=33101` and `?zip=99701`.
8. **Search Console.** Submit the sitemap and request indexing of the tool and the guide.
9. **Local dev note.** On this Windows machine, functions that import `@netlify/blobs` can't run under `netlify dev` (pnpm symlink
   EPERM). Use a deploy preview, WSL, or Windows Developer Mode.
10. **Credits.** Netlify Free is 300 credits, and the site pauses at 0. Keep ≤ 6 production deploys a month and check usage weekly
    during ads.
11. **Hand-off to outreach.** The tool URL, the UTM convention, and the export columns.

### 5. Steps

0. Create the worktree on `task/T15-launch-checklist` from `master` **after all merges**. Install and record the baseline.
1. Run, record and paste the results into the checklist's "Pre-launch verification" table:
   - `pnpm verify`
   - `pnpm test` (the count)
   - `git grep -nE "(WEATHERAPI_KEY|RESEND_API_KEY|TOKEN_SECRET|ADMIN_TOKEN|POSTHOG_KEY|PHYSICAL_ADDRESS)=.+" -- . ':!*.md'`, run in
     `poc/` (expect only the `.env.example` placeholder line `PHYSICAL_ADDRESS="Business Name · PO Box 000, City, ST 00000"`)
   - `git grep -n -e "PO Box [1-9]" -e "Ave," -e "LLC" -- src ':!src/**/*.test.*' ':!src/test/*'`, run in `poc/` (expect none;
     tests deliberately use a fake "PO Box 1" address)
   - `ls dist/can-i-coat-my-court-today/index.html dist/privacy/index.html dist/guides/how-long-after-rain-to-coat-a-tennis-court/index.html`
2. List the functions found in `netlify/functions/`, with their paths, methods, rate limits and schedules. Expect 7: `verdict`,
   `feedback`, `subscribe`, `confirm`, `unsubscribe`, `admin-export`, `alerts-check`. Confirm that exactly 2 have `rateLimit`.
3. Write `docs/launch-checklist.md` with every §4 item as a `- [ ]` checkbox, in order. Make the single commit in §5a.

### 5a. Planned commit sequence

Your branch ends with exactly these commits, oldest first. Each one is green on its own (COMMIT RULES 2).

| # | Commit message (summary line) | Files in this commit |
| --- | --- | --- |
| 1 | `docs(launch): add launch checklist` | `docs/launch-checklist.md` |

### 6. Tests

No new tests. The §5 commands are the checks.

### 7. Acceptance

| Command / check | Expected |
| --- | --- |
| `pnpm verify`, `pnpm test` | Green |
| `git diff master --stat` | Only `docs/launch-checklist.md` |
| The checklist | Contains all 11 §4 items and the filled verification table |

**NOT done looks like:** any deploy, `netlify` CLI command, account action, or email; a secret value in the doc; a checklist built
from the plan instead of the merged code.

### 8. STOP-AND-ASK triggers

- Any task isn't merged yet → "STOP T15: <task> isn't on master yet. The checklist must reflect merged code. Wait or proceed?"
- `pnpm verify` or `pnpm test` fails on `master` → "STOP T15: master is red after the merges: <failing check>. Not writing the
  checklist until it's fixed."
- More or fewer than 2 `rateLimit` rules, or not 7 functions → "STOP T15: found <n> rate-limit rules / <m> functions; expected 2 / 7:
  <list>."
- The secret grep finds a real-looking value → "STOP T15: possible secret committed at <file:line> (value not shown). Remove before
  launch?"

### 9. Copy rules

The checklist is internal, but it follows the style guide's mechanics. Never paste a secret, key or address into it. Refer to
variables by name only.

> **GLOBAL RULES (identical in every brief)**
>
> 1. **Secrets.** Never print, log, echo, copy, commit or paste the value of any secret: `WEATHERAPI_KEY`, `RESEND_API_KEY`,
>    `TOKEN_SECRET`, `ADMIN_TOKEN`, `POSTHOG_KEY`. Treat `PHYSICAL_ADDRESS` the same way: the real address is never written into code,
>    docs, tests, fixtures or commits. Never open, read, copy or edit `.env`. It isn't in your worktree; don't copy it there. Tests use
>    made-up values such as `"test-secret"` and `"Test Co · PO Box 1, Town, ST 00000"`.
> 2. **No outside effects.** No deploys and no `netlify deploy`, `netlify link` or `netlify env:*`. No account sign-ups. No creating
>    API keys. No spending. No sending email or SMS. No live calls to WeatherAPI, Resend or PostHog. Tests stub `fetch`. If a step seems
>    to need any of these, STOP-AND-ASK.
> 3. **Dry-run defaults.** Alerts are in dry-run unless `ALERTS_DRY_RUN` is exactly `"false"`. Any code path that sends email fails
>    closed: a missing `RESEND_API_KEY`, `EMAIL_FROM`, `PHYSICAL_ADDRESS`, `TOKEN_SECRET` or `SITE_URL` means no send, a log line, and a
>    clean error response. Never default these to real values.
> 4. **Weather key.** `WEATHERAPI_KEY` belongs to this web tool only. WeatherAPI's terms allow one key per online or mobile
>    application/service. Never wire it into the outreach scripts, the mobile app or anything else. Never make live weather calls; use
>    `src/test/weatherFixtures.ts`.
> 5. **Git.** Work only in your own worktree on your own branch `task/<ID>-<slug>`. Commits are wanted: make them on that branch,
>    following the COMMIT RULES below. Never commit to, merge into, rebase or reset `master`. Never push. Never force anything
>    (`--force`, `-f`, `reset --hard`). Never delete other branches or worktrees. Leave the repo-root files (`README.md`,
>    `CONTRIBUTING.md`, `PROJECT_SUMMARY.md`) and `kmp-app/` alone.
> 6. **Scope.** Touch only the files your brief allows. Anything else, including "small fixes", goes in your report as a follow-up.
>    Only T9.5 adds dependencies. Don't edit `package.json`, `pnpm-lock.yaml`, `netlify.toml`, `tsconfig*.json`, `.gitignore`,
>    `.env.example` or `src/server/runtime/env.ts` unless your brief owns them.
> 7. **Conventions.** Follow `poc/CLAUDE.md`: no raw hex outside `src/theme/tokens.ts`, reuse the styled primitives, strict TS, and the
>    import order. Server test files start with `// @vitest-environment node`. Server code imports siblings with `.ts` extensions, like
>    the existing files. Only entry files go in `netlify/functions/`, because every file there deploys as a function.
> 8. **Copy.** Every string a visitor or email reader sees follows `poc/docs/copy-style-guide.md`: no em dashes, no exclamation marks,
>    sentence case, the length limits in §3, `50°F`, `10 AM to 3 PM`. Legal text stays verbatim: `WEATHERAPI_DISCLAIMER`,
>    "Powered by WeatherAPI.com", "ZIP data © GeoNames (CC BY 4.0)", the unsubscribe link, and the postal address read from
>    `PHYSICAL_ADDRESS` at send time. Never hardcode an address.
> 9. **Done means** `pnpm verify` and `pnpm test` pass in `poc/` at every commit and at the tip, your brief's extra checks pass, your
>    history matches your planned commit sequence, and you return the final report.
>    If you can't get there, return the report with what's missing. Never claim done.
> 10. **Stop and ask.** When a STOP-AND-ASK trigger fires, stop working, commit nothing more, and send the exact wording from your brief,
>     filled in.

> **COMMIT RULES (identical in every brief)**
>
> 1. **One logical change per commit.** A commit does one thing, and its summary says it in one line without "and". Never mix a
>    feature with a refactor, formatting, a dependency change or docs.
> 2. **Every commit is green.** `pnpm verify` and `pnpm test` pass at every commit, so reverting or bisecting any single commit is safe.
>    Tests go in the same commit as the code they cover, never later.
> 3. **Order.** Types and interfaces first, then implementation, then wiring (function entry files), then UI, then copy-only changes.
>    No commit depends on a later one. Copy strings that a commit's code imports go in that same commit.
> 4. **Message format.** Conventional Commits: `type(scope): imperative summary`, at most 72 characters, no trailing period.
>    - Types: `feat`, `fix`, `test`, `docs`, `refactor`, `chore`, `build`.
>    - Scope is the area, e.g. `signup`, `alerts`, `analytics`, `admin`, `email`, `privacy`, `config`, `deps`, `app`, `types`,
>      `copy`, `coat-check`, `handoff`, `launch`, `landing`.
>    - Add a body wrapped at about 72 characters when the why isn't obvious.
>    - End every message with this trailer line, after a blank line:
>      `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`
> 5. **Stage deliberately.** Use `git add <explicit paths>` or `git add -p`. Never `git add -A` or `git add .`. Review
>    `git diff --cached` before each commit. Never commit `.env`, keys, tokens, an address literal, build output (`dist/`,
>    `dist-ssr/`, `.netlify/`, `.cache/`) or files outside your brief.
> 6. **No leftovers.** No WIP, "fix typo" or "address review" commits may remain. Fold each fixup into the commit it belongs to with
>    `git commit --fixup <sha>`. Then, on your task branch only and before reporting, run (Git Bash):
>    `base=$(git merge-base master HEAD)`, then `GIT_SEQUENCE_EDITOR=: git rebase -i --autosquash "$base"`, then prove every commit is
>    green with `git rebase --exec "pnpm verify && pnpm test" "$base"`. Never amend, rebase or rewrite a commit that isn't on your own
>    task branch. Never push, never force-push, never merge into `master`. The user or the parent session merges task branches.
> 7. **One branch and worktree per task** (`task/<ID>-<slug>`, section C). Your final report pastes `git log --oneline master..HEAD`
>    and confirms `pnpm verify` and `pnpm test` were green at the tip. (This repo's default branch is `master`; there is no `main`.)
> 8. **Shared files get their own tiny commit.** An edit to a shared file from the conflict map (section B), e.g. `package.json`,
>    `.env.example`, `src/App.tsx`, `src/pages/CoatCheck.tsx` or `src/constants/coatCheckCopy.ts`, goes in its own small commit,
>    e.g. `chore(config): default ALERTS_DRY_RUN to true`, so merge conflicts stay trivial.
> 9. **Match the plan.** Your branch ends with exactly the commits in your brief's "Planned commit sequence", in that order, with those
>    messages. If you can't, say why in the report's Deviations line.

### 10. Final report template

```text
## T15 report
- Branch / worktree / last commit: task/T15-launch-checklist / C:\Users\griff\code\SurfacePlanner-wt\T15 / <sha>
- Status: DONE | PARTIAL | STOPPED (<reason>)
- Commits (`git log --oneline master..HEAD`, oldest last): <paste>
- Green: tip `pnpm verify` <ok|fail> · tip `pnpm test` <ok|fail, N passed> · every commit via `rebase --exec` <ok|fail>
- Matches the planned commit sequence: yes | no (<which and why>)
- Verification table: <paste>
- Functions found: <name path method rateLimit/schedule>
- User must do: everything in docs/launch-checklist.md, in order
```

---

<a id="t16-shrink-the-landing-hero-image"></a>

## T16: Shrink the landing hero image

### 1. ID, title, goal

**T16 · Hero image to WebP.** Cut the landing page's biggest asset (579 KB JPG) to under 200 KB, with no visual change, to save
Netlify bandwidth credits.

### 2. Depends on / blocks

- Depends on: **T9.5 on `master`**. It doesn't use T9.5's code, but every wave-1 branch is cut from the same `master` commit (section A).
  Parallel with T10–T13 and the other docs/asset task.
- Blocks: T15.

### 3. Allowed files

**Create:** `src/assets/hero-court.webp`

**Edit:** `src/components/sections/Hero.tsx` (only the `heroCourt` import path)

**Delete:** `src/assets/hero-court.jpg`

**FORBIDDEN:** everything else, including `src/pages/Landing*` (the page file), `src/components/WaitlistForm*`, every other section,
`public/og-image.png`, `package.json`, `pnpm-lock.yaml`, `docs/plan-*.md`, `.env`, `kmp-app/`.

### 4. Exact interfaces

- `Hero.tsx` keeps `import heroCourt from "../../assets/hero-court.webp";`. Everything else in the file is unchanged.
- Same pixel dimensions as the JPG. WebP quality 75.

### 5. Steps

0. Create the worktree on `task/T16-hero-image` from `master`, then run `pnpm install --frozen-lockfile`.
1. Record the JPG's dimensions:
   `node -e "const b=require('fs').readFileSync('src/assets/hero-court.jpg');let i=2;while(i<b.length){const m=b[i+1],l=b.readUInt16BE(i+2);if(m>=0xC0&&m<=0xC3){console.log(b.readUInt16BE(i+7)+'x'+b.readUInt16BE(i+5));break}i+=2+l}"`
2. Encode:
   `pnpm --package=sharp-cli dlx sharp -i src/assets/hero-court.jpg -o src/assets/hero-court.webp -f webp -q 75`.
   This is the only network use allowed: a package fetch by pnpm. **Don't add `sharp` to `package.json`.**
3. Check the WebP's dimensions:
   `pnpm --package=sharp-cli dlx sharp -i src/assets/hero-court.webp -o .cache/t16-check.webp metadata`, or any read-only metadata
   command. They must equal step 1.
4. Change the import in `Hero.tsx`. `git rm src/assets/hero-court.jpg`.
5. Run `pnpm verify` and `pnpm test`. If you have a browser, run `pnpm dev` and compare the hero at 1280 px and 375 px against
   `master`; otherwise say "not visually checked" in the report.

### 5a. Planned commit sequence

Your branch ends with exactly these commits, oldest first. Each one is green on its own (COMMIT RULES 2).

| # | Commit message (summary line) | Files in this commit |
| --- | --- | --- |
| 1 | `chore(landing): convert hero image to WebP` | `src/assets/hero-court.webp` (added), `src/assets/hero-court.jpg` (deleted), `src/components/sections/Hero.tsx` |

### 6. Tests

No new tests. The existing `Landing.test.tsx` must pass unchanged.

### 7. Acceptance

| Command / check | Expected |
| --- | --- |
| `pnpm verify` | Exit 0; `dist/assets/hero-court-*.webp` exists and is < 200 KB |
| `pnpm test` | Same count as `master`, all pass |
| `git grep -n "hero-court.jpg" -- src` | No matches |
| `git diff master --stat` | Only `Hero.tsx`, `hero-court.webp` (added), `hero-court.jpg` (deleted) |

**NOT done looks like:** a new dependency in `package.json`; a resized image; any other section edited.

### 8. STOP-AND-ASK triggers

- `sharp-cli` can't run, or the network is blocked → "STOP T16: couldn't encode WebP (<error>). Please export
  `poc/src/assets/hero-court.webp` from the JPG at quality ~75, same size, and tell me when it's there."
- The WebP is ≥ 200 KB at quality 75 → "STOP T16: WebP is <n> KB at q75. Try q65 (may show artifacts) or accept <n> KB?"
- The dimensions differ → "STOP T16: the encoder changed size <a> → <b>. Not committing."

### 9. Copy rules

No copy changes. The hero's alt text and the landing copy stay as they are.

> **GLOBAL RULES (identical in every brief)**
>
> 1. **Secrets.** Never print, log, echo, copy, commit or paste the value of any secret: `WEATHERAPI_KEY`, `RESEND_API_KEY`,
>    `TOKEN_SECRET`, `ADMIN_TOKEN`, `POSTHOG_KEY`. Treat `PHYSICAL_ADDRESS` the same way: the real address is never written into code,
>    docs, tests, fixtures or commits. Never open, read, copy or edit `.env`. It isn't in your worktree; don't copy it there. Tests use
>    made-up values such as `"test-secret"` and `"Test Co · PO Box 1, Town, ST 00000"`.
> 2. **No outside effects.** No deploys and no `netlify deploy`, `netlify link` or `netlify env:*`. No account sign-ups. No creating
>    API keys. No spending. No sending email or SMS. No live calls to WeatherAPI, Resend or PostHog. Tests stub `fetch`. If a step seems
>    to need any of these, STOP-AND-ASK.
> 3. **Dry-run defaults.** Alerts are in dry-run unless `ALERTS_DRY_RUN` is exactly `"false"`. Any code path that sends email fails
>    closed: a missing `RESEND_API_KEY`, `EMAIL_FROM`, `PHYSICAL_ADDRESS`, `TOKEN_SECRET` or `SITE_URL` means no send, a log line, and a
>    clean error response. Never default these to real values.
> 4. **Weather key.** `WEATHERAPI_KEY` belongs to this web tool only. WeatherAPI's terms allow one key per online or mobile
>    application/service. Never wire it into the outreach scripts, the mobile app or anything else. Never make live weather calls; use
>    `src/test/weatherFixtures.ts`.
> 5. **Git.** Work only in your own worktree on your own branch `task/<ID>-<slug>`. Commits are wanted: make them on that branch,
>    following the COMMIT RULES below. Never commit to, merge into, rebase or reset `master`. Never push. Never force anything
>    (`--force`, `-f`, `reset --hard`). Never delete other branches or worktrees. Leave the repo-root files (`README.md`,
>    `CONTRIBUTING.md`, `PROJECT_SUMMARY.md`) and `kmp-app/` alone.
> 6. **Scope.** Touch only the files your brief allows. Anything else, including "small fixes", goes in your report as a follow-up.
>    Only T9.5 adds dependencies. Don't edit `package.json`, `pnpm-lock.yaml`, `netlify.toml`, `tsconfig*.json`, `.gitignore`,
>    `.env.example` or `src/server/runtime/env.ts` unless your brief owns them.
> 7. **Conventions.** Follow `poc/CLAUDE.md`: no raw hex outside `src/theme/tokens.ts`, reuse the styled primitives, strict TS, and the
>    import order. Server test files start with `// @vitest-environment node`. Server code imports siblings with `.ts` extensions, like
>    the existing files. Only entry files go in `netlify/functions/`, because every file there deploys as a function.
> 8. **Copy.** Every string a visitor or email reader sees follows `poc/docs/copy-style-guide.md`: no em dashes, no exclamation marks,
>    sentence case, the length limits in §3, `50°F`, `10 AM to 3 PM`. Legal text stays verbatim: `WEATHERAPI_DISCLAIMER`,
>    "Powered by WeatherAPI.com", "ZIP data © GeoNames (CC BY 4.0)", the unsubscribe link, and the postal address read from
>    `PHYSICAL_ADDRESS` at send time. Never hardcode an address.
> 9. **Done means** `pnpm verify` and `pnpm test` pass in `poc/` at every commit and at the tip, your brief's extra checks pass, your
>    history matches your planned commit sequence, and you return the final report.
>    If you can't get there, return the report with what's missing. Never claim done.
> 10. **Stop and ask.** When a STOP-AND-ASK trigger fires, stop working, commit nothing more, and send the exact wording from your brief,
>     filled in.

> **COMMIT RULES (identical in every brief)**
>
> 1. **One logical change per commit.** A commit does one thing, and its summary says it in one line without "and". Never mix a
>    feature with a refactor, formatting, a dependency change or docs.
> 2. **Every commit is green.** `pnpm verify` and `pnpm test` pass at every commit, so reverting or bisecting any single commit is safe.
>    Tests go in the same commit as the code they cover, never later.
> 3. **Order.** Types and interfaces first, then implementation, then wiring (function entry files), then UI, then copy-only changes.
>    No commit depends on a later one. Copy strings that a commit's code imports go in that same commit.
> 4. **Message format.** Conventional Commits: `type(scope): imperative summary`, at most 72 characters, no trailing period.
>    - Types: `feat`, `fix`, `test`, `docs`, `refactor`, `chore`, `build`.
>    - Scope is the area, e.g. `signup`, `alerts`, `analytics`, `admin`, `email`, `privacy`, `config`, `deps`, `app`, `types`,
>      `copy`, `coat-check`, `handoff`, `launch`, `landing`.
>    - Add a body wrapped at about 72 characters when the why isn't obvious.
>    - End every message with this trailer line, after a blank line:
>      `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`
> 5. **Stage deliberately.** Use `git add <explicit paths>` or `git add -p`. Never `git add -A` or `git add .`. Review
>    `git diff --cached` before each commit. Never commit `.env`, keys, tokens, an address literal, build output (`dist/`,
>    `dist-ssr/`, `.netlify/`, `.cache/`) or files outside your brief.
> 6. **No leftovers.** No WIP, "fix typo" or "address review" commits may remain. Fold each fixup into the commit it belongs to with
>    `git commit --fixup <sha>`. Then, on your task branch only and before reporting, run (Git Bash):
>    `base=$(git merge-base master HEAD)`, then `GIT_SEQUENCE_EDITOR=: git rebase -i --autosquash "$base"`, then prove every commit is
>    green with `git rebase --exec "pnpm verify && pnpm test" "$base"`. Never amend, rebase or rewrite a commit that isn't on your own
>    task branch. Never push, never force-push, never merge into `master`. The user or the parent session merges task branches.
> 7. **One branch and worktree per task** (`task/<ID>-<slug>`, section C). Your final report pastes `git log --oneline master..HEAD`
>    and confirms `pnpm verify` and `pnpm test` were green at the tip. (This repo's default branch is `master`; there is no `main`.)
> 8. **Shared files get their own tiny commit.** An edit to a shared file from the conflict map (section B), e.g. `package.json`,
>    `.env.example`, `src/App.tsx`, `src/pages/CoatCheck.tsx` or `src/constants/coatCheckCopy.ts`, goes in its own small commit,
>    e.g. `chore(config): default ALERTS_DRY_RUN to true`, so merge conflicts stay trivial.
> 9. **Match the plan.** Your branch ends with exactly the commits in your brief's "Planned commit sequence", in that order, with those
>    messages. If you can't, say why in the report's Deviations line.

### 10. Final report template

```text
## T16 report
- Branch / worktree / last commit: task/T16-hero-image / C:\Users\griff\code\SurfacePlanner-wt\T16 / <sha>
- Status: DONE | PARTIAL | STOPPED (<reason>)
- Commits (`git log --oneline master..HEAD`, oldest last): <paste>
- Green: tip `pnpm verify` <ok|fail> · tip `pnpm test` <ok|fail, N passed> · every commit via `rebase --exec` <ok|fail>
- Matches the planned commit sequence: yes | no (<which and why>)
- JPG <w>x<h>, <KB> KB → WebP <w>x<h>, <KB> KB (dist asset <KB> KB)
- Tests: pnpm test → <N> passed · pnpm verify → <green|red>
- Visual check: done at 1280/375 px | not visually checked
- Deviations from this brief (and why): none | …
```

---

## Notes for whoever launches the agents

- **The global rules block.** It's repeated word for word inside every brief (just before §10). If you change it, change section D
  and all eight copies.
- **What each launch includes.** Give each agent its brief, section D, and `poc/CLAUDE.md`. Tell it the worktree path from section C.
- **Read reports critically.** Agents report; check the diff and re-run `pnpm verify && pnpm test` before telling the user a task is
  done.

## Summary: what to launch first

- **Step 0, alone:** **T9.5** (shared scaffolding, 12 atomic commits). When the user approves, the parent session fast-forwards
  `master` onto it.
- **Wave 1, six agents in parallel**, each on its own branch cut from that `master`: **T10** (signup), **T11** (alerts), **T12** (analytics),
  **T13** (export + privacy), **T14** (handoff doc) and **T16** (hero image). By the conflict map, none of them shares a file with
  another.
- **Wave 2:** **T15**, once wave 1 is merged in the order T14 → T16 → T13 → T12 → T10 → T11.
- **First thing to launch: T9.5.** Everything else waits for it, and it's about an hour of work for one agent.
