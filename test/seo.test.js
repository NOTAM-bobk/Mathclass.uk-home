import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import {
  GENRES,
  HOME_DESCRIPTION,
  HOME_TITLE,
  INFO_PAGES,
  POPULAR_LIMIT,
  PRERENDER_END,
  PRERENDER_START,
  SITE_NAME,
  SITE_URL,
  escapeHtml,
  gameDescription,
  gameGenre,
  gameTitle,
  gameUrl,
  genreCount,
  genreDescription,
  genreGames,
  genrePath,
  genreTitle,
  genreUrl,
  indexableGames,
  infoPagePath,
  infoPageUrl,
  matchesGenre,
  parseGameId,
  parseGenreSlug,
  pickPopular,
  renderGameDocument,
  renderGameJsonLd,
  renderGamePrerender,
  renderGenreDocument,
  renderHomeDocument,
  renderInfoPageHtml,
  renderLlmsTxt,
  renderSiteJsonLd,
  renderSitemap,
  selectRelated,
  visibleWords,
} from "../seo/render.mjs";
import { POPULAR_DESCRIPTIONS } from "../seo/popularDescriptions.mjs";

// scripts/run-tests.mjs always runs the built test from the repository root.
const root = process.cwd();
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const catalog = JSON.parse(read("catalog.json"));
const seoContent = JSON.parse(read("src/data/seoContent.json"));
const games = indexableGames(catalog);

// The self-hosted game builds (and /0.5.0/index.html) that build:seo patches.
const selfHostedGames = catalog.filter(
  (game) =>
    typeof game.url === "string" &&
    game.url.startsWith("/") &&
    /\.html?$/i.test(game.url) &&
    fs.existsSync(path.join(root, game.url.slice(1))),
);

