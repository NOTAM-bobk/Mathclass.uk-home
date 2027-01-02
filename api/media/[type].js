const SHOT_BASE = "https://image.thum.io/get/width/800/crop/800/";
const MAX_BYTES = 4_000_000;

const FREETOGAME_OPEN = "https://www.freetogame.com/open/";
const BROWSER_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36";
const PROXY_TIMEOUT_MS = 20_000;

function isPublicPage(value) {
  if (!/^https?:\/\//i.test(value)) return false;
  try {
    const host = new URL(value).hostname;
    if (!host || host === "localhost" || host === "127.0.0.1") return false;
    return host.includes(".");
  } catch {
    return false;
  }
}

async function serveCover(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, HEAD, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "GET" && req.method !== "HEAD") {
    return res.status(405).json({ ok: false, error: "Use GET for a game cover." });
  }

  const url = new URL(req.url || "/api/media/cover", "https://polytrack.local");
  const target = url.searchParams.get("url") || "";
  if (!isPublicPage(target)) {
    return res.status(400).json({ ok: false, error: "A public http(s) game page is required." });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20_000);
  try {
    const response = await fetch(`${SHOT_BASE}${target}`, {
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
        Accept: "image/*",
      },
    });
    if (!response.ok) {
      return res.status(response.status === 404 ? 404 : 502).json({
        ok: false,
        error: "That cover could not be captured.",
      });
    }
    const type = (response.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
    if (!type.startsWith("image/")) {
      return res.status(502).json({ ok: false, error: "The cover service sent no image." });
    }
    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes.length === 0 || bytes.length > MAX_BYTES) {
      return res.status(502).json({ ok: false, error: "The cover was empty or too large." });
    }
    res.setHeader("Content-Type", type);
    // A cover is captured once and then stable for weeks; holding it at the
    // edge keeps the screenshot service off the function quota.
    res.setHeader("Cache-Control", "public, max-age=86400, s-maxage=2592000, stale-while-revalidate=604800");
    return res.status(200).send(bytes);
  } catch {
    return res.status(504).json({ ok: false, error: "The cover service did not answer." });
  } finally {
    clearTimeout(timer);
  }
}

function escapeAttribute(value) {
  return String(value).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// FreeToGame's launch links are blocked on filtered networks. This fetches the
// publisher page the link points at and serves it from this site, so the game
// opens in the hub's launcher. The document is sandboxed: it is someone else's
// page running on our origin, and must not reach this site's storage.
async function serveFreetogame(req, res) {
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "GET" && req.method !== "HEAD") {
    return res.status(405).json({ ok: false, error: "Use GET to open a game." });
  }

  const slug = String((req.query && req.query.slug) || "").trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9-]{0,80}$/.test(slug)) {
    return res.status(400).json({ ok: false, error: "A FreeToGame game id is required." });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PROXY_TIMEOUT_MS);
  try {
    const upstream = await fetch(`${FREETOGAME_OPEN}${slug}`, {
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent": BROWSER_UA,
        Accept: "text/html,application/xhtml+xml",
        "Accept-Language": "en-US,en;q=0.9",
      },
    });
    const type = (upstream.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
    if (!upstream.ok || !type.includes("text/html")) {
      return res.status(502).json({ ok: false, error: "That game page could not be opened." });
    }

    const html = await upstream.text();
    if (!html) return res.status(502).json({ ok: false, error: "That game page was empty." });

    // Relative files (scripts, styles, sprites) resolve against the publisher,
    // not this site, so the game keeps loading its own assets.
    const pageUrl = upstream.url || `${FREETOGAME_OPEN}${slug}`;
    const baseTag = `<base href="${escapeAttribute(pageUrl)}">`;
    const body = /<base[\s>]/i.test(html)
      ? html
      : /<head([^>]*)>/i.test(html)
        ? html.replace(/<head([^>]*)>/i, (tag) => `${tag}\n    ${baseTag}`)
        : `${baseTag}\n${html}`;

    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=300, stale-while-revalidate=3600");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader(
      "Content-Security-Policy",
      "sandbox allow-scripts allow-forms allow-popups allow-modals allow-downloads allow-pointer-lock allow-orientation-lock allow-presentation",
    );
    return res.status(200).send(body);
  } catch {
    return res.status(504).json({ ok: false, error: "The game host did not answer." });
  } finally {
    clearTimeout(timer);
  }
}

module.exports = async function handler(req, res) {
  const type = req.query && req.query.type;
  if (type === "cover") return serveCover(req, res);
  if (type === "ftg") return serveFreetogame(req, res);
  return res.status(404).json({ ok: false, error: "Unknown media type." });
};
