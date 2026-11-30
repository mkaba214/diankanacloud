# Diankana Cloud — Architecture and change log

Last updated: 29 November 2026 · Mohamed Adama Kaba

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

  IDX --> BUILD --> PAGES --> GHP["GitHub Pages<br/>dist/: 28 pages + 404"]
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
| Pages and content | `index.html` | All views (home, topics, world, archives, Ask, About, Contact, privacy) and the `ARTICLES` list. Client-side routing through `go()` and `render()`, and the FR/EN switch through `setLang()`. |
| Build | `scripts/build.mjs` | Renders every route with jsdom into `dist/`, with its own title, description, canonical link and og:image, plus sitemap and robots.txt. Builds the Tailwind CSS and copies `img/`. |
| Article checks | `scripts/validate-articles.mjs` | Fails the build on a missing or invalid field: text, sources, audiences, image licence and size. |
| Deploy | `.github/workflows/pages.yml` | On a PR: `npm audit`, the tests, then the build. On `main`: the same, then publish to GitHub Pages. |
| News leads | `.github/workflows/content-refresh.yml`, `scripts/refresh/` | Every other day, looks for new stories on GDELT and opens a draft PR with `staging/leads-*.json`. Nothing is published without review. |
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
| this PR | — | Infrastructure diagram image | `docs/infrastructure.svg`, `docs/architecture.md` |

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
