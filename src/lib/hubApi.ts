// Presence, views, play counts and bug reports stay on the hub Worker, called
// directly so the app keeps working on any domain. Player accounts and saved
// progress live in Supabase behind the polytrack-player Edge Function (see
// src/lib/account.ts).

const WORKER_ORIGIN = "https://polytrack-hub-api.sawyerbobk563.workers.dev";
const HUB_API = `${WORKER_ORIGIN}/api`;
const PROXY_API = "/api/hub";

/** A static host answers an unknown /api path with its HTML shell. */
function isHtmlResponse(response: Response) {
  return (response.headers.get("content-type") || "").toLowerCase().includes("text/html");
}

let directUnavailable = false;

/**
 * Calls the hub Worker directly so the app works on any domain. The same-origin
 * /api/hub proxy stays as a fallback for networks that block workers.dev or
 * deployments that have not picked up the Worker's any-origin CORS headers.
 */
async function hubRequest(path: string, init: RequestInit = {}): Promise<Response> {
  if (!directUnavailable) {
    try {
      const response = await fetch(`${HUB_API}${path}`, init);
      // A static host can answer an unknown /api path with index.html; only a
      // non-HTML response is a real hub answer.
      if (!isHtmlResponse(response)) return response;
      directUnavailable = true;
    } catch {
      // Retry every later call through the proxy rather than failing each time.
      directUnavailable = true;
    }
  }
  return fetch(`${PROXY_API}${path}`, init);
}

export interface GameStats {
  id: string;
  name: string;
  url: string;
  /** All clicks the hub has counted. */
  clicks: number;
  /** Clicks in the last 24 hours, once the hub reports them. */
  recentClicks?: number;
}

export interface BugReportPayload {
  title: string;
  description: string;
  gameUrl: string;
  pageUrl: string;
  browserInfo: string;
}

/** Posts a bug report; the modal handles validation and rate-limit responses. */
export async function submitBugReport(payload: BugReportPayload): Promise<Response> {
  return hubRequest(`/bugs`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function recordPageView(): Promise<number> {
  const response = await hubRequest(`/views`, { method: "POST", headers: { Accept: "application/json" } });
  if (!response.ok) throw new Error("View counter unavailable");
  const data = await response.json();
  return Number(data.total || 0);
}

/**
 * Reads the total page views without counting this load as another visit, so
 * an open tab can follow the number every minute without inflating it.
 */
export async function loadPageViews(): Promise<number> {
  const response = await hubRequest(`/views`, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  if (!response.ok) throw new Error("View counter unavailable");
  const data = await response.json();
  return Number(data.total || 0);
}

/**
 * Posts this tab's heartbeat and returns how many people are on the site now.
 * The hub counts every session that pinged inside its presence window, and it
 * reports that window so the browser can beat at a rate that fits it.
 */
export async function reportPresence(
  sessionId: string
): Promise<{ online: number; windowSeconds: number }> {
  const response = await hubRequest(`/presence`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ id: sessionId }),
    cache: "no-store",
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error("Online counter unavailable");
  return {
    online: Number(data.online || 0),
    windowSeconds: Number(data.windowSeconds || 0),
  };
}

// Click counts change slowly and two places ask for them (catalog mount and a
// closed game), so one read every five minutes serves both and the page asks
// the Worker for fewer numbers.
const GAME_STATS_TTL_MS = 300_000;
let gameStatsCache: { at: number; promise: Promise<GameStats[]> } | null = null;

/** Drops the cached counts so the next read is fresh (after a click). */
export function invalidateGameStats(): void {
  gameStatsCache = null;
}

export async function loadGameStats(): Promise<GameStats[]> {
  const now = Date.now();
  if (gameStatsCache && now - gameStatsCache.at < GAME_STATS_TTL_MS) {
    return gameStatsCache.promise;
  }
  const promise = (async () => {
    const response = await hubRequest(`/games/stats`, { headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error("Game stats unavailable");
    const data = await response.json();
    return Array.isArray(data.games) ? data.games : [];
  })();
  gameStatsCache = { at: now, promise };
  // A failed read is not cached, so the next caller retries.
  promise.catch(() => {
    if (gameStatsCache?.promise === promise) gameStatsCache = null;
  });
  return promise;
}

export async function recordGameClick(game: { id: string; name: string; url: string }): Promise<GameStats | null> {
  const response = await hubRequest(`/games/click`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(game),
  });
  if (!response.ok) throw new Error("Game click could not be recorded");
  const data = await response.json();
  // The count just changed, so the next stats read must not reuse the old list.
  invalidateGameStats();
  return data.game || null;
}
