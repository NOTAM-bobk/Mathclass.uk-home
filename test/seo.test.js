import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import {
  HOME_DESCRIPTION,
  HOME_TITLE,
  PRERENDER_END,
  PRERENDER_START,
  SITE_URL,
  gameUrl,
  indexableGames,
  parseGameId,
  renderGameDocument,
  renderHomeDocument,
  renderLlmsTxt,
  renderSitemap,
} from "../seo/render.mjs";

// scripts/run-tests.mjs always runs the built test from the repository root.
const root = process.cwd();
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const catalog = JSON.parse(read("catalog.json"));
const seoContent = JSON.parse(read("src/data/seoContent.json"));
const games = indexableGames(catalog);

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

test("index.html is open to crawlers", () => {
  const html = read("index.html");
  assert.doesNotMatch(html, /noindex/i, "index.html still has a noindex tag");
  assert.doesNotMatch(html, /noimageai|noai\b/i, "index.html still opts out of AI crawlers");
  assert.match(html, /content="index, follow, max-image-preview:large/, "robots meta");
  assert.match(html, new RegExp(`<link rel="canonical" href="${SITE_URL}/"`), "home canonical");
  assert.match(html, /<meta property="og:image"/, "og:image");
  assert.match(html, /<meta name="twitter:card" content="summary_large_image"/, "twitter card");
  assert.match(html, /application\/ld\+json/, "structured data");
  assert.match(html, /<h1>Unblocked Games at School<\/h1>/, "prerendered h1");
  assert.match(html, /id="seo-prerender"/, "prerendered body");
});

test("vercel.json does not de-index the site", () => {
  const config = JSON.parse(read("vercel.json"));
  // These routes are data or dialogs, never content pages.
  const appOnly = new Set(["/api/(.*)", "/settings", "/settings/", "/bug"]);
  for (const entry of config.headers || []) {
    if (appOnly.has(entry.source)) continue;
    for (const header of entry.headers || []) {
      if (header.key.toLowerCase() === "x-robots-tag") {
        assert.doesNotMatch(String(header.value), /noindex/i, `noindex on ${entry.source}`);
      }
    }
  }
  const apiRule = (config.headers || []).find((entry) => entry.source === "/api/(.*)");
  assert.ok(apiRule, "API routes still need their own noindex rule");
});

test("robots.txt welcomes search and AI crawlers", () => {
  const robots = read("robots.txt");
  assert.match(robots, /^User-agent: \*\nAllow: \/$/m, "wildcard allow");
  assert.doesNotMatch(robots, /^Disallow: \/$/m, "no blanket disallow");
  assert.match(robots, /^Sitemap: https:\/\/games\.mathclass\.uk\/sitemap\.xml$/m, "sitemap line");
  for (const bot of ["GPTBot", "OAI-SearchBot", "ClaudeBot", "PerplexityBot", "Google-Extended"]) {
    assert.match(
      robots,
      new RegExp(`User-agent: ${bot}\\nAllow: /`, "i"),
      `${bot} should be allowed`,
    );
  }
});

test("the 404 page stays out of the index", () => {
  assert.match(read("404.html"), /<meta name="robots" content="noindex, follow">/);
});

test("sitemap.xml lists every indexable game", () => {
  const sitemap = read("sitemap.xml");
  assert.match(sitemap, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  assert.match(sitemap, /<loc>https:\/\/games\.mathclass\.uk\/<\/loc>/);
  const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  assert.ok(locations.length >= 100, `expected a full sitemap, got ${locations.length} URLs`);
  for (const location of locations) {
    assert.ok(location.startsWith(SITE_URL), `${location} is not on the canonical origin`);
    assert.ok(
      !location.startsWith(`${SITE_URL}/games/`),
      `${location} is a raw game build; it canonicalises to /game/<id> and must not be in the sitemap`,
    );
  }
  const listed = new Set(locations);
  for (const game of games) {
    assert.ok(
      listed.has(gameUrl(game.id)),
      `sitemap is missing ${gameUrl(game.id)} — run npm run build:seo`,
    );
  }
});

test("llms.txt gives AI crawlers a usable map", () => {
  const llms = read("llms.txt");
  assert.match(llms, /^# math_games — Unblocked Games at School/);
  assert.match(llms, /^> /m, "summary blockquote");
  assert.match(llms, /unblocked games at school/i);
  assert.match(llms, new RegExp(`${SITE_URL}/sitemap\\.xml`));
  assert.ok((llms.match(/\/game\//g) || []).length >= 10, "popular game links");
});

test("self-hosted game pages carry their own canonical and description", () => {
  let checked = 0;
  for (const game of catalog) {
    if (typeof game.url !== "string" || !game.url.startsWith("/") || !/\.html?$/i.test(game.url)) {
      continue;
    }
    const file = path.join(root, game.url.slice(1));
    if (!fs.existsSync(file)) continue;
    const page = fs.readFileSync(file, "utf8");
    assert.match(page, /<!-- seo:game-meta:start -->/, `${game.url} is missing its SEO block`);
    assert.doesNotMatch(
      page,
      /<meta[^>]+name=["']?(?:googlebot|bingbot)["']?[^>]*noindex/i,
      `${game.url} blocks a specific crawler`,
    );
    if (game.disabled) {
      assert.match(
        page,
        /<meta name="robots" content="noindex, follow">/,
        `${game.url} is a coming-soon page and must stay out of the index`,
      );
      continue;
    }
    checked += 1;
    assert.match(
      page,
      new RegExp(`<link rel="canonical" href="${gameUrl(game.id).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}">`),
      `${game.url} canonical should point at its landing page`,
    );
    assert.match(page, /<meta name="description" content="[^"]{40,}">/, `${game.url} description`);
    assert.doesNotMatch(
      page,
      /<meta[^>]+name="robots"[^>]*noindex/i,
      `${game.url} is de-indexed`,
    );
  }
  assert.ok(checked >= 20, `expected the self-hosted builds to be patched, checked ${checked}`);
});

test("parseGameId only accepts game landing pages", () => {
  assert.equal(parseGameId("/game/game-slope"), "game-slope");
  assert.equal(parseGameId("/game/game-slope/"), "game-slope");
  assert.equal(parseGameId("/game"), null);
  assert.equal(parseGameId("/games/stick-rpg.html"), null);
  assert.equal(parseGameId("/game/bad%zz"), null);
});

test("the home document carries the catalog's SEO and structured data", () => {
  const output = renderHomeDocument(FIXTURE, {
    content: seoContent,
    popular: games.slice(0, 6),
    total: games.length,
  });
  assert.match(output, new RegExp(`<title>${HOME_TITLE.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}</title>`));
  assert.ok(output.includes(HOME_DESCRIPTION));
  assert.match(output, /"@type":"WebSite"/);
  assert.match(output, /"@type":"FAQPage"/);
  assert.match(output, /"@type":"ItemList"/);
  assert.match(output, /<h1>Unblocked Games at School<\/h1>/);
  assert.ok(output.includes(gameUrl(games[0].id)));
  assert.match(output, /\"@type\":\"SearchAction\"/);
});

test("a game document is a real landing page", () => {
  const game = games.find((entry) => entry.id === "game-slope") || games[0];
  const output = renderGameDocument(FIXTURE, game, games.slice(1, 4));
  assert.match(output, new RegExp(`<title>[^<]*${game.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[^<]*</title>`));
  assert.match(output, new RegExp(`<link rel="canonical" href="${gameUrl(game.id)}"`));
  assert.match(output, /"@type":"VideoGame"/);
  assert.match(output, /"@type":"BreadcrumbList"/);
  // The game graph replaces the home graph, so every @id it references has to
  // be defined in the same page.
  assert.match(output, /"@type":"Organization"/);
  assert.match(output, /"@type":"WebSite"/);
  assert.ok(!output.includes(PRERENDER_START) === false, "prerender markers stay for the next build");
  assert.ok(output.includes(PRERENDER_END));
  assert.match(output, /<h1>[^<]+<\/h1>/);
  assert.match(output, /Play [^<]+<\/a>/);
});

test("the sitemap renderer escapes XML", () => {
  const xml = renderSitemap([{ loc: "https://games.mathclass.uk/?a=1&b=2" }], "2026-01-01");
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
  assert.ok(read("index.html").includes(`href="${SITE_URL}/"`), "index.html canonical matches");
});
