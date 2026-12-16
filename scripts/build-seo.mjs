// Builds the crawlable parts of the site:
//
//   1. sitemap.xml           every indexable game page and self-hosted build
//   2. llms.txt              a short map of the site for AI answer engines
//   3. index.html            the home head block, JSON-LD and the crawlable
//                            body that is served before React mounts
//   4. games/*.html          title, description and canonical for the
//                            self-hosted game builds
//
// It is idempotent: every block it writes sits between marker comments, so
// running it twice produces the same files.

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  GAME_META_END,
  GAME_META_START,
  GENRES,
  INFO_PAGES,
  SITE_URL,
  cleanText,
  coverUrl,
  escapeHtml,
  gameTitle,
  gameUrl,
  genreUrl,
  indexableGames,
  infoPagePath,
  infoPageUrl,
  pickPopular,
  renderHomeDocument,
  renderInfoPageHtml,
  renderLlmsTxt,
  renderSitemap,
  renderStaticGameMeta,
  replaceMarked,
  trimText,
} from "../seo/render.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (relative) => fs.readFileSync(path.join(root, relative), "utf8");
const write = (relative, contents) => fs.writeFileSync(path.join(root, relative), contents);

const catalog = JSON.parse(read("catalog.json"));
const content = JSON.parse(read("src/data/seoContent.json"));
const games = indexableGames(catalog);
const popular = pickPopular(games, content.popularIds);
const today = new Date().toISOString().slice(0, 10);

