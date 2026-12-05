import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

// The Worker is the primary host, so its HTML decisions are tested against the
// real worker.js and a mock of the Workers ASSETS binding, not a reimplementation.

const root = process.cwd();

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
        const file = path.join(root, relative);
        if (fs.existsSync(file) && fs.statSync(file).isFile()) {
          return new Response(fs.readFileSync(file), {
            headers: { "content-type": TYPES[path.extname(file)] || "application/octet-stream" },
          });
        }
        // The real binding's SPA fallback: any unknown path gets index.html.
        return new Response(fs.readFileSync(path.join(root, "index.html")), {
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
  return worker.fetch(new Request(`https://games.mathclass.uk${pathname}`, init), mockEnv());
}

test("the home page is indexable and carries both schema graphs", async () => {
  const response = await fetchPath("/");
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("x-robots-tag"), null);
  const body = await response.text();
  assert.match(body, /<title>Unblocked Games at School/);
  assert.match(body, /<link rel="canonical" href="https:\/\/games\.mathclass\.uk\/">/);
  assert.match(body, /id="seo-site-jsonld"/);
  assert.match(body, /id="seo-page-jsonld"/);
  assert.match(body, /"@type":"FAQPage"/);
});

test("a game page is a real landing page", async () => {
  const response = await fetchPath("/game/game-slope");
  assert.equal(response.status, 200);
  const body = await response.text();
  assert.match(body, /<title>Slope – Play Unblocked Online/);
  assert.match(body, /<link rel="canonical" href="https:\/\/games\.mathclass\.uk\/game\/game-slope">/);
  assert.match(body, /<h1>Slope<\/h1>/);
  assert.match(body, /"@type":"VideoGame"/);
  assert.match(body, /"@type":"WebSite"/);
  assert.match(body, /"@type":"Organization"/);
  assert.match(body, /id="seo-site-jsonld"/);
  assert.match(body, /id="seo-page-jsonld"/);
});

test("an unknown game is a real 404 that keeps its crawler signal", async () => {
  const response = await fetchPath("/game/not-a-real-game");
  assert.equal(response.status, 404);
  assert.equal(response.headers.get("x-robots-tag"), "noindex");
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
  assert.equal(response.headers.get("x-robots-tag"), "noindex");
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

test("dialog and API routes stay out of the index", async () => {
  const settings = await fetchPath("/settings");
  assert.equal(settings.headers.get("x-robots-tag"), "noindex");
  const api = await fetchPath("/api/not-a-route");
  assert.equal(api.status, 404);
  assert.equal(api.headers.get("x-robots-tag"), "noindex");
});

test("sitemap and llms.txt are served from the repository", async () => {
  const sitemap = await fetchPath("/sitemap.xml");
  assert.equal(sitemap.status, 200);
  assert.match(await sitemap.text(), /<urlset/);
  const llms = await fetchPath("/llms.txt");
  assert.equal(llms.status, 200);
  assert.match(await llms.text(), /^# math_games/);
});
