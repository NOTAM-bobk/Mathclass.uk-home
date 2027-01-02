// A saved copy of a game's own browser storage.
//
// Every game served from this site — the self-hosted pages under /games/, and
// the pages relayed by /api/mp, /api/g and /api/proxy — runs on the hub's own
// origin, so it reads and writes the same localStorage. The hub can copy that
// storage, keep the copy in a slot per game, and put it back before the game
// starts again.
//
// A game on another origin keeps its storage out of reach: the browser blocks
// every read of it. `captureGameSave` reports that instead of pretending, and
// the button in the game bar says so.
//
// Only the keys a game itself writes are copied. Keys that changed or appeared
// while the game ran belong to it from then on, and its slot never carries the
// hub's own settings or another game's data.

const SAVE_PREFIX = "polytrack_game_save:";
const OWNED_PREFIX = "polytrack_game_keys:";
// The hub's own keys are listed one by one, not by prefix: PolyTrack itself
// saves under polytrack_v3_* and polytrack_v4_*, and some self-hosted games
// keep progress under polytrack_<game>_*. Those keys belong to the game. Keep
// this list identical to HUB_STORAGE_KEYS in the polytrack-player Edge Function.
export const HUB_STORAGE_KEYS: ReadonlySet<string> = new Set([
  "math_class_lock",
  "polytrack_ad_free_until",
  "polytrack_ad_free_usage",
  "polytrack_block_banner_dismissed",
  "polytrack_blocked_games",
  "polytrack_buggy_games",
  "polytrack_catalog_cache",
  "polytrack_catalog_scroll_top",
  "polytrack_favorite_games",
  "polytrack_game_packs",
  "polytrack_known_game_ids",
  "polytrack_last_blocked_emoji",
  "polytrack_notifications",
  "polytrack_notified_version",
  "polytrack_offline_packs_cache",
  "polytrack_panic_url",
  "polytrack_play_session",
  "polytrack_play_stats",
  "polytrack_play_stats_enabled",
  "polytrack_player_account",
  "polytrack_player_touch",
  "polytrack_recent_games",
  "polytrack_restored_games",
  "polytrack_runtime_hidden_games",
  "polytrack_site_lock_enabled",
  "polytrack_site_lock_password",
  "polytrack_site_meta",
  "polytrack_survey_done",
  "polytrack_tab_cloak",
  "polytrack_theme",
]);
const HUB_STORAGE_PREFIXES = [SAVE_PREFIX, OWNED_PREFIX];
// Keep a slot well under the usual 5 MB storage quota.
const MAX_SLOT_CHARS = 900_000;

export interface GameSaveSnapshot {
  version: 1;
  savedAt: number;
  items: Record<string, string>;
}

export type SaveResult =
  | { ok: true; keys: number; items: Record<string, string> }
  | { ok: false; reason: "blocked" | "empty" | "storage" };

export type RestoreResult =
  | { ok: true; keys: number; savedAt: number }
  | { ok: false; reason: "none" | "blocked" | "storage" };

let sessionGameId = "";
let baseline: Record<string, string> | null = null;
let owned = new Set<string>();

/** True when the key belongs to the hub, not to a game. */
export function isHubStorageKey(key: string): boolean {
  return HUB_STORAGE_KEYS.has(key) || HUB_STORAGE_PREFIXES.some((prefix) => key.startsWith(prefix));
}

function readAll(store: Storage): Record<string, string> {
  const all: Record<string, string> = {};
  for (let index = 0; index < store.length; index += 1) {
    const key = store.key(index);
    if (key === null) continue;
    const value = store.getItem(key);
    if (value !== null) all[key] = value;
  }
  return all;
}

function readOwned(gameId: string): Set<string> {
  try {
    const raw = localStorage.getItem(OWNED_PREFIX + gameId);
    const parsed = raw ? JSON.parse(raw) : null;
    return new Set(Array.isArray(parsed) ? parsed.filter((key) => typeof key === "string") : []);
  } catch {
    return new Set();
  }
}

function writeOwned(gameId: string, keys: Set<string>) {
  try {
    localStorage.setItem(OWNED_PREFIX + gameId, JSON.stringify([...keys].slice(0, 200)));
  } catch {
    // A full or blocked store only costs the next session its key list.
  }
}

function readSnapshot(gameId: string): GameSaveSnapshot | null {
  try {
    const raw = localStorage.getItem(SAVE_PREFIX + gameId);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.savedAt !== "number" || typeof parsed.items !== "object") return null;
    const items: Record<string, string> = {};
    Object.entries(parsed.items as Record<string, unknown>).forEach(([key, value]) => {
      if (typeof value === "string" && !isHubStorageKey(key)) items[key] = value;
    });
    return { version: 1, savedAt: parsed.savedAt, items };
  } catch {
    return null;
  }
}

