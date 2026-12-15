// Builds offline-packs.json: one downloadable pack per same-origin game.
//
// Settings uses this list to offer a per-game download, and the catalog's
// Offline filter uses the downloaded ids. Games proxied through /api/* stay out:
// those files are streamed by the serverless function and cannot be cached by
// the browser's own worker.
//
// A pack holds everything the game asks this origin for, so a Flash game brings
// its .swf and the Ruffle runtime. Pages that only redirect to another site, or
// that need a script from an unrelated CDN, are left out: they would download
// and then fail with no connection.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const catalogPath = path.join(root, "catalog.json");

if (!fs.existsSync(catalogPath)) {
  console.error("catalog.json is missing; run scripts/export-catalog.mjs first.");
  process.exit(1);
}

const games = JSON.parse(fs.readFileSync(catalogPath, "utf8"));
const packs = [];
const skipped = [];

// The three self-hosted Minecraft clients are one self-contained HTML file
// each, 18 MB, 24 MB and 17 MB. A pack for them would download those same
// bytes again into the browser's pack cache (~59 MB for all three) on top of
// the HTTP cache the game already fills, and would dominate every pack-size
// figure in Settings, so they stay out of the offline list and are played
// online. The wrappers themselves are a few KB and are not worth a pack on
// their own.
const EXCLUDED_FROM_PACKS = new Set([
  "game-minecraft-1-8",
  "game-minecraft-1-8-wasm",
  "game-minecraft-1-12-2",
  // OpenFront is ~115 MB across ~1,800 files (maps, flags, translations).
  "game-openfront",
  // Five Nights at Epstein's is 37 MB of camera art, video and sound. A pack
  // that large would dominate the Settings list, so it stays online only.
  "game-five-nights-at-epstein",
]);
const excluded = [];

// Third-party requests that are optional for play (analytics, or a CDN fallback
// for a runtime this site already ships locally).
const OPTIONAL_REMOTE = [
  /^https?:\/\/cloud\.umami\.is\//i,
  /^https?:\/\/gateway\.umami\.is\//i,
  /^https?:\/\/cdn\.jsdelivr\.net\/npm\/@ruffle-rs\/ruffle/i,
  /^https?:\/\/unpkg\.com\/@ruffle-rs\/ruffle/i,
  /^https?:\/\/fonts\.(googleapis|gstatic)\.com\//i,
];

const LOCAL_ASSET = /["']((?:\/)[^"']*?\.(?:swf|js|json|png|jpe?g|webp|gif|wasm|css|mp3|ogg|wav))["']/gi;
// Only loading references count: a plain <a href> to another site is a link a
// player may click, not something the game needs to boot.
const ATTR_REF = /(?:src|data|movie)\s*=\s*["']([^"']+)["']/gi;
const LINK_REF = /<link\b[^>]*href\s*=\s*["']([^"']+)["']/gi;
// Loader pages often point at a game build on a code CDN without a src= tag.
const REMOTE_GAME_REF = /["'](https?:\/\/(?:cdn\.jsdelivr\.net\/gh\/|github\.io\/)[^"']*\/)["']/i;
// A same-origin build manifest (Unity's .json descriptor) names the engine's own
// payload files, which the page itself never mentions. Those payloads have to be
// in the pack or the download boots into a missing-data error.
const MANIFEST_ASSET = /["']([^"']*?\.(?:unityweb|unity3d|data|mem|wasm|bundle|assetbundle))["']/gi;

function collapse(relativeDir) {
  return relativeDir.split(path.sep).join("/");
}

