# Diankana Cloud — Site requirements and settled decisions

Last updated: 29 November 2026 · Mohamed Adama Kaba

This file records what has been decided for diankanacloud.com, so settled questions are not reopened. Each rule says what applies and, in brackets, the PR that put it in place. To change a rule, edit it here in the same PR that changes the site. The Ask AI feature has its own spec: [diankana-cloud-ask-ai-requirements.md](diankana-cloud-ask-ai-requirements.md). How the parts fit together, and the full change log, are in [architecture.md](architecture.md).

## Identity and wording

- The owner's name is **Mohamed Adama Kaba** everywhere on the site and in documents. File names and URLs keep their current form (`img/mohamed-kaba.jpg`, `linkedin.com/in/mohamed-a-kaba/`). [#16]
- About page, French: « Maîtrise en MIAGE (Méthodes Informatiques Appliquées à la Gestion des Entreprises) — Université de Labé ». The English version keeps "Master's in Computer Science — University of Labé". [#28]
- On the About page, the photo, name and title are centred together as one block. [#17]
- The header uses the official logo image, which switches between French (Tech · Mines · Pétrole) and English (Tech · Mines · Energy) with the language buttons. Link previews use `img/og-image.png` unless an article has its own photo. [#18, #23]
- The browser-tab icons come from the logo's mountain icon: the mountain alone at 32 px, the full icon (mountain, circuit, waves) at 180 and 192 px.[#32] `favicon.ico` at the site root has the same mountain. When an icon changes, bump the `?v=` number on its link so browsers drop the cached copy. [#34]
- Audience: students, graduates, enterprises and institutions, with a focus on Guinean youth. The home intro and the About page ("About Diankana Cloud", "Meet the Founder") use the owner's wording of 29 November 2026, in English and French. [#30] The home page shows only the headline; the two paragraphs that followed it are on the About page, under "About Diankana Cloud". [#34]
- The site says "Energy" in English and « Énergie » in French where it used to say "Oil" / « Pétrole »: tagline, topic name, page text, page titles and descriptions. Facts about actual crude oil in articles (prices, imports, offshore searches), company names (Société Nationale des Pétroles) and source titles keep the word oil / pétrole. The topic's internal key stays `petrole` so links keep working. The French logo image still reads « Pétrole » until a new image is supplied. [#31, #45]
- Never describe the site as a « projet personnel » or "personal project". [#20]
- No labels saying content is AI-generated or AI-assisted: no badges, no footer line, no mention in page descriptions. The "Demander à l'IA / Ask the AI" feature keeps its name. [#20]
- Diankana Cloud is a stand-alone project. It is never linked to or mentioned alongside any other project of the owner.

## Articles and sources

- Topics are tech, mining and energy (oil) in Guinea, plus a "Le monde / World" section. General politics is out of scope.
- News articles follow the owner's template: a one-sentence takeaway, plain language, and a "Ce que cela change pour l'IT / What it means for IT" section with advice for students and new graduates, for IT teams and for IT services firms. The advice must be tied to the facts of the story. [#11]
- **Sources:** government and institutional websites come first (ministries, the presidency, the state news agency AGP, the IMF, World Bank and UN, official company releases). Press articles are extra sources, or the main source only when no official page exists. Every source is a page that was opened and read. [#22]
- **Official websites to check first** (main sites; each one opened and checked when added). The owner keeps adding sites; check that each new one opens before listing it. Whenever an article takes data from an official site that isn't listed yet, add its main address here in the same PR, so it isn't searched for again. Press sites are not listed. [#39, #40, #44]
  - **Government of Guinea:**
    - Presidency: https://presidence.gov.gn
    - Ministry of Economy and Finance: https://www.mef.gov.gn
    - Government portal: https://gouvernement.gov.gn
    - Ministry of Mines and Geology: https://mines.gov.gn
    - Ministry of Energy: https://www.energie.gov.gn
    - Ministry of Justice and Human Rights: https://justiceguinee.gov.gn
    - AGP (state news agency): https://agpguinee.com
    - ARPT (telecoms regulator): https://www.arpt.gov.gn
    - DTfA/WARDIP Guinée (World Bank-funded West Africa regional digital infrastructure programme): https://www.wardip-guinee.org.gn/en_GB
    - Simandou 2040 programme: https://www.simandou2040.gn (and its sub-pages)
    - ITIE Guinée (extractive industries transparency): https://itie-guinee.org
    - Journal officiel (Secrétariat général du Gouvernement: laws and decrees): https://journal-officiel.sgg.gov.gn
  - **Companies:**
    - CBG: https://www.cbg-guinee.com (English: https://cbg-guinee.com/en/)
    - SMB: https://www.smb-guinee.com
    - Nimba Mining Company: https://www.nimbamining.gn (English: https://nimbamining.gn/en/)
    - SONAP (Société nationale des pétroles): https://sonapguinee.com
    - EDG (Électricité de Guinée): https://edg.com.gn
    - GUILAB (La Guinéenne de Large Bande): https://guilab.com.gn
    - GFO (Guinéenne de Fibre Optique): https://guineefibre.com
    - Rio Tinto Guinée (SimFer): https://riotintoguinee.com (group Simandou page: https://www.riotinto.com/en/operations/projects/simandou)
    - AngloGold Ashanti: https://www.anglogoldashanti.com
    - Orange Guinée: https://www.orange-guinee.com (it refused automated access, so open it in a browser)
  - **International institutions:**
    - IMF: https://www.imf.org/en/countries/gin
    - EITI: https://eiti.org/countries/guinea
    - USGS: https://www.usgs.gov/centers/national-minerals-information-center/guinea
    - US trade.gov: https://www.trade.gov/country-commercial-guides
    - SEC EDGAR (US filings): https://www.sec.gov/edgar
    - planetGOLD (artisanal gold programme, UNEP and GEF): https://www.planetgold.org
    - European Investment Bank (EIB): https://www.eib.org
    - CMS (UN Convention on Migratory Species) legal library, which hosts a bilingual copy of the amended 2011 Mining Code: https://www.cms.int
  - **US government:**
    - White House (statements from ONCD and other offices): https://www.whitehouse.gov
  - **Tech companies:**
    - Anthropic: https://www.anthropic.com/news
    - OpenAI: https://openai.com/news/
    - Cloudflare: https://blog.cloudflare.com
    - NVIDIA newsroom: https://nvidianews.nvidia.com
    - Google: https://blog.google and https://cloud.google.com
    - Microsoft documentation: https://learn.microsoft.com
    - Amazon Web Services: https://aws.amazon.com
    - Orange group (Engage for Change): https://engageforchange.orange.com
    - Huawei (national backbone page): https://www.huawei.com
  - **No website found or reachable** (5 December 2026), so there's no need to search again unless the owner provides an address:
    - Nimba Gold Refinery: no website found. Use the Presidency instead.
    - National Assembly and the Ministry of Posts and Telecoms: their sites don't open.
    - Maroc Telecom: blocks automated access.
    - NSA (nsa.gov): blocks automated access. Its joint statements are also published on whitehouse.gov.
- Official and organiser figures are reported as stated, without comment on how reliable they are.
- **BCRG:** nothing about the BCRG (central bank) is published. Existing BCRG entries stay `hidden: true`, and BCRG remarks are left out of new articles. The data is kept for reference.
- Each article is checked by the owner before `verified: true` is set. News articles carry `archivable: true` and move to Archives after 30 days.
- One subject, one substantial article: no short or overlapping pages on the same subject. Add to the existing article instead, and aim for about 600 words or more. [#46]
- When an article is merged into another or removed, its old address keeps working: add it to `MOVED` in `index.html` (old id → new address). The build writes a redirect page for it and leaves it out of the sitemap. [#46]
- The cloud certification guides (AZ-900, AWS Cloud Practitioner, Google ACE) were removed on 7 December 2026, because the same information is everywhere online. They may come back later, rewritten for Guinean students. [#46]

## Images

- Images are retrieved, never generated.
- Only images whose licence allows reuse are used (Wikimedia Commons: CC BY, CC BY-SA, public domain). Each one shows its credit, its licence and "via Wikimedia Commons" under the photo, as the licences require. [#23]
- An article without a suitable free image has no image.
- Images are stored in `img/articles/<article-id>.jpg`, 1200 px wide at most. The article's photo is also its link-preview image.

## Ask the AI

- Answers come only from Diankana Cloud's own articles and notes. Wikipedia is no longer used, and no answer is labelled as coming from Wikipedia. [#25]
- When no article covers a question, the reply says so and points to the Contact page.
- Groq writes the answer from the passages found. The key is stored only as the Firebase secret `GROQ_API_KEY`.

## Contact form

- Each message is stored in Firestore (`messages`) and emailed to contact@diankanacloud.com through Brevo, with the visitor as Reply-To. Emails are capped at 100 per day. The key is stored only as the Firebase secret `BREVO_API_KEY`. [#8]
- Page intro: topic idea, source, correction, partnership or sponsorship proposal. [#14]
- The partnership banner above the menu stays visible. Its "Contact us" link pre-fills « Partenariat / sponsoring : », and only that link does. [#13, #15]
- Seasonal banners go between the partnership banner and the header, in both languages, with a `data-until` date after which the page removes them. The holiday banner runs until 10 January 2027. [#81]
- **Spam protection** [#21, #24, #26, #27]:
  - An "I'm not a robot" checkbox (reCAPTCHA key `6LerhTgu…`, Website · checkbox) must be ticked before sending.
  - The `mailContactMessage` function checks the tick with reCAPTCHA Enterprise before emailing. A message without a valid tick stays in Firestore but is not emailed.
  - The invisible reCAPTCHA (key `6LcL2C8…`, through Firebase App Check) keeps protecting Firestore. Its badge is hidden once the checkbox shows.
  - The written reCAPTCHA notice stays under the form and in the footer.

## Privacy and measurement

- The privacy page lists every service that receives visitor data: Firebase, Brevo, Groq, reCAPTCHA, Cloudflare Web Analytics, Google Fonts, AdSense and GitHub Pages. It is updated in the same PR as any change to them. [#9, #10, #19]
- Visit counts come from Cloudflare Web Analytics (cookieless, JS snippet, token `5a226667…`). Results are in Cloudflare → Analytics & Logs → Web analytics. [#19]
- AdSense (publisher `ca-pub-3873733054563926`) runs automatic ads. The site's own ad slots stay hidden until AdSense approves the site and real ad units are added.
- AdSense refused the site on 7 December 2026 for "Low value content". Before requesting a new review (about 4–6 weeks later), the short and overlapping articles are merged or expanded and new articles are published every week. [#46]

## How changes are made

- Tell the owner which files will change before changing them. Keep diffs small, and ask when something is ambiguous.
- Every change goes through a pull request. Nothing is pushed directly to `main`; the owner merges.
- Secrets are never pasted into chat and never committed.
- To change Firestore rules, publish them in the Firebase console. Pushing to GitHub does not update them.
- To deploy the Firebase functions, run `firebase deploy --only functions` from an up-to-date `main`, after the site PR it depends on is live.
