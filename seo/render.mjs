// Shared SEO rendering.
//
// The static build (scripts/build-seo.mjs) and the Cloudflare Worker
// (worker.js) both use these functions, so a page has the same head tags,
// structured data and crawlable text whether it was prerendered at build time
// or injected when a game page is requested.
//
// Everything here is pure: no DOM, no filesystem and no network, so it can run
// in Workers, in Node and in the test runner.

// One canonical origin for the whole site. Every canonical link, sitemap URL,
// llms.txt link and JSON-LD @id is built from it, so the site never points a
// crawler at another host.
export const SITE_URL = "https://mathclass.uk";
// The domain is the brand. "math_games" survives only as an alternateName.
export const SITE_NAME = "mathclass.uk";
export const SITE_ALTERNATE_NAME = "math_games";
export const SITE_LOGO = `${SITE_URL}/images/app-icon-512.png`;
export const OG_IMAGE_PATH = "/images/og-cover.jpg";
export const OG_IMAGE = `${SITE_URL}${OG_IMAGE_PATH}`;
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;

// The longest title and description a search result shows without cutting
// them; page titles are shortened until they fit.
export const TITLE_MAX = 60;
export const DESCRIPTION_MAX = 155;

/** How many games the crawlable "popular" list links to. The build, the
 * Worker and the client all read this one value, so the HTML and the hydrated
 * DOM never disagree about the list. */
export const POPULAR_LIMIT = 24;

export const ROBOTS_INDEX =
  "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";

export const HOME_TITLE = "Unblocked Games at School – Play Free Online | mathclass.uk";
export const HOME_DESCRIPTION =
  "Play 1,500+ free unblocked games at school — action, puzzles, driving and classics like Slope and BitLife. No downloads, no sign-in, Chromebook-ready.";
export const HOME_KEYWORDS =
  "unblocked games, unblocked games at school, unblocked games 66, free browser games, school games, chromebook games, play games at school, unblocked games for school";

export const HEAD_START = "<!-- seo:head:start -->";
export const HEAD_END = "<!-- seo:head:end -->";
export const PRERENDER_START = "<!-- seo:prerender:start -->";
export const PRERENDER_END = "<!-- seo:prerender:end -->";
export const GAME_META_START = "<!-- seo:game-meta:start -->";
export const GAME_META_END = "<!-- seo:game-meta:end -->";

const HTML_ENTITIES = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  times: "×",
  divide: "÷",
  hellip: "…",
  mdash: "—",
  ndash: "–",
  rsquo: "’",
  lsquo: "‘",
  ldquo: "“",
  rdquo: "”",
  copy: "©",
  reg: "®",
  trade: "™",
  deg: "°",
  middot: "·",
  bull: "•",
};

