# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# FreeTaxHistory (FTH)

Consumer-facing tax platform. Sole engineer: Mica. Built through 2025, taken
down ~Feb 2026, being relaunched Aug 2026 for an investor demo and a resolution-
financing partnership.

FTH is a **loss leader for Legal Tax Defense (LTD)**: free IRS transcript reports
surface high-liability taxpayers, whom LTD sells resolution to. Product rule:
users must owe **$10,000+** to qualify. LTD owns the code.

## Commands

```bash
npm run dev      # next dev --turbopack  → http://localhost:3000
npm run build    # next build
npm run start    # serve the production build
npm run lint     # next lint (eslint 9 flat config, next/core-web-vitals + next/typescript)
npx tsc --noEmit # typecheck — there is no `typecheck` script
```

There is **no test suite and no test runner** — nothing to run a single test in.
Verification is: typecheck → build → exercise the flow against a real Logics
case. `auto/ths-automation/` is a separate Node project with its own
`package.json` / `node_modules`; its scripts are run directly (`node
<script>.js`) from inside that directory.

## Architecture

### There is no database

The **IRS Logics CRM (Logiqs) is the datastore.** Every API route under
`app/api/` is a thin authenticated proxy to Logics; the app holds no persistent
state of its own. Two hosts are in use, and they are not interchangeable:

- `https://freetaxhistory.logiqs.com/publicapi/2020-02-22/...` — modern public
  API: `cases/casefile`, `cases/caseinfo`, `documents/casedocument`,
  `fax/sendfax`, activities
- `https://freetaxhistory.irslogics.com/api/updatecase.aspx` — legacy endpoint,
  still the one used for status updates

Auth is a `LOGICS_API_KEY` passed as the `apikey` **query param** (not a header).
URLs are hardcoded in the route files even where an env var for them exists.

`POSTGRES_*` in `.env.example` belongs to `auto/ths-automation` (which depends on
`pg`), **not** to the Next app — the web app has no Postgres client.

### Two-factor auth, two systems

Access to `/dashboard` requires **both**:

1. **Stytch** — email/password session (`useStytchSession`), and
2. **a custom SMS session** — a JWT in an httpOnly `sms-auth-session` cookie,
   1h expiry, issued by `/api/auth/sms/create-session`

`app/dashboard/layout.tsx` is the gate; it redirects to `/login` unless both
pass. `isPhoneExempt()` in `app/utilities/support/customerSupport.tsx` whitelists
case IDs past the SMS leg.

**The caseID is the join key between the two worlds** and it lives in
`stytchUser.untrusted_metadata.id`. `app/context/index.tsx` (`AppWrapper`) reads
it and fetches the Logics case into `userData`; `app/context/AuthContext.tsx`
holds the SMS session state. Nearly everything downstream keys off
`userData.data.StatusID`.

The SMS OTP path (`app/utilities/sms/smsService.ts`) sends via **AWS SNS** and
keeps OTPs, rate limits and lockouts in **in-process `Map`s**. That state is
per-instance and dies on redeploy or cold start — it does not survive
serverless scale-out. Same for the IP rate limiter in `/api/auth/sms/send`.
`/api/auth/sms/verify` deliberately returns a Stytch-shaped response so the
Stytch-era callers keep working.

### The status machine drives all routing

`app/utilities/statusData/statusDict.js` maps a Logics `StatusID` → a dashboard
route (`183 → status1`, `208 → status4/A`, …), and
`app/utilities/statusData/idNameKey.js` maps the same ID → the human status
string that must be written back to Logics. **Both files must be edited together
when a status is added** — `updateStatus(id, caseId)` looks the name up in
`idNameKey` and sends `StatusID` + `StatusName` as a pair.

`app/components/nav.tsx` computes the current route from `StatusID` and then
overrides it on case attributes (`MartialStatus === "Married Filing Jointly"` →
`status2-2`; `TAX_RELIEF_TAX_TYPE` business → `status2-3`). That override logic
lives only in nav, not in the dict.