const FIXTURE = `<!doctype html>
<html lang="en"><head>
    <!-- seo:head:start -->
    <title>placeholder</title>
    <!-- seo:head:end -->
</head><body>
    <div id="root">
      <!-- seo:prerender:start -->
      <!-- seo:prerender:end -->
    </div>
</body></html>`;

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const canonicalOf = (html) => (html.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
const intros = (genre) => genre.intro.join(" ").split(/\s+/).filter(Boolean).length;

test("the canonical origin and brand are mathclass.uk", () => {
  assert.equal(SITE_URL, "https://mathclass.uk");
  assert.equal(SITE_NAME, "mathclass.uk");
  assert.ok(HOME_TITLE.length <= 60, `home title is ${HOME_TITLE.length} characters`);
  assert.ok(
    HOME_DESCRIPTION.length <= 155,
    `home description is ${HOME_DESCRIPTION.length} characters`,
  );
});

test("no generated SEO file points at the old games host", () => {
  const files = [
    "sitemap.xml",
    "llms.txt",
    ...selfHostedGames.map((game) => game.url.slice(1)),
  ];
  assert.ok(files.length > 20, `expected the generated files, found ${files.length}`);
  for (const file of files) {
    assert.doesNotMatch(
      read(file),
      /games\.mathclass\.uk/,
      `${file} still names the old host — run npm run build:seo`,
    );
  }
  // The head and the crawlable body must be clean.
  const html = read("index.html");
  const head = html.slice(0, html.indexOf("</head>"));
  assert.ok(head.length > 1000, "index.html should have a head");
  assert.doesNotMatch(head, /games\.mathclass\.uk/, "the index.html head names the old host");
  const prerender = html.slice(
    html.indexOf("<!-- seo:prerender:start -->"),
    html.indexOf("<!-- seo:prerender:end -->"),
  );
  assert.ok(prerender.length > 1000, "index.html should have a prerendered body");
  assert.doesNotMatch(prerender, /games\.mathclass\.uk/, "the prerendered body names the old host");
});

test("index.html is open to crawlers", () => {
  const html = read("index.html");
  assert.doesNotMatch(html, /noindex/i, "index.html still has a noindex tag");
  assert.doesNotMatch(html, /noimageai|noai\b/i, "index.html still opts out of AI crawlers");
  assert.match(html, /content="index, follow, max-image-preview:large/, "robots meta");
  assert.match(html, new RegExp(`<link rel="canonical" href="${SITE_URL}/"`), "home canonical");
  assert.match(html, /<meta property="og:image"/, "og:image");
  assert.match(html, /<meta name="twitter:card" content="summary_large_image"/, "twitter card");
  assert.match(html, /application\/ld\+json/, "structured data");
  assert.match(html, /<h1>Play Fun Math Puzzle Games to Boost Your Knowledge<\/h1>/, "prerendered h1");
  assert.match(html, /id="seo-prerender"/, "prerendered body");
  assert.equal((html.match(/<h1[ >]/g) || []).length, 1, "index.html should have one h1");
});

test("the live hosts send no noindex signal; Vercel is the off page", () => {
  // Vercel is switched off on purpose. It publishes only vercel-off/index.html,
  // a plain white page that tells crawlers to stay away and clears old data.
  const config = JSON.parse(read("vercel.json"));
  assert.equal(config.outputDirectory, "vercel-off", "Vercel serves the off page");
  assert.match(
    read("vercel-off/index.html"),
    /<meta name="robots" content="noindex, nofollow/,
    "the off page carries the noindex meta tag",
  );
  const robotsHeader = (config.headers || [])
    .flatMap((entry) => entry.headers || [])
    .find((header) => header.key.toLowerCase() === "x-robots-tag");
  assert.match(
    String(robotsHeader?.value || ""),
    /noindex/i,
    "the off page sends a noindex header",
  );
  for (const file of ["worker.js", "netlify.toml", "render.yaml", "_headers", "404.html"]) {
    assert.doesNotMatch(read(file), /noindex/i, `${file} still carries a noindex signal`);
  }
  assert.doesNotMatch(
    read("scripts/build-seo.mjs"),
    /content=["']noindex/i,
    "the build still writes noindex",
  );
  for (const game of selfHostedGames) {
    assert.doesNotMatch(
      read(game.url.slice(1)),
      /noindex/i,
      `${game.url} still carries a noindex tag`,
    );
  }
});

test("robots.txt welcomes search and AI crawlers", () => {
  const robots = read("robots.txt");
  assert.match(robots, /^User-agent: \*\nAllow: \/$/m, "wildcard allow");
  assert.doesNotMatch(robots, /^Disallow: \/$/m, "no blanket disallow");
  assert.ok(robots.includes(`Sitemap: ${SITE_URL}/sitemap.xml`), "sitemap line");
  for (const bot of ["GPTBot", "OAI-SearchBot", "ClaudeBot", "PerplexityBot", "Google-Extended"]) {
    assert.match(
      robots,
      new RegExp(`User-agent: ${bot}\\nAllow: /`, "i"),
      `${bot} should be allowed`,
    );
  }
});

test("the 404 page is crawlable and has an index, follow robots tag", () => {
  const html = read("404.html");
  assert.doesNotMatch(html, /noindex/i);
  assert.match(html, /<meta name="robots" content="index, follow/);
});

test("sitemap.xml lists the home page, every genre and every indexable game", () => {
  const sitemap = read("sitemap.xml");
  assert.match(sitemap, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  const listed = new Set(locations);
  assert.equal(locations.length, listed.size, "the sitemap lists a URL twice");
  assert.equal(
    locations.length,
    1 + GENRES.length + INFO_PAGES.length + games.length,
    `expected the home page, ${GENRES.length} genre pages, ${INFO_PAGES.length} info pages and ${games.length} game pages`,
  );
  assert.ok(listed.has(`${SITE_URL}/`), "the sitemap is missing the home page");
  for (const location of locations) {
    assert.match(
      location,
      /^https:\/\/mathclass\.uk\//,
      `${location} is not absolute on the canonical origin`,
    );
    assert.ok(
      !location.startsWith(`${SITE_URL}/games/`),
      `${location} is a raw game build; it canonicalises to /game/<id>`,
    );
    assert.ok(
      !location.startsWith(`${SITE_URL}/?`),
      `${location} is a query-param filter, not its own page`,
    );
  }
  for (const genre of GENRES) {
    assert.ok(
      listed.has(genreUrl(genre.slug)),
      `the sitemap is missing ${genreUrl(genre.slug)} — run npm run build:seo`,
    );
  }
  for (const page of INFO_PAGES) {
    assert.ok(
      listed.has(infoPageUrl(page.slug)),
      `sitemap is missing ${infoPageUrl(page.slug)} — run npm run build:seo`,
    );
  }
  for (const game of games) {
    assert.ok(
      listed.has(gameUrl(game.id)),
      `sitemap is missing ${gameUrl(game.id)} — run npm run build:seo`,
    );
  }
});

test("the about, privacy, terms, device and comparison pages are real indexed pages", () => {
  const titles = new Set();
  const descriptions = new Set();
  for (const page of INFO_PAGES) {
    const html = renderInfoPageHtml(page);
    const file = `${page.slug}/index.html`;
    assert.ok(fs.existsSync(path.join(root, file)), `${file} is missing — run npm run build:seo`);
    assert.ok(page.title.length <= 60, `${page.slug} title is ${page.title.length} characters`);
    assert.ok(page.title.includes(SITE_NAME), `${page.slug} title is missing the brand`);
    assert.ok(!titles.has(page.title), `${page.slug} repeats another page's title`);
    titles.add(page.title);
    assert.ok(
      page.description.length <= 155,
      `${page.slug} description is ${page.description.length} characters`,
    );
    assert.ok(!descriptions.has(page.description), `${page.slug} repeats a description`);
    descriptions.add(page.description);
    assert.equal(canonicalOf(html), infoPageUrl(page.slug), `${page.slug} canonical`);
    assert.match(html, /<meta name="robots" content="index, follow/, `${page.slug} robots`);
    assert.match(html, /"@type":"BreadcrumbList"/, `${page.slug} breadcrumb`);
    assert.equal((html.match(/<h1[ >]/g) || []).length, 1, `${page.slug} should have one h1`);
    assert.ok(html.includes(`<h1>${escapeHtml(page.h1)}</h1>`), `${page.slug} h1`);
    for (const other of INFO_PAGES) {
      assert.ok(
        html.includes(`href="${infoPagePath(other.slug)}"`),
        `${page.slug} does not link ${other.slug}`,
      );
    }
    assert.ok(html.includes('href="/"'), `${page.slug} does not link the catalog`);
    // The visible body carries the copy; the head and the schema are not prose.
    const body = html.slice(html.indexOf('<main id="main">'), html.indexOf("</main>"));
    const words = visibleWords(body);
    assert.ok(words >= 280, `${page.slug} body has only ${words} visible words`);
  }
});

test("llms.txt gives AI crawlers a usable map", () => {
  const llms = read("llms.txt");
  assert.match(llms, /^# mathclass\.uk — Play Fun Math Puzzle Games to Boost Your Knowledge/);
  assert.match(llms, /^> /m, "summary blockquote");
  assert.match(llms, /fun math puzzle games/i);
  assert.ok(llms.includes(`${SITE_URL}/sitemap.xml`), "sitemap link");
  assert.ok((llms.match(/\/game\//g) || []).length >= 10, "popular game links");
  for (const genre of GENRES) {
    assert.ok(llms.includes(genreUrl(genre.slug)), `llms.txt is missing ${genre.slug}`);
  }
});

test("self-hosted game pages carry their own canonical and description", () => {
  let checked = 0;
  for (const game of selfHostedGames) {
    const page = read(game.url.slice(1));
    assert.match(page, /<!-- seo:game-meta:start -->/, `${game.url} is missing its SEO block`);
    assert.doesNotMatch(
      page,
      /<meta[^>]+name=["']?(?:googlebot|bingbot)["']?[^>]*noindex/i,
      `${game.url} blocks a specific crawler`,
    );
    checked += 1;
    assert.match(
      page,
      new RegExp(`<link rel="canonical" href="${escapeRegExp(gameUrl(game.id))}">`),
      `${game.url} canonical should point at its landing page`,
    );
    assert.ok(
      page.includes(`<title>${escapeHtml(gameTitle(game))}</title>`),
      `${game.url} title should be the shared game title`,
    );
    assert.ok(
      page.includes(`<meta name="description" content="${escapeHtml(gameDescription(game))}">`),
      `${game.url} description should come from the shared renderer`,
    );
    assert.doesNotMatch(
      page,
      /<meta[^>]+name="robots"[^>]*noindex/i,
      `${game.url} is de-indexed`,
    );
    assert.match(
      page,
      /<meta name="robots" content="index, follow/,
      `${game.url} should carry an index, follow robots tag`,
    );
  }
  assert.ok(checked >= 20, `expected the self-hosted builds to be patched, checked ${checked}`);
});

test("parseGameId only accepts game landing pages", () => {
  assert.equal(parseGameId("/game/game-slope"), "game-slope");
  assert.equal(parseGameId("/game/game-slope/"), "game-slope");
  assert.equal(parseGameId("/game"), null);
  assert.equal(parseGameId("/genre/action"), null);
  assert.equal(parseGameId("/games/stick-rpg.html"), null);
  assert.equal(parseGameId("/game/bad%zz"), null);
});

test("the home document carries the catalog's SEO and structured data", () => {
  const output = renderHomeDocument(FIXTURE, {
    content: seoContent,
    popular: games.slice(0, 6),
    total: games.length,
  });
  assert.match(output, new RegExp(`<title>${escapeRegExp(HOME_TITLE)}</title>`));
  assert.ok(output.includes(HOME_DESCRIPTION));
  assert.equal(canonicalOf(output), `${SITE_URL}/`);
  assert.match(output, /"@type":"WebSite"/);
  assert.match(output, /"@type":"FAQPage"/);
  assert.match(output, /"@type":"ItemList"/);
  assert.match(output, /<h1>Play Fun Math Puzzle Games to Boost Your Knowledge<\/h1>/);
  assert.ok(output.includes(gameUrl(games[0].id)));
  assert.match(output, /"SearchAction"/);
  assert.doesNotMatch(output, /games\.mathclass\.uk/);
});

test("the home page links the genre hubs, not query params", () => {
  const output = renderHomeDocument(FIXTURE, {
    content: seoContent,
    popular: games.slice(0, 6),
    total: games.length,
  });
  for (const genre of GENRES) {
    assert.ok(
      output.includes(`href="${genrePath(genre.slug)}"`),
      `the home page does not link the ${genre.slug} hub`,
    );
  }
  assert.ok(!output.includes("?c="), "the prerendered home page still links ?c=");
});

test("a game document is a real landing page", () => {
  const game = games.find((entry) => entry.id === "game-slope") || games[0];
  const related = selectRelated(games, game, 6);
  const output = renderGameDocument(FIXTURE, game, related);
  assert.match(
    output,
    new RegExp(`<title>[^<]*${escapeRegExp(game.name)}[^<]*</title>`),
  );
  assert.equal(canonicalOf(output), gameUrl(game.id));
  assert.match(output, /"@type":"VideoGame"/);
  assert.match(output, /"@type":"WebPage"/);
  assert.match(output, /"@type":"BreadcrumbList"/);
  assert.match(output, /"@type":"Organization"/);
  assert.match(output, /"@type":"WebSite"/);
  assert.match(output, /<h1>[^<]+<\/h1>/);
  assert.match(output, /class="seo-play" href="/);
  assert.ok(output.includes(PRERENDER_START), "prerender markers stay for the next build");
  assert.ok(output.includes(PRERENDER_END));
  // Home → genre → game.
  const genre = gameGenre(game);
  assert.ok(genre, `${game.id} should belong to a genre`);
  assert.match(output, /"position":3/);
  assert.ok(output.includes(`href="${genrePath(genre.slug)}"`), "the genre hub is linked");
});

test("every indexable game page is unique, same-origin and 150–200 words", () => {
  const titles = new Set();
  const descriptions = new Set();
  for (const game of games) {
    const title = gameTitle(game);
    assert.ok(title.length <= 60, `${game.id} title is ${title.length} characters`);
    assert.ok(title.includes(SITE_NAME), `${game.id} title is missing the brand`);
    assert.ok(!titles.has(title), `${game.id} repeats another page's title`);
    titles.add(title);

    const description = gameDescription(game);
    assert.ok(description.length <= 155, `${game.id} description is ${description.length} characters`);
    assert.ok(!descriptions.has(description), `${game.id} repeats another page's description`);
    descriptions.add(description);

    const page = renderGamePrerender(game, selectRelated(games, game, 6));
    const words = visibleWords(page);
    assert.ok(words >= 150 && words <= 200, `${game.id} page has ${words} visible words`);
    for (const match of page.matchAll(/href="([^"]+)"/g)) {
      const href = match[1];
      assert.ok(
        href.startsWith("/") || href.startsWith(`${SITE_URL}/`),
        `${game.id} links out to ${href}`,
      );
    }
  }
});

test("every genre has its own indexable hub page", () => {
  const titles = new Set();
  const descriptions = new Set();
  const introParagraphs = new Set();
  for (const genre of GENRES) {
    const slug = genre.slug;
    assert.equal(parseGenreSlug(`/genre/${slug}`), slug);
    assert.equal(parseGenreSlug(`/genre/${slug}/`), slug);
    assert.equal(parseGenreSlug("/genre/not-a-genre"), null);
    assert.equal(parseGenreSlug("/genre"), null);
    assert.equal(parseGenreSlug("/genre/action/extra"), null);

    const title = genreTitle(genre);
    assert.ok(title.length <= 60, `${slug} title is ${title.length} characters`);
    assert.ok(title.includes(SITE_NAME), `${slug} title is missing the brand`);
    assert.ok(!titles.has(title), `${slug} repeats another genre's title`);
    titles.add(title);

    const description = genreDescription(genre);
    assert.ok(description.length <= 155, `${slug} description is ${description.length} characters`);
    assert.ok(!descriptions.has(description), `${slug} repeats another genre's description`);
    descriptions.add(description);

    const intro = genre.intro.join(" ");
    const words = intro.split(/\s+/).filter(Boolean).length;
    assert.ok(words >= 80 && words <= 150, `${slug} intro has ${words} words`);
    assert.ok(!introParagraphs.has(intro), `${slug} reuses another genre's intro`);
    introParagraphs.add(intro);

    const listed = genreGames(catalog, slug, 36);
    assert.ok(listed.length >= 12, `${slug} lists only ${listed.length} games`);
    assert.ok(listed.length <= 36, `${slug} lists ${listed.length} games`);
    for (const game of listed) {
      assert.ok(matchesGenre(game, slug), `${game.id} is not a ${slug} game`);
    }
    assert.ok(genreCount(catalog, slug) >= listed.length);
    assert.equal(intros(genre) > 0, true);

    const doc = renderGenreDocument(FIXTURE, slug, catalog);
    assert.ok(doc, `${slug} should render`);
    assert.equal(canonicalOf(doc), genreUrl(slug), `${slug} canonical should be self-referencing`);
    assert.ok(doc.includes(`<h1>Fun ${genre.label} Games to Boost Your Knowledge</h1>`), `${slug} h1`);
    assert.equal((doc.match(/<h1[ >]/g) || []).length, 1, `${slug} has more than one h1`);
    assert.match(doc, /"@type":"CollectionPage"/);
    assert.match(doc, /"@type":"ItemList"/);
    assert.match(doc, /"@type":"BreadcrumbList"/, `${slug} breadcrumb`);
    assert.ok(!doc.includes("?c="), `${slug} still links ?c= instead of the genre pages`);
    for (const sibling of GENRES) {
      if (sibling.slug === slug) continue;
      assert.ok(
        doc.includes(`href="${genrePath(sibling.slug)}"`),
        `${slug} does not link the ${sibling.slug} hub`,
      );
    }
  }
});

test("the publisher's standards are linked from the site graph", () => {
  const schema = renderSiteJsonLd();
  const org = schema["@graph"].find((node) => node["@type"] === "Organization");
  assert.equal(org.publishingPrinciples, `${SITE_URL}/about`);
  assert.equal(org.correctionsPolicy, `${SITE_URL}/about`);
  assert.deepEqual(org.sameAs, ["https://github.com/NOTAM-bobk/Mathclass.uk-home"]);
});

test("ads.txt lists real seller records and no placeholders", () => {
  const lines = read("ads.txt")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"));
  assert.match(read("ads.txt"), /^OWNERDOMAIN=mathclass\.uk$/m, "owner domain");
  assert.match(read("ads.txt"), /^CONTACT=\S+$/m, "contact line");
  let sellers = 0;
  for (const line of lines) {
    if (/^[A-Z]+=/.test(line)) continue;
    const fields = line.split(",").map((field) => field.trim());
    assert.ok(fields.length === 3 || fields.length === 4, `${line} has ${fields.length} fields`);
    assert.match(fields[0], /^[a-z0-9.-]+\.[a-z]{2,}$/i, `${line} has no seller domain`);
    assert.match(fields[1], /^[A-Za-z0-9_.-]+$/, `${line} has no publisher id`);
    assert.match(fields[2], /^(DIRECT|RESELLER)$/, `${line} has no relationship`);
    assert.doesNotMatch(fields[1], /placeholder|example|xxxx|pub-0{6,}/i, `${line} is a placeholder`);
    sellers += 1;
  }
  assert.ok(sellers >= 2, `expected the real seller records, found ${sellers}`);
});

test("game structured data does not invent cover dimensions", () => {
  const schema = renderGameJsonLd(games[0]);
  const videoGame = schema["@graph"].find((node) => node["@type"] === "VideoGame");
  assert.ok(videoGame.image.url.endsWith(".webp"));
  assert.equal(videoGame.image.width, undefined);
  assert.equal(videoGame.image.height, undefined);
});

test("the prerendered popular list matches the rendered one", () => {
  const popular = pickPopular(games, seoContent.popularIds);
  assert.equal(popular.length, POPULAR_LIMIT);
  const output = renderHomeDocument(FIXTURE, {
    content: seoContent,
    popular,
    total: games.length,
  });
  const linked = output.match(/<li><a href="\/game\//g) || [];
  assert.equal(linked.length, POPULAR_LIMIT, "the initial HTML links the same games");
  const component = read("src/components/SeoContent.tsx");
  assert.match(component, /GENRES,[\s\S]*?INFO_PAGES,[\s\S]*?POPULAR_LIMIT,[\s\S]*?genrePath,[\s\S]*?infoPagePath,[\s\S]*?pickPopular,/);
  assert.match(component, /INFO_PAGES\.map/, "the home footer links the info pages");
  assert.doesNotMatch(component, /const POPULAR_LIMIT =/, "the app must not redefine the limit");
});

test("popular games keep their guides on game pages, not in a home page dropdown", () => {
  const entries = Object.entries(POPULAR_DESCRIPTIONS);
  assert.equal(entries.length, 50, "expected a guide for all 50 popular games");
  const source = read("src/components/GameCatalog.tsx");
  const start = source.indexOf("const QUALITY_GAME_IDS = [");
  const block = source.slice(start, source.indexOf("] as const;", start));
  const ids = [...block.matchAll(/"([^"]+)"/g)].map((match) => match[1]);
  assert.equal(ids.length, 50, "expected 50 popular game ids in GameCatalog");
  assert.deepEqual(
    new Set(entries.map(([id]) => id)),
    new Set(ids),
    "guide ids must match the popular game ids",
  );
  assert.equal(new Set(entries.map(([, text]) => text)).size, entries.length, "guides must be unique");
  for (const [id, text] of entries) {
    assert.ok(text.length >= 200 && text.length <= 320, `${id} guide is ${text.length} characters`);
    assert.ok(!/[\u0000-\u001f]/.test(text), `${id} guide has control characters`);
  }

  // The home page lists the popular games as plain links; no folded guide
  // dropdown and no long guide paragraphs in its prerendered HTML.
  assert.doesNotMatch(source, /Popular game guides|hub-guides/);
  const popular = pickPopular(games, seoContent.popularIds);
  const output = renderHomeDocument(FIXTURE, {
    content: seoContent,
    popular,
    total: games.length,
  });
  assert.doesNotMatch(output, /class="seo-guides"/);
  for (const game of popular) {
    assert.ok(output.includes(`href="/game/${game.id}"`), `home prerender should link ${game.id}`);
    assert.ok(
      !output.includes(escapeHtml(POPULAR_DESCRIPTIONS[game.id])),
      `home prerender should not repeat the ${game.id} guide`,
    );
  }

  // The guide text still lives on each game page.
  const first = games.find((game) => game.id === "game-minecraft-1-8-wasm");
  assert.ok(first, "expected Minecraft 1.8.8");
  const gamePage = renderGamePrerender(first, []);
  assert.ok(
    gamePage.includes(escapeHtml(POPULAR_DESCRIPTIONS[first.id])),
    "the game page prerender should carry its own guide text",
  );
  assert.ok(
    gameDescription(first).startsWith("Minecraft 1.8.8 (WASM)"),
    "a popular game meta description should use its guide copy",
  );
  assert.ok(gameDescription(first).length <= 155);
});

test("sitemap lastmod is a real content date", () => {
  const sitemap = read("sitemap.xml");
  const stamps = [...sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((match) => match[1]);
  assert.ok(stamps.length >= 100, `expected a lastmod on every URL, got ${stamps.length}`);
  const today = new Date().toISOString().slice(0, 10);
  for (const stamp of stamps) {
    assert.match(stamp, /^\d{4}-\d{2}-\d{2}$/, `${stamp} is not an ISO date`);
    assert.ok(stamp <= today, `${stamp} is in the future`);
  }
});

test("the root favicon exists and is linked", () => {
  const icon = fs.readFileSync(path.join(root, "favicon.ico"));
  assert.equal(icon.readUInt16LE(0), 0, "ICO reserved field");
  assert.equal(icon.readUInt16LE(2), 1, "ICO type is icon");
  const count = icon.readUInt16LE(4);
  assert.ok(count >= 2, `the ICO should carry several sizes, found ${count}`);
  const sizes = [];
  for (let index = 0; index < count; index += 1) sizes.push(icon.readUInt8(6 + index * 16));
  // Search engines want an icon that is a multiple of 48px.
  assert.ok(sizes.includes(48), `the favicon needs a 48x48 image, found ${sizes.join(",")}`);
  assert.match(
    read("index.html"),
    /<link rel="icon" href="\/favicon\.ico"/,
    "index.html should link the root favicon",
  );
  assert.match(read("manifest.json"), /"name": "Fun Math Puzzle Games/, "manifest name");
});

test("a game page shares its own cover image", () => {
  const game = games.find((entry) => entry.cover) || games[0];
  const cover = `${SITE_URL}/covers/${game.id}.webp`;
  const html = renderGameDocument(FIXTURE, game, selectRelated(games, game, 6));
  assert.match(
    html,
    new RegExp(`<meta property="og:image" content="${escapeRegExp(cover)}">`),
    "og:image should be the game's cover",
  );
  assert.match(
    html,
    new RegExp(`<meta name="twitter:image" content="${escapeRegExp(cover)}">`),
    "twitter:image should be the game's cover",
  );
  // A game without its own cover keeps the site-wide share image.
  const plain = renderGameDocument(FIXTURE, { ...game, cover: false }, []);
  assert.match(
    plain,
    new RegExp(`<meta property="og:image" content="${escapeRegExp(`${SITE_URL}/images/og-cover.jpg`)}">`),
  );
});

test("the sitemap advertises a cover for every game that has one", () => {
  const sitemap = read("sitemap.xml");
  assert.match(
    sitemap,
    /xmlns:image="http:\/\/www\.google\.com\/schemas\/sitemap-image\/1\.1"/,
    "the image namespace",
  );
  const images = [...sitemap.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)].map(
    (match) => match[1],
  );
  // A game with no real cover art (Territorial for now) is left out of the
  // image list rather than advertising a file that does not exist.
  const covered = games.filter(
    (game) => game.cover && fs.existsSync(path.join(root, "covers", `${game.id}.webp`)),
  );
  assert.equal(images.length, covered.length, "every game with a cover should list it");
  assert.ok(
    !images.includes(`${SITE_URL}/covers/game-territorial.webp`),
    "Territorial has no real cover art yet",
  );
  for (const image of images) {
    assert.match(image, /^https:\/\/mathclass\.uk\/covers\/[^/]+\.webp$/, `${image} is not a cover URL`);
  }
  assert.ok(images.includes(`${SITE_URL}/covers/game-2048.webp`), "2048's cover");
  // The namespace is only added when an entry actually carries an image.
  assert.doesNotMatch(renderSitemap([{ loc: `${SITE_URL}/` }], "2026-01-01"), /xmlns:image/);
});

test("only playable games get an indexable landing page", () => {
  for (const game of games) {
    const tags = Array.isArray(game.tags) ? game.tags : [];
    assert.ok(
      !tags.includes("Streaming") && !tags.includes("Movies"),
      `${game.id} is a streaming link, not a game`,
    );
  }
});

test("the sitemap renderer escapes XML", () => {
  const xml = renderSitemap([{ loc: `${SITE_URL}/?a=1&b=2` }], "2026-01-01");
  assert.match(xml, /&amp;b=2/);
  assert.doesNotMatch(xml, /<loc>[^<]*&(?!amp;)/);
});

test("the app and the build share one SEO source", () => {
  const llms = renderLlmsTxt({ content: seoContent, popular: games.slice(0, 3), total: games.length });
  assert.ok(llms.includes(`${SITE_URL}/`));
  const client = read("src/lib/seo.ts");
  // The client imports the renderer instead of redeclaring its copy, URLs and
  // structured data, so the two cannot drift apart.
  assert.match(client, /from "\.\.\/\.\.\/seo\/render\.mjs"/, "client uses the shared renderer");
  assert.match(client, /export const SEO_SITE_URL = SITE_URL;/, "canonical origin is the shared one");
  assert.match(client, /export const SEO_HOME_TITLE = HOME_TITLE;/, "home title is the shared one");
  assert.match(client, /export function genreSlugFromPath/, "client knows the genre pages");
  assert.ok(read("index.html").includes(`href="${SITE_URL}/"`), "index.html canonical matches");
  assert.ok(read("seo/render.d.mts").includes("GENRES"), "the shared types list the genres");
});
