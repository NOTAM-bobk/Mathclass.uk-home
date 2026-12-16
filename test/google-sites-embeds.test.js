// The Google Sites backup embeds are generated files that people paste into an
// external editor, so the committed copies, mirror order, size budget and
// escaping need to stay in lockstep with the generator.
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const { pathToFileURL } = require("node:url");

const ROOT = path.resolve(__dirname, "..");
const EMBED_DIR = path.join(ROOT, "embeds", "google-sites");
const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, "catalog.json"), "utf8"));

// Loaded with a runtime import so esbuild does not bundle the generator's CLI
// entry point into the test file.
const generatorUrl = pathToFileURL(path.join(ROOT, "scripts", "build-google-sites-embeds.mjs")).href;
const loadGenerator = () => import(generatorUrl);
const chatBuilderUrl = pathToFileURL(path.join(ROOT, "scripts", "build-chat-embed.mjs")).href;
const loadChatBuilder = () => import(chatBuilderUrl);
const coverExists = (cover) => fs.existsSync(path.join(ROOT, cover));

const EXPECTED_MIRRORS = [
  ["https://poly2.benlaunches.icu", 1],
  ["https://polytrack.sawyerbobk563.workers.dev", 1],
  ["https://mathclass.uk", 1],
  ["https://games.base31.org", 0],
  ["https://basket-random-1df0d.containers.snapdeploy.app", 0],
  ["https://vh-prod-math-class-main-6f638f-09230ec8.livemy.site", 0],
];

const EXPECTED_GAMES = [
  ["game-retro-bowl", "Retro Bowl", "/games/rb.html", "01-retro-bowl.html"],
  ["game-krillion", "Krillion", "/games/krillion.html", "02-krillion.html"],
  ["game-drive-mad", "Drive Mad", "/games/dm.html", "03-drive-mad.html"],
  ["polytrack-050", "PolyTrack v0.5.0", "/0.5.0/index.html", "04-polytrack-050.html"],
  ["game-tiny-fishing", "Tiny Fishing", "/games/tf.html", "05-tiny-fishing.html"],
  ["game-moto-x3m", "Moto X3M", "/games/mx3.html", "06-moto-x3m.html"],
  ["game-openfront", "OpenFront", "/games/openfront/index.html", "07-openfront.html"],
  ["game-bitlife", "BitLife Simulator", "/games/bl.html", "08-bitlife.html"],
  ["game-monster-track", "Monster Track", "/games/mt.html", "09-monster-track.html"],
  ["game-gunspin", "GunSpin", "/games/gunspin.html", "10-gunspin.html"],
];

test("the mirror list puts the three reachable full copies first and keeps per-game checks for the rest", async () => {
  const { MIRRORS } = await loadGenerator();
  assert.deepEqual(
    MIRRORS.map((mirror) => [mirror.origin, mirror.fullCopy ? 1 : 0]),
    EXPECTED_MIRRORS
  );
});

test("the ten embeds follow the live top 10 order and use root-relative game paths", async () => {
  const { TOP_GAME_IDS, topGamesFromCatalog } = await loadGenerator();
  const games = topGamesFromCatalog(catalog, coverExists);

  assert.deepEqual(TOP_GAME_IDS, EXPECTED_GAMES.map(([id]) => id));
  assert.deepEqual(
    games.map((game) => [game.id, game.name, game.path, game.file]),
    EXPECTED_GAMES
  );
  for (const game of games) {
    assert.equal(game.cover, `/covers/${game.id}.webp`);
    assert.ok(coverExists(game.cover), `missing cover for ${game.id}`);
    assert.ok(game.path.startsWith("/") && !game.path.startsWith("//"));
  }
});

test("topGamesFromCatalog rejects missing, disabled, off-site, unsafe games and missing covers", async () => {
  const { topGamesFromCatalog } = await loadGenerator();
  const without = (id) => catalog.filter((game) => game.id !== id);
  const withChange = (id, change) =>
    catalog.map((game) => (game.id === id ? { ...game, ...change } : game));

  assert.throws(() => topGamesFromCatalog(without("game-gunspin"), coverExists), /missing from catalog/);
  assert.throws(
    () => topGamesFromCatalog(withChange("game-retro-bowl", { disabled: true }), coverExists),
    /disabled/
  );
  assert.throws(
    () => topGamesFromCatalog(withChange("game-retro-bowl", { url: "https://example.com/game" }), coverExists),
    /root-relative/
  );
  assert.throws(
    () => topGamesFromCatalog(withChange("game-retro-bowl", { url: "//cdn.example.com/game" }), coverExists),
    /root-relative/
  );
  assert.throws(
    () => topGamesFromCatalog(withChange("game-retro-bowl", { url: "/games/../secret.html" }), coverExists),
    /unsafe URL/
  );
  assert.throws(() => topGamesFromCatalog(catalog, () => false), /Missing cover art/);
});