/** Turns catalog text (which can carry entities and markdown) into plain text. */
export function cleanText(value) {
  return String(value ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&(#x?[0-9a-f]+|[a-z][a-z0-9]*);/gi, (match, code) => {
      const key = String(code).toLowerCase();
      if (Object.prototype.hasOwnProperty.call(HTML_ENTITIES, key)) return HTML_ENTITIES[key];
      const numeric = key.startsWith("#x")
        ? parseInt(key.slice(2), 16)
        : key.startsWith("#")
          ? parseInt(key.slice(1), 10)
          : NaN;
      if (!Number.isFinite(numeric) || numeric < 1 || numeric > 0x10ffff) return match;
      try {
        return String.fromCodePoint(numeric);
      } catch {
        return match;
      }
    })
    .replace(/\*\*|__|`/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Escapes text for an HTML text node or a quoted attribute. */
export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Escapes text for XML text nodes (sitemap). */
export function escapeXml(value) {
  return escapeHtml(value);
}

/** Shortens text on a word boundary so meta descriptions stay complete words. */
export function trimText(value, max = DESCRIPTION_MAX) {
  const text = cleanText(value);
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const boundary = cut.lastIndexOf(" ");
  const body = (boundary > max * 0.6 ? cut.slice(0, boundary) : cut).replace(/[.,;:\s]+$/, "");
  return `${body}…`;
}

/** The URL the game's own landing page is served from. */
export function gamePath(id) {
  return `/game/${encodeURIComponent(String(id))}`;
}

/** Absolute, canonical URL for a game landing page. */
export function gameUrl(id) {
  return `${SITE_URL}${gamePath(id)}`;
}

/** Absolute URL of the cover image the build writes for a game. */
export function coverUrl(id) {
  return `${SITE_URL}/covers/${encodeURIComponent(String(id))}.webp`;
}

// --------------------------------------------------------------------------
// Genres
//
// Each genre is a real, indexable page at /genre/<slug>. ?c=<slug> keeps
// working in the app and filters to the same games, because the client asks
// matchesGenre() below rather than keeping a second copy of these rules.
//
// The order is the order the home page lists them in and the order a game's
// first matching genre is chosen in.
// --------------------------------------------------------------------------

export const GENRES = [
  {
    slug: "action",
    label: "Action",
    note: "fast rounds of shooting, fighting and dodging",
    description:
      "Play free unblocked action games at school — arena fights, brawls, tank duels and shooters in your browser, no download and no sign-in.",
    tags: ["action", "combat", "3d combat", "arena", "brawler", "shooter", "tanks", "fighting", "crossover"],
    names: ["smash", "brawl", "tank", "shootout", "snout", "happy wheels"],
    play: "A round here is short: fight, get hit and start again, so nothing carries over between attempts.",
    intro: [
      "The action shelf is for games where something is always chasing you: arena fights, brawls, tank duels and shooters, sorted so a round starts in seconds. Most are one-more-go games rather than long campaigns, which is why they fit a school break — you can stop after any round without losing progress. The usual controls are WASD or the arrow keys with the mouse to aim, so a laptop or Chromebook with a keyboard is the natural fit; touch-friendly titles say so on their own pages.",
      "If you want a slower puzzle, the puzzle and strategy shelves run on the same no-install setup. Reflex games are the shortest, survival rounds the longest.",
    ],
  },
  {
    slug: "puzzle",
    label: "Puzzle",
    note: "logic, brain teasers and block puzzlers",
    description:
      "Play free unblocked puzzle games at school — logic grids, brain teasers, escape rooms and tile matchers that open in your browser with nothing to install.",
    tags: ["puzzle", "logic", "quiz", "trivia", "brain", "challenge", "escape", "strategy", "tower defense", "math"],
    names: ["quiz", "portal", "school", "bloxorz", "2048", "bloons", "rope", "cut the rope"],
    play: "The level waits while you think, so you can plan a move and come back to it.",
    intro: [
      "Puzzle games are the quiet end of the catalog: logic grids, brain teasers, escape rooms and tile matchers. They are the easiest shelf to pick up in class because a puzzle waits for you — nothing moves unless you do, and you can look away mid-level without losing a life. Most are played with a mouse only, which means they work with the trackpad on a school Chromebook.",
      "Number and word puzzles are the shortest; escape rooms and tower defence take a full sitting, so keep those for a longer break. If a level feels too easy, the same tag usually has a harder sequel a row further along.",
    ],
  },
  {
    slug: "arcade",
    label: "Arcade",
    note: "one-more-go classics and endless runners",
    description:
      "Play free unblocked arcade games at school — quick classics, retro rounds and endless runners that load right in the browser, with no install and no sign-in.",
    tags: ["arcade", "retro", "classic", "runner", "platformer", "skill", "speedrun", "parkour", "jumper", "rhythm"],
    names: ["jump", "bird", "run", "ovo", "hook", "geometry", "ice-cream", "vex"],
    play: "Press start, run as far as you can, and restart in one click; the score is the only thing that carries over.",
    intro: [
      "Arcade is the broadest shelf: quick classics, retro rounds, endless runners and one-button reflex games. A run lasts a minute or three, the score resets, and you go again — which is exactly what fits between lessons. A keyboard or a single click is enough, and the runners need only one key, so nothing is added to the machine.",
      "Because the shelf is large, sort it by most played when you have a minute, or search the name you half remember. Reflex games are the fastest; the level-based runners need a little longer. Give the heavier ones a moment to load on a slow school connection.",
    ],
  },
  {
    slug: "driving",
    label: "Driving",
    note: "racing, drifting, parking and stunt tracks",
    description:
      "Play free unblocked driving games at school — racing, drifting, parking and stunt tracks that open in your browser with no download and no sign-in.",
    tags: ["driving", "racing", "tracks", "stunts", "drift", "4x4", "offroad", "cars", "sci-fi"],
    names: ["drive", "moto", "drift", "hexgl", "polytrack"],
    play: "Arrow keys or WASD drive the vehicle, and a restart button puts you back at the start of the track.",
    intro: [
      "Driving games cover racing, drifting, parking, trials and stunt tracks. They are the shelf that benefits most from a keyboard: throttle, brake and steering are arrow or WASD keys and the mouse usually does nothing, so a school laptop or Chromebook plays them properly while a phone feels cramped. Nothing is installed; the game opens in the tab you are already on.",
      "Some titles are level-based trials that reward a clean run, others are free-form tracks where you chase a time. A race takes a couple of minutes, so a break is enough; a trial can be paused between attempts. Give the heavier 3D tracks a moment on a slow connection.",
    ],
  },
  {
    slug: "multiplayer",
    label: "Multiplayer",
    note: "two-player and online matches",
    description:
      "Play free unblocked multiplayer games at school — shared-keyboard two-player titles and online rooms that load in the browser with no account.",
    tags: ["multiplayer", "2 player", "battle", "co-op", "online", "pvp", "io"],
    names: ["multiplayer", "2 player"],
    play: "Two players share one keyboard: one takes WASD while the other uses the arrow keys.",
    intro: [
      "Multiplayer means two things here: games you share a keyboard with — two-player titles where one visitor uses WASD and the other the arrow keys — and .io style rooms against other people online. The shared-keyboard games are the reliable choice at school, because they need no account and no waiting for a lobby.",
      "The online rooms open in the browser too, but a filtered school network can block the connection they need, so treat those as a home choice. Sports games are the quickest to explain to someone sitting next to you, and most also have a single-player version on the arcade and sports shelves.",
    ],
  },
  {
    slug: "shooting",
    label: "Shooting",
    note: "first-person and arena shooters",
    description:
      "Play free unblocked shooting games at school — arena shooters, sniper rounds and tank battles that run in the browser with no download or sign-in.",
    tags: ["shooting", "shooter", "fps", "gun", "sniper", "tanks"],
    names: ["shoot", "sniper", "gun", "war"],
    play: "The mouse aims and fires, WASD moves, and a round ends when the match or the wave does.",
    intro: [
      "Shooting games run from arena shooters to sniper rounds and tank battles. Most are mouse-and-keyboard titles: the mouse aims, WASD moves and the left button fires, so a laptop, desktop or Chromebook with a real mouse works far better than a phone. Rounds are short — a match or a wave — which keeps them inside a school break.",
      "The tank games are slower and easier to pick up if you have never played a shooter, while the arena games are quicker and louder. A 3D title loads its scene once, so the first load is the slow part; after that it runs in your tab. Expect aiming with the mouse to be necessary.",
    ],
  },
  {
    slug: "sports",
    label: "Sports",
    note: "football, basketball, soccer and pool",
    description:
      "Play free unblocked sports games at school — football, basketball, soccer and pool titles that open right in the browser with nothing to install.",
    tags: ["sports", "football", "basketball", "soccer"],
    names: ["bowl", "basket"],
    play: "One match at a time: pick a team or take a shot and play until the whistle.",
    intro: [
      "Sports games here are football, basketball, soccer, pool and golf titles that keep the rules simple enough to learn in a minute. Most are turn-based or single-round, so you can play one match and stop: a season-long game is there if you want it, while the one-on-one titles are a single match at a time.",
      "A mouse or the arrow keys covers almost all of them, which suits a Chromebook. Some sports games are also two-player, so a shared keyboard works when a friend is next to you. The shelf shifts with the season, so search the sport rather than scrolling if you are after a particular title.",
    ],
  },
  {
    slug: "platformer",
    label: "Platformer",
    note: "jumping, running and precision levels",
    description:
      "Play free unblocked platformer games at school — jumping, running and parkour levels that load in your browser with nothing to install.",
    tags: ["platformer", "parkour", "jumper", "runner", "speedrun", "obstacles", "reflex"],
    names: ["jump", "run"],
    play: "Space or the up arrow jumps, and a failed attempt restarts at the last checkpoint.",
    intro: [
      "Platformers are jumping, running and parkour games built around timing: you learn a level, fail it, and try again a little further on. That loop suits a short break, because a single attempt takes seconds and the checkpoints are usually close together. A keyboard is the natural control — space or the arrow keys — though the simplest runners work by tapping on a phone.",
      "The gentlest titles are the endless jumpers, while the speedrun-style levels demand precision and repetition. Most levels are hand-built, so nothing is randomised between attempts and practice pays off. If you want the same timing challenge with a score instead of a level, the arcade runners overlap with this shelf.",
    ],
  },
  {
    slug: "adventure",
    label: "Adventure",
    note: "story quests and exploration",
    description:
      "Play free unblocked adventure games at school — story quests, escape rooms and survival rounds that open in your browser, with no download or account.",
    tags: ["adventure", "escape", "rpg", "quest", "survival", "space"],
    names: ["adventure", "quest"],
    play: "Progress carries between screens, so read the opening instructions before closing the tab.",
    intro: [
      "Adventure games are the story end of the catalog: exploration, escape rooms, role-playing games and survival rounds where progress carries from one screen to the next. They are the least suited to a two-minute break, because the first minutes are usually setup — a school lunch is plenty.",
      "Most are keyboard games, and the escape-room titles are often click-only, which works well on a trackpad. Save your progress where the game allows it, and search the title next time rather than scrolling back to the shelf. If you want the same world without the reading, the sandbox and platformer shelves are lighter.",
    ],
  },
  {
    slug: "casual",
    label: "Casual",
    note: "relaxed pick-up-and-play titles",
    description:
      "Play free unblocked casual games at school — relaxed, pick-up-and-play titles that load in the browser with no downloads, no account and no install.",
    tags: ["casual", "idle", "clicker", "simulation", "cooking", "rpg", "pets", "training", "management", "fishing"],
    names: ["cookie", "fishing", "papa", "duck", "bitlife", "behold"],
    play: "A few clicks are enough to start, and the game explains the rest as you go.",
    intro: [
      "Casual is the shelf for pick-up-and-play games: cooking, fishing, pets, management and clickers that explain themselves in a few clicks. Nothing here needs practice to start, which makes it the safest pick when you have a couple of minutes and no idea what to play. Most are click or tap only, so a Chromebook, a tablet or a phone all work.",
      "The cooking and management titles are the longer commitments, while the clickers keep running while you do something else. If a game feels too slow, the idle shelf has the same clickers with the numbers turned up, and the arcade shelf has the fast ones.",
    ],
  },
  {
    slug: "strategy",
    label: "Strategy",
    note: "tower defence, tactics and planning",
    description:
      "Play free unblocked strategy games at school — tower defence, tactics and management titles that run in your browser, with no install and no sign-in.",
    tags: ["strategy", "tower defense", "tycoon", "management", "defense", "card", "rts"],
    names: ["tower", "tycoon", "defense"],
    play: "Plan a wave or a purchase, then let it run and adjust; nothing here depends on fast reflexes.",
    intro: [
      "Strategy games are the planning shelf: tower defence, tactics, tycoons and card battles where the first minute is spent thinking rather than reacting. A round runs longer than an arcade game, so these suit a lunch break better than a five-minute gap between lessons.",
      "Mouse and keyboard are the usual controls, and the tower defence titles are the most forgiving to learn. A defence level can be paused between waves, while a tycoon keeps ticking, so pick according to how often you might be interrupted. If you would rather click than plan, the idle shelf is the relaxed version of the same idea.",
    ],
  },
  {
    slug: "idle",
    label: "Idle",
    note: "clickers and games that play themselves",
    description:
      "Play free unblocked idle games at school — clickers, simulators and incremental titles that keep running in your browser, with no download or sign-in.",
    tags: ["idle", "clicker", "incremental", "upgrade", "simulation", "farming"],
    names: ["idle", "clicker", "tycoon"],
    play: "Click to earn, buy the next upgrade, and let the counter run while you do something else.",
    intro: [
      "Idle games keep working while you look away: clickers, incremental upgrades, simulators and farming loops where the numbers grow on their own. That makes them the most interruption-friendly shelf in the catalog — close the tab, come back, and the progress is where the game left it. A mouse click is usually all the input needed, so any laptop or Chromebook works.",
      "The pure clickers are the simplest, while the tycoon and management titles add a little planning on top. Because progress saves locally, these are also the games that survive a lesson ending mid-round. If you want the same loop with a goal, the strategy shelf is the next step up.",
    ],
  },
];

/** The genre with this slug, or null. */
export function genreBySlug(slug) {
  const key = String(slug ?? "").toLowerCase();
  return GENRES.find((genre) => genre.slug === key) ?? null;
}

/** Absolute, canonical URL for a genre hub page. */
export function genrePath(slug) {
  return `/genre/${encodeURIComponent(String(slug))}`;
}

export function genreUrl(slug) {
  return `${SITE_URL}${genrePath(slug)}`;
}

/** The genre slug a /genre/<slug> address points at, if it is a real one. */
export function parseGenreSlug(pathname) {
  const match = /^\/genre\/([a-z0-9-]+)\/?$/.exec(String(pathname || ""));
  if (!match) return null;
  return genreBySlug(match[1])?.slug ?? null;
}

/** True when a game belongs on that genre's page (and under ?c=<slug>). */
export function matchesGenre(game, slug) {
  const genre = genreBySlug(slug);
  if (!genre || !game) return false;
  const tags = (Array.isArray(game.tags) ? game.tags : []).map((tag) =>
    String(tag).toLowerCase(),
  );
  if (tags.some((tag) => genre.tags.includes(tag))) return true;
  const name = String(game.name ?? "").toLowerCase();
  return genre.names.some((hint) => name.includes(hint));
}

/** The genre a game is filed under: its first tagged genre, else its first match. */
export function gameGenre(game) {
  if (!game) return null;
  const tags = (Array.isArray(game.tags) ? game.tags : []).map((tag) =>
    String(tag).toLowerCase(),
  );
  for (const tag of tags) {
    const genre = GENRES.find((entry) => entry.tags.includes(tag));
    if (genre && matchesGenre(game, genre.slug)) return genre;
  }
  return GENRES.find((genre) => matchesGenre(game, genre.slug)) ?? null;
}

/** Games on a genre page: indexable, featured first, then catalog order. */
export function genreGames(games, slug, limit = 36) {
  const pool = indexableGames(games).filter((game) => matchesGenre(game, slug));
  const picks = pool.filter((game) => game.featured);
  for (const game of pool) if (!game.featured) picks.push(game);
  return picks.slice(0, limit);
}

/** The number of indexable games in a genre. */
export function genreCount(games, slug) {
  return indexableGames(games).filter((game) => matchesGenre(game, slug)).length;
}

// --------------------------------------------------------------------------
// Catalog helpers
// --------------------------------------------------------------------------

/** A page count such as "1,500+" from the number of indexable games. */
export function gameCountLabel(total) {
  if (!Number.isFinite(total) || total <= 0) return "1,500+";
  // A catalog under 100 games would otherwise round down to "0+".
  if (total < 100) return String(total);
  return `${(Math.floor(total / 100) * 100).toLocaleString("en-US")}+`;
}

/** Entries that get a landing page and a sitemap entry. */
export function indexableGames(catalog) {
  if (!Array.isArray(catalog)) return [];
  return catalog.filter((game) => {
    if (!game || typeof game.id !== "string" || !game.id) return false;
    if (game.disabled) return false;
    if (typeof game.url !== "string" || !game.url) return false;
    const tags = Array.isArray(game.tags) ? game.tags : [];
    // The network's own chat, video, AI and streaming links are not games.
    if (tags.includes("Tools")) return false;
    if (tags.includes("Movies") || tags.includes("Streaming")) return false;
    return true;
  });
}

/** Picks the games the site links to from its crawlable "popular" block. */
export function pickPopular(games, ids = [], limit = POPULAR_LIMIT) {
  const byId = new Map((games || []).map((game) => [game.id, game]));
  const picks = [];
  const seen = new Set();
  for (const id of ids) {
    const game = byId.get(id);
    if (!game || seen.has(game.id)) continue;
    seen.add(game.id);
    picks.push(game);
    if (picks.length >= limit) return picks;
  }
  for (const game of games || []) {
    if (picks.length >= limit) break;
    if (seen.has(game.id)) continue;
    seen.add(game.id);
    picks.push(game);
  }
  return picks;
}

/** Six same-genre games (falling back to catalog order) for a game page. */
export function selectRelated(games, game, count = 6) {
  const pool = (games || []).filter(
    (entry) => entry && entry.id !== game?.id && !entry.disabled && entry.url,
  );
  const tags = Array.isArray(game?.tags) ? game.tags : [];
  const sameGenre = tags.length
    ? pool.filter((entry) => Array.isArray(entry.tags) && entry.tags.includes(tags[0]))
    : [];
  const picks = [];
  const seen = new Set();
  for (const entry of [...sameGenre, ...pool]) {
    if (picks.length >= count) break;
    if (seen.has(entry.id)) continue;
    seen.add(entry.id);
    picks.push(entry);
  }
  return picks;
}

/** True when a path is a game landing page, and returns its id. */
export function parseGameId(pathname) {
  const match = /^\/game\/([A-Za-z0-9._~-]+)\/?$/.exec(String(pathname || ""));
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return null;
  }
}

function metaTag(attribute, key, content) {
  return `<meta ${attribute}="${key}" content="${escapeHtml(content)}">`;
}

function linkTag(rel, href, extra = "") {
  return `<link rel="${rel}" href="${escapeHtml(href)}"${extra}>`;
}

function jsonLdScript(id, schema) {
  const json = JSON.stringify(schema).replace(/</g, "\\u003c");
  return `<script type="application/ld+json" id="${id}">${json}</script>`;
}

/** Replaces everything between two marker comments, keeping the markers. */
export function replaceMarked(html, startMarker, endMarker, replacement) {
  const start = html.indexOf(startMarker);
  if (start === -1) return null;
  const end = html.indexOf(endMarker, start + startMarker.length);
  if (end === -1) return null;
  return (
    html.slice(0, start + startMarker.length) +
    "\n" +
    replacement +
    "\n" +
    html.slice(end)
  );
}

/** Assembles the full head block for a page. */
function renderHead({
  title,
  description,
  keywords,
  canonical,
  ogType = "website",
  image = OG_IMAGE,
  imageAlt,
  jsonLdId,
  jsonLd,
}) {
  const lines = [
    `<title>${escapeHtml(title)}</title>`,
    metaTag("name", "description", description),
  ];
  if (keywords) lines.push(metaTag("name", "keywords", keywords));
  lines.push(
    metaTag("name", "robots", ROBOTS_INDEX),
    metaTag("name", "googlebot", ROBOTS_INDEX),
    metaTag("name", "bingbot", ROBOTS_INDEX),
    linkTag("canonical", canonical),
    metaTag("property", "og:type", ogType),
    metaTag("property", "og:site_name", SITE_NAME),
    metaTag("property", "og:title", title),
    metaTag("property", "og:description", description),
    metaTag("property", "og:url", canonical),
    metaTag("property", "og:image", image),
    metaTag("property", "og:image:width", String(OG_IMAGE_WIDTH)),
    metaTag("property", "og:image:height", String(OG_IMAGE_HEIGHT)),
    metaTag(
      "property",
      "og:image:alt",
      imageAlt || `${SITE_NAME} — unblocked games at school`,
    ),
    metaTag("property", "og:locale", "en_US"),
    metaTag("name", "twitter:card", "summary_large_image"),
    metaTag("name", "twitter:title", title),
    metaTag("name", "twitter:description", description),
    metaTag("name", "twitter:image", image),
    metaTag(
      "name",
      "twitter:image:alt",
      imageAlt || `${SITE_NAME} — unblocked games at school`,
    ),
  );
  // The site graph never changes between routes; the page graph does. Keeping
  // them in separate scripts lets the client swap one without the other.
  lines.push(jsonLdScript("seo-site-jsonld", renderSiteJsonLd()));
  if (jsonLd) lines.push(jsonLdScript(jsonLdId, jsonLd));
  return lines.join("\n    ");
}

/** Site-level structured data: who publishes the hub and how to search it. */
function siteGraph() {
  return {
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: `${SITE_URL}/`,
    name: SITE_NAME,
    alternateName: [SITE_ALTERNATE_NAME, "Unblocked Games at School"],
    description: HOME_DESCRIPTION,
    inLanguage: "en",
    publisher: { "@id": `${SITE_URL}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

function organizationNode() {
  return {
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    alternateName: [SITE_ALTERNATE_NAME, "Math Class Games"],
    url: `${SITE_URL}/`,
    logo: { "@type": "ImageObject", url: SITE_LOGO, width: 512, height: 512 },
  };
}

function listItem(position, game) {
  return {
    "@type": "ListItem",
    position,
    name: cleanText(game.name),
    url: gameUrl(game.id),
  };
}

/** Site-level structured data, present on every page. */
export function renderSiteJsonLd() {
  return { "@context": "https://schema.org", "@graph": [siteGraph(), organizationNode()] };
}

/** Structured data for the catalog home page. */
export function renderHomeJsonLd({ popular = [], faq = [] } = {}) {
  const graph = [
    {
      "@type": "CollectionPage",
      "@id": `${SITE_URL}/#webpage`,
      url: `${SITE_URL}/`,
      name: "Unblocked Games at School",
      description: HOME_DESCRIPTION,
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: { "@type": "Thing", name: "Unblocked browser games for school breaks" },
      inLanguage: "en",
      primaryImageOfPage: {
        "@type": "ImageObject",
        url: OG_IMAGE,
        width: OG_IMAGE_WIDTH,
        height: OG_IMAGE_HEIGHT,
      },
    },
  ];
  if (popular.length) {
    graph.push({
      "@type": "ItemList",
      name: "Popular unblocked games",
      numberOfItems: popular.length,
      itemListOrder: "https://schema.org/ItemListOrderDescending",
      itemListElement: popular.map((game, index) => listItem(index + 1, game)),
    });
  }
  if (faq.length) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${SITE_URL}/#faq`,
      mainEntity: faq.map((entry) => ({
        "@type": "Question",
        name: cleanText(entry.q),
        acceptedAnswer: { "@type": "Answer", text: cleanText(entry.a) },
      })),
    });
  }
  return { "@context": "https://schema.org", "@graph": graph };
}

