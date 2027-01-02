// Shared SEO rendering.
//
// The static build (scripts/build-seo.mjs) and the Cloudflare Worker
// (worker.js) both use these functions, so a page has the same head tags,
// structured data and crawlable text whether it was prerendered at build time
// or injected when a game page is requested.
//
// Everything here is pure: no DOM, no filesystem and no network, so it can run
// in Workers, in Node and in the test runner.

import { POPULAR_DESCRIPTIONS } from "./popularDescriptions.mjs";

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

export const HOME_TITLE = "Play Fun Math Puzzle Games to Boost Your Knowledge";
export const HOME_DESCRIPTION =
  "Play fun math puzzle games to boost your knowledge. Solve number puzzles, logic challenges and brain teasers in your browser. Free, with no downloads.";
export const HOME_KEYWORDS =
  "fun math puzzle games, math puzzle games, math games, brain teaser games, logic puzzle games, number puzzle games, educational games, knowledge games, free browser games";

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
      "Play fun action games to boost your knowledge — fast rounds of shooting, fighting and dodging, free in your browser with no download or sign-in.",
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
      "Play fun puzzle games to boost your knowledge — logic, brain teasers and block puzzlers, free in your browser with no download or sign-in.",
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
      "Play fun arcade games to boost your knowledge — one-more-go classics and endless runners, free in your browser with no download or sign-in.",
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
      "Play fun driving games to boost your knowledge — racing, drifting, parking and stunt tracks, free in your browser with no download or sign-in.",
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
      "Play fun multiplayer games to boost your knowledge — two-player and online matches, free in your browser with no download or sign-in.",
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
      "Play fun shooting games to boost your knowledge — arena shooters, sniper rounds and tank battles, free in your browser with no download or sign-in.",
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
      "Play fun sports games to boost your knowledge — football, basketball, soccer and pool, free in your browser with no download or sign-in.",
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
      "Play fun platformer games to boost your knowledge — jumping, running and precision levels, free in your browser with no download or sign-in.",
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
      "Play fun adventure games to boost your knowledge — story quests, escape rooms and survival rounds, free in your browser with no download or sign-in.",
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
      "Play fun casual games to boost your knowledge — relaxed pick-up-and-play titles, free in your browser with no download or sign-in.",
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
      "Play fun strategy games to boost your knowledge — tower defence, tactics and management titles, free in your browser with no download or sign-in.",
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
      "Play fun idle games to boost your knowledge — clickers, simulators and incremental titles, free in your browser with no download or sign-in.",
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
  // A tag that names a genre outright files the game there first, so a game
  // tagged "Strategy" is not pulled into another shelf that also lists that
  // tag (the puzzle shelf accepts strategy games too).
  for (const tag of tags) {
    const exact = GENRES.find(
      (entry) => entry.slug === tag || entry.label.toLowerCase() === tag,
    );
    if (exact && matchesGenre(game, exact.slug)) return exact;
  }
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
// Info pages
//
// About, privacy, device and comparison pages are real static documents at
// /about, /privacy, /compatibility and /alternatives. scripts/build-seo.mjs
// writes each one as <slug>/index.html, so every host serves them without a
// rewrite, and a crawler reads the whole page without running JavaScript.
//
// The copy is deliberately plain: what the code actually does, what the site
// does not do, and where another site is a better fit. Nothing here invents a
// user count, a testimonial or a team member.
// --------------------------------------------------------------------------