/** The storage a game writes to, or null when the browser will not give it. */
export function gameStorage(frame?: HTMLIFrameElement | null): Storage | null {
  if (frame) {
    try {
      return frame.contentWindow ? frame.contentWindow.localStorage : null;
    } catch {
      return null;
    }
  }
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** True when a game runs from this site and shares the hub's storage. */
export function canSaveGame(url: string): boolean {
  try {
    return new URL(url, window.location.href).origin === window.location.origin;
  } catch {
    return false;
  }
}

export function hasGameSave(gameId: string): boolean {
  return readSnapshot(gameId) !== null;
}

/** The browser's own saved slot for a game, used to spot newer local progress. */
export function readGameSave(gameId: string): GameSaveSnapshot | null {
  return readSnapshot(gameId);
}

/**
 * Starts a fresh save session for a game, before it opens. The baseline is what
 * the storage holds right now, so a save later copies only what the game wrote.
 */
export function beginGameSaveSession(gameId: string): void {
  sessionGameId = gameId;
  owned = readOwned(gameId);
  const store = gameStorage();
  baseline = null;
  if (!store) return;
  const all = readAll(store);
  const gameKeys: Record<string, string> = {};
  Object.entries(all).forEach(([key, value]) => {
    if (!isHubStorageKey(key)) gameKeys[key] = value;
  });
  baseline = gameKeys;
}

/** Copies the game's current progress into its slot. */
export function captureGameSave(gameId: string, frame?: HTMLIFrameElement | null): SaveResult {
  const store = gameStorage(frame);
  if (!store) return { ok: false, reason: "blocked" };

  const all = readAll(store);
  const base = sessionGameId === gameId ? baseline : null;
  const nextOwned = new Set(owned);
  const items: Record<string, string> = {};
  let size = 0;

  Object.entries(all).forEach(([key, value]) => {
    if (isHubStorageKey(key)) return;
    const changed = !base || !(key in base) || base[key] !== value;
    if (!nextOwned.has(key) && !changed) return;
    size += key.length + value.length;
    if (size > MAX_SLOT_CHARS) return;
    items[key] = value;
    nextOwned.add(key);
  });

  if (Object.keys(items).length === 0) return { ok: false, reason: "empty" };

  const snapshot: GameSaveSnapshot = { version: 1, savedAt: Date.now(), items };
  try {
    store.setItem(SAVE_PREFIX + gameId, JSON.stringify(snapshot));
  } catch {
    return { ok: false, reason: "storage" };
  }

  owned = nextOwned;
  writeOwned(gameId, nextOwned);
  return { ok: true, keys: Object.keys(items).length, items };
}

/**
 * Puts a saved copy from outside the browser (the player's cloud save) into the
 * game's storage before the game starts. With `replace`, keys from the last
 * local slot that are not in the new copy are removed first, so the cloud copy
 * is the whole truth. Hub keys are never written. Returns true when at least
 * one key was applied.
 */
export function applyGameSave(
  gameId: string,
  items: Record<string, string>,
  options: { replace?: boolean; savedAt?: number } = {}
): boolean {
  const store = gameStorage();
  if (!store) return false;
  const clean: Record<string, string> = {};
  Object.entries(items).forEach(([key, value]) => {
    if (typeof value === "string" && key && !isHubStorageKey(key)) clean[key] = value;
  });
  const keys = Object.keys(clean);
  if (keys.length === 0) return false;
  try {
    if (options.replace) {
      const known = new Set([...owned, ...readOwned(gameId)]);
      known.forEach((key) => {
        if (!(key in clean)) {
          store.removeItem(key);
          known.delete(key);
        }
      });
      owned = known;
    }
    keys.forEach((key) => store.setItem(key, clean[key]));
    keys.forEach((key) => owned.add(key));
    writeOwned(gameId, owned);
    // Keep the browser's own copy in step with the cloud copy, so a guest
    // session after signing out still finds the same progress.
    const snapshot: GameSaveSnapshot = {
      version: 1,
      savedAt: options.savedAt ?? Date.now(),
      items: clean,
    };
    store.setItem(SAVE_PREFIX + gameId, JSON.stringify(snapshot));
    return true;
  } catch {
    return false;
  }
}

/** Puts a saved slot back, so the game reads it when it starts. */
export function restoreGameSave(gameId: string, frame?: HTMLIFrameElement | null): RestoreResult {
  const snapshot = readSnapshot(gameId);
  if (!snapshot) return { ok: false, reason: "none" };

  const store = gameStorage(frame);
  if (!store) return { ok: false, reason: "blocked" };

  try {
    Object.entries(snapshot.items).forEach(([key, value]) => store.setItem(key, value));
  } catch {
    return { ok: false, reason: "storage" };
  }

  owned = new Set([...owned, ...Object.keys(snapshot.items)]);
  writeOwned(gameId, owned);
  return { ok: true, keys: Object.keys(snapshot.items).length, savedAt: snapshot.savedAt };
}

export function clearGameSave(gameId: string): void {
  try {
    localStorage.removeItem(SAVE_PREFIX + gameId);
    localStorage.removeItem(OWNED_PREFIX + gameId);
  } catch {
    // Nothing to clear when the browser blocks storage.
  }
  if (sessionGameId === gameId) owned = new Set();
}