/** Structured data for one genre hub page. */
export function renderGenreJsonLd(genre, games = []) {
  const slug = typeof genre === "string" ? genre : genre?.slug;
  const entry = genreBySlug(slug);
  if (!entry) return null;
  const listed = Array.isArray(games) ? games.slice(0, 36) : [];
  const url = genreUrl(entry.slug);
  const graph = [
    {
      "@type": "CollectionPage",
      "@id": `${url}#webpage`,
      url,
      name: `Unblocked ${entry.label} Games`,
      description: genreDescription(entry),
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: {
        "@type": "Thing",
        name: `Unblocked ${entry.label.toLowerCase()} browser games for school`,
      },
      inLanguage: "en",
      primaryImageOfPage: {
        "@type": "ImageObject",
        url: OG_IMAGE,
        width: OG_IMAGE_WIDTH,
        height: OG_IMAGE_HEIGHT,
      },
    },
  ];
  if (listed.length) {
    graph.push({
      "@type": "ItemList",
      name: `Top ${entry.label.toLowerCase()} games`,
      numberOfItems: listed.length,
      itemListOrder: "https://schema.org/ItemListOrderDescending",
      itemListElement: listed.map((game, index) => listItem(index + 1, game)),
    });
  }
  return { "@context": "https://schema.org", "@graph": graph };
}

