# Diankana Cloud — Architecture and change log

Last updated: 8 December 2026 · Mohamed Adama Kaba

diankanacloud.com is a static, bilingual (FR/EN) site built from a single `index.html`. A few Firebase services handle the dynamic parts: comments, contact messages, the Ask AI answers and the contact emails. The rules behind each part are in [requirements.md](requirements.md).

## Overview

![Infrastructure of diankanacloud.com: GitHub builds and serves the pages; the browser talks to Firebase; contact messages are checked with reCAPTCHA Enterprise and emailed through Brevo and Cloudflare Email Routing; askAI asks Groq for answers.](infrastructure.svg)

The same view as editable Mermaid text:

```mermaid
flowchart LR
  subgraph Repo["GitHub repo mkaba214/diankanacloud"]
    IDX["index.html<br/>(pages, ARTICLES, all JS)"]
    BUILD["scripts/build.mjs<br/>+ validate-articles.mjs"]
    FN["functions/<br/>askai.js · contact-mail.js"]
    RULES["firestore.rules"]
    REFRESH["scripts/refresh/<br/>find-leads.mjs"]
  end

  subgraph CI["GitHub Actions"]
    PAGES["pages.yml<br/>audit → tests → build → deploy"]
    CRON["content-refresh.yml<br/>every 2 days, 06:30 UTC"]
  end

  IDX --> BUILD --> PAGES --> GHP["GitHub Pages<br/>dist/: 35 pages + 404"]
  CRON --> REFRESH -->|"draft PR: staging/leads-*.json"| Repo
  DNS["Cloudflare<br/>DNS + email routing"] --> GHP

  V(("Visitor")) --> GHP
  V -->|"Ask the AI"| ASK["askAI<br/>europe-west1"] -->|"passages + question"| GROQ["Groq LLM"]
  V -->|"comments, messages<br/>(App Check token)"| FS[("Firestore nam5<br/>comments · messages")]
  V -->|"Google sign-in"| AUTH["Firebase Auth"]
  V -.->|"visit beacon"| CFWA["Cloudflare Web Analytics"]
  V -.->|"ads"| ADS["Google AdSense"]
  V -.->|"invisible + checkbox"| RC["reCAPTCHA Enterprise"]

  FS -->|"on new message"| MAIL["mailContactMessage<br/>us-central1"]
  MAIL -->|"check tick"| RC
  MAIL -->|"send email"| BREVO["Brevo"] --> INBOX["contact@diankanacloud.com"]

  FN -.->|"firebase deploy --only functions"| ASK
  FN -.-> MAIL
  RULES -.->|"published in the console"| FS
```

Solid arrows are requests at run time. Dotted arrows are third-party scripts in the page, or manual deploys.

## Parts

