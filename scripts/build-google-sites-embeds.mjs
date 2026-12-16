// Builds the ready-to-paste Google Sites embed blocks in embeds/google-sites/.
//
// Each block is self-contained: it has its own markup, styles and script, and
// loads only the game page from a mirror that answers. That lets a block keep
// working when poly2.benlaunches.icu (or another host) is blocked, and it does
// not depend on a new page on the mirrors themselves.
//
// Run: npm run build:embeds
// Check the committed files are current: node scripts/build-google-sites-embeds.mjs --check

import { transform } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CHAT_FUNCTION_ORIGIN, buildChatEmbed, parseBlockedWords } from "./build-chat-embed.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = path.join(ROOT, "embeds", "google-sites");

// The live all-time Top 10 from /api/hub/games/stats on 2026-12-16, in order.
// The home page's Top 10 today falls back to this order when no daily counts
// exist, so these are the first ten games shown on the hub.
export const TOP_GAME_IDS = [
  "game-retro-bowl",
  "game-krillion",
  "game-drive-mad",
  "polytrack-050",
  "game-tiny-fishing",
  "game-moto-x3m",
  "game-openfront",
  "game-bitlife",
  "game-monster-track",
  "game-gunspin",
];

// Order matters: the first mirror that answers is used. `fullCopy` means the
// host is a complete copy of the site that serves the self-hosted games, so a
// cover probe is enough. Other hosts are checked against the game page itself
// with a CORS request, which keeps a front-end-only host (paths under /games
// answer 404 there) from being chosen.
export const MIRRORS = [
  { origin: "https://poly2.benlaunches.icu", fullCopy: true },
  { origin: "https://polytrack.sawyerbobk563.workers.dev", fullCopy: true },
  { origin: "https://mathclass.uk", fullCopy: true },
  { origin: "https://games.base31.org", fullCopy: false },
  { origin: "https://basket-random-1df0d.containers.snapdeploy.app", fullCopy: false },
  { origin: "https://vh-prod-math-class-main-6f638f-09230ec8.livemy.site", fullCopy: false },
];

