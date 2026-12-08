// Builds the publishable site into dist/.
//
//   npm run build            -> dist/ (what GitHub Pages serves)
//   python3 -m http.server -d dist 8000   -> preview at http://localhost:8000
//
// index.html stays the single source. For every page (/, /topics/, /articles/<id>/ ...)
// the script runs the page's own JavaScript in jsdom and saves the rendered HTML, so each
// address has its real content, title and description for Google and AdSense.
import { JSDOM, VirtualConsole } from 'jsdom';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { validateArticles } from './validate-articles.mjs';

const SITE = 'https://diankanacloud.com';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const DIST = path.join(ROOT, 'dist');
const rel = p => path.join(ROOT, p);

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(path.join(DIST, 'assets'), { recursive: true });

// 1. Stylesheet (Tailwind v3, scans index.html) + content hash for cache busting
execFileSync(path.join(ROOT, 'node_modules/.bin/tailwindcss'),
  ['-c', 'tailwind.config.js', '-i', 'styles/tailwind.input.css', '-o', 'dist/assets/site.css', '--minify'],
  { cwd: ROOT, stdio: ['ignore', 'ignore', 'inherit'] });
const cssHash = createHash('sha256').update(fs.readFileSync(path.join(DIST, 'assets/site.css'))).digest('hex').slice(0, 10);

// 2. Static files
for (const dir of ['img']) fs.cpSync(rel(dir), path.join(DIST, dir), { recursive: true });
fs.copyFileSync(rel('CNAME'), path.join(DIST, 'CNAME'));
for (const f of ['ads.txt', 'favicon.ico']) if (fs.existsSync(rel(f))) fs.copyFileSync(rel(f), path.join(DIST, f));

const source = fs.readFileSync(rel('index.html'), 'utf8')
  .replace('href="/assets/site.css"', `href="/assets/site.css?v=${cssHash}"`);
if (!source.includes(`site.css?v=${cssHash}`)) throw new Error('stylesheet <link href="/assets/site.css"> not found in index.html');

// 3. Render one page
const quiet = new VirtualConsole();   // jsdom can't scroll or load Firebase; that's fine here
async function render(urlPath) {
  const dom = new JSDOM(source, { url: SITE + urlPath, runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: quiet });
  const { window } = dom;
  await new Promise(r => window.setTimeout(r, 50));
  return dom;
}

function finish(dom, { title, description, canonical, noindex = false, image = null }) {
  const { document } = dom.window;
  // drop anything that only makes sense live in a browser
  for (const id of ['comments-wrap', 'ask-answer']) { const e = document.getElementById(id); if (e) e.innerHTML = ''; }
  document.title = title;
  const head = document.head;
  const meta = (attr, key, content) => {
    const m = document.createElement('meta'); m.setAttribute(attr, key); m.setAttribute('content', content); head.appendChild(m);
  };
  meta('name', 'description', description);
  if (noindex) meta('name', 'robots', 'noindex');
  if (canonical) {
    const l = document.createElement('link'); l.rel = 'canonical'; l.href = canonical; head.appendChild(l);
    meta('property', 'og:url', canonical);
  }
  meta('property', 'og:site_name', 'Diankana Cloud');
  meta('property', 'og:title', title);
  meta('property', 'og:description', description);
  meta('property', 'og:type', canonical && canonical.includes('/articles/') ? 'article' : 'website');
  meta('property', 'og:locale', 'fr_FR');
  meta('property', 'og:image', SITE + (image ? image.src : '/img/og-image.png'));
  meta('property', 'og:image:width', String(image ? image.width : 1200));
  meta('property', 'og:image:height', String(image ? image.height : 630));
  meta('name', 'twitter:card', 'summary_large_image');
  const html = '<!DOCTYPE html>\n' + document.documentElement.outerHTML;
  dom.window.close();
  return html;
}