/** Structured data for one game landing page, with its genre breadcrumb. */
export function renderGameJsonLd(game) {
  const name = cleanText(game.name);
  const image = coverUrl(game.id);
  const genre = gameGenre(game);
  // The site nodes live in their own script on every page (renderSiteJsonLd),
  // so the @id references below always resolve.
  const breadcrumb = [
    { "@type": "ListItem", position: 1, name: "Unblocked games", item: `${SITE_URL}/` },
  ];
  if (genre) {
    breadcrumb.push({
      "@type": "ListItem",
      position: 2,
      name: `${genre.label} games`,
      item: genreUrl(genre.slug),
    });
  }
  breadcrumb.push({
    "@type": "ListItem",
    position: breadcrumb.length + 1,
    name,
    item: gameUrl(game.id),
  });
  const graph = [
    {
      "@type": "VideoGame",
      "@id": `${gameUrl(game.id)}#game`,
      name,
      url: gameUrl(game.id),
      description: gameDescription(game, 300),
      // Covers are whatever size the publisher supplied, so the dimensions
      // are omitted and left to the consumer to read from the image.
      image: { "@type": "ImageObject", url: image },
      applicationCategory: "GameApplication",
      applicationSubCategory: Array.isArray(game.tags) ? game.tags.slice(0, 3).join(", ") : undefined,
      operatingSystem: "Any modern browser",
      gamePlatform: "Web browser",
      inLanguage: "en",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD", availability: "https://schema.org/InStock" },
      publisher: { "@id": `${SITE_URL}/#organization` },
      isPartOf: { "@id": `${SITE_URL}/#website` },
      genre: genre ? `${genre.label} games` : undefined,
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${gameUrl(game.id)}#breadcrumb`,
      itemListElement: breadcrumb,
    },
  ];
  return { "@context": "https://schema.org", "@graph": graph };
}