// Keep each block under the Google Sites embed-code size ceiling. Individual
// codes stay far below this; the hub is the one to watch as games are added.
export const MAX_EMBED_CHARS = 9500;

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function jsonForScript(value) {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

export function gameSlug(id) {
  return String(id)
    .replace(/^(?:game|hf|cdn)-/i, "")
    .replace(/[^a-z0-9]+/gi, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();
}

export function embedFileName(index, game) {
  return `${String(index + 1).padStart(2, "0")}-${gameSlug(game.id)}.html`;
}

/** Turns the catalog into the ten games the embed codes use, with safe checks. */
export function topGamesFromCatalog(catalog, coverExists = () => true) {
  if (!Array.isArray(catalog)) throw new Error("catalog must be an array");
  const byId = new Map(catalog.map((game) => [game.id, game]));
  return TOP_GAME_IDS.map((id, index) => {
    const game = byId.get(id);
    if (!game) throw new Error(`Top game ${id} is missing from catalog.json`);
    if (game.disabled) throw new Error(`Top game ${id} is disabled`);
    if (typeof game.url !== "string" || !game.url.startsWith("/") || game.url.startsWith("//")) {
      throw new Error(`Top game ${id} must use a root-relative URL, got ${game.url}`);
    }
    if (!/^[a-zA-Z0-9/_.-]+(?:\?[^"<>]*)?$/.test(game.url) || game.url.includes("..")) {
      throw new Error(`Top game ${id} has an unsafe URL: ${game.url}`);
    }
    const cover = `/covers/${game.id}.webp`;
    if (!coverExists(cover)) throw new Error(`Missing cover art for ${id}: ${cover}`);
    return {
      id: game.id,
      name: game.name,
      path: game.url,
      cover,
      rank: index + 1,
      file: embedFileName(index, game),
    };
  });
}

function mirrorsForScript() {
  return MIRRORS.map((mirror) => [mirror.origin, mirror.fullCopy ? 1 : 0]);
}

function gameForScript(game) {
  // Short keys keep the generated block inside the Google Sites size limit.
  return { n: game.name, p: game.path, c: game.cover };
}

function rootCss(rootId) {
  return `#${rootId}{position:fixed;inset:0;height:100vh;height:100dvh;min-height:320px;overflow:hidden;z-index:2147483000;background:#09090b;color:#fafafa;color-scheme:dark;font:13px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;font-variant-numeric:tabular-nums;text-align:left;-webkit-tap-highlight-color:transparent}#${rootId} *,#${rootId} :before,#${rootId} :after{box-sizing:border-box}#${rootId} [hidden]{display:none!important}#${rootId} button{font:inherit;cursor:pointer;touch-action:manipulation}#${rootId} button:focus-visible{outline:2px solid #fafafa;outline-offset:2px}`;
}

function coreCss() {
  return `.g{position:absolute;inset:0;display:flex;flex-direction:column;background:#000}.hub[data-view=directory] .g,.hub[data-view=game] .dir{display:none}.st{position:relative;flex:1;min-height:0;background:#09090b}.fr{display:block;width:100%;height:100%;border:0;background:#000;opacity:0;transition:opacity .18s}.rdy .fr{opacity:1}.bar{display:none;flex:0 0 42px;align-items:center;gap:8px;height:42px;padding:0 7px;background:#141416;border-bottom:1px solid #ffffff14}.hub .bar{display:flex}.bk{height:30px;padding:0 10px;border:1px solid #ffffff1f;border-radius:999px;background:#ffffff0d;color:#f4f4f5;font-size:12px;font-weight:600}.bk:hover{background:#ffffff1a}.tt{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px;font-weight:650}.rl{position:absolute;top:8px;right:8px;z-index:3;display:grid;place-items:center;width:28px;height:28px;padding:0;border:1px solid #ffffff26;border-radius:999px;background:#09090bbf;color:#fff;font-size:16px;line-height:1;opacity:.55;transition:opacity .15s,background .15s}.rl:hover{opacity:1;background:#18181bee}.bar .rl{position:static;flex:0 0 auto;border-color:transparent;background:#ffffff0d;opacity:1}.mc:not(.rdy) .rl{opacity:0;pointer-events:none}.ld{position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px;padding:20px;text-align:center;background:radial-gradient(80% 70% at 50% 34%,#f59e0b24,transparent 64%),#09090b;opacity:1;visibility:visible;transition:opacity .2s,visibility .2s}.rdy .ld{opacity:0;visibility:hidden;pointer-events:none}.sp{width:24px;height:24px;border:2px solid #ffffff26;border-top-color:#fbbf24;border-radius:50%;animation:spin .8s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}.lt{font-size:14px;font-weight:650}.ls{max-width:19rem;color:#a1a1aa;font-size:11.5px;line-height:1.5}.rb{height:32px;margin-top:4px;padding:0 14px;border:0;border-radius:999px;background:#fff;color:#09090b;font-size:12px;font-weight:650}.rb:hover{background:#e4e4e7}`;
}

function hubCss() {
  return `.dir{position:absolute;inset:0;overflow-y:auto;overscroll-behavior:contain;padding:14px;background:#09090b}.hd{margin:2px 2px 12px}.hd h1{margin:0;font-size:22px;font-weight:750;letter-spacing:-.02em}.hd p{margin:4px 0 0;color:#a1a1aa;font-size:11.5px;line-height:1.4}.gr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.cd{display:flex;flex-direction:column;min-width:0;padding:0;overflow:hidden;text-align:left;border:1px solid #ffffff14;border-radius:12px;background:#17171a;color:#fafafa}.ar{position:relative;display:block;aspect-ratio:16/10;overflow:hidden;background:linear-gradient(135deg,#27272a,#18181b 55%,#f59e0b47)}.ar img{display:block;width:100%;height:100%;object-fit:cover}.rk{position:absolute;top:6px;left:6px;padding:2px 6px;border-radius:99px;background:#09090bcc;color:#fbbf24;font-size:10px;font-weight:700;line-height:1.3}.nm{display:-webkit-box;padding:8px 9px 9px;overflow:hidden;font-size:12px;font-weight:650;line-height:1.3;-webkit-box-orient:vertical;-webkit-line-clamp:2}@media(min-width:560px){.gr{grid-template-columns:repeat(3,minmax(0,1fr))}}@media(min-width:900px){.dir{padding:20px}.gr{grid-template-columns:repeat(4,minmax(0,1fr))}}`;
}

function buildCss(rootId, hub) {
  return `${rootCss(rootId)}${coreCss()}${hub ? hubCss() : ""}`;
}

function frameMarkup(game, hub) {
  return [
    '<div class="st">',
    `<iframe class="fr" title="${escapeHtml(game ? game.n : "Game")}" allowfullscreen allow="autoplay; fullscreen; gamepad"></iframe>`,
    '<div class="ld" role="status" aria-live="polite">',
    '<span class="sp" aria-hidden="true"></span>',
    `<div class="lt">${game ? `Loading ${escapeHtml(game.n)}…` : "Loading…"}</div>`,
    '<div class="ls">Finding a working mirror…</div>',
    '<button class="rb" type="button" hidden>Try again</button>',
    "</div>",
    hub ? "" : '<button class="rl" type="button" title="Reload game" aria-label="Reload game">↻</button>',
    "</div>",
  ].join("");
}

function singleMarkup(game) {
  return `<div class="g">${frameMarkup(game, false)}</div>`;
}

function hubMarkup(games) {
  return [
    '<div class="g">',
    '<div class="bar">',
    '<button class="bk" type="button" aria-label="Back to all games">← Games</button>',
    '<span class="tt">Popular Games</span>',
    '<button class="rl" type="button" title="Reload game" aria-label="Reload game">↻</button>',
    "</div>",
    frameMarkup(null, true),
    "</div>",
    '<div class="dir">',
    `<header class="hd"><h1>Popular Games</h1><p>${games.length} games. Pick one; it finds a working server for you.</p></header>`,
    '<div class="gr"></div>',
    "</div>",
  ].join("");
}

function buildMarkup(rootId, games, hub) {
  const cls = hub ? "mc hub" : "mc one";
  const view = hub ? "directory" : "game";
  return `<div id="${rootId}" class="${cls}" data-view="${view}">${hub ? hubMarkup(games) : singleMarkup(games[0])}</div>`;
}

function runtimeJs({ rootId, games, hub }) {
  return `(function () {
  var R = document.getElementById(${jsonForScript(rootId)});
  if (!R || R.getAttribute("data-mc") === "1") return;
  R.setAttribute("data-mc", "1");
  var G = ${jsonForScript(games)};
  var M = ${jsonForScript(mirrorsForScript())};
  var HUB = ${hub ? "true" : "false"};
  var IMG_MS = 2400, PAGE_MS = 2400, LOAD_MS = 35000;
  var F = R.querySelector(".fr"), LT = R.querySelector(".lt"), LS = R.querySelector(".ls");
  var SP = R.querySelector(".sp"), RB = R.querySelector(".rb"), RL = R.querySelector(".rl");
  var TT = R.querySelector(".tt"), BK = R.querySelector(".bk"), GR = R.querySelector(".gr");
  var S = { game: HUB ? -1 : 0, host: -1, loading: false, loaded: false, token: 0, blocked: {}, timer: 0 };
  var STAMP = Date.now().toString(36);

  function origin(i) { return M[i][0]; }
  function hostName(i) { return origin(i).replace(/^https:\\/\\//, ""); }
  function loader(title, sub, failed) {
    LT.textContent = title;
    LS.textContent = sub || "";
    SP.hidden = !!failed;
    RB.hidden = !failed;
    R.classList.remove("rdy");
  }
  function probeImage(url, ms) {
    return new Promise(function (resolve) {
      var img = new Image();
      var timer = setTimeout(function () { resolve(false); }, ms);
      img.referrerPolicy = "no-referrer";
      img.onload = function () { clearTimeout(timer); resolve(img.naturalWidth > 0); };
      img.onerror = function () { clearTimeout(timer); resolve(false); };
      img.src = url;
    });
  }
  function probePage(url, ms) {
    return new Promise(function (resolve) {
      var timer = setTimeout(function () { resolve(false); }, ms);
      fetch(url, { mode: "cors", cache: "no-store", credentials: "omit" }).then(function (res) {
        clearTimeout(timer);
        resolve(res.ok && /text\\/html/i.test(res.headers.get("content-type") || ""));
      }).catch(function () {
        clearTimeout(timer);
        resolve(false);
      });
    });
  }
  function verify(i, game, coversOnly) {
    if (S.blocked[i]) return Promise.resolve(false);
    return probeImage(origin(i) + game.c + "?p=" + STAMP + i, IMG_MS).then(function (ok) {
      if (!ok || coversOnly || M[i][1]) return !!ok;
      return probePage(origin(i) + game.p + (game.p.indexOf("?") < 0 ? "?" : "&") + "p=" + STAMP + i, PAGE_MS);
    });
  }
  // Test every mirror at once; the earliest mirror in priority order that
  // answers wins, so a blocked first mirror does not hold up the others.
  // coversOnly skips the game-page check for mirrors used only for cover art.
  function pick(game, coversOnly) {
    var ids = [];
    for (var i = 0; i < M.length; i++) {
      if (!S.blocked[i]) ids.push(i);
    }
    if (!ids.length) return Promise.resolve(-1);
    return new Promise(function (resolve) {
      var ans = {}, settled = 0, done = false;
      function finish(v) { if (!done) { done = true; resolve(v); } }
      function check() {
        for (var k = 0; k < ids.length; k++) {
          var a = ans[ids[k]];
          if (a === true) { finish(ids[k]); return; }
          if (a === undefined) return;
        }
        if (settled === ids.length) finish(-1);
      }
      ids.forEach(function (idx) {
        verify(idx, game, coversOnly).then(function (ok) { ans[idx] = ok; settled += 1; check(); });
      });
    });
  }
  function load(token, host, gi) {
    if (token !== S.token) return;
    var game = G[gi], url = origin(host) + game.p;
    S.host = host;
    S.game = gi;
    S.loaded = false;
    S.loading = true;
    loader("Loading " + game.n + "…", "Connected to " + hostName(host));
    clearTimeout(S.timer);
    S.timer = setTimeout(function () {
      if (token !== S.token || S.loaded || S.host !== host) return;
      S.blocked[host] = true;
      S.loading = false;
      start(gi);
    }, LOAD_MS);
    F.src = url;
  }
  function start(gi) {
    var game = G[gi];
    if (!game) return;
    var token = ++S.token;
    S.game = gi;
    S.host = -1;
    S.loaded = false;
    S.loading = true;
    clearTimeout(S.timer);
    R.setAttribute("data-view", "game");
    if (TT) TT.textContent = game.n;
    F.title = game.n;
    loader("Loading " + game.n + "…", "Finding a working mirror…");
    F.src = "about:blank";
    pick(game).then(function (host) {
      if (token !== S.token) return;
      if (host < 0) {
        S.loading = false;
        loader("No working mirror found", "All game servers are blocked or offline right now. Try again, or open this page on another network.", true);
        return;
      }
      load(token, host, gi);
    });
  }
  function retry() {
    S.blocked = {};
    start(S.game < 0 ? 0 : S.game);
  }
  function back() {
    S.token += 1;
    S.game = -1;
    S.host = -1;
    S.loaded = false;
    S.loading = false;
    clearTimeout(S.timer);
    R.classList.remove("rdy");
    F.src = "about:blank";
    R.setAttribute("data-view", "directory");
  }
  F.onload = function () {
    if (S.host < 0 || !S.loading) return;
    S.loaded = true;
    S.loading = false;
    clearTimeout(S.timer);
    R.classList.add("rdy");
  };
  F.onerror = function () {
    if (S.host < 0 || !S.loading) return;
    S.blocked[S.host] = true;
    S.loading = false;
    start(S.game);
  };
  RB.onclick = retry;
  if (RL) RL.onclick = retry;
  if (BK) BK.onclick = back;

  if (HUB) {
    var cards = [];
    for (var i = 0; i < G.length; i++) {
      (function (gi) {
        var card = document.createElement("button");
        card.type = "button";
        card.className = "cd";
        card.innerHTML = '<span class="ar"><span class="rk">' + (gi + 1) + '</span><img alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"></span><span class="nm"></span>';
        card.querySelector(".nm").textContent = G[gi].n;
        card.onclick = function () { start(gi); };
        GR.appendChild(card);
        cards.push(card);
      })(i);
    }
    // Pick a working mirror for the cover art. Some mirrors only host the front
    // end and covers, so this probe skips the game-page check; the chosen game's
    // own mirror is checked again when a card is opened.
    pick(G[0], true).then(function (host) {
      if (host < 0) return;
      for (var k = 0; k < cards.length; k++) {
        (function (card) {
          var img = card.querySelector("img");
          img.onerror = function () { img.remove(); };
          img.src = origin(host) + G[k].c;
        })(cards[k]);
      }
    });
  } else {
    start(0);
  }
})();`;
}

async function minify(code, loader) {
  const result = await transform(code, {
    loader,
    minify: true,
    target: loader === "js" ? "es2018" : undefined,
    legalComments: "none",
  });
  return result.code.trim();
}

/** Builds one complete, paste-ready embed snippet. */
export async function buildEmbedSnippet({ games, hub = false, rootId, comment }) {
  const css = await minify(buildCss(rootId, hub), "css");
  const js = await minify(runtimeJs({ rootId, games, hub }), "js");
  return [
    `<!-- ${comment} Generated by scripts/build-google-sites-embeds.mjs; edit the generator, not this file. -->`,
    `<style>${css}</style>`,
    buildMarkup(rootId, games, hub),
    `<script>${js}</script>`,
  ].join("\n") + "\n";
}

function embedReadme(games) {
  const rows = games
    .map((game) => `| ${game.rank} | ${game.name} | [\`${game.file}\`](${game.file}) |`)
    .join("\n");
  const mirrorList = MIRRORS.map(
    (mirror) => `- \`${mirror.origin}\`${mirror.fullCopy ? "" : " (each game page is checked before use)"}`
  ).join("\n");
  return `# Google Sites backup embeds

Ready-to-paste embed codes for the ten most-played games on 16 December 2026,
one hub block that lists all ten, and the live chat. The game blocks are
self-contained: they use only the game files that the mirror sites already
serve, so they keep working when \`poly2.benlaunches.icu\` or another host is
blocked.

Generated by \`scripts/build-google-sites-embeds.mjs\`. Do not edit these files
by hand; run \`npm run build:embeds\` after changing the generator.

## Add one to Google Sites

1. Open your site in Google Sites and click **Insert → Embed → Embed code**.
   For a dedicated page, use **Pages → Add → Full page embed** instead.
2. Open the matching \`.html\` file below, copy all of it, and paste it into the
   embed code box.
3. Click **Next**, then **Insert**. Resize the block to about 16:9 (or make it
   full width) and give it a neutral name such as "Game 1".
4. Click **Publish**.

| # | Game | Embed code |
| --- | --- | --- |
${rows}
| Hub | Popular Games (all 10 in one block) | [\`popular-games.html\`](popular-games.html) |
| Chat | Math Class live chat (direct to Supabase) | [\`chat.html\`](chat.html) |

The hub block shows the ten games as cover cards. Pick a card to play it in the
same block; the back button returns to the cards.

## Chat embed

\`chat.html\` is a dark chat panel that connects straight to Supabase, with no
site proxy or mirror in between. It uses the same chat messages, photos and
name claims as the main site's chat.

- Messages and photos go to \`${CHAT_FUNCTION_ORIGIN}\` with the public
  publishable key in the \`apikey\` header. Photos upload to the \`chat-photos\`
  bucket and load from public Storage on the same Supabase project.
- Only the publishable key ships in the embed. The secret key and the Gemini
  moderation key stay in the Supabase Edge Function, and the chat tables still
  deny the \`anon\` role. Messages and photos go through the same server-side
  Gemini check as the main site chat, so blocked messages show the server's
  warning and are not posted.
- The block reads the newest 100 messages and checks for new ones every 15
  seconds. It sends text and one photo up to 500 KB, keeps the visitor's
  nickname in the browser, claims that name on the first message and censors
  the words in \`chatblockedwordlist.txt\`. The list is built into the embed,
  so run \`npm run build:embeds\` again after changing it.
- Older history and photos larger than 500 KB stay on the main site chat; this
  block does not load older pages or shrink photos.
- A network or filter that blocks \`supabase.co\` also blocks this direct chat
  embed.

## How the mirror switching works

Every block tests these mirrors in this order and uses the first one that
answers:

${mirrorList}

- A full-copy mirror is used once its game cover loads. Other mirrors must also
  answer the game's own page, so a front-end-only host that returns 404 for
  \`/games/*\` is skipped instead of showing a 404 page.
- All mirrors are tested at the same time. The first one in the list that
  answers wins, so a blocked \`poly2.benlaunches.icu\` does not add a long wait.
- If the game page does not finish loading in 35 seconds, the block marks that
  mirror and tries the next one.
- The **↻** button clears the failed-mirror list and loads the game again,
  testing the mirrors from the top of the list. The **Try again** button does
  the same after the "No working mirror found" message.
- The hub checks the mirrors for its cover art once, then checks them again for
  the chosen game when a card is opened.

## When every mirror is blocked

No embed can reach a game on a host that the network blocks. When another full
copy of the site is online, add its origin to \`MIRRORS\` in
\`scripts/build-google-sites-embeds.mjs\`, run \`npm run build:embeds\`, and paste
the new codes into Google Sites. Mark it \`fullCopy: true\` only after checking
by hand that the mirror serves game pages under \`/games/\` and \`/0.5.0/\`.
Leave it \`false\` to make every block verify the game page first.

The ten-game list lives in \`TOP_GAME_IDS\` in the same script. It follows the
hub's all-time play counts (the order the home page falls back to when no
daily counts exist). File names are listed above; the generator check and the
unit tests cover the list, mirror order and embed size.

## Limits

- Each block is kept under ${MAX_EMBED_CHARS.toLocaleString("en-US")} characters to fit Google Sites'
  embed-code box. The hub block uses more of the budget than a single game.
- Games that rely on a mirror's \`/api/\` routes (Moto X3M and Monster Track) use
  the same origin they were loaded from, so the chosen mirror must be a full
  app copy for them. Front-end-only mirrors fail the per-game check for those
  titles.
- Google Sites controls the outer embed frame. If your Google Workspace
  administrator blocks third-party frames or \`workers.dev\`, some or all
  mirrors may be unreachable regardless of this code.
`;
}

/** Builds every generated file as a Map of relative filename -> contents. */
export async function buildAllEmbeds(catalog, coverExists = () => true) {
  const games = topGamesFromCatalog(catalog, coverExists);
  const files = new Map();
  for (const game of games) {
    const snippet = await buildEmbedSnippet({
      games: [gameForScript(game)],
      hub: false,
      rootId: `m${game.rank}`,
      comment: `Google Sites embed ${game.rank}/10: ${game.name}.`,
    });
    files.set(game.file, snippet);
  }
  const hubSnippet = await buildEmbedSnippet({
    games: games.map(gameForScript),
    hub: true,
    rootId: "mh",
    comment: "Google Sites embed: Popular Games hub (top 10).",
  });
  files.set("popular-games.html", hubSnippet);
  const blockedWords = parseBlockedWords(
    fs.readFileSync(path.join(ROOT, "chatblockedwordlist.txt"), "utf8")
  );
  files.set("chat.html", await buildChatEmbed({ blockedWords }));
  files.set("README.md", embedReadme(games));
  return { games, files };
}

export function checkSizes(files, limit = MAX_EMBED_CHARS) {
  const failures = [];
  for (const [name, contents] of files) {
    if (name.endsWith(".html") && contents.length > limit) {
      failures.push(`${name} is ${contents.length} characters (limit ${limit})`);
    }
  }
  if (failures.length) throw new Error(`Embed snippets exceed the size limit:\n${failures.join("\n")}`);
}

async function main() {
  const check = process.argv.includes("--check");
  const catalogPath = path.join(ROOT, "catalog.json");
  const catalog = JSON.parse(fs.readFileSync(catalogPath, "utf8"));
  const { files } = await buildAllEmbeds(catalog, (cover) =>
    fs.existsSync(path.join(ROOT, cover))
  );
  checkSizes(files);

  if (check) {
    const stale = [];
    for (const [name, contents] of files) {
      const file = path.join(OUT_DIR, name);
      const current = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
      if (current !== contents) stale.push(name);
    }
    if (stale.length) {
      console.error(`Google Sites embeds are out of date: ${stale.join(", ")}`);
      console.error("Run npm run build:embeds and commit the result.");
      process.exit(1);
    }
    console.log(`Google Sites embeds are up to date (${files.size} files).`);
    return;
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const expected = new Set(files.keys());
  for (const name of fs.readdirSync(OUT_DIR)) {
    if (/^\d{2}-.*\.html$/.test(name) && !expected.has(name)) {
      fs.rmSync(path.join(OUT_DIR, name));
    }
  }
  for (const [name, contents] of files) {
    fs.writeFileSync(path.join(OUT_DIR, name), contents);
  }
  const singleSizes = [...files.entries()]
    .filter(([name]) => name.endsWith(".html") && name !== "popular-games.html" && name !== "chat.html")
    .map(([name, contents]) => `${name} ${contents.length}`);
  console.log(`Wrote ${files.size} Google Sites embed files to embeds/google-sites/`);
  console.log(`  single games: ${singleSizes.join(", ")}`);
  console.log(`  popular-games.html ${files.get("popular-games.html").length}`);
  console.log(`  chat.html ${files.get("chat.html").length}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}
