// The hub's /api routes that used to exist only as Vercel functions in api/ or
// as vercel.json rewrites. Cloudflare runs neither, so worker.js calls this
// module before falling back to static assets.
//
// Everything the hub's own backend already serves on Cloudflare (messages,
// views, clicks, bug reports) stays in the /api/hub/* proxy in worker.js; this
// file covers the rest of what the app asks for:
//
//   /api/submissions, /api/hub/submit-game
//   /api/gifs, /api/media/gifs
//   /api/media/gif
//   /api/media/ftg
//
// GIPHY and FreeToGame are served here directly, so the site does not depend
// on a separate Vercel origin. Set GIPHY_API_KEY as a Worker secret to override
// the committed fallback.
const HUB_ORIGIN = "https://polytrack-hub-api.sawyerbobk563.workers.dev";
const SUBMISSION_PREFIX = "__POLYTRACK_GAME_SUBMISSION__";
const MAX_RESULTS = 120;

const GIPHY_API = "https://api.giphy.com/v1/gifs";
const GIPHY_MEDIA_HOST = /^(?:media\d?|i)\.giphy\.com$/i;
// Filled in with the site's public GIPHY key. An environment secret overrides
// it, so a fork can use its own key without editing the source.
const GIPHY_API_KEY_FALLBACK = "";
const FREETOGAME_OPEN = "https://www.freetogame.com/open/";
const BROWSER_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36";
const PROXY_TIMEOUT_MS = 20_000;
const GIF_RESULTS = 24;
const GIF_QUERY_MAX = 50;
const GIF_OFFSET_MAX = 480;
const GIF_MAX_BYTES = 500 * 1024;
const GIF_PROXY_MAX_BYTES = 4_000_000;
const GIF_RENDITIONS = [
  "downsized",
  "fixed_width",
  "fixed_height",
  "fixed_width_downsampled",
  "fixed_width_small",
];

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

const fail = (error, status = 400, extra = {}) => json({ ok: false, error, ...extra }, status);


const clean = (value, max) => String(value == null ? "" : value).replace(/\s+/g, " ").trim().slice(0, max);

// Read once: the body is forwarded to the hub backend as well, so it cannot be
// consumed by the password check and then read again.
function parse(text) {
  if (!text) return {};
  try {
    const parsed = JSON.parse(text);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

// Only the headers that describe the caller matter upstream, not Cloudflare's
// own request markers.
function forwarded(request, extra = {}) {
  const headers = new Headers(request.headers);
  for (const name of ["host", "cf-connecting-ip", "cf-ipcountry", "cf-ray", "cf-visitor", "x-forwarded-host", "x-forwarded-proto"]) {
    headers.delete(name);
  }
  for (const [name, value] of Object.entries(extra)) if (value) headers.set(name, value);
  return headers;
}

async function toHub(request, path, extraHeaders = {}, text = "") {
  const init = { method: request.method, headers: forwarded(request, extraHeaders), cf: { cacheTtl: 0 } };
  if (request.method !== "GET" && request.method !== "HEAD") init.body = text;
  try {
    const response = await fetch(HUB_ORIGIN + path, init);
    if (!(response.headers.get("content-type") || "").includes("application/json")) {
      return fail("The hub backend returned an unexpected response.", 502);
    }
    return new Response(response.body, {
      status: response.status,
      headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "access-control-allow-origin": "*" },
    });
  } catch {
    return fail("Could not reach the hub backend.", 502);
  }
}

let catalogCache = null;

async function search(request, url, env) {
  if (request.method !== "GET") return fail("Use GET to search the catalog.", 405);

  if (!catalogCache) {
    try {
      const response = await env.ASSETS.fetch(new Request(new URL("/catalog.json", url.origin), request));
      const parsed = await response.json();
      catalogCache = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.games) ? parsed.games : null;
    } catch {
      catalogCache = null;
    }
  }
  if (!catalogCache) return fail("The catalog is unavailable right now.", 503);

  const query = url.searchParams.get("q") || "";
  const limit = Math.min(Math.max(Number(url.searchParams.get("limit")) || MAX_RESULTS, 1), MAX_RESULTS);
  const words = String(query).toLowerCase().trim().split(/\s+/).filter(Boolean);
  const matches = words.length
    ? catalogCache.filter((game) => {
        const text = [game.name, game.description, ...(Array.isArray(game.tags) ? game.tags : [])].join(" ").toLowerCase();
        return words.every((word) => text.includes(word));
      })
    : catalogCache;

  return new Response(JSON.stringify({ ok: true, query, total: matches.length, games: matches.slice(0, limit) }), {
    status: 200,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "public, max-age=0, s-maxage=60, stale-while-revalidate=300",
      "access-control-allow-origin": "*",
    },
  });
}

function gifRendition(images, name) {
  const image = images && images[name];
  if (!image || typeof image.url !== "string" || !image.url) return null;
  return {
    url: image.url,
    width: Number(image.width) || 0,
    height: Number(image.height) || 0,
    size: Number(image.size) || 0,
  };
}