| Part | Where | What it does |
| --- | --- | --- |
| Pages and content | `index.html` | All views (home, topics, world, archives, Ask, About, Contact, privacy) and the `ARTICLES` list. An article can carry an optional data table (`table`), with no Source column, and press outlets are not named in the article text: sources are listed at the bottom of the article. Client-side routing through `go()` and `render()`, and the FR/EN switch through `setLang()`, which also sets `<html lang>`. |
| Build | `scripts/build.mjs` | Renders every route with jsdom (v31) into `dist/`, with its own title, description, canonical link and og:image, plus sitemap and robots.txt. Writes a redirect page for each old article address in `MOVED` (merged or removed articles). Builds the Tailwind CSS and copies `img/`, `ads.txt` and `favicon.ico`. |
| Article checks | `scripts/validate-articles.mjs` | Fails the build on a missing or invalid field: text, sources, audiences, image licence and size. |
| Deploy | `.github/workflows/pages.yml` | On a PR: `npm audit`, the tests, then the build. On `main`: the same, then publish to GitHub Pages. |
| News leads | `.github/workflows/content-refresh.yml`, `scripts/refresh/` | Every other day, looks for new stories in the RSS feeds of AGP, the Presidency, the Ministry of Mines and Guinee7 (and on GDELT when it answers) and opens a draft PR with `staging/leads-*.json`. Nothing is published without review. |
| Ask AI | `index.html` (`askBot`), `functions/askai.js` | Searches the articles in the browser (BM25), then sends the top passages to `askAI`, which asks Groq for an answer. Falls back to the passage found if the AI is unavailable. Has a circuit breaker and a per-IP limit. |
| Contact | `index.html` (`submitContact`), `functions/contact-mail.js` | The form needs the checkbox tick, then writes to Firestore `messages`. `mailContactMessage` checks the tick with reCAPTCHA Enterprise, then emails the message through Brevo (100 a day at most). |
| Comments | `index.html`, `firestore.rules` | Readers sign in with Google to comment. Authors and the administrator can delete. |
| Security | `firestore.rules`, App Check | Rules allow only the expected fields. App Check (invisible reCAPTCHA) protects the Firestore and Auth requests. |
| Measurement and ads | `index.html` head | Cloudflare Web Analytics (cookieless) and AdSense automatic ads. |
| Secrets | Firebase Secret Manager | `GROQ_API_KEY`, `BREVO_API_KEY`. Nothing secret is stored in the repo. |

## Change log

Each line is a merged pull request on `main`, oldest first.