export const INFO_PAGES = [
  {
    slug: "about",
    label: "About",
    schemaType: "AboutPage",
    title: "About mathclass.uk – Fun Math Puzzle Games",
    description:
      "Who runs mathclass.uk, how the games are chosen, how the site is paid for and how to reach us. A free browser puzzle hub for school breaks.",
    eyebrow: "Independent · free · optional account",
    h1: "About mathclass.uk",
    lede: "mathclass.uk is a free browser game hub. This page says who makes it, how the catalog is built, and how the site pays for itself.",
    updated: "2 January 2027",
    updatedIso: "2027-01-02",
    intro: [
      "Every game opens in the page you are already on. You can play as a guest without an account, and you do not install anything on a Chromebook or a shared laptop.",
      "The site is built for the short break between lessons: search a name, open a genre, or hit shuffle and play for a few minutes.",
    ],
    sections: [
      {
        heading: "Why the site is called mathclass.uk",
        paragraphs: [
          "The name is about the time, not the subject. It is the class you get a break from.",
          "The catalog is games, not maths lessons. If you do want number and logic games, the puzzle shelf has 2048, brain teasers, escape rooms and tower defence.",
          "The name can look confusing in a search result, so every page title and description says what the site is: fun math puzzle and brain games in the browser.",
        ],
      },
      {
        heading: "Who runs it",
        paragraphs: [
          "mathclass.uk is an independent project. It is not a school, a college or a game company.",
          "The games come from publishers that let sites embed them, from public game feeds, and from builds that are hosted here. Minecraft, Roblox, BitLife, Retro Bowl and the other titles belong to their own owners. This site is not affiliated with them.",
          "The site has no public staff directory. Reports and questions reach the maintainer through the report form.",
        ],
      },
      {
        heading: "How games are chosen",
        paragraphs: [
          "Each entry has a name, a short description and tags. The tags put a game on a genre page, such as action, puzzle or driving.",
          "Games carry a verified mark when they have been checked in a browser. A game that stops working can be reported from the catalog or from its own page, and the report is stored with the game name and the device.",
        ],
      },
      {
        heading: "How the site is paid for",
        paragraphs: [
          "The site is free and ad-funded. Ads pay for the servers, the game hosting and the domain.",
          "There are no purchases and no paywalls. A free, optional account can save your progress in the popular games. Some game builds include ad code and can fail to start when a blocker hides it, so turn the blocker off for this site if a game stays on its loading screen.",
          "The <a href=\"/privacy\">privacy and ads policy</a> lists what the ad networks and the analytics can see.",
        ],
      },
      {
        heading: "Keeping the site usable at school",
        paragraphs: [
          "The hub is one catalog with search and genre filters. Favourites and recently played games stay on the device, so the same game is one tap away next time.",
          "The site can install as an app, and a set of games can be kept for offline play. The <a href=\"/compatibility\">device guide</a> says what each device can do.",
        ],
      },
      {
        heading: "Corrections and contact",
        paragraphs: [
          "If a game is broken, mislabelled or not yours to list, tell us. Use the Report a bug button in the catalog, or open a report from the game's own page.",
          "Every report is read. Fixes and removals are noted in the change log.",
        ],
      },
    ],
  },
  {
    slug: "privacy",
    label: "Privacy and ads",
    schemaType: "WebPage",
    title: "Privacy and Ads Policy | mathclass.uk",
    description:
      "What mathclass.uk stores on your device, what the ads and analytics see, and how to clear it. Playing needs no account; an account is optional.",
    eyebrow: "Privacy · advertising · your choices",
    h1: "Privacy and ads policy",
    lede: "This page explains what the site keeps on your device, what reaches our servers, and what you can do about it.",
    updated: "2 January 2027",
    updatedIso: "2027-01-02",
    intro: [
      "You can play without an account. The site does not ask for an email address or a school login. An optional username and password let you keep your progress in the popular games on more than one device.",
      "Some data still exists: your browser stores your settings, and the site counts page views and game launches. This page lists all of it.",
    ],
    sections: [
      {
        heading: "The short version",
        list: [
          "You do not need an account, an email address or a phone number to play. A username and password are optional.",
          "If you sign in, the site stores your username, a one-way hash of your password, your progress in the popular games and when you last visited. Accounts that are inactive for 35 days are deleted automatically, with their saved progress.",
          "Favourites, settings and your play stats stay on your own device.",
          "We count page views and game launches in aggregate. A game's launch count is shown on the site.",
          "Ads come from third-party ad networks, which can use cookies and device identifiers.",
          "Games from other publishers run on their own servers and can set their own cookies.",
        ],
      },
      {
        heading: "What stays on your device",
        paragraphs: [
          "The hub saves your favourites, recently played list, settings and play stats in your browser's local storage. Small <code>polytrack_</code> values are also copied into first-party cookies, so they survive when local storage is cleared. Those cookies last up to one year and are not sent to other sites.",
        ],
        list: [
          "Favourites and recently played games.",
          "Settings: card layout, tab title, Site Lock password and the panic address.",
          "Play stats: time on the hub, game launches and your most played games.",
          "If you are signed in: your account name, a sign-in token and the latest progress copy for the popular games.",
          "The last copy of the catalog, used when you are offline.",
        ],
        after: [
          "The Site Lock password stays on your device and is not sent to us. Do not reuse a password you use anywhere else.",
          "You can remove all of it from Settings, or clear site data in the browser.",
        ],
      },
      {
        heading: "What our servers see",
        paragraphs: [
          "When your browser loads a page or a game, the host and the proxy routes see the request: the page, the time, your IP address and your browser's user agent. The IP address is used to answer the request and to limit abuse, such as repeated sign-in attempts.",
          "If you create an account, our database (hosted by Supabase) stores your username, a one-way hash of your password, your saved progress for the popular games and the last time you visited. It never stores your password itself. Your account and saved progress are deleted automatically after 35 days without a visit.",
          "The play counter adds one to a game's total when the game is opened. It stores a count, not who opened it.",
          "A bug report stores what you write, the game name and a short device description such as Chrome on ChromeOS.",
          "Page views are counted as a number. The visitor counter shows that number, not a list of visitors.",
        ],
      },
      {
        heading: "Analytics",
        paragraphs: [
          "The site uses Umami for page view counts. Umami reports page paths and totals, not personal profiles.",
          "Google Tag Manager loads Google's measurement tags. Google can set cookies and receive your IP address and the page address. Google's own privacy policy applies to that data.",
          "These numbers show which pages and games people use, so they can be fixed and improved.",
        ],
      },
      {
        heading: "Advertising",
        paragraphs: [
          "The site shows ads from third-party networks, including Bidvertiser and Monetag. These networks can use cookies, local storage and device identifiers to choose and measure ads.",
          "We do not receive your name, email address or account details from them. We receive aggregate reports, such as impressions and clicks.",
          "The site publishes an <a href=\"/ads.txt\">ads.txt</a> file. It lists the seller accounts that may sell ad space on this domain, so ad systems can check who is allowed to sell.",
          "You can limit ad tracking in your browser or device settings, or block third-party cookies. An ad blocker can stop some games from loading.",
          "A sponsor link opens another site. That site's policy applies once it loads.",
        ],
      },
      {
        heading: "Games from other publishers",
        paragraphs: [
          "Many games load a build from the publisher's own server. The build runs in your browser and can make its own requests, show its own ads and set its own cookies.",
          "We cannot read or change those requests. Check the publisher's policy if a game asks for something unusual.",
          "A game should never ask for your school login. Close the tab and report it if one does.",
        ],
      },
      {
        heading: "Children, students and school use",
        paragraphs: [
          "The site is made for short breaks at school. Playing needs no sign-up and asks for no personal details. If you make an account, use a username that does not show your real name.",
          "Do not use your full name, school, address or phone number as a username. Do not reuse a password from another site.",
          "If you are not sure whether you may use the site, ask a teacher or a parent. School rules and filters still apply.",
        ],
      },
      {
        heading: "Your choices",
        list: [
          "Clear data with Settings → Reset. This removes favourites, settings, the sign-in token and the offline copy from this device. Your account, if you have one, stays until you delete it or it is removed after 35 days of inactivity.",
          "Signed in? Open the account menu and choose Delete account to remove the account and its saved progress at once.",
          "Clear cookies and site data in your browser settings.",
          "Use a private window to start with no stored data.",
          "Block third-party cookies. Some games and ads may not work.",
          "Turn off personalised ads in your device settings.",
        ],
      },
      {
        heading: "Who is responsible",
        paragraphs: [
          "The operator of mathclass.uk is responsible for the data described on this page.",
          "To delete your account and saved progress, open the account menu and choose Delete account. To ask for a bug report to be removed, or to ask a privacy question, use the report form and write privacy in the message.",
        ],
      },
      {
        heading: "Changes to this page",
        paragraphs: [
          "This page is reviewed when the site changes how it handles data. The date at the top shows the last review.",
          "Questions about privacy go through the <a href=\"/bug\">report form</a>.",
        ],
      },
    ],
  },
  {
    slug: "terms",
    label: "Terms",
    schemaType: "WebPage",
    title: "Terms, Content Disclaimer and Takedown | mathclass.uk",
    description:
      "The rules for using mathclass.uk: the content disclaimer, copyright and takedown, ads, and the limits of what this site promises.",
    eyebrow: "Terms · disclaimer · copyright",
    h1: "Terms, content disclaimer and takedown",
    lede: "These are the rules for using mathclass.uk. They cover the content disclaimer, copyright, ads and the limits of what the site promises.",
    updated: "15 December 2026",
    updatedIso: "2026-12-15",
    intro: [],
    sections: [
      {
        heading: "Using the site",
        paragraphs: [
          "mathclass.uk is free to use for personal play. You do not need an account, and you do not pay for anything on the site.",
          "Do not attack, overload or scrape the site. Do not try to get around a rate limit, a block or a school network policy. School rules still apply when you use the site at school.",
          "If you open a game from another publisher, that publisher's own terms apply to the game.",
        ],
      },
      {
        heading: "Content disclaimer",
        paragraphs: [
          "The games come from third-party publishers and public game feeds. Listing a game is not a promise that it works, that it is complete, or that it suits every age group.",
          "Game descriptions and tags are short summaries. They can be out of date or wrong. A game can change, break or go offline at any time.",
          "The site does not control what happens inside a game. A teacher, a parent or the visitor should decide whether a game is suitable.",
          "Ads and sponsor links are separate from the game content. Ad networks choose them, not the people who write the catalog.",
        ],
      },
      {
        heading: "Third-party games and trademarks",
        paragraphs: [
          "Game names, artwork, code and characters belong to their owners. They are used here to identify a game and to link to it or embed it.",
          "Minecraft, Roblox, BitLife, Retro Bowl and the other titles named on this site are trademarks of their owners. mathclass.uk is not affiliated with them and is not endorsed by them.",
          "If you own a game and want it listed, changed or removed, use the report form. The same form takes a request from a publisher or a legal representative.",
        ],
      },
      {
        heading: "Copyright and takedown",
        paragraphs: [
          "If you hold the rights to a game or an image on this site and you did not give permission, send a takedown request through the report form. Say which page and which file, and say what you own.",
          "A clear request is acted on quickly. A listing hosted here is removed. A game that only loads from another publisher's server is removed from this site's catalog, and the publisher's own copy stays outside this site's control.",
          "Do not send a request for a game you do not own. False claims waste time and can be unlawful.",
        ],
      },
      {
        heading: "Ads and sponsor links",
        paragraphs: [
          "Ads pay for the servers, the game hosting and the domain. The site does not sell or endorse the products in them.",
          "A sponsor link is labelled as sponsored. It opens another site, and that site's terms and privacy policy apply once it loads.",
          "If an ad is broken, misleading or not suitable for a school audience, report it with the page address.",
        ],
      },
      {
        heading: "Open source and licence",
        paragraphs: [
          "The site's own code is published under the MIT license in its <a href=\"https://github.com/NOTAM-bobk/Mathclass.uk-home\">GitHub repository</a>.",
          "That license covers the site's code only. It does not cover third-party games, game artwork, trademarks or the text of an embedded game.",
        ],
      },
      {
        heading: "No warranty",
        paragraphs: [
          "The site is provided as it is. There is no promise that it stays online, that it is free of errors, or that every game loads on every device.",
          "Use the site at your own risk. Keep your own copy of anything you need.",
        ],
      },
      {
        heading: "Limit of liability",
        paragraphs: [
          "To the extent the law allows, the site operator is not liable for a loss caused by using the site, by a game that does not work, or by a third-party site a link opens.",
          "Nothing in these terms limits a right you have under the consumer law of the country where you live.",
        ],
      },
      {
        heading: "Children and school use",
        paragraphs: [
          "Playing the site asks for no personal details and needs no sign-up. An optional account needs only a username and password.",
          "If you are younger than the age your country treats as a child, use the site with the permission of a parent, a guardian or a teacher.",
        ],
      },
      {
        heading: "Changes and contact",
        paragraphs: [
          "These terms can change when the site changes. The date at the top of the page shows the last review. A material change is noted in the change log.",
          "Questions about these terms, copyright or a takedown go through the <a href=\"/bug\">report form</a>. The <a href=\"/privacy\">privacy and ads policy</a> explains what data the site uses.",
        ],
      },
    ],
  },
  {
    slug: "compatibility",
    label: "Device guide",
    schemaType: "WebPage",
    title: "Chromebook, Phone and Laptop Game Guide | mathclass.uk",
    description:
      "Which devices play mathclass.uk games: Chromebook, Windows and Mac laptop, iPad, Android and iPhone. Plus school filter, keyboard and offline tips.",
    eyebrow: "Chromebook · laptop · tablet · phone",
    h1: "Device and browser guide",
    lede: "Most games here run in any modern browser. The device matters for the controls and for how heavy a game is. This guide lists what works where, and what to try when a game will not start.",
    updated: "15 December 2026",
    updatedIso: "2026-12-15",
    intro: [],
    sections: [
      {
        heading: "What every device needs",
        list: [
          "A modern browser: Chrome, Edge, Firefox or Safari, updated in the last year.",
          "JavaScript turned on. The hub needs it to load the catalog.",
          "WebGL for most 3D games. ChromeOS, Windows, macOS, iPadOS and Android support it.",
          "A connection for the first load. After that, the browser can keep the game cached.",
        ],
        after: ["No game needs an extension or an app store step."],
      },
      {
        heading: "Devices at a glance",
        table: {
          head: ["Device", "How it plays", "Watch out for"],
          rows: [
            [
              { text: "Chromebook", bold: true },
              "The best fit: keyboard, trackpad and ChromeOS cover every control scheme.",
              "A school-managed Chromebook can block a game or the whole site by policy.",
            ],
            [
              { text: "Windows or Mac laptop", bold: true },
              "Best for mouse and keyboard games, full screen and sound.",
              "Battery saver can slow a heavy 3D game.",
            ],
            [
              { text: "iPad or tablet", bold: true },
              "Touch-friendly games play well. A keyboard helps with keyboard games.",
              "A game with no touch controls cannot be played on the screen alone.",
            ],
            [
              { text: "Android phone", bold: true },
              "Touch games work. Turn the phone sideways for wide games.",
              "A small screen can hide controls in a desktop-style game.",
            ],
            [
              { text: "iPhone", bold: true },
              "Touch games work in Safari or Chrome.",
              "iOS needs a tap before a game may play sound or go full screen.",
            ],
            [
              { text: "School-managed device", bold: true },
              "Anything the browser and the network allow will run.",
              "A policy or filter can block a game even when the hub loads.",
            ],
          ],
        },
      },
      {
        heading: "Keyboard and mouse games",
        paragraphs: [
          "Action, shooting, driving and most platformer games expect WASD or the arrow keys and a mouse. A Chromebook, laptop or desktop is the right device for them.",
          "A game that is marked touch-friendly also works with a finger. If a card says it is built for a keyboard and mouse, open it on a laptop.",
          "A mouse beats a trackpad for aiming. A USB mouse works on a Chromebook with no setup.",
          "Use the game's own full-screen button, or press F11 on Windows or Control-Command-F on a Mac. Escape leaves full screen.",
        ],
      },
      {
        heading: "School networks and filters",
        paragraphs: [
          "Whether a game loads depends on the school network. Some schools allow the site and block a game host. Others block game sites completely.",
          "mathclass.uk does not bypass a school filter or a network policy. If your school blocks the site, it stays blocked.",
          "If one game is blocked, try another title from the same genre. Different titles can come from different hosts.",
          "A network that inspects or limits traffic can make a 3D game load slowly or drop its connection.",
        ],
      },
      {
        heading: "Slow connections and first loads",
        paragraphs: [
          "The catalog is small. The games are not: a 3D title can be 20 MB or more.",
          "The first load of a heavy game is the slow part. The browser keeps the files, so a second load is much faster.",
          "Load one game at a time on a slow connection, and close other tabs.",
          "If a game sits on its loading screen, wait a little, then reload once. Report it if it still fails.",
        ],
      },
      {
        heading: "Flash and older games",
        paragraphs: [
          "Some older titles were made for Flash. They run through Ruffle, a Flash player written in the browser.",
          "Most work. A few use features Ruffle does not support, so sound or a mini-game can fail.",
          "If a Flash game does not start, try another title from the arcade shelf.",
        ],
      },
      {
        heading: "Offline play and installing the hub",
        paragraphs: [
          "The hub can install as an app on a Chromebook, a laptop and Android. Look for the install button in the page or in the browser's address bar.",
          "Settings can keep a set of games on the device for offline play. A downloaded game opens with no connection.",
          "Play counts and account saves need a connection. A game that is already downloaded does not.",
          "On an iPhone or iPad, use the share menu and Add to Home Screen.",
        ],
      },
      {
        heading: "If a game will not load",
        list: [
          "Reload the page once.",
          "Open the same game in a new tab.",
          "Turn off the ad blocker for this site, then reload.",
          "Click once inside the game before you use the keys, so the game gets the keyboard.",
          "Try a different game from the same genre.",
          "Send a <a href=\"/bug\">bug report</a> with the game name and the device.",
        ],
      },
    ],
  },
  {
    slug: "alternatives",
    label: "Compare sites",
    schemaType: "CollectionPage",
    title: "Math Puzzle Game Sites – Compare Sites | mathclass.uk",
    description:
      "How mathclass.uk compares with Poki, CrazyGames, Coolmath Games and classic game lists on accounts, installs, ads and school fit.",
    eyebrow: "Comparison · honest limits · school fit",
    h1: "How other math puzzle game sites compare",
    lede: "This page compares this hub with the sites people usually name when they search for fun puzzle and browser games. Other sites change often, so check them before you rely on one.",
    updated: "15 December 2026",
    updatedIso: "2026-12-15",
    intro: [],
    sections: [
      {
        heading: "What to compare",
        list: [
          "An account: some sites ask you to sign in before a game saves progress.",
          "An install: a store app is a different promise from a page that opens in a tab.",
          "Ads: a page with video ads is slower on a school network than one with a single banner.",
          "Size: a huge catalog helps you find a rare title, while a smaller one is easier to browse.",
          "School fit: a network can block a site, and a single game can be blocked on its own.",
        ],
      },
      {
        heading: "Sites at a glance",
        paragraphs: [
          "The table describes each site at a general level. It is not a review of every page, and every site changes.",
        ],
        table: {
          head: ["Site", "Account", "Install to play", "Catalog", "Ads", "Best fit"],
          rows: [
            [
              { text: "mathclass.uk", href: "/", bold: true },
              "No",
              "No",
              "700+ games on one page, with genre pages",
              "Banner and sponsor ads",
              "A school break with no sign-in, with favourites kept on the device",
            ],
            [
              "Classic unblocked lists (for example Unblocked Games 66)",
              "No",
              "No",
              "A long list of links; size and quality vary",
              "Usually heavy",
              "Finding a title from an older list",
            ],
            [
              { text: "Poki", href: "https://poki.com/" },
              "No",
              "No",
              "Thousands of games in a polished portal",
              "Video and banner ads",
              "A very large catalog on a home device",
            ],
            [
              { text: "CrazyGames", href: "https://www.crazygames.com/" },
              "Optional",
              "No",
              "Thousands of games, with large multiplayer titles",
              "Video and banner ads",
              "Big multiplayer games and a polished portal",
            ],
            [
              { text: "Coolmath Games", href: "https://www.coolmathgames.com/" },
              "Optional",
              "No",
              "A curated set of puzzles, logic and strategy games",
              "Banner and video ads",
              "Maths, logic and puzzle play with a school-friendly tone",
            ],
          ],
        },
      },
      {
        heading: "Where mathclass.uk fits best",
        list: [
          "You want one address for a break: search or open a genre, then play in the same tab.",
          "You cannot make an account on a school device.",
          "You want favourites and recently played games to stay on that device.",
          "You want the page to install as an app, or a set of games kept for offline play.",
          "You want play counts on the cards, so a popular game is easy to spot.",
        ],
      },
      {
        heading: "When another site is the better choice",
        list: [
          "You want the largest possible catalog and a very polished portal: try Poki or CrazyGames.",
          "You want only maths and logic games, with a classroom tone: try Coolmath Games.",
          "You want a plain list of links, including very old titles: a classic unblocked list is closer.",
        ],
      },
      {
        heading: "What this site does not do",
        list: [
          "It does not give you an account, cloud saves or a friends list.",
          "It does not bypass a school filter or a network block.",
          "It does not sell a paid plan. There is nothing to buy.",
          "It does not promise that every third-party game stays online. A publisher can remove a build.",
        ],
      },
      {
        heading: "Compare by genre",
        paragraphs: [
          "If a game type matters more than a site name, start from the genre pages instead. Each one lists that shelf's games and says which controls they use.",
        ],
        genres: true,
      },
      {
        heading: "Tell us about a site we missed",
        paragraphs: [
          "If a site does a job better than this one, send the name through the <a href=\"/bug\">report form</a>. This page is updated when a real gap appears.",
        ],
      },
    ],
  },
];

