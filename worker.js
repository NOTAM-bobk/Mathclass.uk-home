import { handleSiteApi } from "./worker-api.js";
import {
  infoPageBySlug,
  infoPagePath,
  parseGameId,
  parseGenreSlug,
  renderGameDocument,
  renderGenreDocument,
  selectRelated,
} from "./seo/render.mjs";

const HUB_ORIGIN = "https://polytrack-hub-api.sawyerbobk563.workers.dev";
// Player accounts and saved progress in the popular games live behind the
// Supabase polytrack-player Edge Function. Keep this origin in sync with
// src/lib/account.ts and the game_accounts migration.
const SUPABASE_PLAYER_ORIGIN = "https://lcqqynkfmzkbrzipmxxn.supabase.co";
const PLAYER_FUNCTION_PATH = "/functions/v1/polytrack-player";
const PLAYER_HOSTS = new Set(["poly2.benlaunches.icu", "games.mathclass.uk"]);
const PLAYER_ORIGIN_ERROR = "Signing in is only available on mathclass.uk.";

const THUM_BASE = "https://image.thum.io/get/width/800/crop/800/";
const MAX_COVER_BYTES = 4_000_000;

const PROXY_ORIGINS = {
  og: "https://www.onlinegames.io",
  ogc: "https://cloud.onlinegames.io",
  gh: "https://rawcdn.githack.com",
  // The four shelf games load their Unity builds from hosts a school filter can
  // block, so every file is requested from this origin instead.
  raw: "https://raw.githubusercontent.com",
  jsd: "https://cdn.jsdelivr.net",
  skc: "https://googleusercontent.b-cdn.net",
  skb: "https://smashkartsgc.b-cdn.net",
  gs: "https://www.gstatic.com",
  // Moto X3M 3 is the one game in its series that the mirror does not hold, so
  // its build comes from Y8 through this origin instead.
  y8: "https://storage.y8.com",
};


// Short names for the quality games that live off-site. The browser only ever
// asks this origin, so a network that blocks the game's own host still plays it,
// and the address no longer gives the title away.
const GAME_ORIGINS = {
  sl: "https://slope.benlaunches.icu",
  bl: "https://bitlife.benlaunches.icu",
  sr: "https://html5.gamemonetize.co/9km7avlf26r9se5gam8028uq4p6drmx1",
};

// A short path segment standing in for an upstream folder whose name was the
// game's title.
const EXTERNAL_GAME_ALIASES = {
  ogc: { d: "/games/2025/unity4/dublix" },
};
// Font files the mirror may no longer hold; see proxyMathpapers.
const FONT_FILE = /\/assets\/fonts\/.+\.(?:woff2?|ttf|otf|eot|svg)$/i;
const MATHPAPERS_ALIASES = {
  vx: "vex5",
  // The mirror folder is "1v1lol-unblocked". A school filter can block the
  // game on that word, so this site asks for "1v1lol" and the Worker maps the
  // short name back to the mirror's own folder.
  "1v1lol": "1v1lol-unblocked",
};

// The routes the app itself answers. Any other path that comes back as the
// SPA shell is a made-up URL: it must answer 404, not a 200 copy of the
// homepage, or every guess a crawler makes looks like a duplicate page.
const APP_ROUTES = new Set([
  "/",
  "/index.html",
  "/games",
  "/games/",
  "/bug",
  "/bug/",
  "/settings",
  "/settings/",
  "/0.5.0/",
]);

let indexShellCache = { at: 0, html: "" };

async function indexShell(request, env) {
  if (indexShellCache.html && Date.now() - indexShellCache.at < 60_000) return indexShellCache.html;
  const response = await env.ASSETS.fetch(new Request(new URL("/index.html", request.url)));
  if (!response.ok) return "";
  indexShellCache = { at: Date.now(), html: await response.text() };
  return indexShellCache.html;
}