The `app/dashboard/statusN/` pages are thin shells: `<Nav /> + <StatusComponent
/> + <FooterBlock />`, with the real UI in
`app/components/dashboard/status/N/`. Action flows follow the same split:
`app/dashboard/action1/...` pages render `app/components/dashboard/action/*`.
Taxpayer / spouse / business are **separate parallel files**
(`action1_2.js`, `action1_2_spouse.js`, `action1_2_business.js`) rather than one
parameterised component — a change to one usually needs the other two.

### The 8821 submission flow

The core built pipeline, in `app/components/dashboard/action/action1_2*.js`:

1. `react-hook-form` + `zod` collect the data (schemas in `app/schema/`)
2. `react-signature-canvas` captures the signature, trimmed by
   `app/utilities/pdf/trimCanvas.js`
3. `pdf-lib` loads the blank form from `public/` (`f8821.pdf`, `8821-base.pdf`,
   `8821-base-bus.pdf`), fills the AcroForm fields and stamps the signature PNG
4. `POST /api/pdf` → uploads the filled PDF to the Logics case document store
5. `POST /api/fax` → faxes it to the IRS. **The IRS fax number is chosen from the
   taxpayer's state** via a hardcoded state list in `app/api/fax/route.tsx`
   (`8552147519` east / `8552147522` west) — that list has duplicate and
   non-standard entries (`AL` appears in both branches, `NB` is not a state
   code), so an unmatched state silently faxes with `faxNumber=undefined`
6. `updateStatus(184, caseID)` advances the case in Logics

### Report delivery

`/api/report` (the only route using AWS S3, via **aws-sdk v2**
`aws-sdk/clients/s3`) does a `headObject` on `${caseID}.pdf` then returns a
**60-second** signed GET URL. The caseID arrives in a `caseID` request header
and is used as the S3 key unvalidated. S3 CORS is pinned to
`https://freetaxhistory.com` — changing the domain or adding a preview origin
means updating the bucket CORS, or downloads break with no useful error.

### Chat

`/api/chat` streams via **Google Gemini** (`@google/generative-ai`), grounded on
the static company copy in `app/utilities/chatbot/companyInfo.js`. The widget is
mounted globally in `app/layout.tsx`.

## Conventions in this codebase

- **caseID travels in request headers, not the body** — and the casing is
  inconsistent between routes (`caseid`, `CaseID`, `caseID`). Match the exact
  string the route reads.
- Route handlers are a mix of `route.ts` and `route.tsx`; several wrap their
  whole body in a redundant `if (req.method === "POST")` and `return error` (the
  raw error object) on failure. Newer routes (`/api/report`, `/api/auth/sms/*`)
  use proper `NextResponse.json` with status codes — follow the newer style.
- `.js`/`.tsx` are mixed inside `app/` and `strict: true` is on, so new `.ts`
  files inherit real typechecking that the `.js` ones dodge.
- `@/*` path alias maps to the repo root, so imports read `@/app/...`.
- Client-facing errors are mostly `alert()` + `console.log` with emoji prefixes.
- Tailwind 3 is configured, but most styling is in global CSS.

## Stack notes

- **Next.js 15 App Router**, React 19, ~21 API routes
- **Stytch** SMS/email auth — ~2.5k users, free tier caps at 10k. Replacing this
  with a custom auth backend is under consideration (the SMS half already has
  been); don't assume Stytch is permanent
- **AWS SDK v2** (`aws-sdk`) is what the code actually uses — S3 in
  `/api/report`, SNS in `smsService`. `@aws-sdk/client-s3` (v3) is in
  `package.json` but **unused**; so are `react-router-dom` and
  `next-iron-session`. The LTD Lambda repos use v3, so don't copy patterns
  across without checking which SDK the file is on
- Blog is 10 hardcoded pages under `app/(root)/blog/post/1..10`

## Hosting

- Currently deployed on **Vercel** (project `fth`, re-created Aug 2026)
- Environments: alpha = `localhost:3000`, beta = `fth-beta.vercel.app`
  (`beta` branch, stale since Jul 2025), prod = `freetaxhistory.com` (`main`)
- The client picks the environment from **`window.location`**, not env vars:
  `signup`, `loginPass` and the `sms` pages build Stytch magic-link redirect URLs
  from the hostname (`local`/`alpha` → alpha, `beta` → beta, `.com` → prod).
  Any other host, such as a Vercel preview URL, falls through and sends prod or
  empty redirect URLs. Each redirect URL must also be registered in that
  environment's Stytch project, or the link fails with
  `no_match_for_provided_magic_link_url`