function prerenderStyle() {
  return `<style>
      #seo-prerender{position:fixed;inset:0;z-index:998;overflow-y:auto;background:#111112;color:#f4f4f5;font-family:'Allo',-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;line-height:1.6}
      #seo-prerender .seo-page{max-width:52rem;margin:0 auto;padding:2rem 1.25rem 4rem}
      #seo-prerender h1{font-size:clamp(1.6rem,4vw,2.2rem);line-height:1.15;margin:.35rem 0 1rem;letter-spacing:-.02em}
      #seo-prerender h2{font-size:1.05rem;margin:2rem 0 .55rem}
      #seo-prerender h3{font-size:.95rem;margin:1.2rem 0 .35rem}
      #seo-prerender p,#seo-prerender li{color:#c9c9cf;font-size:.95rem;margin:.5rem 0}
      #seo-prerender a{color:#fbbf24;text-decoration:underline;text-underline-offset:2px}
      #seo-prerender .seo-eyebrow{font-size:.72rem;letter-spacing:.14em;text-transform:uppercase;color:#a1a1aa;margin:0}
      #seo-prerender .seo-crumb{font-size:.8rem;color:#a1a1aa;margin:.2rem 0 .6rem}
      #seo-prerender ul{list-style:none;padding:0;display:flex;flex-wrap:wrap;gap:.35rem 1rem;margin:.25rem 0 0}
      #seo-prerender details{border-top:1px solid rgba(255,255,255,.08);padding:.7rem 0}
      #seo-prerender summary{cursor:pointer;color:#f4f4f5;font-weight:600;font-size:.95rem}
      #seo-prerender .seo-play{display:inline-block;margin:.5rem 0;padding:.55rem 1.1rem;border-radius:999px;background:#fff;color:#09090b;font-weight:600;text-decoration:none}
      @media (prefers-reduced-motion:reduce){#seo-prerender *{scroll-behavior:auto}}
    </style>`;
}