async function notFoundResponse(request, env) {
  const response = await env.ASSETS.fetch(new Request(new URL("/404.html", request.url)));
  const headers = new Headers(response.headers);
  headers.set("Content-Type", "text/html; charset=utf-8");
  headers.set("Cache-Control", "no-store");
  return new Response(await response.text(), { status: 404, headers });
}

function isAppRoute(pathname) {
  return (
    APP_ROUTES.has(pathname) ||
    pathname === "/game" ||
    pathname.startsWith("/game/") ||
    pathname.startsWith("/genre/")
  );
}

// Every SPA route is the same index.html. A made-up path that comes back as
// that shell answers 404 instead of a 200 copy of the homepage.
async function htmlAsset(request, env) {
  const { pathname } = new URL(request.url);
  const appRoute = isAppRoute(pathname);
  let response = await env.ASSETS.fetch(request);
  const type = response.headers.get("content-type") || "";
  // The asset store's not_found_handling: "404-page" answers a route with no
  // file behind it with the 404 document, so the app's own routes ask for the
  // shell by name instead of trusting the binding to fall back to it.
  if (request.method === "GET" && appRoute && (response.status !== 200 || !/text\/html/i.test(type))) {
    response = await env.ASSETS.fetch(new Request(new URL("/index.html", request.url)));
  }
  const finalType = response.headers.get("content-type") || "";
  if (request.method !== "GET" || response.status !== 200 || !/text\/html/i.test(finalType)) {
    return response;
  }
  const raw = await response.text();
  if (!appRoute) {
    const shell = await indexShell(request, env);
    if (shell && raw === shell) return notFoundResponse(request, env);
  }
  const headers = new Headers(response.headers);
  headers.delete("content-length");
  headers.delete("content-encoding");
  headers.delete("etag");
  return new Response(raw, { status: 200, headers });
}

async function staticAsset(request, env, pathname) {
  const response = await htmlAsset(request, env);
  // Allo's font files are large and never change in place, so let the browser
  // keep them for a year. Workers only applies a _headers file to responses it
  // serves itself, not to ones this Worker returns, so the rule lives here.
  if (!pathname.startsWith("/fonts/") || response.status !== 200) return response;
  const headers = new Headers(response.headers);
  headers.set("Cache-Control", "public, max-age=31536000, immutable");
  return new Response(response.body, { status: 200, headers });
}

function withCors(response, cacheControl = "no-store") {
  const headers = new Headers(response.headers);
  headers.set("Access-Control-Allow-Origin", "*");
  headers.set("Access-Control-Allow-Methods", "GET, HEAD, POST, OPTIONS");
  headers.set("Access-Control-Allow-Headers", "Content-Type");
  headers.set("Cache-Control", cacheControl);
  return new Response(response.body, { status: response.status, headers });
}

function forwardedRequest(request, target, extraHeaders = {}, dropHeaders = []) {
  const headers = new Headers(request.headers);
  headers.delete("host");
  headers.delete("content-length");
  for (const name of dropHeaders) headers.delete(name);
  for (const [key, value] of Object.entries(extraHeaders)) headers.set(key, value);
  const body = request.method === "GET" || request.method === "HEAD" ? undefined : request.body;
  const init = {
    method: request.method,
    headers,
    body,
    redirect: "manual",
  };
  // Node's Request requires duplex when forwarding a streamed body; Workers
  // and browsers ignore the option.
  if (body) init.duplex = "half";
  return new Request(target, init);
}

async function proxyHub(request, pathname) {
  const suffix = pathname.slice("/api/hub".length) || "/";
  return fetch(forwardedRequest(request, `${HUB_ORIGIN}/api${suffix}${new URL(request.url).search}`));
}

function refererOrigin(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.origin : "";
  } catch {
    return "";
  }
}