- **Preference is to move to AWS Amplify** — the rest of the LTD estate is AWS,
  and the admin console already deploys there. Don't add Vercel-specific
  primitives (edge config, Vercel KV, `@vercel/*` packages) without flagging it,
  since they'd have to be unwound

### Redeploy checklist (learned in the Aug 2026 republish)

1. Vercel hard-blocks App Router builds on vulnerable Next versions (15.3.1 and
   15.3.6 were blocked; 15.3.8 passed). Bump with
   `npm i next@<ver> --package-lock-only` to avoid `ENOTEMPTY` in `node_modules`.
2. Pull first; the local clone has been behind `origin/main` before.
3. Set env vars **before** the first build. `NEXT_PUBLIC_*` are inlined at build
   time, so adding them later needs a rebuild with the build cache off. The Aug
   2026 portal hang was most likely missing `NEXT_PUBLIC_STYTCH_*`.
4. Reattach the domain under project Settings → Domains. Never remove and re-add
   it at account level; that forces a new certificate.
5. Smoke test in order: homepage on the real domain → intake submit → case
   lands in Logics → portal report opens → chat replies.

### Gotchas

- `app/components/privateRoute.tsx` must wait for Stytch `isInitialized` before
  redirecting, or a page refresh sends users back to login.
- AWS SDK v2 is large; across ~21 routes, Vercel functions can hit the 250 MB
  limit. The mitigation is `outputFileTracingExcludes`, which `next.config.ts`
  does not set yet.
- SNS "sent" does not mean delivered. Expect 20–30% SMS loss; there is no
  delivery-status logging, and SNS FIFO topics cannot send SMS or email.
- IRS transcripts are digital PDFs: parse their text (`pdf-parse`), don't OCR them.

### Unmerged branches with real work

`origin/compConsult` (Jan 2026, ~1.8k lines): a $50 "compliance consultation"
upsell for users with unfiled years. It is **not on `main`**, so it isn't live.
`unfiledYrs`, `financialInterviewValid`, `authFlow` and `mobileTHRfix` are also
unmerged. Check them before rebuilding those features.

## Local paths

- Repo: `github.com/Mica-Oz/fth`
- Local clone: `~/Documents/FTH/fth`
- **Case matters on macOS** — `~/Documents/fth` resolves to the parent folder,
  not the repo. Use the capitalised `FTH` path

## Environment files

All gitignored (`.env*`). `.env.local` is the only complete one — it is what
`next dev` reads. `.env.beta` and `.env.live` are **stale snapshots** from mid-
2025: they predate the custom SMS auth and chat, so they lack `JWT_SECRET`,
`SMS_SENDER_ID` and `GEMINI_API_KEY`. Swapping one in will silently break the
SMS leg of login and `/api/chat`. `.env.example` is the canonical key list and
includes the `auto/ths-automation` keys (`POSTGRES_*`, `IRS_LOGICS_*`,
`DAILY_RUN_TIME`, `HEADLESS_BROWSER`).

## Sibling folders in `~/Documents/FTH` (outside this repo)

The parent folder is a loose workspace, not a monorepo. Relevant pieces:

- `../backend/` — one-off ESM Node scripts against the **FTH Postgres on AWS
  RDS** (`fth-db`, `clients` table), which is the store `ths-automation` writes
  to: `run-sql.js '<SQL>'`, registry→DB `migration-script.js`, and
  `stytch-scrape.js` (Stytch users → DB). The `*-registry*.json` /
  `*-bank-*.json` files there are client PII.
- `../Utilities/` — CommonJS ops scripts: Stytch user export, a daily user
  report that joins Stytch users to Logics cases, and an Express
  `proxy-server.js` for Logics `FindCaseByEmail`. Its `ths-automation/` is an
  **older copy**; the current one is `auto/ths-automation/` here.
- `../pdf-demo/` — the original static pdf-lib + signature-pad prototype of
  the 8821 fill/sign flow. Reference only.