function write(urlPath, html) {
  const file = path.join(DIST, urlPath, urlPath.endsWith('.html') ? '' : 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

// 4. Check the articles first: a missing field, a duplicate id or HTML in the text fails the build
{
  const dom = await render('/');
  let articles, topics;
  try {
    ({ articles, topics } = JSON.parse(dom.window.eval('JSON.stringify({articles: ARTICLES, topics: TOPICS.map(t => t.key)})')));
  } catch (e) {
    console.error('ARTICLES check failed: could not read ARTICLES from index.html. The page script did not run;'
      + ' look for a syntax error or a "</script>" inside article text.\n  ' + e.message);
    process.exit(1);
  }
  dom.window.close();
  const problems = validateArticles(articles, topics);
  if (problems.length) {
    console.error(`ARTICLES check failed (${problems.length}):\n  ` + problems.join('\n  '));
    process.exit(1);
  }
}

// 5. Pages
const PAGES = {
  '/':          ['Diankana Cloud — Tech · Mines · Énergie',
                 "Guides pratiques en français et en anglais sur la tech, les mines et l'énergie en Guinée, vérifiés avant publication."],
  '/topics/':   ['Sujets — Diankana Cloud', 'Tous les guides Diankana Cloud : technologie, mines (bauxite, fer, or) et énergie en Guinée.'],
  '/world/':   ['Ce qui se passe dans le monde — Diankana Cloud', "L'actualité internationale qui compte pour la tech, l'énergie et l'économie, résumée simplement en français et en anglais, avec ses sources."],
  '/archives/': ['Archives — Diankana Cloud', "Les actualités de plus de 30 jours publiées sur Diankana Cloud, toujours consultables et toujours trouvables par la recherche « Demander à l'IA »."],
  '/ask/':      ["Demander à l'IA — Diankana Cloud", "Posez une question sur la Guinée ou sur nos guides : réponses tirées des articles de Diankana Cloud."],
  '/about/':    ['À propos — Diankana Cloud', 'Diankana Cloud, créé par Mohamed Adama Kaba, consultant IT basé à New York, partage des guides utiles à la jeunesse guinéenne.'],
  '/contact/':  ['Contact — Diankana Cloud', 'Une idée de sujet, une source à proposer, une correction à signaler, un partenariat ou un sponsoring ? Écrivez à Diankana Cloud.'],
  '/privacy/':  ['Politique de confidentialité — Diankana Cloud', 'Quelles données Diankana Cloud collecte, pourquoi, où elles sont stockées et comment exercer vos droits.'],
};

const urls = [];
const today = new Date().toISOString().slice(0, 10);
let articles = [];

for (const [urlPath, [title, description]] of Object.entries(PAGES)) {
  const dom = await render(urlPath);
  if (urlPath === '/') articles = dom.window.eval('PUBLISHED.map(a => ({id: a.id, date: a.date, title: a.title.fr, summary: a.summary.fr, image: a.image || null}))');
  write(urlPath, finish(dom, { title, description, canonical: SITE + urlPath }));
  urls.push({ loc: SITE + urlPath, lastmod: today });
}

for (const a of articles) {
  const urlPath = `/articles/${a.id}/`;
  const dom = await render(urlPath);
  const active = dom.window.document.querySelector('.view.active');
  if (!active || active.id !== 'view-article') throw new Error(`article page ${urlPath} did not render`);
  if (a.image && !fs.existsSync(path.join(ROOT, a.image.src))) throw new Error(`article ${a.id}: image file ${a.image.src} is missing`);
  write(urlPath, finish(dom, { title: `${a.title} — Diankana Cloud`, description: a.summary, canonical: SITE + urlPath, image: a.image }));
  urls.push({ loc: SITE + urlPath, lastmod: a.date || today });
}

// Old article addresses (merged or removed articles, MOVED in index.html): a small page that
// sends visitors and search engines to the new address. Not listed in the sitemap.
{
  const dom = await render('/');
  const moved = JSON.parse(dom.window.eval('JSON.stringify(MOVED)'));
  dom.window.close();
  for (const [id, to] of Object.entries(moved)) {
    if (articles.some(a => a.id === id)) throw new Error(`MOVED: "${id}" is still a published article`);
    const target = to.match(/^\/articles\/([a-z0-9-]+)\/$/);
    if (target && !articles.some(a => a.id === target[1])) throw new Error(`MOVED: "${id}" points to ${to}, which is not a published article`);
    write(`/articles/${id}/`, `<!DOCTYPE html>\n<html lang="fr"><head><meta charset="utf-8"><title>Diankana Cloud</title>`
      + `<link rel="canonical" href="${SITE}${to}"><meta name="robots" content="noindex">`
      + `<meta http-equiv="refresh" content="0; url=${to}"><script>location.replace(${JSON.stringify(to)})</script>`
      + `</head><body><p><a href="${to}">${SITE}${to}</a></p></body></html>\n`);
  }
}

// 404: the home page, not indexed (GitHub Pages serves it for unknown addresses)
write('/404.html', finish(await render('/'), { title: 'Page introuvable — Diankana Cloud',
  description: "Cette page n'existe pas.", canonical: null, noindex: true }));

// 6. sitemap.xml and robots.txt
fs.writeFileSync(path.join(DIST, 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map(u => `  <url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod></url>`).join('\n') + '\n</urlset>\n');
fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);

console.log(`Built ${urls.length} pages + 404 into dist/ (site.css?v=${cssHash})`);
