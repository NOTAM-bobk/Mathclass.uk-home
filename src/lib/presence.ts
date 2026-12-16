import * as React from "react";
import { reportPresence } from "./hubApi";

// Live "online now" presence. Tabs that show the count post a random session id
// to the Cloudflare hub, and the hub answers with the number of sessions seen
// inside its presence window. Three rules keep the requests small:
//  - The beat sits just inside the window the hub reports, so it never pings
//    faster than it must to stay counted.
//  - One tab per browser sends it. Tabs share the session id, so a tab that
//    sees a fresh beat from another tab keeps its count and sends nothing.
//  - No beat runs while no live count is on screen, so a visitor who never
//    opens chat sends nothing at all.
const SESSION_KEY = "polytrack_presence_session";
const PING_STAMP_KEY = "polytrack_presence_ping_at";
const ONLINE_KEY = "polytrack_presence_online";
// How much of the hub's window a beat covers. The rest is the margin that
// keeps the session counted while the next beat is on its way.
const BEAT_OF_WINDOW = 0.8;
const MIN_BEAT_MS = 60_000;
const MAX_BEAT_MS = 180_000;
// Until the first answer arrives, a beat inside the older 90 second window.
const DEFAULT_WINDOW_MS = 90_000;
// A tab leaves the beat to the tab that pinged in the last part of a beat.
const SHARED_BEAT_MS = 0.75;

function readSessionId(): string {
  try {
    const existing = localStorage.getItem(SESSION_KEY);
    if (existing) return existing;
  } catch {}
  const id =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `tab-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  try {
    localStorage.setItem(SESSION_KEY, id);
  } catch {}
  return id;
}

function readPingStamp(): number {
  try {
    return Number(localStorage.getItem(PING_STAMP_KEY) || 0) || 0;
  } catch {
    return 0;
  }
}

function writePingStamp(at: number) {
  try {
    localStorage.setItem(PING_STAMP_KEY, String(at));
  } catch {}
}

function readSavedCount(): number | null {
  try {
    const saved = Number(localStorage.getItem(ONLINE_KEY));
    return Number.isFinite(saved) ? saved : null;
  } catch {
    return null;
  }
}

function saveCount(count: number) {
  try {
    localStorage.setItem(ONLINE_KEY, String(count));
  } catch {}
}

/** The next beat: just inside the hub's window, kept between the limits. */
function beatMsFor(windowMs: number): number {
  const window = Number.isFinite(windowMs) && windowMs > 0 ? windowMs : DEFAULT_WINDOW_MS;
  return Math.min(MAX_BEAT_MS, Math.max(MIN_BEAT_MS, Math.round(window * BEAT_OF_WINDOW)));
}

// Nothing is shown until a beat answers, so an old saved number never poses as
// a live one.
let online: number | null = null;
let timer: number | null = null;
let beat = beatMsFor(DEFAULT_WINDOW_MS);
let running = false;
let inFlight = false;
// Only counts presence UIs that are actually on screen: a chat panel hidden
// behind the mobile Games tab must not keep a heartbeat alive.
let subscribers = 0;
const listeners = new Set<(count: number | null) => void>();

function publish(count: number | null) {
  online = count;
  for (const listener of listeners) listener(count);
}

let sessionId: string | null = null;

async function ping() {
  // A hidden tab still counts until its session goes stale, but it stops
  // spending requests until the visitor comes back.
  if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
  const startedAt = Date.now();
  // The beat that covers this moment may already have gone out from another
  // tab: the session is counted, so this one only reads the shared number.
  if (startedAt - readPingStamp() < beat * SHARED_BEAT_MS) {
    const saved = readSavedCount();
    if (saved !== null) publish(saved);
    return;
  }
  sessionId = sessionId || readSessionId();
  // Stamped before the request, so two tabs revealed together do not both send.
  writePingStamp(startedAt);
  try {
    const result = await reportPresence(sessionId);
    publish(result.online);
    saveCount(result.online);
    // The hub says how long it counts a session, so the beat follows it
    // instead of guessing: a wider window means a slower beat.
    beat = beatMsFor(result.windowSeconds * 1000);
  } catch {
    // A hub without the presence route leaves the counter untouched.
    writePingStamp(0);
  }
}

async function beatOnce() {
  if (!running || inFlight) return;
  inFlight = true;
  try {
    await ping();
  } finally {
    inFlight = false;
  }
  if (!running) return;
  scheduleBeat();
}

function scheduleBeat() {
  if (timer !== null) window.clearTimeout(timer);
  timer = window.setTimeout(() => {
    timer = null;
    void beatOnce();
  }, beat);
}

function startHeartbeat() {
  subscribers += 1;
  if (running) return;
  running = true;
  document.addEventListener("visibilitychange", onVisibilityChange);
  void beatOnce();
}

function stopHeartbeat() {
  subscribers = Math.max(0, subscribers - 1);
  if (subscribers > 0 || !running) return;
  running = false;
  if (timer !== null) window.clearTimeout(timer);
  timer = null;
  document.removeEventListener("visibilitychange", onVisibilityChange);
  // The next open starts from a fresh ping instead of an hours-old count.
  publish(null);
}

function onVisibilityChange() {
  if (document.visibilityState !== "visible" || !running) return;
  // Catch up now after a hidden spell, then settle back into the beat.
  if (timer !== null) window.clearTimeout(timer);
  timer = null;
  void beatOnce();
}

/**
 * How many people are on the site right now, or null until the first ping.
 * `active` is false while no live count is on screen: the heartbeat then stops
 * instead of spending a request on a panel nobody can see.
 */
export function useOnlineCount(active = true): number | null {
  const [count, setCount] = React.useState<number | null>(online);
  React.useEffect(() => {
    listeners.add(setCount);
    setCount(online);
    return () => {
      listeners.delete(setCount);
    };
  }, []);
  React.useEffect(() => {
    if (!active) return;
    startHeartbeat();
    return stopHeartbeat;
  }, [active]);
  return count;
}