| PR | Merged | Change | Main files |
| --- | --- | --- | --- |
| #1 | 2026-11-25 | Ask AI upgrade: Groq answers on top of local search, with fallback | `functions/askai.js`, `index.html` |
| #2 | 2026-11-25 | Article checks, Archives page, content refresh job | `scripts/validate-articles.mjs`, `content-refresh.yml` |
| #3 | 2026-11-25 | Content refresh: retry GDELT for longer | `scripts/refresh/` |
| #4 | 2026-11-25 | News leads for review (25 Nov) | `staging/` |
| #5 | 2026-11-25 | Articles: gold-panning ban (published), BCRG gold trial (hidden) | `index.html` |
| #6 | 2026-11-25 | Mark those two articles verified | `index.html` |
| #7 | 2026-11-28 | News leads for review (27 Nov) | `staging/` |
| #8 | 2026-11-28 | Email each contact message through Brevo | `functions/contact-mail.js`, `functions/index.js` |
| #9 | 2026-11-28 | Privacy: contact messages emailed through Brevo | `index.html` |
| #10 | 2026-11-28 | Privacy: what Ask AI sends to Groq | `index.html` |
| #11 | 2026-11-28 | Three news articles with IT advice (fuel/IMF, mining, telecoms) | `index.html`, `scripts/validate-articles.mjs` |
| #12 | 2026-11-28 | Mark the three articles verified | `index.html` |
| #13 | 2026-11-28 | Partner and sponsor banner above the menu | `index.html` |
| #14 | 2026-11-28 | Contact intro mentions partnership and sponsorship | `index.html`, `scripts/build.mjs` |
| #15 | 2026-11-28 | Partnership prefill only from the banner | `index.html` |
| #16 | 2026-11-29 | Full name Mohamed Adama Kaba | `index.html`, `scripts/build.mjs`, docs |
| #17 | 2026-11-29 | About page: photo, name and title centred together | `index.html` |
| #18 | 2026-11-29 | Official logo image in the header, FR and EN | `index.html`, `img/logo-header-*.png` |
| #19 | 2026-11-29 | Cloudflare Web Analytics and the privacy page | `index.html` |
| #20 | 2026-11-29 | Remove the AI-content labels and "personal project" | `index.html`, `scripts/build.mjs` |
| #21 | 2026-11-29 | Show the reCAPTCHA badge on contact and article pages | `index.html` |
| #22 | 2026-11-29 | Official sources first (Simandou, November mining) | `index.html` |
| #23 | 2026-11-29 | Freely licensed photos on seven articles, per-article link previews | `index.html`, `img/articles/`, build, checks |
| #24 | 2026-11-29 | Fix: badge hidden inside App Check's container | `index.html` |
| #25 | 2026-11-29 | Ask the AI: Diankana Cloud articles only, no Wikipedia | `index.html`, `scripts/build.mjs`, `data/` removed |
| #26 | 2026-11-29 | reCAPTCHA badge inside the contact form | `index.html` |
| #27 | 2026-11-29 | "I'm not a robot" checkbox, checked by the server | `index.html`, `functions/`, `firestore.rules` |
| #28 | 2026-11-29 | MIAGE degree (FR), requirements and architecture docs | `index.html`, `docs/` |
| #29 | 2026-12-08 | Infrastructure diagram image | `docs/infrastructure.svg`, `docs/architecture.md` |
| #30 | 2026-11-30 | Home intro and About page: new wording for all audiences | `index.html`, `scripts/build.mjs`, `docs/requirements.md` |
| #31 | 2026-11-30 | New logo; "Energy" instead of "Oil" in English (merged into #30's branch, reached `main` with #32) | `index.html`, `img/` |
| #32 | 2026-11-30 | Favicon from the mountain icon | `index.html`, `img/` |
| #34 | 2026-12-05 | Home shows only the headline; root `favicon.ico` and `?v=2` on icon links | `index.html`, `favicon.ico`, `scripts/build.mjs` |
| #35 | 2026-12-05 | Two Tech articles: digital criminal record, children's online safety | `index.html` |
| #36 | 2026-12-05 | Functions: websocket-driver 0.8.3 (npm audit fix) | `functions/package-lock.json` |
| #37 | 2026-12-05 | Tech articles verified, official sources, photo | `index.html`, `img/articles/` |
| #38 | 2026-12-05 | Orange article: head-office photo removed | `index.html`, `img/articles/` |
| #39 | 2026-12-08 | Official sources added to six articles (merged through #46) | `index.html` |
| #40 | 2026-12-05 | Requirements: official websites to check first | `docs/requirements.md` |
| #42 | 2026-12-06 | World article: AI and cryptography, the move to post-quantum | `index.html`, `img/articles/` |
| #43 | 2026-12-06 | AI and cryptography article verified; Claude note removed from the November AI article | `index.html` |
| #44 | 2026-12-06 | Requirements: every official site used as a source is listed | `docs/requirements.md` |
| #45 | 2026-12-06 | French: « Énergie » instead of « Pétrole » | `index.html`, `scripts/build.mjs`, `docs/requirements.md` |
| #46 | 2026-12-08 | AdSense "low value content": overlapping articles merged, certification guides removed, old addresses redirected (`MOVED`) | `index.html`, `scripts/build.mjs`, `docs/requirements.md` |
| #47 | 2026-12-08 | Bauxite, gold, offshore and fuel-distribution articles expanded from official sources | `index.html` |
| #48 | 2026-12-08 | Those four verified; 2023 Kaloum depot explosion added; SGP and SONAP clarified | `index.html` |
| #49 | 2026-12-08 | Mining article: Siguiri, retraining gold panners | `index.html`, `img/articles/` |
| #50 | 2026-12-08 | Siguiri article verified | `index.html` |
| #51 | 2026-12-08 | Change log brought up to date (#29–#50) | `docs/architecture.md` |
| #52 | 2026-12-08 | Mining article: review of the Guinea–China $20bn framework agreement, with the first article data table; About page highlights SGP; new official sites | `index.html`, `scripts/validate-articles.mjs`, `img/articles/`, `docs/requirements.md` |
| #53 | 2026-12-08 | Guinea–China article verified | `index.html` |
| #54 | 2026-12-13 | Mining articles: Nimba Mining convention; alumina refineries, Simandou and bauxite index. Wide tables scroll inside their box on mobile (`min-w-0`) | `index.html`, `img/articles/`, `docs/requirements.md` |
| #55 | 2026-12-13 | Those two articles verified | `index.html` |
| #56 | 2026-12-13 | `<html lang>` follows the FR/EN switch | `index.html` |
| #57 | 2026-12-13 | Content refresh: official RSS feeds first (AGP, Presidency, Ministry of Mines, Guinee7), GDELT optional; world news and politics left out | `scripts/refresh/`, `content-refresh.yml`, docs |
| #58 | 2026-12-13 | Change log brought up to date (#51–#57); page count 28 | `docs/architecture.md`, `docs/infrastructure.svg` |
| #60, #61 | 2026-12-18 | News leads of 16 and 17 December kept in `staging/` (not published) | `staging/` |
| #62 | 2026-12-18 | Energy article: Energy Efficiency Agency (AME) launched; EDG's 2,300 vs 800 GNF per kWh | `index.html`, `img/articles/` |
| #63 | 2026-12-18 | Tech article: national telecoms policy in validation; ARPT's first Cyber Challenge | `index.html` |
| #64 | 2026-12-18 | Those two articles verified | `index.html` |
| #65 | 2026-12-18 | Ministry of Energy added to the official sites and made the AME article's main source | `index.html`, `docs/requirements.md` |
| #67 | 2026-12-20 | Mining article: Layidi sovereign fund and Nimba Mining agreement signed into law; Simandou 2026 shipments | `index.html`, `img/articles/` |
| #68 | 2026-12-20 | Mining revenue article verified; article tables no longer have a Source column (sources stay at the bottom) | `index.html` |
| #69 | 2026-12-20 | Change log brought up to date (#58–#68); page count 31 | `docs/architecture.md`, `docs/infrastructure.svg` |
| #72 | 2026-12-23 | Press outlet names removed from article text, tables and notes (sources stay at the bottom); differing figures attributed to "one source / another source" | `index.html` |
| #73 | 2026-12-23 | Energy article on EDG grid losses, Amaria and Kankan; Tech article on the digital passport platform; EDG added to the official websites | `index.html`, `img/articles/`, `docs/requirements.md` |
| #74 | 2026-12-23 | jsdom upgraded 25 → 31 after a parse5 advisory failed the deploy audit | `package.json`, `package-lock.json` |
| #75 | 2026-12-23 | EDG and passport articles verified; change log brought up to date (#69–#74); page count 33 | `index.html`, `docs/architecture.md`, `docs/infrastructure.svg` |
| #78 | 2026-12-27 | Tech article on GFO's fibre network and its Bpifrance financing; Mining article on the Kérouané local development agreement with Baowu Winning Consortium Simandou; Journal officiel, CMS legal library and Huawei added to the official websites | `index.html`, `img/articles/`, `docs/requirements.md` |
| #79 | 2026-12-27 | GFO and Kérouané articles verified; change log brought up to date (#75, #78); page count 35 | `index.html`, `docs/architecture.md`, `docs/infrastructure.svg` |
| #80 | 2026-12-27 | GFO article: GFO's own website becomes the main source (€8,982,000 agreement, shareholders EDG and Mouna Group Technologies, about 1,200 km at end 2023); guineefibre.com added to the official websites | `index.html`, `docs/requirements.md` |
| #81 | 2026-12-27 | Holiday banner (FR/EN) between the partner banner and the header, removed automatically after 10 January 2027 | `index.html` |
| this PR | — | Change log brought up to date (#79–#81); holiday banner noted in the requirements | `docs/architecture.md`, `docs/requirements.md` |

Changes made outside the repo:

- **Firebase:**
  - secrets `GROQ_API_KEY` and `BREVO_API_KEY`;
  - functions deployed by hand after #1, #8 and #27;
  - Firestore rules published in the console after #27.
- **Cloudflare:**
  - Email Routing for contact@diankanacloud.com;
  - Web Analytics switched to the JS snippet (#19).
- **Google Cloud reCAPTCHA:** the checkbox key `6LerhTgu…` created for #27.
- **Brevo:** sender domain verified (SPF, DKIM, DMARC).

When you merge a new PR, add a line here.
