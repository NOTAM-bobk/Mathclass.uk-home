import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";

const INDEX_FILE = "index.html";
const ENTRY_BUNDLE_NAME = /^home\.bundle(?:-[A-Z0-9]+)?\.js$/;
// Absolute asset paths: a deep link such as /game/<id> or /settings serves the
// same index.html, and a relative ./dist/... would resolve inside that route
// and 404 the app. The optional "./" keeps an older index.html buildable.
const ENTRY_BUNDLE_REFERENCE = /(?:\.\/|\/)dist\/home\.bundle(?:-[A-Z0-9]+)?\.js/g;
const CHUNK_DIR = "dist/chunks";

const html = fs.readFileSync(INDEX_FILE, "utf8");
// The bundle the current index.html points at is the one the last deploy
// served; it is kept for one release (see the cleanup below).
const previousBundle = html.match(/\/dist\/(home\.bundle(?:-[A-Z0-9]+)?\.js)/)?.[1];

// Chunks are content-hashed, so a new deploy never reuses an old file name:
// clearing the directory keeps stale chunks from piling up. The previous
// release needs its own chunks back, though: its entry bundle imports them, so
// a page still on the old index.html would boot and then fail to import
// Settings or the change log. They are restored after the build and only that
// one release is kept, so this never accumulates.
const previousChunks = collectChunks(previousBundle);
fs.rmSync(CHUNK_DIR, { recursive: true, force: true });

await build({
  entryPoints: ["src/index.tsx"],
  bundle: true,
  minify: true,
  // Settings and the change log are imported dynamically, so
  // they become their own chunks instead of loading on every visit.
  splitting: true,
  format: "esm",
  outdir: "dist",
  // The entry bundle carries its content hash in its name so it can be cached
  // forever; index.html is rewritten below to point at the hashed file.
  entryNames: "home.bundle-[hash]",
  chunkNames: "chunks/[name]-[hash]",
  alias: { "@": "./src" },
  loader: { ".txt": "text" },
  metafile: true,
  define: {
    "process.env.NODE_ENV": JSON.stringify(process.env.NODE_ENV ?? "production"),
  },
}).then((result) => {
  rewriteIndexEntryBundle(result.metafile);
  for (const [relative, source] of previousChunks) {
    const file = path.join("dist", relative);
    // A name only repeats when the chunk content did not change, so the file on
    // disk already holds these bytes.
    if (fs.existsSync(file)) continue;
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, source);
  }
});

// Follows every relative import of an entry bundle (the entry itself is not a
// chunk) so a kept release brings the chunks it can load: settings, the change
// log and the tour are dynamically imported and only appear in code.
function collectChunks(entryBundle) {
  const chunks = new Map();
  if (!entryBundle) return chunks;
  const queue = [entryBundle];
  const seen = new Set();
  while (queue.length > 0) {
    const relative = queue.pop();
    if (seen.has(relative)) continue;
    seen.add(relative);
    const file = path.join("dist", relative);
    if (!fs.existsSync(file)) continue;
    const source = fs.readFileSync(file);
    if (relative.startsWith("chunks/")) chunks.set(relative, source);
    for (const match of source.toString("utf8").matchAll(/"(?:\.\/)([^"]+\.js)"/g)) {
      queue.push(path.posix.normalize(path.posix.join(path.posix.dirname(relative), match[1])));
    }
  }
  return chunks;
}

function rewriteIndexEntryBundle(metafile) {
  // esbuild reports every file it wrote, so the hashed name comes from the
  // build result instead of a directory guess.
  const writtenBundle = Object.keys(metafile.outputs)
    .map((file) => path.basename(file))
    .find((file) => /^home\.bundle-[A-Z0-9]+\.js$/.test(file));
  if (!writtenBundle) {
    throw new Error("build-client: esbuild did not report a hashed entry bundle");
  }

  // index.html is the only file that names the bundle, so it has to name the
  // hashed version. This covers both the modulepreload hint and the module
  // script, and leaves the file untouched when the bundle did not change.
  const rewritten = html.replace(ENTRY_BUNDLE_REFERENCE, `/dist/${writtenBundle}`);
  if (!rewritten.includes(`/dist/${writtenBundle}`)) {
    throw new Error("build-client: index.html does not reference the entry bundle");
  }
  if (rewritten !== html) fs.writeFileSync(INDEX_FILE, rewritten);

  // Remove older builds of the entry bundle, except the one the previous
  // index.html named: a page still cached at the edge may ask for it until the
  // new HTML reaches every visitor.
  for (const name of fs.readdirSync("dist")) {
    if (name === writtenBundle || name === previousBundle) continue;
    if (ENTRY_BUNDLE_NAME.test(name)) fs.rmSync(path.join("dist", name), { force: true });
  }
}