// The browser sends Origin (or, for a plain navigation, Referer). It must name
// the site host that is serving the request; an account call from another
// site is refused before anything is forwarded.
export function isAllowedPlayerRequest(request) {
  let hostname = "";
  try {
    hostname = new URL(request.url).hostname.toLowerCase().replace(/\.$/, "");
  } catch {
    return false;
  }
  if (!PLAYER_HOSTS.has(hostname)) return false;
  const origin = (request.headers.get("origin") || "").trim();
  const referer = (request.headers.get("referer") || "").trim();
  const refOrigin = referer ? refererOrigin(referer) : "";
  const wanted = `https://${hostname}`;
  if (origin) return origin === wanted && (!refOrigin || refOrigin === wanted);
  return refOrigin === wanted;
}

function playerCorsHeaders(origin) {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, apikey, authorization",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

function playerOriginDenied() {
  return new Response(
    JSON.stringify({ ok: false, error: PLAYER_ORIGIN_ERROR, code: "origin_not_allowed" }),
    {
      status: 403,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        Vary: "Origin",
      },
    }
  );
}

// Same-origin front door for the Supabase account backend, and the only caller
// the function accepts. School networks that block supabase.co still sign in
// and save progress through the site that served the page. The shared secret
// in PLAYER_PROXY_SECRET proves the call came through this Worker; the function
// refuses direct calls, so a forged Origin or x-player-ip gets nowhere. Only
// sign-up and sign-in are rate limited by visitor IP, so the real visitor
// address travels in its own header (overwriting anything the client sent) and
// is hashed inside the function.
async function proxyPlayer(request, pathname, url, env) {
  const origin = url.origin;
  const proxySecret = typeof env?.PLAYER_PROXY_SECRET === "string" ? env.PLAYER_PROXY_SECRET.trim() : "";
  if (!proxySecret) {
    return new Response(
      JSON.stringify({
        ok: false,
        error: "The account service is unavailable right now. Try again.",
        code: "player_proxy_unconfigured",
      }),
      {
        status: 503,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "no-store",
          ...playerCorsHeaders(origin),
        },
      }
    );
  }
  const suffix = pathname.slice("/api/account".length) || "/";
  const target = `${SUPABASE_PLAYER_ORIGIN}${PLAYER_FUNCTION_PATH}${suffix}${url.search}`;
  const ip =
    request.headers.get("cf-connecting-ip") ||
    (request.headers.get("x-forwarded-for") || "").split(",")[0].trim();
  const extraHeaders = { "x-player-proxy": proxySecret, ...(ip ? { "x-player-ip": ip } : {}) };
  try {
    const response = await fetch(forwardedRequest(request, target, extraHeaders));
    const headers = new Headers(response.headers);
    headers.delete("content-encoding");
    headers.delete("content-length");
    for (const [name, value] of Object.entries(playerCorsHeaders(origin))) headers.set(name, value);
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  } catch {
    return new Response(
      JSON.stringify({ ok: false, error: "The account service is unavailable right now. Try again." }),
      {
        status: 502,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "no-store",
          ...playerCorsHeaders(origin),
        },
      }
    );
  }
}

function safeExternalPath(pathname, prefix) {
  const raw = pathname.slice(prefix.length);
  if (!raw || raw.includes("..")) return null;
  return raw;
}