Scripts in `backend/` and `Utilities/` **hardcode live credentials** (RDS
password, Stytch live secrets, Logics API keys) instead of reading env. Don't
copy those patterns or values into this repo; read from env instead.

## Domain: what this app actually does

1. **8821 pipeline (built and working).** The app collects taxpayer consent and
   submits Form 8821 to the IRS via the **IRS Logics fax-to-IRS API function**.
   This is the authorisation that lets us pull someone's transcripts.
2. **The 8821 intake also collects assets, income and related financial
   details** — so FTH already holds 433-style financial data, not just
   transcript data. That matters for resolution eligibility, and it's an asset
   most competitors don't have at intake.
3. **Transcript retrieval (the process blocker).** Currently depends on desktop
   automation against **THS (Tax Help Software)** to pull the tax history
   report. That automation is `auto/ths-automation/`, an untracked Windows-only
   side project that runs on one office PC. Its pipeline:
   - Puppeteer scrapers in `src/browser/` pull qualifying Logics cases into
     `data/clients-YYYY-MM-DD.json`.
   - `src/desktop/ths-phase1-launcher.js` drives the THS desktop app with
     PowerShell `SendKeys`, reading the screen through `tesseract.js` OCR of
     screenshot regions.
   - The `filter-*` scripts parse the transcript PDFs with `pdf-parse`. A filed
     year reads Original or Amended; an unfiled year reads No, RDNF or SFR.
     Balance owed is also extracted.
   - Results are pushed to S3 and to the RDS Postgres. The web app never reads
     that database. It holds client PII and its own `.env`; it has its own
   `.gitignore` covering `logs/`, `*.pdf`, `*-registry*.json` and `data/` —
   don't defeat those. The goal is direct **IRS TDS (Transcript Delivery
   System)** API access to replace it, so don't deepen the coupling to THS
   without flagging that it's on the way out.
4. **Resolution offers (the biggest missing piece).** Analysing the actual
   transcripts and generating resolution plans is NOT built. This is the gap
   that stalled the project in 2025 — it needs tax-domain guidance, not more
   engineering. If a task depends on resolution logic being defined, say so
   rather than inventing it. The planned design (Aug 2026) has three layers:
   - **Layer 1, deterministic extraction:** a normalized transcript schema, an
     IRS transaction-code table, a CSED calculator with tolling, and a
     compliance check.
   - **Layer 2, rules engine:** guaranteed, streamlined and partial-pay IAs,
     OIC, CNC and first-time abatement, using IRS Collection Financial
     Standards. It includes a CSED guardrail and shows suppressed options with
     the reason each was suppressed.
   - **Layer 3, LLM narrative only:** every figure is injected from Layer 1.
   **No LLM touches arithmetic.** Cross-checking self-reported intake against
   transcript data is an underwriting signal for the financing partner.
   Financing is the partner's white-labeled product; FTH only controls where it
   appears in the flow.

## Aug 2026 relaunch

- Michael greenlit finishing it; LTD is now partnered with a financing company,
  so the app can offer **resolution financing**
- Target: "as built as possible" in **2 weeks**
- Scope Mica wants: **complete UI + flow overhaul**
- LTD platform work continues in parallel — this is not a full-time sprint
- People who unblock work: **Michael** (owner, decides), **James Grant**
  (resolution business rules; owes answers to the resolution-logic
  questionnaire), **Vince** (LTD's ERO; the only person who can apply for the
  IRS TDS API Client ID)
- What the Aug 2026 sprint actually shipped is unrecorded; `main`'s last commit
  is the Aug 11 2026 Next bump. As of Nov 2026 the site is idle, and Mica is
  considering folding FTH into a Kiewi tax-software venture with LTD

## Working notes

- Mica is the only engineer. There's no team convention to defer to; ask when
  a choice is load-bearing rather than guessing at house style
- Prefer surgical, verifiable changes over broad refactors. In the LTD repos the
  established pattern is: make the change → typecheck → build → verify against
  real data with a throwaway script → then deploy
- When something breaks that used to work, **roll back to last-known-good and
  redeploy before adding any new code**. That one habit would have saved two
  days on the LTD scraper outage in Aug 2026
- Don't add dependencies without flagging the cost — this codebase is
  maintained by one person alongside another full platform