// Per-game offline packs.
//
// A pack is the set of same-origin files one game needs to run (built into
// offline-packs.json by scripts/export-offline-packs.mjs). Settings downloads a
// single pack into its own cache, so a visitor keeps only the games they want.
// The catalog only offers the Offline filter while the browser reports no
// connection.

import { ensureWorker, formatBytes } from "./offlineCache";

export interface GamePackFile {
  url: string;
  bytes: number;
  // Another pack already downloaded this file (a game runtime, for example).
  shared?: boolean;
}

export interface GamePack {
  gameId: string;
  name: string;
  url: string;
  bytes: number;
  files: GamePackFile[];
}

export interface GamePackProgress {
  done: number;
  total: number;
  bytes: number;
  failed: number;
  name: string;
}

interface DownloadedPack {
  name: string;
  bytes: number;
  files: string[];
  downloadedAt: number;
}

// Must match sw.js, which serves a downloaded pack before the network and
// deletes every other pack cache on activate. The two names drifted once, and
// every pack was saved into a cache the worker never read, so a saved game
// still needed the network; test/service-worker-cache.test.js now pins them.
export const GAME_PACK_CACHE = "polytrack-game-packs-v4";
export const PACKS_URL = "/offline-packs.json";
const STORAGE_KEY = "polytrack_game_packs";
const PACKS_CACHE_KEY = "polytrack_offline_packs_cache";
const CONCURRENCY = 4;

let packsPromise: Promise<GamePack[]> | null = null;
const listeners = new Set<(ids: string[]) => void>();

interface RawPackFile {
  url?: unknown;
  bytes?: unknown;
  shared?: unknown;
}

function toPackFile(file: RawPackFile): GamePackFile | null {
  if (!file || typeof file.url !== "string") return null;
  return {
    url: file.url,
    bytes: Number(file.bytes) || 0,
    ...(file.shared ? { shared: true } : {}),
  };
}

/**
 * offline-packs.json keeps the files every pack shares (the Flash runtime, for
 * example) in one top-level list, and each pack names the ones it needs.
 * Folding them back in here gives the rest of the app one file list per pack,
 * while the `shared` flag lets the downloader reuse a cached copy. A pack list
 * cached by an older release is already folded and normalizes the same way.
 */
function normalizePacks(raw: unknown): GamePack[] {
  if (!raw || typeof raw !== "object") return [];
  const index = raw as { shared?: RawPackFile[]; packs?: unknown[] };
  const sharedFiles = new Map<string, GamePackFile>();
  if (Array.isArray(index.shared)) {
    for (const file of index.shared) {
      const packed = toPackFile(file);
      if (packed) sharedFiles.set(packed.url, { ...packed, shared: true });
    }
  }
  if (!Array.isArray(index.packs)) return [];
  const packs: GamePack[] = [];
  for (const entry of index.packs) {
    if (!entry || typeof entry !== "object") continue;
    const pack = entry as {
      gameId?: unknown;
      name?: unknown;
      url?: unknown;
      bytes?: unknown;
      files?: RawPackFile[];
      shared?: unknown;
    };
    if (typeof pack.gameId !== "string") continue;
    const own = Array.isArray(pack.files)
      ? pack.files.map(toPackFile).filter((file): file is GamePackFile => !!file)
      : [];
    const shared = (Array.isArray(pack.shared) ? pack.shared : [])
      .filter((url): url is string => typeof url === "string")
      .map((url) => sharedFiles.get(url))
      .filter((file): file is GamePackFile => !!file);
    packs.push({
      gameId: pack.gameId,
      name: typeof pack.name === "string" ? pack.name : "",
      url: typeof pack.url === "string" ? pack.url : "",
      bytes: Number(pack.bytes) || 0,
      files: [...own, ...shared],
    });
  }
  return packs;
}

function readDownloaded(): Record<string, DownloadedPack> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as Record<string, DownloadedPack>) : {};
  } catch {
    return {};
  }
}

function writeDownloaded(packs: Record<string, DownloadedPack>): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(packs));
  } catch {}
  const ids = Object.keys(packs);
  listeners.forEach((listener) => {
    try {
      listener(ids);
    } catch {}
  });
}

export function loadDownloadedPackIds(): string[] {
  return Object.keys(readDownloaded());
}

export function loadDownloadedPacks(): (DownloadedPack & { gameId: string })[] {
  return Object.entries(readDownloaded()).map(([gameId, pack]) => ({ gameId, ...pack }));
}

export function onDownloadedPacksChange(listener: (ids: string[]) => void): () => void {
  listeners.add(listener);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) listener(loadDownloadedPackIds());
  };
  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

export function isOfflineNow(): boolean {
  return typeof navigator !== "undefined" && !navigator.onLine;
}

/**
 * navigator.onLine only reports whether a network interface exists, which is
 * true on a captive portal and stays true in some embedded browsers even with
 * no traffic. Ask the site itself before deciding the Offline filter applies.
 * Any response (even an error status) means the connection works.
 */
export async function detectOffline(): Promise<boolean> {
  if (typeof navigator === "undefined") return false;
  if (!navigator.onLine) return true;
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 2500);
  try {
    await fetch("/version.json", { method: "HEAD", cache: "no-store", signal: controller.signal });
    return false;
  } catch {
    return true;
  } finally {
    window.clearTimeout(timer);
  }
}