function prerenderShell(inner) {
  return `<div id="seo-prerender">
    ${prerenderStyle()}
    <div class="seo-page">${inner}</div>
  </div>`;
}

function gameLinkList(games) {
  return games
    .map(
      (game) =>
        `<li><a href="${escapeHtml(gamePath(game.id))}">${escapeHtml(cleanText(game.name))}</a></li>`,
    )
    .join("\n        ");
}

/** The crawlable version of the home page, served in the initial HTML. */
export function renderHomePrerender({ content, popular = [], total = 0 }) {
  const intro = Array.isArray(content?.intro) ? content.intro : [];
  const faq = Array.isArray(content?.faq) ? content.faq : [];
  const count = gameCountLabel(total);
  const inner = `        <p class="seo-eyebrow">${escapeHtml(cleanText(content?.eyebrow || "Unblocked games, free in your browser"))}</p>
        <h1>${escapeHtml(cleanText(content?.heading || "Unblocked Games at School"))}</h1>
${intro.map((paragraph) => `        <p>${escapeHtml(cleanText(paragraph).replace(/1,500\+/g, count))}</p>`).join("\n")}
        <nav aria-label="Browse unblocked games by genre">
          <h2>Browse unblocked games by genre</h2>
          <ul>
            <li><a href="/">All ${escapeHtml(count)} games</a></li>
${GENRES.map(
  (genre) =>
    `            <li><a href="${genrePath(genre.slug)}">${escapeHtml(genre.label)} games</a></li>`,
).join("\n")}
          </ul>
        </nav>
        <section aria-labelledby="seo-popular-heading">
          <h2 id="seo-popular-heading">Popular unblocked games</h2>
          <ul>
        ${gameLinkList(popular)}
          </ul>
        </section>
        <section aria-labelledby="seo-faq-heading">
          <h2 id="seo-faq-heading">Unblocked games: frequently asked questions</h2>
${faq
  .map(
    (entry) =>
      `          <details><summary>${escapeHtml(cleanText(entry.q))}</summary><p>${escapeHtml(cleanText(entry.a))}</p></details>`,
  )
  .join("\n")}
        </section>`;
  return prerenderShell(inner);
}

/** The crawlable version of a genre hub page, served in the initial HTML. */
export function renderGenrePrerender(genre, games = []) {
  const slug = typeof genre === "string" ? genre : genre?.slug;
  const entry = genreBySlug(slug);
  if (!entry) return "";
  const listed = genreGames(games, entry.slug, 36);
  const count = genreCount(games, entry.slug);
  const siblings = GENRES.filter((other) => other.slug !== entry.slug);
  const inner = `        <p class="seo-crumb"><a href="/">Unblocked games</a> › ${escapeHtml(entry.label)}</p>
        <p class="seo-eyebrow">Unblocked games by genre</p>
        <h1>Unblocked ${escapeHtml(entry.label)} Games</h1>
${entry.intro.map((paragraph) => `        <p>${escapeHtml(cleanText(paragraph))}</p>`).join("\n")}
        <section aria-labelledby="seo-genre-games-heading">
          <h2 id="seo-genre-games-heading">Top ${escapeHtml(entry.label.toLowerCase())} games</h2>
          <p>${escapeHtml(count ? `${count} ${entry.label.toLowerCase()} games are listed in this catalog.` : "")}</p>
          <ul>
        ${gameLinkList(listed)}
          </ul>
        </section>
        <nav aria-label="Other game genres">
          <h2>Other unblocked game genres</h2>
          <ul>
            <li><a href="/">All unblocked games</a></li>
${siblings
  .map(
    (other) =>
      `            <li><a href="${genrePath(other.slug)}">${escapeHtml(other.label)} games</a></li>`,
  )
  .join("\n")}
          </ul>
        </nav>`;
  return prerenderShell(inner);
}

// The device line on a game page follows the catalog's own mobile flag, so the
// page never promises a control scheme the game does not have.
function deviceNote(game) {
  if (game?.mobile === true) {
    return "It is marked as touch-friendly, so it plays on a phone or tablet as well as on a Chromebook or laptop with a keyboard.";
  }
  if (game?.mobile === false) {
    return "It is built for a keyboard and mouse, so a school laptop or Chromebook is the better fit than a phone.";
  }
  return "It runs in the browser on a Chromebook or classroom laptop; on a phone, check the controls before you start.";
}

// The prerendered Play link stays on this site: a game build hosted here links
// straight to it, and a third-party build links to its own landing page, which
// opens the game in the launcher.
function playPath(game) {
  const url = String(game?.url ?? "");
  if (url.startsWith("/") && !url.startsWith("/api/") && !url.startsWith("//")) return url;
  return gamePath(game.id);
}

/** Words a reader actually sees: tags, entities and whitespace removed. */
export function visibleWords(html) {
  return String(html ?? "")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&[a-z][a-z0-9]*;|&#\d+;/gi, " ")
    .split(/\s+/)
    .filter(Boolean).length;
}