// A lastmod is only useful when it changes with the page. Stamping the build
// clock on every URL made each deploy claim the whole site had changed, which
// search engines learn to ignore. The date of the last commit that touched a
// page's inputs is truthful; uncommitted edits count as today.
function lastmodFor(paths) {
  try {
    const dirty = execFileSync("git", ["status", "--porcelain", "--", ...paths], {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    if (dirty) return today;
    const committed = execFileSync("git", ["log", "-1", "--format=%cs", "--", ...paths], {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    return /^\d{4}-\d{2}-\d{2}$/.test(committed) ? committed : today;
  } catch {
    // A source archive without git history still builds; it just cannot know
    // when the content changed.
    return today;
  }
}

const homeLastmod = lastmodFor([
  "index.html",
  "catalog.json",
  "src/data/seoContent.json",
  "seo/render.mjs",
]);
const genreLastmod = lastmodFor(["src/data/seoContent.json", "seo/render.mjs"]);
const gameLastmod = lastmodFor(["catalog.json", "seo/render.mjs"]);
const infoLastmod = lastmodFor(["seo/render.mjs"]);

if (games.length === 0) {
  console.error("build-seo: catalog.json has no indexable games");
  process.exit(1);
}

// ---------------------------------------------------------------- sitemap.xml

const entries = [
  { loc: `${SITE_URL}/`, changefreq: "daily", priority: "1.0", lastmod: homeLastmod },
  // The genre hubs are served by the Worker like /game/<id>, not as files, but
  // each one is a real indexable page and belongs in the sitemap.
  ...GENRES.map((genre) => ({
    loc: genreUrl(genre.slug),
    changefreq: "weekly",
    priority: "0.8",
    lastmod: genreLastmod,
  })),
  // About, privacy, the device guide and the comparison page are static
  // documents, but they are real pages and belong in the sitemap.
  ...INFO_PAGES.map((page) => ({
    loc: infoPageUrl(page.slug),
    changefreq: "monthly",
    priority: "0.5",
    lastmod: infoLastmod,
  })),
  ...games.map((game) => ({
    loc: gameUrl(game.id),
    changefreq: "weekly",
    priority: "0.6",
    lastmod: gameLastmod,
    // Only the covers that exist are advertised: a missing file would put a
    // broken image URL in front of image search.
    ...(game.cover && fs.existsSync(path.join(root, "covers", `${game.id}.webp`))
      ? { image: coverUrl(game.id), imageTitle: cleanText(game.name) }
      : {}),
  })),
];

// The self-hosted game builds under /games/*.html are the playable shells, not
// landing pages: each one canonicalises to its /game/<id> page, so the sitemap
// lists one URL per game instead of two competing ones.

write("sitemap.xml", renderSitemap(entries));
const withImages = entries.filter((entry) => entry.image).length;
console.log(`build-seo: sitemap.xml with ${entries.length} URLs and ${withImages} cover images`);

// -------------------------------------------------------------- info pages

// Each page is a complete document at <slug>/index.html, so Cloudflare, Vercel,
// Netlify and Render all serve it without a rewrite and a crawler reads the
// whole page without running JavaScript.
for (const page of INFO_PAGES) {
  const dir = path.join(root, page.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), renderInfoPageHtml(page));
}
console.log(`build-seo: ${INFO_PAGES.length} info pages (${INFO_PAGES.map((page) => infoPagePath(page.slug)).join(", ")})`);

// ------------------------------------------------------------------ llms.txt

write("llms.txt", renderLlmsTxt({ content, popular, total: games.length }));
console.log("build-seo: llms.txt");

// ------------------------------------------------------------------ index.html

const indexPath = path.join(root, "index.html");
let html = read("index.html");

if (!html.includes("<!-- seo:head:start -->") || !html.includes("<!-- seo:prerender:start -->")) {
  console.error("build-seo: index.html is missing its seo:head / seo:prerender markers");
  process.exit(1);
}

// The head block contains the home JSON-LD, so it is regenerated with the
// current popular games on every build.
html = renderHomeDocument(html, { content, popular, total: games.length });
write("index.html", html);
console.log("build-seo: index.html head, JSON-LD and prerendered body");

// -------------------------------------------------- self-hosted game pages

let patched = 0;
for (const game of catalog) {
  if (!game || typeof game.url !== "string" || !game.url.startsWith("/") || !/\.html?$/i.test(game.url)) {
    continue;
  }
  const relative = game.url.replace(/^\//, "");
  const file = path.join(root, relative);
  if (!fs.existsSync(file)) continue;

  let page = fs.readFileSync(file, "utf8");

  // Some imported game builds ship their own "do not index" meta tag. This
  // page is now a first-class game page, so the tag is removed; the block
  // below writes the one robots tag the page should have.
  page = page.replace(/<meta\b[^>]*\bname\s*=\s*["']?(?:robots|googlebot|bingbot)["']?[^>]*>/gi, (tag) =>
    /noindex/i.test(tag) ? "" : tag,
  );

  // Every game build is indexable: no page in the repository carries a
  // noindex tag, and the meta block below is the single robots tag it gets.
  const meta = renderStaticGameMeta(game);

  const title = gameTitle(game);
  if (/<title[^>]*>[\s\S]*?<\/title>/i.test(page)) {
    page = page.replace(/<title[^>]*>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);
  } else {
    page = page.replace(/<head([^>]*)>/i, (match) => `${match}\n  <title>${escapeHtml(title)}</title>`);
  }

  const block = replaceMarked(page, GAME_META_START, GAME_META_END, meta);
  if (block !== null) {
    page = block;
  } else if (/<\/title>/i.test(page)) {
    page = page.replace(
      /<\/title>/i,
      (match) => `${match}\n    ${GAME_META_START}\n    ${meta}\n    ${GAME_META_END}`,
    );
  } else {
    page = page.replace(
      /<head([^>]*)>/i,
      (match) => `${match}\n  ${GAME_META_START}\n  ${meta}\n  ${GAME_META_END}`,
    );
  }

  // A game page whose shell lost its language is still English. Inspect only
  // the opening <html> tag near the start of the file: bundled game scripts
  // can contain escaped "<html>" markup that must not be touched, and pages
  // whose markup starts at <title> have no opening tag to patch.
  const openTag = page.slice(0, 4096).match(/<html\b[^>]*>/i)?.[0];
  if (openTag) {
    const langPattern = /\s+lang\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi;
    const langs = openTag.match(langPattern) || [];
    let nextTag = openTag;
    if (langs.length === 0) {
      nextTag = openTag.replace(/^<html\b/i, '<html lang="en"');
    } else if (langs.length > 1) {
      let kept = 0;
      nextTag = openTag.replace(langPattern, (match) => (kept++ === 0 ? match : ""));
    }
    if (nextTag !== openTag) page = page.replace(openTag, nextTag);
  }

  fs.writeFileSync(file, page);
  patched += 1;
}
console.log(`build-seo: ${patched} self-hosted game pages`);

// A readable summary in the build log for the person reading CI output.
console.log(
  `build-seo: ${games.length} indexable games, ${popular.length} linked from the home page, description ${trimText(content.intro[0], 60)}…`,
);

// The app's copy and the build's copy must not drift; fail loudly if the JSON
// was edited into an unusable shape.
if (!Array.isArray(content.faq) || content.faq.length < 3) {
  console.error("build-seo: seoContent.json needs at least three FAQ entries");
  process.exit(1);
}