/** Loads the pack index once per page, with a stored copy for offline browsing. */
export function loadGamePacks(): Promise<GamePack[]> {
  if (!packsPromise) {
    packsPromise = (async () => {
      try {
        const response = await fetch(PACKS_URL, { headers: { Accept: "application/json" } });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        const packs = normalizePacks(data);
        try {
          localStorage.setItem(PACKS_CACHE_KEY, JSON.stringify(packs));
        } catch {}
        return packs;
      } catch (error) {
        try {
          const raw = localStorage.getItem(PACKS_CACHE_KEY);
          const parsed = raw ? JSON.parse(raw) : null;
          if (Array.isArray(parsed)) return normalizePacks({ packs: parsed });
        } catch {}
        throw error;
      }
    })();
  }
  return packsPromise;
}

export function formatPackSize(bytes: number): string {
  return formatBytes(bytes);
}

// A downloaded pack is only usable if the hub shell itself opens offline, so
// the worker is registered and the current scripts are pulled through it once.
async function primeHubShell(): Promise<void> {
  const urls = new Set(["/", "/index.html", "/catalog.json", "/offline-packs.json", "/manifest.json"]);
  try {
    for (const entry of performance.getEntriesByType("resource") as PerformanceResourceTiming[]) {
      const url = new URL(entry.name, window.location.href);
      if (url.origin !== window.location.origin) continue;
      if (!/\.(js|css|json|svg|png|webp)$/.test(url.pathname)) continue;
      urls.add(`${url.pathname}${url.search}`);
    }
  } catch {
    // Resource timing can be unavailable; the fixed shell files still get cached.
  }
  await Promise.all(
    Array.from(urls).map((url) => fetch(url, { cache: "reload", credentials: "same-origin" }).catch(() => {}))
  );
}

async function cacheFile(file: GamePackFile): Promise<{ ok: boolean; bytes: number }> {
  const request = new Request(new URL(file.url, window.location.origin).toString());
  const cache = await caches.open(GAME_PACK_CACHE);
  // A shared runtime is already in the pack cache after the first game that
  // needed it, so a second Flash game reuses it instead of pulling its wasm
  // again. The pack keeps the URL, so deleting the other game keeps it alive.
  if (file.shared) {
    try {
      if (await cache.match(request)) return { ok: true, bytes: 0 };
    } catch {}
  }
  try {
    // The marker header tells the service worker to pass this through without
    // also storing it in the hub-shell cache.
    const response = await fetch(file.url, {
      cache: "reload",
      credentials: "same-origin",
      headers: { "X-Polytrack-Pack": "1" },
    });
    if (!response.ok || response.status === 206) throw new Error(`HTTP ${response.status}`);
    await cache.put(request, response);
    return { ok: true, bytes: Number(file.bytes) || 0 };
  } catch {
    return { ok: false, bytes: 0 };
  }
}

/**
 * Downloads one game's files into the pack cache and records it as available
 * offline. Individual files that fail are counted, not fatal, so one missing
 * asset does not lose the whole pack.
 */
export async function downloadGamePack(
  pack: GamePack,
  onProgress?: (progress: GamePackProgress) => void,
): Promise<GamePackProgress> {
  if (typeof caches === "undefined") {
    throw new Error("This browser cannot store offline game packs.");
  }
  if (!pack.files.length) {
    throw new Error("This game has no downloadable files yet.");
  }

  // Without the service worker nothing serves these files when offline.
  const serviceWorker = await ensureWorker();
  if (!serviceWorker) {
    throw new Error("The offline worker could not start. Reload the page and try again.");
  }
  await primeHubShell();

  let done = 0;
  let failed = 0;
  let bytes = 0;
  let index = 0;
  const total = pack.files.length;

  const report = () =>
    onProgress?.({ done, total, bytes, failed, name: pack.name });

  const worker = async () => {
    while (index < total) {
      const file = pack.files[index];
      index += 1;
      const result = await cacheFile(file);
      done += 1;
      if (result.ok) bytes += result.bytes;
      else failed += 1;
      report();
    }
  };

  report();
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, total) }, worker));

  if (done === failed) {
    throw new Error(`None of the files for ${pack.name} could be downloaded.`);
  }

  const downloaded = readDownloaded();
  downloaded[pack.gameId] = {
    name: pack.name,
    bytes,
    files: pack.files.map((file) => file.url),
    downloadedAt: Date.now(),
  };
  writeDownloaded(downloaded);
  report();
  return { done, total, bytes, failed, name: pack.name };
}

/** Removes one game's files from the cache and forgets it as downloaded. */
export async function deleteGamePack(gameId: string): Promise<void> {
  const downloaded = readDownloaded();
  const pack = downloaded[gameId];
  if (pack && typeof caches !== "undefined") {
    // Shared files (the Flash runtime, for example) stay while another pack
    // still needs them.
    const keep = new Set(
      Object.entries(downloaded)
        .filter(([id]) => id !== gameId)
        .flatMap(([, other]) => other.files),
    );
    const cache = await caches.open(GAME_PACK_CACHE);
    await Promise.all(
      pack.files
        .filter((url) => !keep.has(url))
        .map((url) => cache.delete(new URL(url, window.location.origin).toString())),
    );
  }
  delete downloaded[gameId];
  writeDownloaded(downloaded);
}

/** Deletes every downloaded pack in one go. */
export async function deleteAllGamePacks(): Promise<void> {
  if (typeof caches !== "undefined") await caches.delete(GAME_PACK_CACHE);
  writeDownloaded({});
}
