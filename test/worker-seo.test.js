import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

// The Worker is the primary host, so its HTML decisions are tested against the
// real worker.js and a mock of the Workers ASSETS binding, not a reimplementation.

const root = process.cwd();
// The one canonical origin, as served.
const ORIGIN = "https://mathclass.uk";

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml",
};

function mockEnv() {
  return {
    ASSETS: {
      async fetch(request) {
        const url = new URL(request.url);
        const relative = url.pathname === "/" ? "index.html" : url.pathname.replace(/^\//, "");
        let file = path.join(root, relative);
        // The real binding serves a directory's index.html for the directory
        // URL, which is how the Worker reads the info pages.
        if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
          file = path.join(file, "index.html");
        }
        if (fs.existsSync(file) && fs.statSync(file).isFile()) {
          return new Response(fs.readFileSync(file), {
            headers: { "content-type": TYPES[path.extname(file)] || "application/octet-stream" },
          });
        }
        // Like the deployed Worker's not_found_handling: "404-page": a path
        // with no file behind it answers with the custom 404 document, not the
        // app shell. The Worker has to ask for /index.html on its own routes.
        return new Response(fs.readFileSync(path.join(root, "404.html")), {
          status: 404,
          headers: { "content-type": "text/html; charset=utf-8" },
        });
      },
    },
  };
}

let workerPromise;
function loadWorker() {
  workerPromise ??= import("../worker.js").then((module) => module.default);
  return workerPromise;
}

async function fetchPath(pathname, init) {
  const worker = await loadWorker();
  return worker.fetch(new Request(`${ORIGIN}${pathname}`, init), mockEnv());
}

const canonicalOf = (body) => (body.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
// The head and the crawlable body carry the SEO.
const PRERENDER_START = "<!-- seo:prerender:start -->";
const PRERENDER_END = "<!-- seo:prerender:end -->";
const servedSeo = (body) => {
  const head = body.slice(0, body.indexOf("</head>"));
  const start = body.indexOf(PRERENDER_START);
  const end = body.indexOf(PRERENDER_END);
  return `${head}${start >= 0 && end > start ? body.slice(start, end) : ""}`;
};
const prerenderOf = (body) => {
  const start = body.indexOf(PRERENDER_START);
  const end = body.indexOf(PRERENDER_END);
  return start >= 0 && end > start ? body.slice(start + PRERENDER_START.length, end) : "";
};
const visibleWords = (body) =>
  body
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&[a-z][a-z0-9]*;|&#\d+;/gi, " ")
    .split(/\s+/)
    .filter(Boolean).length;

test("the home page is indexable and carries both schema graphs", async () => {
  const response = await fetchPath("/");
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("x-robots-tag"), null);
  const body = await response.text();
  assert.match(body, /<title>Play Fun Math Puzzle Games to Boost Your Knowledge<\/title>/);
  assert.equal(canonicalOf(body), `${ORIGIN}/`);
  assert.doesNotMatch(servedSeo(body), /games\.mathclass\.uk/);
  assert.match(body, /id="seo-site-jsonld"/);
  assert.match(body, /id="seo-page-jsonld"/);
  assert.match(body, /"@type":"FAQPage"/);
  assert.match(body, /<h1>Play Fun Math Puzzle Games to Boost Your Knowledge<\/h1>/);
});

test("a game page is a real landing page", async () => {
  const response = await fetchPath("/game/game-2048");
  assert.equal(response.status, 200);
  const body = await response.text();
  assert.match(body, /<title>2048 Puzzle – Fun Puzzle Game \| mathclass\.uk<\/title>/);
  assert.equal(canonicalOf(body), `${ORIGIN}/game/game-2048`);
  assert.match(body, /<h1>2048 Puzzle<\/h1>/);
  assert.match(body, /"@type":"VideoGame"/);
  assert.match(body, /"@type":"WebPage"/);
  assert.match(body, /"@type":"WebSite"/);
  assert.match(body, /"@type":"Organization"/);
  assert.match(body, /id="seo-site-jsonld"/);
  assert.match(body, /id="seo-page-jsonld"/);
  // Home → genre → game.
  assert.match(body, /"@type":"BreadcrumbList"/);
  assert.match(body, /"position":3/);
  assert.ok(body.includes('href="/genre/puzzle"'), "the genre hub is linked");
  assert.doesNotMatch(servedSeo(body), /games\.mathclass\.uk/, "the page names the old host");
  const words = visibleWords(prerenderOf(body));
  assert.ok(words >= 150 && words <= 200, `the game page has ${words} visible words`);
});