function addFile(files, seen, url) {
  if (seen.has(url)) return;
  const absolute = path.join(root, url.replace(/^\//, ""));
  if (!fs.existsSync(absolute) || !fs.statSync(absolute).isFile()) return;
  seen.add(url);
  files.push({ url, bytes: fs.statSync(absolute).size });
}

function walk(files, seen, relativeDir) {
  const absoluteDir = path.join(root, relativeDir);
  if (!fs.existsSync(absoluteDir) || files.length > 400) return;
  for (const entry of fs.readdirSync(absoluteDir, { withFileTypes: true })) {
    const relativePath = path.join(relativeDir, entry.name);
    if (entry.isDirectory()) {
      walk(files, seen, relativePath);
    } else if (
      entry.isFile() &&
      !entry.name.startsWith(".") &&
      !relativePath.endsWith(".map") &&
      !relativePath.endsWith(".md")
    ) {
      addFile(files, seen, `/${collapse(relativePath)}`);
    }
  }
}

function sameOriginPath(url) {
  if (!url.startsWith("/") || url.startsWith("//") || url.startsWith("/api/")) return null;
  try {
    return new URL(url, "https://local.invalid").pathname;
  } catch {
    return null;
  }
}

function isOptionalRemote(reference) {
  const normalized = reference.startsWith("//") ? `https:${reference}` : reference;
  return OPTIONAL_REMOTE.some((pattern) => pattern.test(normalized));
}

/**
 * Returns the files a page needs, or null when the page cannot work offline.
 */
function pageFiles(pathname) {
  const absolute = path.join(root, pathname.replace(/^\//, ""));
  if (!fs.existsSync(absolute) || !fs.statSync(absolute).isFile()) return null;

  const files = [];
  const seen = new Set();
  const manifests = [];
  addFile(files, seen, pathname);

  // A canonical or alternate link is page metadata, not a file the game loads.
  // The SEO build puts an absolute canonical on every game page, and treating
  // it as a required remote asset would drop the game from the offline list.
  const html = fs
    .readFileSync(absolute, "utf8")
    .replace(/<link\b[^>]*\brel\s*=\s*["']?(?:canonical|alternate)["']?[^>]*>/gi, "");
  const references = new Set();
  for (const pattern of [ATTR_REF, LINK_REF, LOCAL_ASSET]) {
    pattern.lastIndex = 0;
    let match;
    while ((match = pattern.exec(html)) !== null) references.add(match[1].trim());
  }

  if (/http-equiv=["']?refresh/i.test(html) && /url=https?:/i.test(html)) return null;
  if (REMOTE_GAME_REF.test(html)) return null;

  let needsRuffle = false;
  // A page whose assets are streamed through /api/* cannot boot from a
  // downloaded pack: the worker never caches those responses. The page itself
  // would download, then fail with no connection, so it stays out of the list.
  let needsProxy = false;
  for (const reference of references) {
    if (!reference || reference.startsWith("#")) continue;
    if (reference.startsWith("data:") || reference.startsWith("mailto:") || reference.startsWith("javascript:")) continue;

    if (/^(https?:)?\/\//i.test(reference)) {
      if (isOptionalRemote(reference)) continue;
      // A required script or frame from another origin will not load offline.
      return null;
    }

    const resolved = new URL(reference, `https://local.invalid${pathname}`).pathname;
    if (resolved.startsWith("/api/")) {
      needsProxy = true;
      continue;
    }
    if (/(^|\/)ruffle(\/|\.|$)/i.test(resolved)) needsRuffle = true;

    const target = path.join(root, resolved.replace(/^\//, ""));
    if (fs.existsSync(target) && fs.statSync(target).isFile()) {
      addFile(files, seen, resolved);
      if (resolved.toLowerCase().endsWith(".json")) manifests.push(resolved);
    }
  }

  // Ruffle's loader pulls hashed core/wasm files at runtime, so ship its folder.
  if (needsRuffle) walk(files, seen, "games/ruffle");

  // Follow any same-origin manifest the page points at for the payloads it
  // loads, so a Unity build ships whole instead of just its loader.
  for (const manifest of manifests) {
    const absoluteManifest = path.join(root, manifest.replace(/^\//, ""));
    let text = "";
    try {
      text = fs.readFileSync(absoluteManifest, "utf8");
    } catch {
      continue;
    }
    // Manifest paths are relative to the manifest itself, the way the engine
    // resolves them at runtime.
    const baseDir = manifest.replace(/[^/]*$/, "");
    MANIFEST_ASSET.lastIndex = 0;
    let asset;
    while ((asset = MANIFEST_ASSET.exec(text)) !== null) {
      if (/^(?:[a-z][a-z0-9+.-]*:)?\/\//i.test(asset[1])) continue;
      const resolvedAsset = sameOriginPath(baseDir + asset[1].replace(/^\.\//, ""));
      if (resolvedAsset) addFile(files, seen, resolvedAsset);
    }
  }

  // The page itself is the only thing a pack can hold when everything else it
  // loads is streamed through /api/*: nothing else is cacheable, so the
  // download would be a page that cannot start without a connection.
  if (needsProxy && files.length === 1) return null;
  return files.length > 1 || files[0].bytes > 1024 ? files : null;
}

function filesFor(url) {
  const pathname = sameOriginPath(url);
  if (!pathname) return [];
  if (pathname.startsWith("/api/")) return [];

  const isDirectoryGame = pathname.endsWith("/index.html") || pathname.endsWith("/");
  if (isDirectoryGame) {
    const directory = pathname.endsWith("/") ? pathname : pathname.slice(0, -"index.html".length);
    const files = [];
    walk(files, new Set(), directory.replace(/^\//, "").replace(/\/$/, ""));
    return files;
  }

  return pageFiles(pathname) || [];
}

for (const game of games) {
  if (!game || typeof game.id !== "string" || game.disabled) continue;
  if (EXCLUDED_FROM_PACKS.has(game.id)) {
    excluded.push(game.name);
    continue;
  }
  const files = filesFor(game.url);
  if (!files.length) {
    if (sameOriginPath(game.url)) skipped.push(game.name);
    continue;
  }
  const bytes = files.reduce((total, file) => total + file.bytes, 0);
  packs.push({ gameId: game.id, name: game.name, url: game.url, bytes, files });
}

// A file several packs need (the Flash runtime is the one that matters, at
// ~29 MB of wasm per Flash game) is written once in `shared` and named by every
// pack that uses it. The downloader asks the browser cache before the network,
// so a second Flash game fetches only its own page and .swf.
const useCount = new Map();
for (const pack of packs) {
  for (const file of pack.files) useCount.set(file.url, (useCount.get(file.url) || 0) + 1);
}
const shared = new Map();
for (const pack of packs) {
  const own = [];
  const sharedUrls = [];
  for (const file of pack.files) {
    if ((useCount.get(file.url) || 0) < 2) {
      own.push(file);
      continue;
    }
    if (!shared.has(file.url)) shared.set(file.url, file.bytes);
    if (!sharedUrls.includes(file.url)) sharedUrls.push(file.url);
  }
  pack.files = own;
  if (sharedUrls.length) pack.shared = sharedUrls;
  // `bytes` stays the whole footprint, so the size in Settings is what the game
  // needs on disk, not what this download happens to fetch.
  const ownBytes = own.reduce((total, file) => total + file.bytes, 0);
  const sharedBytes = sharedUrls.reduce((total, url) => total + (shared.get(url) || 0), 0);
  pack.bytes = ownBytes + sharedBytes;
}

packs.sort((a, b) => a.name.localeCompare(b.name));

const sharedFiles = [...shared.entries()]
  .map(([url, bytes]) => ({ url, bytes }))
  .sort((a, b) => a.url.localeCompare(b.url));

fs.writeFileSync(
  path.join(root, "offline-packs.json"),
  `${JSON.stringify({ version: 2, generatedAt: new Date().toISOString(), shared: sharedFiles, packs })}\n`,
);

const totalBytes = packs.reduce((total, pack) => total + pack.bytes, 0);
console.log(
  `Wrote offline-packs.json (${packs.length} games, ${(totalBytes / 1024 / 1024).toFixed(1)} MB total)`,
);
const sharedBytes = sharedFiles.reduce((total, file) => total + file.bytes, 0);
console.log(
  `  ${sharedFiles.length} shared files (${(sharedBytes / 1024 / 1024).toFixed(1)} MB) are listed once and reused`,
);
if (skipped.length) {
  console.log(`  not downloadable offline (redirect or remote-only): ${skipped.join(", ")}`);
}
if (excluded.length) {
  console.log(`  too large to pack (played online): ${excluded.join(", ")}`);
}