/** The info page with this slug, or null. */
export function infoPageBySlug(slug) {
  const key = String(slug ?? "").toLowerCase();
  return INFO_PAGES.find((page) => page.slug === key) ?? null;
}

/** The path a page is served from. There is no trailing slash: one URL each. */
export function infoPagePath(slug) {
  return `/${String(slug)}`;
}

export function infoPageUrl(slug) {
  return `${SITE_URL}${infoPagePath(slug)}`;
}

// --------------------------------------------------------------------------
// Catalog helpers
// --------------------------------------------------------------------------

/** A page count such as "700+" from the number of indexable games. */
export function gameCountLabel(total) {
  if (!Number.isFinite(total) || total <= 0) return "700+";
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

// Tags that say how a game plays rather than what it is; sharing one is a
// weak hint next to a rare tag such as "Minecraft" or "Tower Defense".
const RELATED_GENERIC_TAGS = new Set([
  "2d", "2 player", "3d", "3d physics", "action", "arcade", "battle", "casual",
  "challenge", "classic", "fun", "funny", "game", "games", "html5", "io",
  "management", "multiplayer", "online", "physics", "puzzle", "quick play",
  "reflex", "retro", "runner", "simulation", "singleplayer", "skill", "tycoon",
  "upgrades", "web",
]);
const RELATED_BROAD_GENRES = new Set(["action", "arcade", "casual"]);
const RELATED_NAME_NOISE = new Set([
  "a", "an", "and", "at", "deluxe", "edition", "for", "game", "games", "hd",
  "hunt", "in", "land", "new", "of", "on", "online", "party", "pool",
  "remastered", "spooky", "summer", "the", "to", "treasure", "unblocked",
  "winter", "world",
]);

function relatedSeriesKey(name) {
  return String(name ?? "")
    .toLowerCase()
    .replace(/\([^)]*\)/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\bv?\d+(?:\.\d+)*\b/g, " ")
    .split(" ")
    .filter((word) => word && !RELATED_NAME_NOISE.has(word))
    .join(" ")
    .trim();
}