/** The crawlable version of a game page, served in the initial HTML. */
export function renderGamePrerender(game, related = []) {
  const name = cleanText(game.name);
  const genre = gameGenre(game);
  const tags = (Array.isArray(game.tags) ? game.tags : [])
    .slice(0, 3)
    .map((tag) => escapeHtml(cleanText(tag)))
    .join(" · ");
  const playUrl = `${SITE_URL}${playPath(game)}`;
  const genreLabel = genre ? genre.label : "";
  const genreLink = genre
    ? `<a href="${genrePath(genre.slug)}">${escapeHtml(genreLabel.toLowerCase())} games</a>`
    : `<a href="/">unblocked games</a>`;
  const crumb = genre
    ? `<p class="seo-crumb"><a href="/">Unblocked games</a> › <a href="${genrePath(genre.slug)}">${escapeHtml(genreLabel)}</a> › ${escapeHtml(name)}</p>`
    : `<p class="seo-crumb"><a href="/">Unblocked games</a> › ${escapeHtml(name)}</p>`;
  const relatedHeading = genre
    ? `More ${escapeHtml(genreLabel.toLowerCase())} games`
    : `More unblocked games`;

  // Long names, long catalog copy and long related titles would otherwise push
  // a page past 200 words, while a short one can fall under 150. The sections
  // are sized against the real word count, and every visitor sees the result.
  const build = (relatedLimit, summaryLength, closing) => {
    const summary = trimText(game.description, summaryLength);
    const inner = `        ${crumb}
        <p class="seo-eyebrow">Unblocked game · ${escapeHtml(genreLabel || "Free in your browser")}</p>
        <h1>${escapeHtml(name)}</h1>
        <p>Play ${escapeHtml(name)} unblocked in your browser — a free ${escapeHtml((genreLabel || "browser").toLowerCase())} game on ${escapeHtml(SITE_NAME)}, with no download and no account.</p>
        <p>${escapeHtml(summary)}</p>
        <p>${escapeHtml(name)} is listed with the ${genreLink}, tagged ${tags || "in the catalog"}. It opens in the page you are on, so a school laptop or Chromebook has nothing to install.</p>
        <p><a class="seo-play" href="${escapeHtml(playUrl)}">Play ${escapeHtml(name)}</a></p>
        <h2>Playing at school</h2>
        <p>${escapeHtml(deviceNote(game))}</p>
        <p>${escapeHtml(genre ? genre.play : "")} Give it a moment on a slow school connection, then come back through the search box; favourites and recently played games stay on this device.${escapeHtml(closing)}</p>
        <section aria-labelledby="seo-related-heading">
          <h2 id="seo-related-heading">${relatedHeading}</h2>
          <ul>
        ${gameLinkList(related.slice(0, relatedLimit))}
          </ul>
        </section>`;
    return prerenderShell(inner);
  };

  const candidates = [
    build(6, 160, ""),
    build(5, 160, ""),
    build(4, 160, ""),
    build(6, 200, ""),
    build(4, 200, ""),
    build(3, 140, ""),
    build(2, 100, ""),
    build(6, 220, " Nothing needs an account or a sign-in."),
    build(5, 220, " Nothing needs an account or a sign-in."),
    build(4, 220, " Nothing needs an account or a sign-in."),
  ];
  let best = candidates[0];
  let bestScore = Infinity;
  for (const candidate of candidates) {
    const words = visibleWords(candidate);
    const score = words < 150 ? 150 - words : words > 200 ? words - 200 : 0;
    if (score < bestScore) {
      best = candidate;
      bestScore = score;
    }
  }
  return best;
}

/** Page title for a game: the name, then as much of the target phrase as fits. */
export function gameTitle(game) {
  const name = cleanText(game?.name);
  const variants = [
    `${name} – Play Unblocked Games Online | ${SITE_NAME}`,
    `${name} – Play Unblocked Online | ${SITE_NAME}`,
    `${name} – Unblocked Games | ${SITE_NAME}`,
    `${name} | ${SITE_NAME}`,
  ];
  for (const title of variants) if (title.length <= TITLE_MAX) return title;
  return trimText(name, TITLE_MAX);
}

/** Long, unique meta description for a game page (at most DESCRIPTION_MAX). */
export function gameDescription(game, max = DESCRIPTION_MAX) {
  const name = cleanText(game?.name);
  const description = cleanText(game?.description);
  const genre = gameGenre(game);
  const kind = genre ? ` A free ${genre.label.toLowerCase()} game.` : " A free browser game.";
  return trimText(`Play ${name} unblocked in your browser.${kind} ${description}`, max);
}

/** Page title for a genre hub: the target phrase, then the brand. */
export function genreTitle(genre) {
  const slug = typeof genre === "string" ? genre : genre?.slug;
  const entry = genreBySlug(slug);
  if (!entry) return HOME_TITLE;
  const variants = [
    `Unblocked ${entry.label} Games – Play Free Online at School | ${SITE_NAME}`,
    `Unblocked ${entry.label} Games – Play Online | ${SITE_NAME}`,
    `Unblocked ${entry.label} Games | ${SITE_NAME}`,
  ];
  for (const title of variants) if (title.length <= TITLE_MAX) return title;
  return trimText(`Unblocked ${entry.label} Games | ${SITE_NAME}`, TITLE_MAX);
}

/** Meta description for a genre hub (at most DESCRIPTION_MAX). */
export function genreDescription(genre) {
  const slug = typeof genre === "string" ? genre : genre?.slug;
  const entry = genreBySlug(slug);
  if (!entry) return HOME_DESCRIPTION;
  return trimText(entry.description, DESCRIPTION_MAX);
}

/** Full head block for the catalog home page. */
export function renderHomeHead({ popular = [], faq = [] } = {}) {
  return renderHead({
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    keywords: HOME_KEYWORDS,
    canonical: `${SITE_URL}/`,
    imageAlt: `${SITE_NAME} — free unblocked games at school`,
    jsonLdId: "seo-page-jsonld",
    jsonLd: renderHomeJsonLd({ popular, faq }),
  });
}

/** Full head block for a genre hub page. */
export function renderGenreHead(genre, games = []) {
  const slug = typeof genre === "string" ? genre : genre?.slug;
  const entry = genreBySlug(slug);
  if (!entry) return "";
  const listed = genreGames(games, entry.slug, 36);
  return renderHead({
    title: genreTitle(entry),
    description: genreDescription(entry),
    keywords: [
      `${entry.label} games`,
      `unblocked ${entry.label.toLowerCase()} games`,
      `${entry.label.toLowerCase()} games at school`,
      "unblocked games",
      "free browser games",
    ].join(", "),
    canonical: genreUrl(entry.slug),
    imageAlt: `Unblocked ${entry.label} games at school on ${SITE_NAME}`,
    jsonLdId: "seo-page-jsonld",
    jsonLd: renderGenreJsonLd(entry, listed),
  });
}

/** Full head block for one game landing page. */
export function renderGameHead(game) {
  const name = cleanText(game.name);
  const tags = (Array.isArray(game.tags) ? game.tags : []).map(cleanText).filter(Boolean);
  return renderHead({
    title: gameTitle(game),
    description: gameDescription(game),
    keywords: [name, `${name} unblocked`, `play ${name} online`, ...tags.slice(0, 5)]
      .join(", ")
      .toLowerCase(),
    canonical: gameUrl(game.id),
    // The game's own cover is a better share card (and image-search signal)
    // than the site-wide banner; a game without one keeps the banner.
    image: game.cover ? coverUrl(game.id) : OG_IMAGE,
    imageAlt: `${name} — play unblocked on ${SITE_NAME}`,
    jsonLdId: "seo-page-jsonld",
    jsonLd: renderGameJsonLd(game),
  });
}