function aliasedExternalPath(network, path) {
  const [first, ...rest] = path.replace(/^\//, "").split("/");
  const alias = EXTERNAL_GAME_ALIASES[network]?.[first];
  if (!alias) return path;
  return `${alias}${rest.length ? `/${rest.join("/")}` : ""}`;
}

async function proxyExternalGame(request, pathname) {
  const match = pathname.match(/^\/api\/proxy\/(ogc|og|raw|jsd|skc|skb|gs|gh|y8)(\/.*)$/);
  if (!match || match[2].includes("..")) return null;
  const network = match[1];
  // The Smash Karts CDNs sit behind bunny.net, which rejects a request that
  // carries a foreign Referer. The game page sends no referrer, and the Worker
  // drops it too, so both fetch paths look like a direct visit to the CDN.
  const dropHeaders = network === "skc" || network === "skb" ? ["referer"] : [];
  const target = `${PROXY_ORIGINS[network]}${aliasedExternalPath(network, match[2])}${new URL(request.url).search}`;
  const upstream = await fetch(forwardedRequest(request, target, {}, dropHeaders));
  // fetch hands back a decoded body, so the CDN's content-encoding and
  // content-length no longer describe it. A browser that trusts them fails to
  // decode the file, which is how a proxied script arrives and never runs.
  const headers = new Headers(upstream.headers);
  headers.delete("content-encoding");
  headers.delete("content-length");
  return new Response(upstream.body, { status: upstream.status, statusText: upstream.statusText, headers });
}

async function proxyGamePage(request, pathname) {
  const match = pathname.match(/^\/api\/g\/([a-z0-9]+)(\/.*)?$/);
  if (!match || (match[2] || "").includes("..")) return null;
  const origin = GAME_ORIGINS[match[1]];
  if (!origin) return null;
  const suffix = match[2] || "/";
  return fetch(forwardedRequest(request, `${origin}${suffix}${new URL(request.url).search}`));
}

function aliasedMathpapersPath(suffix) {
  const [first, ...rest] = suffix.split("/");
  const alias = MATHPAPERS_ALIASES[first];
  if (!alias) return suffix;
  return [alias, ...rest].join("/");
}

async function proxyMathpapers(request, pathname, env) {
  const rawSuffix = safeExternalPath(pathname, "/api/mp/");
  const suffix = rawSuffix ? aliasedMathpapersPath(rawSuffix) : null;
  if (!suffix || (request.method !== "GET" && request.method !== "HEAD")) {
    return new Response(JSON.stringify({ ok: false, error: "Use GET or HEAD to load a game file." }), {
      status: suffix ? 405 : 400,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  }
  const url = new URL(request.url);
  const target = `https://games.mathpapers.org/${suffix}${url.search}`;
  const headers = new Headers({
    Referer: "https://mathpapers.org/",
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36",
    Accept: request.headers.get("Accept") || "*/*",
    "Accept-Encoding": "identity",
  });
  const range = request.headers.get("Range");
  if (range) headers.set("Range", range);
  let upstream = await fetch(new Request(target, { method: request.method, headers, redirect: "manual" }));
  // The mirror answers a font it no longer holds with a redirect or a short
  // "No Content" note. Moto X3M 2 and Spooky Land ask for three such font
  // families, so the browser logged 404s and drew their text in a plain system
  // font. A font file the mirror cannot serve is replaced with the site's own
  // font, so every family still loads from this origin.
  const fontSize = Number(upstream.headers.get("content-length") || "0");
  const fontMissing = upstream.status >= 300 || (upstream.ok && fontSize > 0 && fontSize < 512);
  if (request.method === "GET" && FONT_FILE.test(suffix) && fontMissing) {
    const fallback = await env.ASSETS.fetch(
      new Request(new URL("/fonts/AlloVariableFriendly.woff2", request.url), { method: "GET" }),
    );
    if (fallback.ok) {
      try {
        await upstream.body?.cancel();
      } catch {}
      return new Response(fallback.body, {
        status: 200,
        headers: {
          "Content-Type": "font/woff2",
          "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400",
        },
      });
    }
  }
  // Cut the Rope picks its UI size from the window width. The mirror keeps only
  // the 1024 set, so a narrow window asked for /images/768/... and every file
  // came back as the mirror's redirect. The game counted a short load and sat on
  // its own loader, and the menu had no buttons. A size the mirror does not keep
  // now asks for the same file from the 1024 set instead.
  const imageSizeDir = /\/images\/(\d{3,4})\//.exec(suffix);
  if (request.method === "GET" && imageSizeDir && imageSizeDir[1] !== "1024" && !upstream.ok) {
    const sizedTarget = target.replace(/\/images\/\d{3,4}\//, "/images/1024/");
    const sizedFallback = await fetch(
      new Request(sizedTarget, { method: "GET", headers, redirect: "manual" }),
    );
    if (sizedFallback.ok) {
      try {
        await upstream.body?.cancel();
      } catch {}
      upstream = sizedFallback;
    }
  }
  if (upstream.status >= 300 && upstream.status < 400) {
    return new Response(JSON.stringify({ ok: false, error: "That game file is not available." }), {
      status: 404,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  }
  // Game files never change under a given path, so the CDN (Vercel's, when this
  // Worker answers a rewrite from there) holds assets for a week and the entry
  // document only briefly. s-maxage is what lets that edge cache at all; the
  // browser keeps the shorter max-age.
  const cacheControl = /\.html?$/i.test(suffix)
    ? "public, max-age=300, s-maxage=60, stale-while-revalidate=600"
    : "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400";
  const contentType = (upstream.headers.get("content-type") || "").toLowerCase();
  // Some mirrors link their own files from the origin root: 1v1lol's page asks
  // for /1v1lol-unblocked/UnityLoader.js, its stylesheet and its logo. On this
  // site those paths belong to us, so they 404 and the game sits on a white
  // loader with a broken image. Sending root refs back through /api/mp/ keeps
  // every file on the mirror, which is the prefix every deployment forwards
  // here. Only the small entry document is buffered; the Unity build streams.
  if (request.method === "GET" && upstream.ok && contentType.startsWith("text/html")) {
    // 1v1lol's page names its mirror folder in every script and style it loads.
    // Upstream keeps that name; the page this site hands the browser uses the
    // short alias, so neither the page nor its files show the blocked word.
    const html = (await upstream.text())
      .replace(/\/1v1lol-unblocked\//g, "/api/mp/1v1lol/")
      .replace(
        /(\b(?:src|href|action|poster)=["'])\/(?!\/|api\/)/gi,
        "$1/api/mp/",
      );
    const headers = new Headers(upstream.headers);
    headers.delete("content-length");
    headers.delete("content-encoding");
    headers.set("Cache-Control", cacheControl);
    return new Response(html, { status: upstream.status, headers });
  }
  const output = new Response(upstream.body, upstream);
  output.headers.set("Cache-Control", cacheControl);
  return output;
}

async function coverResponse(request) {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: { "Access-Control-Allow-Origin": "*" } });
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response(JSON.stringify({ ok: false, error: "Use GET for a game cover." }), { status: 405, headers: { "Content-Type": "application/json" } });
  }
  const target = new URL(request.url).searchParams.get("url") || "";
  let parsed;
  try {
    parsed = new URL(target);
  } catch {
    parsed = null;
  }
  if (!parsed || !/^https?:$/.test(parsed.protocol) || !parsed.hostname || parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1") {
    return new Response(JSON.stringify({ ok: false, error: "A public http(s) game page is required." }), { status: 400, headers: { "Content-Type": "application/json" } });
  }
  try {
    const upstream = await fetch(`${THUM_BASE}${target}`, { headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)", Accept: "image/*" } });
    const type = (upstream.headers.get("content-type") || "").split(";", 1)[0].trim().toLowerCase();
    if (!upstream.ok || !type.startsWith("image/")) return new Response(JSON.stringify({ ok: false, error: "That cover could not be captured." }), { status: 502, headers: { "Content-Type": "application/json" } });
    const bytes = await upstream.arrayBuffer();
    if (!bytes.byteLength || bytes.byteLength > MAX_COVER_BYTES) return new Response(JSON.stringify({ ok: false, error: "The cover was empty or too large." }), { status: 502, headers: { "Content-Type": "application/json" } });
    return new Response(request.method === "HEAD" ? null : bytes, { status: 200, headers: { "Content-Type": type, "Access-Control-Allow-Origin": "*", "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400" } });
  } catch {
    return new Response(JSON.stringify({ ok: false, error: "The cover service did not answer." }), { status: 504, headers: { "Content-Type": "application/json" } });
  }
}

const CATALOG_TTL_MS = 5 * 60 * 1000;
let catalogCache = { at: 0, byId: null, list: [] };

// The catalog is the source of truth for game pages: the same catalog.json the
// browser loads. It is parsed once per isolate and reused for a few minutes.
async function catalogIndex(request, env) {
  if (catalogCache.byId && Date.now() - catalogCache.at < CATALOG_TTL_MS) return catalogCache;
  try {
    const response = await env.ASSETS.fetch(new Request(new URL("/catalog.json", request.url)));
    if (!response.ok) return catalogCache;
    const list = await response.json();
    if (!Array.isArray(list)) return catalogCache;
    const byId = new Map();
    for (const game of list) {
      if (game && typeof game.id === "string") byId.set(game.id, game);
    }
    catalogCache = { at: Date.now(), byId, list };
  } catch {
    // A broken catalog must not break HTML: the plain homepage is still served.
  }
  return catalogCache;
}

// /game/<id> is the indexable page for one game: the same app shell, with that
// game's title, description, canonical URL and structured data already in the
// HTML. The app opens the launcher on load, so the page is playable too.
async function gameHtml(request, env) {
  const base = await htmlAsset(request, env);
  const type = base.headers.get("content-type") || "";
  if (request.method !== "GET" || base.status !== 200 || !/text\/html/i.test(type)) return base;

  const { pathname } = new URL(request.url);
  const id = parseGameId(pathname);
  const html = await base.text();
  const headers = new Headers(base.headers);
  if (!id) return new Response(html, { status: base.status, headers });

  const index = await catalogIndex(request, env);
  const game = index.byId?.get(id);
  if (!game || game.disabled) {
    // A real 404 keeps a made-up or not-yet-playable /game/ URL out of search
    // results instead of answering with the catalog.
    return notFoundResponse(request, env);
  }
  return new Response(renderGameDocument(html, game, selectRelated(index.list, game)), {
    status: 200,
    headers,
  });
}

// /genre/<slug> is the indexable page for one genre: the same app shell with
// that genre's title, description, canonical URL, structured data and its top
// games already in the HTML. The app mounts over it and keeps the address.
async function genreHtml(request, env) {
  const base = await htmlAsset(request, env);
  const type = base.headers.get("content-type") || "";
  if (request.method !== "GET" || base.status !== 200 || !/text\/html/i.test(type)) return base;

  const { pathname } = new URL(request.url);
  const slug = parseGenreSlug(pathname);
  const html = await base.text();
  const headers = new Headers(base.headers);
  // A made-up genre is a 404, not another copy of the catalog.
  if (!slug) return notFoundResponse(request, env);

  const index = await catalogIndex(request, env);
  return new Response(renderGenreDocument(html, slug, index.list), {
    status: 200,
    headers,
  });
}

// /about, /privacy, /compatibility and /alternatives are standalone documents
// at <slug>/index.html. Cloudflare's default HTML handling answers /about with
// a redirect to /about/, while the sitemap and every link use the slashless
// URL. Serving the file here keeps one canonical URL on every host.
async function infoPageHtml(request, env, page) {
  // The asset store's HTML handling redirects /about/index.html to /about/, so
  // the directory URL is the one it answers with the document itself.
  const assetUrl = new URL(`${infoPagePath(page.slug)}/`, request.url);
  const response = await env.ASSETS.fetch(new Request(assetUrl, request));
  const type = response.headers.get("content-type") || "";
  if (response.status !== 200 || !/text\/html/i.test(type)) return notFoundResponse(request, env);
  const html = await response.text();
  const headers = new Headers(response.headers);
  headers.delete("content-length");
  headers.delete("content-encoding");
  headers.delete("etag");
  headers.set("Content-Type", "text/html; charset=utf-8");
  headers.set("Cache-Control", "no-store");
  headers.set("CDN-Cache-Control", "no-store");
  return new Response(html, { status: 200, headers });
}

async function handleRequest(request, env) {
  const url = new URL(request.url);
    const { pathname } = url;

    if (pathname === "/game" || pathname === "/game/") return notFoundResponse(request, env);
    if (pathname.startsWith("/game/")) return gameHtml(request, env);
    if (pathname === "/genre" || pathname === "/genre/") return notFoundResponse(request, env);
    if (pathname.startsWith("/genre/")) return genreHtml(request, env);
    // The slashless form is the canonical one; a trailing slash moves to it.
    const infoMatch = /^\/([a-z0-9-]+)\/?$/.exec(pathname);
    if (infoMatch) {
      const page = infoPageBySlug(infoMatch[1]);
      if (page) {
        if (pathname.endsWith("/")) {
          return new Response(null, {
            status: 301,
            headers: { Location: infoPagePath(page.slug), "Cache-Control": "no-store" },
          });
        }
        return infoPageHtml(request, env, page);
      }
    }
    if (pathname === "/api/cover") return coverResponse(request);
    if (pathname === "/api/version" || pathname === "/api/version/") {
      return env.ASSETS.fetch(new Request(new URL("/version.json", request.url), request));
    }
    // Routes that only existed as Vercel functions in api/ or as vercel.json
    // rewrites. Handled before the generic /api/hub proxy so the alias
    // /api/hub/submit-game keeps its Vercel meaning. Returns null for anything
    // it does not own.
    const siteApi = await handleSiteApi(request, url, env);
    if (siteApi) return siteApi;

    if (pathname === "/api/account" || pathname.startsWith("/api/account/")) {
      if (!isAllowedPlayerRequest(request)) return playerOriginDenied();
      if (request.method === "OPTIONS") {
        return new Response(null, { status: 204, headers: playerCorsHeaders(url.origin) });
      }
      return proxyPlayer(request, pathname, url, env);
    }
    if (pathname.startsWith("/api/hub/")) {
      if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, HEAD, POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" } });
      return withCors(await proxyHub(request, pathname));
    }
    // 1v1lol's page loads more of its own scripts after the HTML arrives, and
    // those ask for /1v1lol-unblocked/... at the origin root. The HTML rewrite
    // cannot see them, so send those requests to the mirror under the short
    // alias as well; without this the game sits on a blank loader.
    if (pathname.startsWith("/1v1lol-unblocked/")) {
      return proxyMathpapers(
        request,
        `/api/mp/1v1lol${pathname.slice("/1v1lol-unblocked".length)}`,
        env,
      );
    }
    if (pathname.startsWith("/api/mp/")) return proxyMathpapers(request, pathname, env);
    if (pathname.startsWith("/api/g/")) {
      const proxied = await proxyGamePage(request, pathname);
      if (proxied) return proxied;
    }
    if (pathname.startsWith("/api/proxy/og/") || pathname.startsWith("/api/proxy/ogc/") || pathname.startsWith("/api/proxy/gh/") || pathname.startsWith("/api/proxy/raw/") || pathname.startsWith("/api/proxy/jsd/") || pathname.startsWith("/api/proxy/skc/") || pathname.startsWith("/api/proxy/skb/") || pathname.startsWith("/api/proxy/gs/") || pathname.startsWith("/api/proxy/y8/")) return proxyExternalGame(request, pathname);

    // A removed API route must answer 404, not the SPA: a JSON client cannot
    // parse index.html.
    if (pathname.startsWith("/api/")) {
      return new Response(JSON.stringify({ ok: false, error: "Not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
      });
    }

    return staticAsset(request, env, pathname);
}
export default {
  async fetch(request, env) {
    return handleRequest(request, env);
  },
};