function gifMediaSrc(url) {
  return url ? `/api/media/gif?url=${encodeURIComponent(url)}` : "";
}

function proxyGifMedia(gif) {
  return {
    ...gif,
    previewUrl: gifMediaSrc(gif.previewUrl),
    directPreviewUrl: gif.previewUrl,
    candidates: gif.candidates.map((candidate) => ({
      ...candidate,
      url: gifMediaSrc(candidate.url),
      directUrl: candidate.url,
    })),
  };
}

function toGif(item) {
  const images = item && item.images;
  const preview =
    gifRendition(images, "preview_gif") ||
    gifRendition(images, "fixed_width_small") ||
    gifRendition(images, "fixed_width") ||
    gifRendition(images, "original");
  if (!preview) return null;

  const candidates = [];
  for (const name of GIF_RENDITIONS) {
    const variant = gifRendition(images, name);
    if (!variant) continue;
    if (variant.size && variant.size > GIF_MAX_BYTES) continue;
    if (candidates.some((candidate) => candidate.url === variant.url)) continue;
    candidates.push(variant);
  }
  if (candidates.length === 0) {
    const fallback = gifRendition(images, "fixed_width_small") || gifRendition(images, "original");
    if (fallback) candidates.push(fallback);
  }

  return {
    id: String(item.id || ""),
    title: String(item.title || "GIF").slice(0, 120),
    width: preview.width,
    height: preview.height,
    previewUrl: preview.url,
    candidates,
  };
}

const GIF_CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, HEAD, OPTIONS",
  "access-control-allow-headers": "Content-Type",
};

function gifJson(data, status = 200, cacheControl = "no-store") {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...GIF_CORS, "content-type": "application/json; charset=utf-8", "cache-control": cacheControl },
  });
}

function giphyKey(env) {
  return String((env && env.GIPHY_API_KEY) || GIPHY_API_KEY_FALLBACK).trim();
}

async function gifs(request, url, env) {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: GIF_CORS });
  if (request.method !== "GET") return gifJson({ ok: false, error: "Use GET to search GIFs." }, 405);

  const key = giphyKey(env);
  if (!key) return gifJson({ ok: false, error: "GIF search is not set up yet." }, 503);

  const query = clean(url.searchParams.get("q"), GIF_QUERY_MAX);
  const rawLimit = Number(url.searchParams.get("limit"));
  const limit = Math.min(Math.max(Number.isFinite(rawLimit) && rawLimit > 0 ? Math.floor(rawLimit) : GIF_RESULTS, 1), GIF_RESULTS);
  const rawOffset = Number(url.searchParams.get("offset"));
  const offset = Math.min(Math.max(Number.isFinite(rawOffset) ? Math.floor(rawOffset) : 0, 0), GIF_OFFSET_MAX);

  const upstreamUrl = new URL(`${GIPHY_API}/${query ? "search" : "trending"}`);
  upstreamUrl.searchParams.set("api_key", key);
  upstreamUrl.searchParams.set("limit", String(limit));
  upstreamUrl.searchParams.set("rating", "pg");
  if (offset > 0) upstreamUrl.searchParams.set("offset", String(offset));
  if (query) upstreamUrl.searchParams.set("q", query);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PROXY_TIMEOUT_MS);
  try {
    const upstream = await fetch(upstreamUrl, {
      signal: controller.signal,
      headers: { accept: "application/json", "user-agent": BROWSER_UA },
    });
    const data = await upstream.json().catch(() => null);
    if (!upstream.ok || !data || !Array.isArray(data.data)) {
      return gifJson({ ok: false, error: "GIF search is temporarily unavailable." }, upstream.status === 429 ? 429 : 502);
    }
    const list = data.data.map(toGif).filter(Boolean).map(proxyGifMedia);
    return gifJson(
      { ok: true, query, gifs: list, hasMore: list.length >= limit, nextOffset: offset + list.length },
      200,
      "public, max-age=0, s-maxage=600, stale-while-revalidate=3600",
    );
  } catch {
    return gifJson({ ok: false, error: "GIF search timed out." }, 504);
  } finally {
    clearTimeout(timer);
  }
}

async function gifMedia(request, url) {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: GIF_CORS });
  if (request.method !== "GET" && request.method !== "HEAD") return gifJson({ ok: false, error: "Method not allowed." }, 405);

  const target = url.searchParams.get("url") || "";
  let parsed;
  try {
    parsed = new URL(target);
  } catch {
    return gifJson({ ok: false, error: "Invalid GIF URL." }, 400);
  }
  if (parsed.protocol !== "https:" || !GIPHY_MEDIA_HOST.test(parsed.hostname)) {
    return gifJson({ ok: false, error: "Invalid GIF URL." }, 400);
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PROXY_TIMEOUT_MS);
  try {
    const upstream = await fetch(parsed.toString(), {
      signal: controller.signal,
      headers: { accept: "image/*,*/*", "user-agent": BROWSER_UA },
    });
    const type = upstream.headers.get("content-type") || "";
    if (!upstream.ok || !type.toLowerCase().startsWith("image/")) {
      return gifJson({ ok: false, error: "GIF could not be loaded." }, 502);
    }
    const bytes = await upstream.arrayBuffer();
    if (!bytes.byteLength || bytes.byteLength > GIF_PROXY_MAX_BYTES) {
      return gifJson({ ok: false, error: "GIF could not be loaded." }, 502);
    }
    return new Response(request.method === "HEAD" ? null : bytes, {
      status: 200,
      headers: {
        ...GIF_CORS,
        "content-type": type,
        "content-length": String(bytes.byteLength),
        "cache-control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000",
      },
    });
  } catch {
    return gifJson({ ok: false, error: "GIF could not be loaded." }, 504);
  } finally {
    clearTimeout(timer);
  }
}