/** Swaps the SEO head block and the crawlable body block in a document. */
export function applySeoDocument(html, { head, prerender }) {
  let output = replaceMarked(html, HEAD_START, HEAD_END, head);
  if (output === null) {
    output = html
      .replace(/<title[^>]*>[\s\S]*?<\/title>/i, "")
      .replace(/<\/head>/i, `${head}\n</head>`);
  }
  const withBody = replaceMarked(output, PRERENDER_START, PRERENDER_END, prerender);
  if (withBody !== null) return withBody;
  return output.replace(/(<div id="root"[^>]*>)/i, `$1\n${prerender}\n`);
}

/** Applies a game's SEO head, structured data and crawlable body to index.html. */
export function renderGameDocument(html, game, related = []) {
  return applySeoDocument(html, {
    head: renderGameHead(game),
    prerender: renderGamePrerender(game, related),
  });
}

/** Applies a genre hub's SEO head, structured data and body to index.html. */
export function renderGenreDocument(html, genre, games = []) {
  const slug = typeof genre === "string" ? genre : genre?.slug;
  const entry = genreBySlug(slug);
  if (!entry) return null;
  return applySeoDocument(html, {
    head: renderGenreHead(entry, games),
    prerender: renderGenrePrerender(entry, games),
  });
}

/** Applies the catalog SEO to index.html at build time. */
export function renderHomeDocument(html, { content, popular = [], total = 0 }) {
  return applySeoDocument(html, {
    head: renderHomeHead({ popular, faq: content?.faq || [] }),
    prerender: renderHomePrerender({ content, popular, total }),
  });
}

/** Meta tags for a self-hosted game build under /games/*.html. */
export function renderStaticGameMeta(game) {
  const name = cleanText(game.name);
  const description = gameDescription(game);
  // The raw build is the playable shell, not the page that should rank. Its
  // canonical is the game's landing page, so the two URLs never compete.
  const canonical = gameUrl(game.id);
  const title = gameTitle(game);
  const image = game.cover ? coverUrl(game.id) : OG_IMAGE;
  return [
    metaTag("name", "description", description),
    metaTag("name", "robots", ROBOTS_INDEX),
    linkTag("canonical", canonical),
    metaTag("property", "og:type", "website"),
    metaTag("property", "og:site_name", SITE_NAME),
    metaTag("property", "og:title", title),
    metaTag("property", "og:description", description),
    metaTag("property", "og:url", canonical),
    metaTag("property", "og:image", image),
    metaTag("name", "twitter:card", "summary_large_image"),
    metaTag("name", "twitter:title", title),
    metaTag("name", "twitter:description", description),
    metaTag("name", "twitter:image", image),
  ].join("\n    ");
}

export { linkTag, metaTag };

/** XML sitemap from prepared entries. */
export function renderSitemap(entries, lastmod) {
  // A cover image is how a game page gets found in image search, so it is
  // advertised next to the page itself instead of only in its JSON-LD.
  const hasImages = entries.some((entry) => entry.image);
  const rows = entries
    .map((entry) => {
      // An entry can carry its own date because the home page, the genre hubs
      // and the game pages change from different inputs.
      const stamp = entry.lastmod || lastmod;
      const image = entry.image
        ? `\n    <image:image>\n      <image:loc>${escapeXml(entry.image)}</image:loc>${
            entry.imageTitle
              ? `\n      <image:title>${escapeXml(entry.imageTitle)}</image:title>`
              : ""
          }\n    </image:image>`
        : "";
      return `  <url>
    <loc>${escapeXml(entry.loc)}</loc>
${stamp ? `    <lastmod>${escapeXml(stamp)}</lastmod>\n` : ""}    <changefreq>${entry.changefreq || "weekly"}</changefreq>
    <priority>${entry.priority || "0.6"}</priority>${image}
  </url>`;
    })
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"${
    hasImages ? '\n        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"' : ""
  }>
${rows}
</urlset>
`;
}

/** llms.txt: a short, factual map of the site for AI answer engines. */
export function renderLlmsTxt({ content, popular = [], total = 0 }) {
  const count = gameCountLabel(total);
  const faq = Array.isArray(content?.faq) ? content.faq : [];
  const lines = [
    `# ${SITE_NAME} — Unblocked Games at School`,
    "",
    `> ${SITE_NAME} is a free browser game hub with ${count} unblocked-style games for school breaks: arcade, puzzle, driving, multiplayer and classroom favourites such as Slope, BitLife and Retro Bowl. Every game opens in the browser with no downloads, no accounts and no installs.`,
    "",
    `Canonical site: ${SITE_URL}/`,
    "",
    "## Main pages",
    "",
    `- [Unblocked games at school](${SITE_URL}/): the full catalog, searchable and filterable by genre.`,
    `- [Sitemap](${SITE_URL}/sitemap.xml): the home page, every genre page and every indexable game page.`,
    `- [Catalog JSON](${SITE_URL}/catalog.json): machine-readable list of every game (id, name, description, tags, url).`,
    "",
    "## Browse by genre",
    "",
    ...GENRES.map(
      (genre) => `- [${genre.label} games](${genreUrl(genre.slug)}): ${cleanText(genre.note)}`,
    ),
    "",
    "## Popular games",
    "",
    ...popular.slice(0, 24).map(
      (game) =>
        `- [${cleanText(game.name)}](${gameUrl(game.id)}): ${trimText(game.description, 150)}`,
    ),
    "",
    "## Questions people ask",
    "",
    ...faq.map((entry) => `- ${cleanText(entry.q)} ${cleanText(entry.a)}`),
    "",
    "## Notes",
    "",
    "- Game pages are at /game/<game-id> and embed the game in the browser.",
    "- Genre pages are at /genre/<slug> and list that genre's games.",
    "- Self-hosted game builds are at /games/<name>.html and /0.5.0/ for PolyTrack.",
    "- The site is free and ad-supported; there is no sign-in and no app install.",
    "- Games from third-party publishers are loaded through this site's own proxy routes.",
    "",
  ];
  return lines.join("\n");
}