test("the committed embed files match the generator and stay under the size limit", async () => {
  const { MAX_EMBED_CHARS, buildAllEmbeds } = await loadGenerator();
  const { files } = await buildAllEmbeds(catalog, coverExists);
  const onDisk = fs.readdirSync(EMBED_DIR).sort();
  assert.deepEqual(onDisk, [...files.keys()].sort());

  for (const [name, contents] of files) {
    assert.equal(
      fs.readFileSync(path.join(EMBED_DIR, name), "utf8"),
      contents,
      `${name} is stale; run npm run build:embeds`
    );
    if (name.endsWith(".html")) {
      assert.ok(contents.length <= MAX_EMBED_CHARS, `${name} is ${contents.length} characters`);
    }
  }
});

test("each single-game embed is self-contained and includes its own game only", async () => {
  const { MIRRORS } = await loadGenerator();
  for (const [index, [id, name, gamePath, file]] of EXPECTED_GAMES.entries()) {
    const html = fs.readFileSync(path.join(EMBED_DIR, file), "utf8");
    assert.ok(html.includes(`id="m${index + 1}"`), `${file} root id`);
    assert.ok(html.includes(`<style>`) && html.includes(`<script>`), `${file} inline blocks`);
    assert.ok(html.includes(name), `${file} game name`);
    assert.ok(html.includes(gamePath), `${file} game path`);
    assert.ok(html.includes(`/covers/${id}.webp`), `${file} cover`);

    let previous = -1;
    for (const mirror of MIRRORS) {
      const at = html.indexOf(`["${mirror.origin}",${mirror.fullCopy ? 1 : 0}]`);
      assert.ok(at > previous, `${file} mirror ${mirror.origin} in priority order`);
      previous = at;
    }
    assert.equal((html.match(/,c:"\/covers\//g) || []).length, 1, `${file} cover count`);
    for (const [, otherName] of EXPECTED_GAMES) {
      if (otherName !== name) assert.ok(!html.includes(`n:"${otherName}"`), `${file} has ${otherName}`);
    }
  }
});

test("the hub embed lists all ten games with cover cards and directory controls", async () => {
  const html = fs.readFileSync(path.join(EMBED_DIR, "popular-games.html"), "utf8");
  assert.ok(html.includes(`id="mh"`));
  assert.ok(html.includes(`data-view="directory"`));
  assert.ok(html.includes(`class="bk"`));
  assert.ok(html.includes(`class="gr"`));

  let previous = -1;
  for (const [id, name, gamePath] of EXPECTED_GAMES) {
    const at = html.indexOf(`{n:"${name}",p:"${gamePath}",c:"/covers/${id}.webp"}`);
    assert.ok(at > previous, `hub entry ${name} in order`);
    previous = at;
  }
  assert.equal((html.match(/,c:"\/covers\//g) || []).length, EXPECTED_GAMES.length);
});

test("embed snippets load only mirror origins and never external scripts, styles or CDNs", async () => {
  const { MIRRORS } = await loadGenerator();
  const allowedHosts = new Set(MIRRORS.map((mirror) => new URL(mirror.origin).host));
  for (const name of [...EXPECTED_GAMES.map((game) => game[3]), "popular-games.html"]) {
    const html = fs.readFileSync(path.join(EMBED_DIR, name), "utf8");
    const hosts = new Set(
      [...html.matchAll(/https?:\/\/[a-z0-9.-]+/gi)].map((match) => new URL(match[0]).host)
    );
    for (const host of hosts) assert.ok(allowedHosts.has(host), `${name} uses unexpected host ${host}`);
    assert.ok(!/<script[^>]+\bsrc=/i.test(html), `${name} has an external script`);
    assert.ok(!/<link\b/i.test(html), `${name} has a link tag`);
    assert.ok(!/@import\b/i.test(html), `${name} has a CSS import`);
    assert.ok(!/url\(\s*['"]?https?:/i.test(html), `${name} has a remote CSS url`);
  }
});

test("game names are escaped in markup and script data", async () => {
  const { buildEmbedSnippet } = await loadGenerator();
  const html = await buildEmbedSnippet({
    games: [{ n: '</script><img src=x onerror=alert(1)> & "x"', p: "/games/rb.html", c: "/covers/x.webp" }],
    hub: false,
    rootId: "mx",
    comment: "test.",
  });
  assert.ok(!html.includes("</script><img"));
  assert.ok(html.includes("&lt;/script&gt;&lt;img src=x onerror=alert(1)&gt;"));
  assert.ok(html.includes("&quot;x&quot;"));
});

test("the chat embed connects straight to Supabase and stays self-contained", async () => {
  const { MAX_EMBED_CHARS } = await loadGenerator();
  const { CHAT_SUPABASE_ORIGIN, CHAT_PUBLISHABLE_KEY, parseBlockedWords } = await loadChatBuilder();
  const html = fs.readFileSync(path.join(EMBED_DIR, "chat.html"), "utf8");
  const hubApi = fs.readFileSync(path.join(ROOT, "src", "lib", "hubApi.ts"), "utf8");

  assert.ok(html.length <= MAX_EMBED_CHARS, `chat.html is ${html.length} characters`);
  assert.ok(html.includes('id="mc"'));
  assert.ok(html.includes(CHAT_SUPABASE_ORIGIN));
  assert.ok(html.includes(CHAT_PUBLISHABLE_KEY));
  assert.ok(html.includes("/functions/v1/polytrack-chat"));
  assert.ok(html.includes("/storage/v1/object/public/chat-photos/"));
  assert.ok(html.includes("/messages?limit=100"));
  assert.ok(html.includes("/upload"));
  assert.ok(html.includes("chatblockedwordlist") === false);
  const words = parseBlockedWords(fs.readFileSync(path.join(ROOT, "chatblockedwordlist.txt"), "utf8"));
  assert.ok(words.length > 0, "blocked word list is empty");
  for (const word of words) assert.ok(html.includes(word), `chat embed is missing blocked word ${word}`);
  assert.ok(!html.includes("/api/chat"), "chat embed must not use the site proxy");
  assert.ok(!html.includes("/api/hub"), "chat embed must not use the hub proxy");
  assert.ok(!html.includes("chat.mathclass.uk"), "chat embed must not depend on the chat subdomain");
  assert.ok(hubApi.includes(`CHAT_SUPABASE_ORIGIN = "${CHAT_SUPABASE_ORIGIN}"`));
  assert.ok(hubApi.includes(`CHAT_PUBLISHABLE_KEY = "${CHAT_PUBLISHABLE_KEY}"`));

  const hosts = new Set(
    [...html.matchAll(/https?:\/\/[a-z0-9.-]+/gi)].map((match) => new URL(match[0]).host)
  );
  assert.deepEqual([...hosts], ["efhwczxmqkhceamczhtx.supabase.co"]);
  assert.ok(!/<script[^>]+\bsrc=/i.test(html), "chat embed has an external script");
  assert.ok(!/<link\b/i.test(html), "chat embed has a link tag");
  assert.ok(!/@import\b/i.test(html), "chat embed has a CSS import");
  assert.ok(!/url\(\s*['\"]?https?:/i.test(html), "chat embed has a remote CSS url");
});

test("the generated README lists every file and mirror and explains the limits", async () => {
  const { MIRRORS } = await loadGenerator();
  const readme = fs.readFileSync(path.join(EMBED_DIR, "README.md"), "utf8");
  for (const [, , , file] of EXPECTED_GAMES) assert.ok(readme.includes(`[\`${file}\`](${file})`), file);
  assert.ok(readme.includes("[`popular-games.html`](popular-games.html)"));
  assert.ok(readme.includes("[`chat.html`](chat.html)"));
  assert.match(readme, /connects straight to Supabase/i);
  for (const mirror of MIRRORS) {
    assert.ok(readme.includes(mirror.origin), mirror.origin);
    if (!mirror.fullCopy) assert.ok(readme.includes(`${mirror.origin}\` (each game page is checked`), mirror.origin);
  }
  assert.match(readme, /Insert.*Embed.*Embed code/i);
  assert.match(readme, /every mirror is blocked/i);
  assert.match(readme, /npm run build:embeds/);
});

test("the --check command passes on the committed output", () => {
  const result = spawnSync(
    process.execPath,
    ["scripts/build-google-sites-embeds.mjs", "--check"],
    { cwd: ROOT, encoding: "utf8" }
  );
  assert.equal(result.status, 0, result.stderr || result.stdout);
      assert.match(result.stdout, /up to date \(13 files\)/);
});