function escapeAttribute(value) {
  return String(value).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

async function freetogame(request, url) {
  if (request.method === "OPTIONS") return new Response(null, { status: 204 });
  if (request.method !== "GET" && request.method !== "HEAD") return fail("Method not allowed.", 405);

  const slug = String(url.searchParams.get("slug") || "").trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9-]{0,80}$/.test(slug)) return fail("Invalid game slug.", 400);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PROXY_TIMEOUT_MS);
  try {
    const upstream = await fetch(FREETOGAME_OPEN + slug, {
      signal: controller.signal,
      headers: { accept: "text/html,application/xhtml+xml", "user-agent": BROWSER_UA },
    });
    const type = upstream.headers.get("content-type") || "";
    if (!upstream.ok || !type.includes("text/html")) return fail("Game preview is unavailable.", 502);
    const body = await upstream.text();
    const pageUrl = upstream.url || FREETOGAME_OPEN + slug;
    const page = body.replace(/<head(\s[^>]*)?>/i, (match) => `${match}<base href="${escapeAttribute(pageUrl)}">`);
    return new Response(request.method === "HEAD" ? null : page, {
      status: 200,
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
        "content-security-policy": "default-src * data: blob: 'unsafe-inline' 'unsafe-eval'; base-uri 'none'; frame-ancestors 'self'",
      },
    });
  } catch {
    return fail("Game preview timed out.", 504);
  } finally {
    clearTimeout(timer);
  }
}

const submissions = new Map();

async function submit(request, env) {
  if (request.method === "OPTIONS") return new Response(null, { status: 204 });
  if (request.method !== "POST") return fail("Use POST to submit a game.", 405);

  const ip = request.headers.get("cf-connecting-ip") || "unknown";
  const now = Date.now();
  const recent = (submissions.get(ip) || []).filter((stamp) => now - stamp < 600_000);
  recent.push(now);
  submissions.set(ip, recent);
  if (submissions.size > 5000) submissions.clear();
  if (recent.length > 5) {
    return fail(`Too many submissions. Please wait ${Math.ceil((600_000 - (now - recent[0])) / 60_000)} minute(s) before trying again.`, 429);
  }

  const payload = parse(await request.text());
  if (clean(payload.website, 100)) return json({ ok: true }); // honeypot: accept silently

  const name = clean(payload.name, 120);
  if (name.length < 2) return fail("Enter the name of the game.", 400);

  const raw = clean(payload.url, 500);
  let url = "";
  if (raw) {
    if (raw.startsWith("/")) {
      url = raw;
    } else {
      try {
        const parsed = new URL(raw);
        if (parsed.protocol === "http:" || parsed.protocol === "https:") url = parsed.toString();
      } catch {}
    }
  }
  if (!url) return fail("Enter a valid http(s) link or a path like /games/my-game.html.", 400);

  try {
    const response = await fetch(`${HUB_ORIGIN}/api/bugs`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
      },
      body: JSON.stringify({
        title: `${SUBMISSION_PREFIX} ${name}`,
        description: JSON.stringify({
          name,
          url,
          category: clean(payload.category, 40),
          description: clean(payload.description, 1000),
          submittedBy: clean(payload.submittedBy, 60),
        }),
        gameUrl: url,
        pageUrl: clean(payload.pageUrl, 200) || "/",
        browserInfo: "Game submission form (Cloudflare)",
      }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return fail(data.error || "Could not save the submission right now. Please try again.", response.status === 429 ? 429 : 502, {
        resetIn: data.resetIn,
      });
    }
    return json({ ok: true });
  } catch {
    return fail("Could not reach the submissions backend.", 502);
  }
}

/**
 * Returns a Response for a route this module owns, or null so worker.js can
 * keep looking (the /api/hub proxy, game proxies, static assets).
 */
export async function handleSiteApi(request, url, env) {
  const path = url.pathname.replace(/\/+$/, "") || "/";

  switch (path) {
    case "/api/newsletter/subscribe":
    case "/api/subscribe":
      return toHub(request, "/api/newsletter/subscribe", { "content-type": "application/json" });
    case "/api/submissions":
    case "/api/hub/submit-game":
      return submit(request, env);
    case "/api/gifs":
    case "/api/media/gifs":
      return gifs(request, url, env);
    case "/api/media/gif":
      return gifMedia(request, url);
    case "/api/media/ftg":
      return freetogame(request, url);
    default:
      break;
  }

  return null;
}