/** Games like the current one (shared rare tags, same genre or same series). */
export function selectRelated(games, game, count = 6) {
  const nonGameTags = new Set(["tools", "movies", "streaming"]);
  const pool = (games || []).filter(
    (entry) =>
      entry &&
      entry.id !== game?.id &&
      !entry.disabled &&
      entry.url &&
      !(Array.isArray(entry.tags) ? entry.tags : []).some((tag) =>
        nonGameTags.has(String(tag).trim().toLowerCase()),
      ),
  );
  if (pool.length === 0 || count <= 0) return [];

  const tagList = (entry) =>
    Array.isArray(entry.tags)
      ? [...new Set(entry.tags.map((tag) => String(tag).trim().toLowerCase()).filter(Boolean))]
      : [];
  const tagCounts = new Map();
  for (const entry of pool) {
    for (const tag of tagList(entry)) tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
  }
  const currentTags = new Set(tagList(game || {}));
  const currentSeries = relatedSeriesKey(game?.name);
  const currentGenre = gameGenre(game)?.slug ?? "";

  const scored = pool.map((entry, index) => {
    let score = 0;
    for (const tag of tagList(entry)) {
      if (!currentTags.has(tag)) continue;
      const seen = tagCounts.get(tag) || 1;
      score += Math.log(1 + pool.length / seen) * (RELATED_GENERIC_TAGS.has(tag) ? 0.35 : 1.5);
    }
    if (currentGenre && gameGenre(entry)?.slug === currentGenre) {
      score += RELATED_BROAD_GENRES.has(currentGenre) ? 0.5 : 1.5;
    }
    const series = relatedSeriesKey(entry.name);
    if (
      currentSeries.length >= 4 &&
      series.length >= 4 &&
      (currentSeries === series ||
        currentSeries.startsWith(`${series} `) ||
        series.startsWith(`${currentSeries} `))
    ) {
      score += 7;
    }
    return { entry, score, index };
  });

  scored.sort((a, b) => b.score - a.score || a.index - b.index);
  const picks = scored
    .filter((item) => item.score >= 1.5)
    .slice(0, count)
    .map((item) => item.entry);

  if (picks.length < count) {
    const seen = new Set(picks.map((entry) => entry.id));
    const add = (list) => {
      for (const entry of list) {
        if (picks.length >= count) return;
        if (seen.has(entry.id)) continue;
        seen.add(entry.id);
        picks.push(entry);
      }
    };
    if (currentGenre) add(pool.filter((entry) => gameGenre(entry)?.slug === currentGenre));
    add(pool);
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
      imageAlt || `${SITE_NAME} — play fun math puzzle games to boost your knowledge`,
    ),
    metaTag("property", "og:locale", "en_US"),
    metaTag("name", "twitter:card", "summary_large_image"),
    metaTag("name", "twitter:title", title),
    metaTag("name", "twitter:description", description),
    metaTag("name", "twitter:image", image),
    metaTag(
      "name",
      "twitter:image:alt",
      imageAlt || `${SITE_NAME} — play fun math puzzle games to boost your knowledge`,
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
    alternateName: [SITE_ALTERNATE_NAME, "Fun Math Puzzle Games"],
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
    // The public repository is the one profile this publisher controls, so it
    // is the identity link a search engine can follow.
    sameAs: ["https://github.com/NOTAM-bobk/Mathclass.uk-home"],
    // The about page states who runs the site and how it is funded, and it
    // carries the corrections process. Naming it here tells a search engine
    // where the publisher's own standards live.
    publishingPrinciples: `${SITE_URL}/about`,
    correctionsPolicy: `${SITE_URL}/about`,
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
      name: HOME_TITLE,
      description: HOME_DESCRIPTION,
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: { "@type": "Thing", name: "Fun math puzzle games and brain teasers for school breaks" },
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
      name: "Popular math puzzle games",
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
      name: `Fun ${entry.label} Games to Boost Your Knowledge`,
      description: genreDescription(entry),
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: {
        "@type": "Thing",
        name: `Fun ${entry.label.toLowerCase()} games and brain challenges for school breaks`,
      },
      inLanguage: "en",
      primaryImageOfPage: {
        "@type": "ImageObject",
        url: OG_IMAGE,
        width: OG_IMAGE_WIDTH,
        height: OG_IMAGE_HEIGHT,
      },
      breadcrumb: { "@id": `${url}#breadcrumb` },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Fun math puzzle games", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: `${entry.label} games`, item: url },
      ],
    },
  ];
  if (listed.length) {
    graph.push({
      "@type": "ItemList",
      name: `Top fun ${entry.label.toLowerCase()} games`,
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
    { "@type": "ListItem", position: 1, name: "Fun math puzzle games", item: `${SITE_URL}/` },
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
  const pageUrl = gameUrl(game.id);
  const graph = [
    {
      "@type": "WebPage",
      "@id": `${pageUrl}#webpage`,
      url: pageUrl,
      name: gameTitle(game),
      description: gameDescription(game),
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: { "@id": `${pageUrl}#game` },
      mainEntity: { "@id": `${pageUrl}#game` },
      inLanguage: "en",
      primaryImageOfPage: { "@type": "ImageObject", url: image },
      breadcrumb: { "@id": `${pageUrl}#breadcrumb` },
    },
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
      #seo-prerender .seo-guides{display:grid;grid-template-columns:repeat(auto-fit,minmax(17rem,1fr));gap:.9rem 1.25rem;margin-top:.75rem}
      #seo-prerender .seo-guides li{padding-top:.7rem;border-top:1px solid rgba(255,255,255,.08);margin:0}
      #seo-prerender .seo-guides p{margin:.25rem 0 0;font-size:.88rem}
      #seo-prerender details{border-top:1px solid rgba(255,255,255,.08);padding:.7rem 0}
      #seo-prerender summary{cursor:pointer;color:#f4f4f5;font-weight:600;font-size:.95rem}
      #seo-prerender .seo-play{display:inline-block;margin:.5rem 0;padding:.55rem 1.1rem;border-radius:999px;background:#fff;color:#09090b;font-weight:600;text-decoration:none}
      #seo-prerender .seo-footer-badge{margin:1.25rem 0 0}
      #seo-prerender .seo-footer-badge a{display:inline-block;text-decoration:none}
      #seo-prerender .seo-footer-badge img{display:block}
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

// Long-form guides for the popular games, so the home page and each game's
// landing page carry unique text about the game rather than only its name.
function popularGameGuideList(games) {
  return games
    .map(
      (game) =>
        `<li><a href="${escapeHtml(gamePath(game.id))}">${escapeHtml(cleanText(game.name))}</a><p>${escapeHtml(trimText(gameSeoDescription(game), 360))}</p></li>`,
    )
    .join("\n        ");
}

/** The crawlable version of the home page, served in the initial HTML. */
export function renderHomePrerender({ content, popular = [], total = 0 }) {
  const intro = Array.isArray(content?.intro) ? content.intro : [];
  const faq = Array.isArray(content?.faq) ? content.faq : [];
  const count = gameCountLabel(total);
  const inner = `        <p class="seo-eyebrow">${escapeHtml(cleanText(content?.eyebrow || "Fun math puzzle games · free in your browser"))}</p>
        <h1>${escapeHtml(cleanText(content?.heading || HOME_TITLE))}</h1>
${intro.map((paragraph) => `        <p>${escapeHtml(cleanText(paragraph).replace(/1,500\+/g, count))}</p>`).join("\n")}
        <nav aria-label="Browse math and puzzle games by genre">
          <h2>Browse math and puzzle games by genre</h2>
          <ul>
            <li><a href="/">All ${escapeHtml(count)} games</a></li>
${GENRES.map(
  (genre) =>
    `            <li><a href="${genrePath(genre.slug)}">${escapeHtml(genre.label)} games</a></li>`,
).join("\n")}
          </ul>
        </nav>
        <section aria-labelledby="seo-popular-heading">
          <h2 id="seo-popular-heading">Popular math puzzle games</h2>
          <ul class="seo-guides">
        ${popularGameGuideList(popular)}
          </ul>
        </section>
        <section aria-labelledby="seo-faq-heading">
          <h2 id="seo-faq-heading">Fun math puzzle games: frequently asked questions</h2>
${faq
  .map(
    (entry) =>
      `          <details><summary>${escapeHtml(cleanText(entry.q))}</summary><p>${escapeHtml(cleanText(entry.a))}</p></details>`,
  )
            .join("\n")}
        </section>
        <nav aria-label="About this site">
          <h2>About this site</h2>
          <ul>
${INFO_PAGES.map(
  (page) => `            <li><a href="${infoPagePath(page.slug)}">${escapeHtml(page.label)}</a></li>`,
).join("\n")}
          </ul>
        </nav>
        <p class="seo-footer-badge"><a href="https://twelve.tools" target="_blank"><img src="https://twelve.tools/badge0-white.svg" alt="Featured on Twelve Tools" width="148" height="40"></a></p>`;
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
  const inner = `        <p class="seo-crumb"><a href="/">Fun math puzzle games</a> › ${escapeHtml(entry.label)}</p>
        <p class="seo-eyebrow">Fun brain games by genre</p>
        <h1>Fun ${escapeHtml(entry.label)} Games to Boost Your Knowledge</h1>
${entry.intro.map((paragraph) => `        <p>${escapeHtml(cleanText(paragraph))}</p>`).join("\n")}
        <section aria-labelledby="seo-genre-games-heading">
          <h2 id="seo-genre-games-heading">Top ${escapeHtml(entry.label.toLowerCase())} games</h2>
          <p>${escapeHtml(count ? `${count} ${entry.label.toLowerCase()} games are listed in this catalog.` : "")}</p>
          <ul>
        ${gameLinkList(listed)}
          </ul>
        </section>
        <nav aria-label="Other game genres">
          <h2>Other fun game genres</h2>
          <ul>
            <li><a href="/">All fun puzzle games</a></li>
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

// --------------------------------------------------------------------------
// Info page rendering
// --------------------------------------------------------------------------

function infoCell(cell) {
  if (cell && typeof cell === "object") {
    const text = escapeHtml(cleanText(cell.text));
    if (cell.href) {
      const link = `<a href="${escapeHtml(cell.href)}">${text}</a>`;
      return cell.bold ? `<strong>${link}</strong>` : link;
    }
    return cell.bold ? `<strong>${text}</strong>` : text;
  }
  return escapeHtml(cleanText(cell));
}

function infoTable(table) {
  const head = (table.head || [])
    .map((cell) => `<th scope="col">${infoCell(cell)}</th>`)
    .join("");
  const rows = (table.rows || [])
    .map((row) => `            <tr>${row.map((cell) => `<td>${infoCell(cell)}</td>`).join("")}</tr>`)
    .join("\n");
  return `<div class="table-wrap">
          <table>
            <thead><tr>${head}</tr></thead>
            <tbody>
${rows}
            </tbody>
          </table>
        </div>`;
}

function infoSection(section) {
  const parts = [`<h2>${escapeHtml(cleanText(section.heading))}</h2>`];
  for (const paragraph of section.paragraphs || []) parts.push(`<p>${paragraph}</p>`);
  if (Array.isArray(section.list) && section.list.length) {
    parts.push(
      `<ul>\n${section.list.map((item) => `            <li>${item}</li>`).join("\n")}\n          </ul>`,
    );
  }
  if (section.table) parts.push(infoTable(section.table));
  if (section.genres) {
    parts.push(
      `<ul class="chips">\n${GENRES.map(
        (genre) => `            <li><a href="${genrePath(genre.slug)}">${escapeHtml(genre.label)} games</a></li>`,
      ).join("\n")}\n          </ul>`,
    );
  }
  for (const paragraph of section.after || []) parts.push(`<p>${paragraph}</p>`);
  return `<section>
          ${parts.join("\n          ")}
        </section>`;
}

function infoGenreNav() {
  return `<nav class="pager" aria-label="Browse games by genre">
          <h2>Browse games by genre</h2>
          <ul class="chips">${GENRES.map(
            (genre) => `<li><a href="${genrePath(genre.slug)}">${escapeHtml(genre.label)} games</a></li>`,
          ).join("")}</ul>
        </nav>`;
}

function infoPager(page) {
  const items = [
    `<li><a href="/">All fun puzzle games</a></li>`,
    ...INFO_PAGES.filter((other) => other.slug !== page.slug).map(
      (other) => `<li><a href="${infoPagePath(other.slug)}">${escapeHtml(other.label)}</a></li>`,
    ),
  ];
  return `<nav class="pager" aria-label="More pages">
          <h2>More pages</h2>
          <ul>${items.join("")}</ul>
        </nav>`;
}

function infoStyles() {
  return `    <style>
      :root { color-scheme: dark; }
      * { box-sizing: border-box; }
      html, body { margin: 0; background: #0d0d0f; color: #e7e7ea; }
      body { font-family: 'Allo', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.65; -webkit-font-smoothing: antialiased; font-variant-numeric: tabular-nums; }
      a { color: #fbbf24; text-decoration: underline; text-underline-offset: 2px; }
      a:hover { color: #fcd34d; }
      .wrap { max-width: 52rem; margin: 0 auto; padding: 0 1.25rem; }
      a.skip { position: absolute; left: -9999px; }
      a.skip:focus { left: 1rem; top: 1rem; z-index: 10; background: #fff; color: #09090b; padding: 0.5rem 0.8rem; border-radius: 8px; }
      header.site { position: sticky; top: 0; z-index: 5; background: rgba(13, 13, 15, 0.88); backdrop-filter: blur(12px); border-bottom: 1px solid rgba(255, 255, 255, 0.07); }
      header.site .wrap { display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding-top: 0.7rem; padding-bottom: 0.7rem; }
      .brand { display: inline-flex; align-items: center; gap: 0.55rem; color: #fff; text-decoration: none; font-weight: 700; letter-spacing: -0.01em; }
      .brand img { border-radius: 7px; }
      .brand .tag { font-size: 0.68rem; font-weight: 500; letter-spacing: 0.12em; text-transform: uppercase; color: #8b8b93; }
      .play { padding: 0.5rem 1rem; border-radius: 999px; background: #fff; color: #09090b; font-weight: 600; font-size: 0.85rem; text-decoration: none; white-space: nowrap; }
      .play:hover { background: #e4e4e7; color: #09090b; }
      main { padding: 2.2rem 0 3rem; }
      .crumb { margin: 0 0 0.9rem; font-size: 0.8rem; color: #8b8b93; }
      .eyebrow { margin: 0; font-size: 0.72rem; letter-spacing: 0.16em; text-transform: uppercase; color: #a1a1aa; }
      h1 { font-size: clamp(1.75rem, 5vw, 2.6rem); line-height: 1.1; letter-spacing: -0.025em; margin: 0.4rem 0 0.9rem; color: #fff; text-wrap: balance; }
      .lede { font-size: 1.05rem; color: #d4d4d8; margin: 0 0 2rem; max-width: 46rem; }
      section { border-top: 1px solid rgba(255, 255, 255, 0.08); padding-top: 1.4rem; margin-top: 1.6rem; }
      h2 { font-size: 1.12rem; letter-spacing: -0.01em; margin: 0 0 0.55rem; color: #fff; }
      p, li { font-size: 0.95rem; color: #c7c7cf; }
      p { margin: 0.6rem 0; }
      ul { padding-left: 1.15rem; margin: 0.4rem 0; }
      li { margin: 0.3rem 0; }
      code { font-size: 0.88em; color: #f4f4f5; background: rgba(255, 255, 255, 0.06); padding: 0.1em 0.35em; border-radius: 5px; }
      .table-wrap { overflow-x: auto; margin: 0.9rem 0 0.2rem; border: 1px solid rgba(255, 255, 255, 0.09); border-radius: 12px; }
      table { border-collapse: collapse; width: 100%; min-width: 40rem; font-size: 0.88rem; }
      th, td { text-align: left; padding: 0.65rem 0.75rem; border-bottom: 1px solid rgba(255, 255, 255, 0.07); vertical-align: top; }
      thead th { background: rgba(255, 255, 255, 0.04); color: #fff; font-size: 0.74rem; letter-spacing: 0.05em; text-transform: uppercase; white-space: nowrap; }
      tbody tr:last-child td { border-bottom: 0; }
      td strong { color: #fff; }
      .chips { display: flex; flex-wrap: wrap; list-style: none; padding: 0; gap: 0.4rem 0.5rem; margin: 0.6rem 0 0; }
      .chips a { display: inline-block; padding: 0.3rem 0.65rem; border-radius: 999px; border: 1px solid rgba(255, 255, 255, 0.1); background: rgba(255, 255, 255, 0.03); font-size: 0.8rem; text-decoration: none; color: #d4d4d8; }
      .chips a:hover { background: rgba(255, 255, 255, 0.08); color: #fff; }
      .updated { margin: 2rem 0 0; font-size: 0.8rem; color: #8b8b93; }
      .pager { margin-top: 2.2rem; padding-top: 1.2rem; border-top: 1px solid rgba(255, 255, 255, 0.08); }
      .pager ul { display: flex; flex-wrap: wrap; list-style: none; padding: 0; gap: 0.5rem; }
      .pager a { display: inline-block; padding: 0.35rem 0.7rem; border-radius: 999px; border: 1px solid rgba(255, 255, 255, 0.1); background: rgba(255, 255, 255, 0.03); font-size: 0.8rem; text-decoration: none; color: #d4d4d8; }
      .pager a:hover { background: rgba(255, 255, 255, 0.08); color: #fff; }
      footer.site { border-top: 1px solid rgba(255, 255, 255, 0.08); padding: 1.6rem 0 2.4rem; font-size: 0.8rem; color: #8b8b93; }
      footer.site .wrap { display: flex; flex-wrap: wrap; gap: 0.5rem 1rem; justify-content: space-between; }
      footer.site p { margin: 0; font-size: 0.8rem; color: #8b8b93; }
      footer.site nav { display: flex; flex-wrap: wrap; gap: 0.4rem 1rem; }
      @media (max-width: 540px) { .brand .tag { display: none; } }
    </style>`;
}

/** WebPage and breadcrumb data for an info page. */
export function renderInfoPageJsonLd(page) {
  const url = infoPageUrl(page.slug);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": page.schemaType || "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: page.h1,
        description: cleanText(page.description),
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@type": "Thing", name: `${SITE_NAME} — fun math puzzle games` },
        inLanguage: "en",
        dateModified: page.updatedIso || undefined,
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: OG_IMAGE,
          width: OG_IMAGE_WIDTH,
          height: OG_IMAGE_HEIGHT,
        },
        breadcrumb: { "@id": `${url}#breadcrumb` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Fun math puzzle games", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: page.label, item: url },
        ],
      },
    ],
  };
}

/** The head block for an info page, with the same tags as every other page. */
export function renderInfoPageHead(page) {
  return renderHead({
    title: page.title,
    description: page.description,
    keywords: [
      page.label.toLowerCase(),
      "fun math puzzle games",
      "math puzzle games",
      "brain games",
      "mathclass.uk",
    ].join(", "),
    canonical: infoPageUrl(page.slug),
    imageAlt: `${page.h1} — ${SITE_NAME}`,
    jsonLdId: "seo-page-jsonld",
    jsonLd: renderInfoPageJsonLd(page),
  });
}

/** A complete, standalone document for an info page. */
export function renderInfoPageHtml(page) {
  const intro = (page.intro || []).map((paragraph) => `<p>${paragraph}</p>`).join("\n        ");
  const sections = (page.sections || []).map(infoSection).join("\n        ");
  // The comparison page links the genres in its own body; every other info
  // page gets the same crawlable links in its footer.
  const hasGenreSection = (page.sections || []).some((section) => section.genres);
  const footerLinks = INFO_PAGES.map(
    (other) => `<a href="${infoPagePath(other.slug)}">${escapeHtml(other.label)}</a>`,
  ).join("\n            ");
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    ${renderInfoPageHead(page)}
    <meta name="application-name" content="Fun Math Puzzle Games">
    <meta name="theme-color" content="#09090b">
    <meta name="color-scheme" content="dark">
    <link rel="icon" href="/favicon.ico" sizes="48x48">
    <link rel="icon" href="/images/favicon-32.png" sizes="32x32" type="image/png">
    <link rel="apple-touch-icon" sizes="180x180" href="/images/apple-touch-icon.png">
    <link rel="manifest" href="/manifest.json">
    <link rel="preload" href="/fonts/AlloVariableFriendly.woff2" as="font" type="font/woff2" crossorigin>
${infoStyles()}
</head>
<body>
    <a class="skip" href="#main">Skip to content</a>
    <header class="site">
      <div class="wrap">
        <a class="brand" href="/"><img src="/images/app-icon.svg" alt="" width="26" height="26"><span>${escapeHtml(SITE_NAME)}</span><span class="tag">math puzzle games</span></a>
        <a class="play" href="/">Play games</a>
      </div>
    </header>
    <main id="main">
      <div class="wrap">
        <p class="crumb"><a href="/">Fun math puzzle games</a> › ${escapeHtml(page.label)}</p>
        <p class="eyebrow">${escapeHtml(page.eyebrow)}</p>
        <h1>${escapeHtml(page.h1)}</h1>
        <p class="lede">${page.lede}</p>
        ${intro}
        ${sections}
        <p class="updated">Last reviewed ${escapeHtml(page.updated)}.</p>
        ${infoPager(page)}
        ${hasGenreSection ? "" : infoGenreNav()}
      </div>
    </main>
    <footer class="site">
      <div class="wrap">
        <p>${escapeHtml(SITE_NAME)} — fun brain games for the break between lessons.</p>
        <nav aria-label="Site pages">
            ${footerLinks}
            <a href="/bug">Report a bug</a>
        </nav>
      </div>
    </footer>
</body>
</html>
`;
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
    : `<a href="/">fun math puzzle games</a>`;
  const crumb = genre
    ? `<p class="seo-crumb"><a href="/">Fun math puzzle games</a> › <a href="${genrePath(genre.slug)}">${escapeHtml(genreLabel)}</a> › ${escapeHtml(name)}</p>`
    : `<p class="seo-crumb"><a href="/">Fun math puzzle games</a> › ${escapeHtml(name)}</p>`;
  const relatedHeading = genre
    ? `More ${escapeHtml(genreLabel.toLowerCase())} games`
    : `More fun brain games`;

  // Long names, long catalog copy and long related titles would otherwise push
  // a page past 200 words, while a short one can fall under 150. The sections
  // are sized against the real word count, and every visitor sees the result.
  const summarySource = gameSeoDescription(game);
  const build = (relatedLimit, summaryLength, closing) => {
    const summary = trimText(summarySource, summaryLength);
    const inner = `        ${crumb}
        <p class="seo-eyebrow">Fun brain game · ${escapeHtml(genreLabel || "Free in your browser")}</p>
        <h1>${escapeHtml(name)}</h1>
        <p>Play ${escapeHtml(name)} in your browser — a free ${escapeHtml((genreLabel || "browser").toLowerCase())} game on ${escapeHtml(SITE_NAME)} that boosts your knowledge while you play, with no download and no account.</p>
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
    // Try the full popular-game guide first, then shorter summaries when the
    // word budget needs it.
    build(6, 320, ""),
    build(5, 320, ""),
    build(4, 320, ""),
    build(3, 320, ""),
    build(2, 320, ""),
    build(6, 240, ""),
    build(5, 240, ""),
    build(4, 240, ""),
    build(3, 240, ""),
    build(2, 240, ""),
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
    `${name} – Play Fun Puzzle Game to Boost Knowledge | ${SITE_NAME}`,
    `${name} – Fun Puzzle Game to Boost Knowledge | ${SITE_NAME}`,
    `${name} – Fun Puzzle Game | ${SITE_NAME}`,
    `${name} – Free Brain Game | ${SITE_NAME}`,
    `${name} | ${SITE_NAME}`,
  ];
  for (const title of variants) if (title.length <= TITLE_MAX) return title;
  return trimText(name, TITLE_MAX);
}

/** Longer guide copy for a popular game, or its catalog description. */
export function gameSeoDescription(game) {
  const curated = POPULAR_DESCRIPTIONS[game?.id];
  return cleanText(curated || game?.description || "");
}

/** Long, unique meta description for a game page (at most DESCRIPTION_MAX). */
export function gameDescription(game, max = DESCRIPTION_MAX) {
  const curated = POPULAR_DESCRIPTIONS[game?.id];
  if (curated) return trimText(cleanText(curated), max);
  const name = cleanText(game?.name);
  const description = cleanText(game?.description);
  const genre = gameGenre(game);
  const kind = genre
    ? ` A free ${genre.label.toLowerCase()} game that boosts your knowledge.`
    : " A free browser game that boosts your knowledge.";
  return trimText(`Play ${name} in your browser.${kind} ${description}`, max);
}

/** Page title for a genre hub: the target phrase, then the brand. */
export function genreTitle(genre) {
  const slug = typeof genre === "string" ? genre : genre?.slug;
  const entry = genreBySlug(slug);
  if (!entry) return HOME_TITLE;
  const variants = [
    `Fun ${entry.label} Games to Boost Your Knowledge | ${SITE_NAME}`,
    `Fun ${entry.label} Games for Your Brain | ${SITE_NAME}`,
    `Fun ${entry.label} Games | ${SITE_NAME}`,
  ];
  for (const title of variants) if (title.length <= TITLE_MAX) return title;
  return trimText(`Fun ${entry.label} Games | ${SITE_NAME}`, TITLE_MAX);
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
    imageAlt: `${SITE_NAME} — play fun math puzzle games to boost your knowledge`,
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
      `fun ${entry.label.toLowerCase()} games`,
      `${entry.label.toLowerCase()} puzzle games`,
      "fun math puzzle games",
      "brain games",
    ].join(", "),
    canonical: genreUrl(entry.slug),
    imageAlt: `Fun ${entry.label} games to boost your knowledge on ${SITE_NAME}`,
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
    keywords: [
      name,
      `play ${name} online`,
      `fun ${name} puzzle game`,
      `free ${name} brain game`,
      ...tags.slice(0, 5),
    ]
      .join(", ")
      .toLowerCase(),
    canonical: gameUrl(game.id),
    // The game's own cover is a better share card (and image-search signal)
    // than the site-wide banner; a game without one keeps the banner.
    image: game.cover ? coverUrl(game.id) : OG_IMAGE,
    imageAlt: `${name} — play a fun puzzle game on ${SITE_NAME}`,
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
    `# ${SITE_NAME} — ${HOME_TITLE}`,
    "",
    `> ${SITE_NAME} is a free browser puzzle and brain-game hub with ${count} games for quick breaks at school: number puzzles, logic challenges, brain teasers, arcade rounds and classroom favourites such as 2048, Slope, BitLife and Retro Bowl. Every game opens in the browser with no downloads, no accounts and no installs.`,
    "",
    `Canonical site: ${SITE_URL}/`,
    "",
    "## Main pages",
    "",
    `- [Fun math puzzle games](${SITE_URL}/): the full catalog, searchable and filterable by genre.`,
    `- [Sitemap](${SITE_URL}/sitemap.xml): the home page, every genre page and every indexable game page.`,
    `- [Catalog JSON](${SITE_URL}/catalog.json): machine-readable list of every game (id, name, description, tags, url).`,
    ...INFO_PAGES.map(
      (page) => `- [${page.label}](${infoPageUrl(page.slug)}): ${cleanText(page.description)}`,
    ),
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
