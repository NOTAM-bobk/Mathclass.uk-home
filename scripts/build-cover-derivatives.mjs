// Builds the responsive cover derivatives and covers/meta.json.
//
// Every cover is a WebP named after its game id (covers/<id>.webp). This script
// writes the 128w/256w renditions a phone actually needs and the srcset map the
// cards fetch after paint. It is the Node counterpart of
// scripts/refresh-cover-sources.py, so a fork can refresh covers with the
// project's existing npm dependencies and no Python/Pillow install.
//
// Usage: npm run build:cover-meta   (or node scripts/build-cover-derivatives.mjs)

import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const COVER_DIR = "covers";
const META_JSON = path.join(COVER_DIR, "meta.json");
const CHANGELOG = "src/lib/changelog.ts";
// A new cover keeps its file name, so the card URLs carry the site version to
// get past a browser copy saved with the old art.
const SITE_VERSION = fs.readFileSync(CHANGELOG, "utf8").match(/SITE_VERSION = "([^"]+)"/)?.[1];
if (!SITE_VERSION) throw new Error(`No SITE_VERSION in ${CHANGELOG}`);
const versioned = (url) => `${url}?v=${SITE_VERSION}`;
const WIDTHS = [128, 256];
const QUALITY = { 128: 70, 256: 76 };
const BASE_EDGE = 512;
const BASE_QUALITY = 80;
const SOURCE_SUFFIXES = [".webp", ".jpg", ".jpeg", ".png"];
const DERIVATIVE = /-(?:128|256)\.webp$/;

/** The cover bases, keyed by game id (the file name without its extension). */
function readCovers() {
  const covers = new Map();
  for (const name of fs.readdirSync(COVER_DIR)) {
    const lower = name.toLowerCase();
    if (!SOURCE_SUFFIXES.some((suffix) => lower.endsWith(suffix))) continue;
    if (DERIVATIVE.test(lower)) continue;
    const id = name.slice(0, name.length - path.extname(name).length);
    covers.set(id, name);
  }
  return covers;
}

/** Rewrites a PNG/JPEG base as WebP so every card loads the same format. */
async function normalizeSource(id, name) {
  const source = path.join(COVER_DIR, name);
  if (name.toLowerCase().endsWith(".webp")) return source;
  const image = sharp(source).rotate().resize({ width: BASE_EDGE, height: BASE_EDGE, fit: "inside", withoutEnlargement: true });
  const out = path.join(COVER_DIR, `${id}.webp`);
  await image.webp({ quality: BASE_QUALITY, effort: 5 }).toFile(out);
  fs.rmSync(source, { force: true });
  console.log(`Converted ${name} -> ${id}.webp`);
  return out;
}

async function buildEntry(id, file) {
  const image = sharp(file);
  const { width, height } = await image.metadata();
  if (!width || !height) return null;

  const entries = [];
  for (const target of WIDTHS) {
    if (target >= width) continue;
    const name = `${id}-${target}.webp`;
    const out = path.join(COVER_DIR, name);
    if (!fs.existsSync(out)) {
      await sharp(file)
        .resize({ width: target, height: 10000, fit: "inside", withoutEnlargement: true })
        .webp({ quality: QUALITY[target], effort: 5 })
        .toFile(out);
    }
    entries.push([versioned(`/covers/${name}`), target]);
  }
  entries.push([versioned(`/covers/${id}.webp`), width]);
  entries.sort((a, b) => a[1] - b[1]);
  return {
    src: versioned(`/covers/${id}.webp`),
    width,
    height,
    srcset: entries.map(([url, entryWidth]) => `${url} ${entryWidth}w`).join(", "),
  };
}

async function main() {
  const covers = readCovers();
  const meta = {};
  for (const [id, name] of covers) {
    const file = await normalizeSource(id, name);
    const entry = await buildEntry(id, file);
    if (entry) meta[id] = entry;
  }

  // Match covers/meta.json's existing shape: one key per line, no indentation.
  const body = Object.keys(meta)
    .sort()
    .map(
      (id) =>
        `"${id}": {\n"src": ${JSON.stringify(meta[id].src)},\n"width": ${meta[id].width},\n` +
        `"height": ${meta[id].height},\n"srcset": ${JSON.stringify(meta[id].srcset)}\n}`
    )
    .join(",\n");
  fs.writeFileSync(META_JSON, `{\n${body}\n}\n`);
  console.log(`Derivatives: ${Object.keys(meta).length} covers in ${META_JSON}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