test("a genre hub is its own indexable page", async () => {
  const response = await fetchPath("/genre/action");
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("x-robots-tag"), null);
  const body = await response.text();
  assert.match(body, /<title>Fun Action Games to Boost Your Knowledge \| mathclass\.uk<\/title>/);
  assert.equal(canonicalOf(body), `${ORIGIN}/genre/action`);
  assert.match(body, /<h1>Fun Action Games to Boost Your Knowledge<\/h1>/);
  assert.equal((body.match(/<h1[ >]/g) || []).length, 1, "one h1");
  assert.match(body, /"@type":"CollectionPage"/);
  assert.match(body, /"@type":"ItemList"/);
  assert.ok(body.includes('href="/genre/puzzle"'), "a sibling genre is linked");
  assert.ok((body.match(/href="\/game\//g) || []).length >= 30, "the top games are linked");
  assert.ok(!body.includes("?c="), "the genre page links the genre hubs");
  assert.doesNotMatch(servedSeo(body), /games\.mathclass\.uk/, "the page names the old host");
  const words = visibleWords(prerenderOf(body));
  assert.ok(words >= 150, `the genre page has only ${words} visible words`);
  assert.ok(words <= 400, `the genre page lists too much text: ${words} words`);
});

test("the about, privacy, device and comparison pages are served at one URL", async () => {
  for (const slug of ["about", "privacy", "terms", "compatibility", "alternatives"]) {
    const response = await fetchPath(`/${slug}`);
    assert.equal(response.status, 200, `/${slug} should be a 200`);
    assert.equal(response.headers.get("x-robots-tag"), null, `/${slug} crawler signal`);
    const body = await response.text();
    assert.equal(canonicalOf(body), `${ORIGIN}/${slug}`, `/${slug} canonical`);
    assert.match(body, /<meta name="robots" content="index, follow/, `/${slug} robots`);
    assert.equal((body.match(/<h1[ >]/g) || []).length, 1, `/${slug} has one h1`);
    // The trailing-slash form moves to the canonical URL instead of serving a
    // second copy of the page.
    const slash = await fetchPath(`/${slug}/`);
    assert.equal(slash.status, 301, `/${slug}/ should redirect`);
    assert.equal(slash.headers.get("location"), `/${slug}`);
  }
  const unknown = await fetchPath("/about-us");
  assert.equal(unknown.status, 404, "a made-up info path is a real 404");
});

test("an unknown genre is a real 404", async () => {
  for (const pathname of ["/genre/not-a-genre", "/genre", "/genre/"]) {
    const response = await fetchPath(pathname);
    assert.equal(response.status, 404, `${pathname} should be a 404`);
    assert.equal(response.headers.get("x-robots-tag"), null, `${pathname} crawler signal`);
    assert.match(await response.text(), /Page Not Found/);
  }
});

test("?c= filtering still serves the app on the catalog", async () => {
  const response = await fetchPath("/?c=action");
  assert.equal(response.status, 200);
  const body = await response.text();
  assert.equal(canonicalOf(body), `${ORIGIN}/`);
});

test("an unknown game is a real 404 with no noindex header", async () => {
  const response = await fetchPath("/game/not-a-real-game");
  assert.equal(response.status, 404);
  assert.equal(response.headers.get("x-robots-tag"), null);
  const body = await response.text();
  assert.match(body, /Page Not Found/);
});

test("/game without an id is not a homepage duplicate", async () => {
  const response = await fetchPath("/game");
  assert.equal(response.status, 404);
});

test("unknown paths are 404s, not soft copies of the homepage", async () => {
  const response = await fetchPath("/asdf");
  assert.equal(response.status, 404);
  assert.equal(response.headers.get("x-robots-tag"), null);
  const body = await response.text();
  assert.match(body, /Page Not Found/);
  assert.doesNotMatch(body, /id="seo-prerender"/);
});

test("the app's own routes still render", async () => {
  for (const pathname of ["/games", "/games/", "/settings", "/settings/", "/bug"]) {
    const response = await fetchPath(pathname);
    assert.equal(response.status, 200, `${pathname} should render the app`);
  }
});

test("dialog and API routes send no noindex header", async () => {
  const settings = await fetchPath("/settings");
  assert.equal(settings.headers.get("x-robots-tag"), null);
  const api = await fetchPath("/api/not-a-route");
  assert.equal(api.status, 404);
  assert.equal(api.headers.get("x-robots-tag"), null);
});

test("sitemap and llms.txt are served from the repository", async () => {
  const sitemap = await fetchPath("/sitemap.xml");
  assert.equal(sitemap.status, 200);
  const sitemapBody = await sitemap.text();
  assert.match(sitemapBody, /<urlset/);
  assert.ok(sitemapBody.includes(`${ORIGIN}/genre/action`), "the genre hubs are listed");
  const llms = await fetchPath("/llms.txt");
  assert.equal(llms.status, 200);
  assert.match(await llms.text(), /^# mathclass\.uk/);
});

test("every host routes the app's own pages", () => {
  const config = (file) => fs.readFileSync(path.join(root, file), "utf8");
  // Vercel is the off page now: it publishes only vercel-off/, so it does not
  // route the app's genre hubs or info pages at all.
  const vercel = JSON.parse(config("vercel.json"));
  assert.equal(vercel.outputDirectory, "vercel-off", "Vercel serves the off page");
  assert.doesNotMatch(config("vercel.json"), /\/genre\//, "Vercel does not route the app");
  // The home page and sitemap advertise the genre hubs, so each live static
  // host has to send them to the app instead of answering 404.
  assert.match(config("netlify.toml"), /from = "\/genre\/\*"/);
  assert.match(config("render.yaml"), /source: \/genre\/\*/);
  // The info pages are files, so each live static host has to serve them at the
  // slashless URL the canonical tag and the sitemap use.
  for (const slug of ["about", "privacy", "terms", "compatibility", "alternatives"]) {
    assert.ok(
      config("netlify.toml").includes(`to = "/${slug}/index.html`),
      `netlify.toml is missing the ${slug} rewrite`,
    );
    assert.ok(
      config("render.yaml").includes(`destination: /${slug}/index.html`),
      `render.yaml is missing the ${slug} rewrite`,
    );
  }
  const wrangler = config("wrangler.jsonc");
  assert.match(wrangler, /"\/genre\/\*"/);
  assert.ok(wrangler.includes('"\/about"'), "the Worker serves the info pages");
  // A made-up path keeps a real 404, not a 200 copy of the home page.
  assert.match(wrangler, /"not_found_handling": "404-page"/);
});
