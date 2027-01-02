import * as React from "react";
import { createPortal } from "react-dom";
import { Play, Gamepad2, RotateCcw, X, ExternalLink, Boxes, ChevronDown } from "lucide-react";
import { loadBuggyGameIds, onBuggyGamesChange } from "@/lib/buggyGames";
import { loadBlockedGameIds, onBlockedGamesChange } from "@/lib/blockedGames";
import { recordGameClick } from "@/lib/hubApi";
import {
  loadHiddenGames,
  onHiddenGamesChange,
  restoreGame,
  type HiddenGameEntry,
  type HiddenGameReason,
} from "@/lib/hiddenGames";
import { finalizePlaySession, noteGamePlayed } from "@/lib/playStats";
import { GameTile } from "./hub/GameTile";
import { SectionHeading } from "./hub/SectionHeading";
import { relatedGames } from "@/lib/relatedGames";
import { fakeLikes, fakePlays } from "@/lib/fakePlays";
import {
  applyGameSeo,
  applyGenreSeo,
  applyHomeSeo,
  gameGenre,
  gameIdFromPath,
  gameLongDescription,
  gamePath,
  genrePath,
  genreSlugFromPath,
  plainText,
} from "@/lib/seo";
import { SponsoredLink } from "./SponsoredLink";
import { GameDetail, type DetailGame } from "./GameDetail";
import { SHARE_EVENT } from "./ShareButton";
import { NativeAdCard } from "./NativeAdCard";
import { useAdFreeActive } from "@/lib/adFree";
import { RANDOM_GAME_EVENT } from "./RandomGameButton";
import { cachedCatalog, loadCatalog } from "@/lib/catalog";
import { isProxiedFreetogameUrl, proxiedFreetogameUrl } from "@/lib/freetogame";
import { loadDownloadedPackIds, onDownloadedPacksChange } from "@/lib/gamePacks";
import type { GameItem } from "@/data/gameItem";
import {
  applyGameSave,
  beginGameSaveSession,
  canSaveGame,
  captureGameSave,
  readGameSave,
  restoreGameSave,
} from "@/lib/gameSave";
import {
  loadCloudSave,
  rememberCloudSave,
  storeCloudSave,
  type AccountSession,
} from "@/lib/account";

export type { GameItem } from "@/data/gameItem";

const RECENT_GAMES_KEY = "polytrack_recent_games";
const RECENT_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_RECENT_GAMES = 6;
const SEARCH_PARAM = "q";
const CATEGORY_PARAM = "c";
// The catalog scrolls inside its own panel, so remember where it was left when a
// game takes over the screen.
const CATALOG_SCROLL_KEY = "polytrack_catalog_scroll_top";

const FAVORITES_GAMES_KEY = "polytrack_favorite_games";

function loadFavorites(): string[] {
  try {
    const raw = localStorage.getItem(FAVORITES_GAMES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export const CATEGORY_FILTERS = [
  { id: "all", label: "All Games" },
  { id: "recent", label: "Recently played" },
  { id: "favorites", label: "Favorites" },
  { id: "editors", label: "Editor's picks" },
  { id: "hidden", label: "Hidden" },
  { id: "trending", label: "Trending" },
  { id: "fresh", label: "Released this week" },
  { id: "quality", label: "Some Popular Games" },
  { id: "offline", label: "Offline" },
  { id: "flash", label: "Flash" },
  { id: "action", label: "Action" },
  { id: "driving", label: "Driving" },
  { id: "sports", label: "Sports" },
  { id: "arcade", label: "Arcade" },
  { id: "platformer", label: "Platformer" },
  { id: "adventure", label: "Adventure" },
  { id: "puzzle", label: "Puzzle" },
  { id: "casual", label: "Casual" },
  { id: "sandbox", label: "Sandbox" },
  { id: "horror", label: "Horror" },
  { id: "multiplayer", label: "Multiplayer" },
  { id: "shooting", label: "Shooting" },
  { id: "strategy", label: "Strategy" },
  { id: "idle", label: "Idle" },
  { id: "tools", label: "Tools" },
] as const;

const ALL_GAMES_PAGE_SIZE = 60;

// How often progress in a running game is checked for cloud saving.
const CLOUD_AUTOSAVE_MS = 45_000;

// Only the popular games above Jump back in keep cloud saves, and only when
// the game runs from this site so its browser storage can be read and written.
function canCloudSaveGame(game: GameItem): boolean {
  return QUALITY_GAME_ID_SET.has(game.id) && canSaveGame(game.url) && !isProxiedFreetogameUrl(game.url);
}

// The hand-picked top list, best first. The home mosaic reads this order:
// the strongest games sit highest and get the biggest square tiles. The box in
// the top-left corner holds the logo, search, Sites button, Settings gear and
// account menu.
const QUALITY_GAME_IDS = [
  "game-minecraft-1-8-wasm",
  "game-minecraft-1-12-2",
  "game-minecraft-beta",
  "game-retro-bowl",
  "polytrack-050",
  "game-bitlife",
  "game-openfront",
  "hf-krunker",
  "game-geometry-dash",
  "cdn-smash-karts",
  "hf-1v1lol",
  "game-paper-io-2",
  "game-snow-rider-3d",
  "game-drift-boss",
  "game-moto-x3m",
  "game-cookie-clicker",
  "game-tiny-fishing",
  "game-basketball-legends",
  "game-football-bros",
  "game-baseball-bros",
  "game-yohoho",
  "game-gunspin",
  "game-real-pool-3d",
  "game-only-up",
  "game-dune-dash",
  "game-drive-mad",
  "hf-monkey-mart",
  "hf-idle-breakout",
  "hf-baldis-basics",
  "game-bloons-td4",
  "hf-bloons-tower-defense",
  "game-krillion",
  "game-super-liquid-soccer",
  "og-dublix",
  "game-ovo",
  "game-ovo-2",
  "game-chess",
  "game-run3",
  "game-survival-race",
  "game-bottle-flip",
  "hf-moto-x3m-winter",
  "game-monster-track",
  "game-duck-life-5",
  "game-impossible-quiz",
  "game-impossible-quiz-2",
  "game-age-of-war",
  "game-awsome-tanks",
  "hf-awesometanks2",
  "game-five-nights-at-epstein",
  "game-bob-the-robber",
] as const;
const QUALITY_GAME_ID_SET: ReadonlySet<string> = new Set(QUALITY_GAME_IDS);

// Tile shapes in the popular mosaic, by rank: "b" big (2x2) or "s" small
// (1x1), square cells like Duck Math. The pattern packs tightly at every
// column count and gives the top games the large tiles.
const MOSAIC_SHAPES = "bsssbsssssbbssssbbssbssssbssbsbsssssbsssbsssssssss".split("") as Array<
  "s" | "b"
>;

function mosaicShape(index: number): "s" | "b" {
  return MOSAIC_SHAPES[index % MOSAIC_SHAPES.length];
}

// The All games, Jump back in and search mosaics use the same square tiles as
// the popular mosaic, with fewer big tiles so long lists stay easy to scan.
const ALL_GAME_SHAPES = "bsbsssssbsssssbssssssbsssssbsssssbssssssbsssss".split("") as Array<
  "s" | "b"
>;

function allGameShape(index: number): "s" | "b" {
  return ALL_GAME_SHAPES[index % ALL_GAME_SHAPES.length];
}

// Cover sizes for the two square tile sizes of the mosaic (see --tile in
// tailwind.css), so a small tile does not download a big cover.
const MOSAIC_BIG_SIZES =
  "(min-width: 1536px) 264px, (min-width: 1024px) 246px, (min-width: 768px) 230px, 46vw";
const MOSAIC_SMALL_SIZES =
  "(min-width: 1536px) 132px, (min-width: 1024px) 124px, (min-width: 768px) 116px, 32vw";
// The native sponsor card sits after this many cards of the All games grid, so
// it shows among the games instead of leading the grid.
const NATIVE_AD_AFTER_CARD = 6;

// The Released this week list, newest first. Each game carries the day it went
// live on the hub, and the list keeps this order instead of sorting by plays so
// a brand-new game is never buried at the end.
const FRESH_RELEASES = [
  { id: "game-slope", date: "2027-01-02" },
  { id: "game-temple-run-2", date: "2027-01-02" },
  { id: "game-pac-man", date: "2027-01-02" },
  { id: "game-jacksmith", date: "2027-01-02" },
  { id: "game-escape-the-prison", date: "2027-01-02" },
  { id: "game-uno", date: "2027-01-02" },
  { id: "game-clash-of-vikings", date: "2027-01-02" },
  { id: "game-helix-jump", date: "2027-01-02" },
  { id: "game-orb-farm", date: "2027-01-02" },
  { id: "game-pocket-champions", date: "2027-01-02" },
  { id: "game-blumgi-racers", date: "2027-01-02" },
  { id: "game-hollow-knight", date: "2027-01-02" },
  { id: "game-jewelanche", date: "2027-01-02" },
  { id: "game-tinycastle", date: "2027-01-02" },
  { id: "snake", date: "2027-01-02" },
  { id: "sky-hop", date: "2027-01-02" },
  { id: "2048", date: "2027-01-02" },
  { id: "tetris", date: "2027-01-02" },
  { id: "breakout", date: "2027-01-02" },
  { id: "hf-monkey-mart", date: "2026-12-13" },
  { id: "game-impossible-quiz-2", date: "2026-12-12" },
  { id: "game-ovo-2", date: "2026-12-12" },
  { id: "hf-baldis-basics", date: "2026-12-12" },
  { id: "game-bob-the-robber", date: "2026-12-12" },
  { id: "game-five-nights-at-epstein", date: "2026-12-12" },
  { id: "hf-idle-breakout", date: "2026-12-12" },
  { id: "game-football-bros", date: "2026-12-10" },
  { id: "game-baseball-bros", date: "2026-12-10" },
  { id: "game-minecraft-beta", date: "2026-12-09" },
  { id: "game-chess", date: "2026-12-08" },
  { id: "game-infinite-craft", date: "2026-12-07" },
  { id: "game-agar-io-lite", date: "2026-12-05" },
  { id: "game-krillion", date: "2026-12-04" },
  { id: "game-fireboy-and-watergirl", date: "2026-12-02" },
  { id: "game-basketball-legends", date: "2026-12-01" },
  { id: "game-paper-io-2", date: "2026-11-30" },
  { id: "game-dune-dash", date: "2026-11-29" },
  { id: "game-real-pool-3d", date: "2026-11-28" },
  { id: "game-snow-rider-3d", date: "2026-11-27" },
  { id: "game-only-up", date: "2026-11-26" },
] as const;
const FRESH_GAME_ID_SET: ReadonlySet<string> = new Set(
  FRESH_RELEASES.map((release) => release.id)
);

// Each genre gets its own accent colour so cards and chips read as distinct categories.
const CATEGORY_ACCENTS: Record<string, string> = {
  flash: "#f97316",
  action: "#ef4444",
  driving: "#eab308",
  sports: "#22c55e",
  arcade: "#a855f7",
  puzzle: "#06b6d4",
  casual: "#ec4899",
  multiplayer: "#3b82f6",
  shooting: "#f43f5e",
  strategy: "#14b8a6",
  idle: "#8b5cf6",
  tools: "#84cc16",
  platformer: "#10b981",
  adventure: "#0ea5e9",
  sandbox: "#f59e0b",
  horror: "#64748b",
};

// Every card is painted and labelled with the game's first matching genre.
function gameCategory(game: GameItem): CategoryId {
  const match = CATEGORY_FILTERS.map((cat) => cat.id).find(
    (id) => CATEGORY_ACCENTS[id] && matchesCategory(game, id as CategoryId)
  );
  return (match as CategoryId) ?? "arcade";
}

function gameAccent(game: GameItem) {
  return CATEGORY_ACCENTS[gameCategory(game)] ?? "#6366f1";
}

export type SpecialFilterId = "buggy" | "blocked";
export type CategoryId = (typeof CATEGORY_FILTERS)[number]["id"] | SpecialFilterId;

// Readable names for the catalog heading, e.g. "82 games in Driving".
const CATEGORY_NAMES: Record<CategoryId, string> = {
  all: "All Games",
  recent: "Recently played",
  favorites: "Favorites",
  editors: "Editor's picks",
  hidden: "Hidden games",
  trending: "Trending",
  fresh: "Released this week",
  quality: "Some Popular Games",
  offline: "Offline",
  flash: "Flash",
  action: "Action",
  driving: "Driving",
  sports: "Sports",
  arcade: "Arcade",
  puzzle: "Puzzle",
  casual: "Casual",
  multiplayer: "Multiplayer",
  shooting: "Shooting",
  strategy: "Strategy",
  idle: "Idle",
  tools: "Tools",
  platformer: "Platformer",
  adventure: "Adventure",
  sandbox: "Sandbox",
  horror: "Horror",
  buggy: "Error: bug",
  blocked: "Blocked",
};

type RecentGame = { id: string; playedAt: number };

function loadRecentGames(): RecentGame[] {
  try {
    const raw = localStorage.getItem(RECENT_GAMES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const cutoff = Date.now() - RECENT_WINDOW_MS;
    return parsed
      .filter(
        (entry): entry is RecentGame =>
          !!entry &&
          typeof entry.id === "string" &&
          typeof entry.playedAt === "number" &&
          entry.playedAt > cutoff
      )
      .slice(0, MAX_RECENT_GAMES);
  } catch {
    return [];
  }
}

export function initialSearchQuery() {
  try {
    return new URLSearchParams(window.location.search).get(SEARCH_PARAM) ?? "";
  } catch {
    return "";
  }
}

export function initialCategory(): CategoryId {
  // A /genre/<slug> page opens on that genre, the same filter ?c=<slug> shows.
  const genre = genreSlugFromPath();
  if (genre) return genre as CategoryId;
  try {
    const param = new URLSearchParams(window.location.search).get(CATEGORY_PARAM);
    if (param && (CATEGORY_FILTERS.some((c) => c.id === param) || param === "buggy" || param === "blocked")) {
      // A shared ?c=offline link should not hide every chip on an online device.
      if (param === OFFLINE_CATEGORY && navigator.onLine) return "all";
      return param as CategoryId;
    }
  } catch {}
  return "all";
}



const OFFLINE_CATEGORY = "offline";

function nameKey(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function urlKey(url: string) {
  return url.trim().toLowerCase().replace(/\/+$/, "");
}

// What the detail page's game frame may do. Third-party hosts get no top
// navigation: some free-game pages try to move the whole tab to an ad or a
// look-alike site the moment they load, which would throw the player out of
// the hub mid-game. Same-origin games and the FreeToGame proxy keep the rules
// the full-screen launcher already uses.
const SANDBOX_TOKENS =
  "allow-scripts allow-forms allow-popups allow-modals allow-downloads allow-pointer-lock allow-orientation-lock allow-presentation";

function isSameOriginGame(url: string) {
  try {
    return new URL(url, window.location.origin).origin === window.location.origin;
  } catch {
    return false;
  }
}

function gameFrameSandbox(url: string): string | undefined {
  if (isProxiedFreetogameUrl(url)) return SANDBOX_TOKENS;
  if (isSameOriginGame(url)) return undefined;
  return `${SANDBOX_TOKENS} allow-same-origin`;
}

// FreeToGame cards launch through this site's proxy so a blocked publisher host
// still opens the game inside the hub instead of a new tab.
function withProxiedGameUrls(games: GameItem[]): GameItem[] {
  return games.map((game) => {
    const url = proxiedFreetogameUrl(game.url);
    return url === game.url ? game : { ...game, url };
  });
}

function isSubdomainUrl(url: string) {
  try {
    return new URL(url, "https://benlaunches.icu").hostname.endsWith(".benlaunches.icu");
  } catch {
    return false;
  }
}

function sameGame(a: GameItem, b: GameItem) {
  if (a.id === b.id) return true;
  if (urlKey(a.url) === urlKey(b.url)) return true;
  const x = nameKey(a.name);
  const y = nameKey(b.name);
  if (!x || !y) return false;

  // Keep numbered sequels (e.g. Monster Tracks 2) distinct from the original title.
  const sequelNumber = (name: string) => name.match(/[0-9]+$/)?.[0] ?? "";
  if (sequelNumber(x) !== sequelNumber(y)) return false;

  return x === y || x.startsWith(y) || y.startsWith(x) || x.includes(y) || y.includes(x);
}

function preferredUrl(current: string, incoming: string) {
  if (!incoming || incoming === "#") return current;
  if (isSubdomainUrl(current) && !isSubdomainUrl(incoming)) return current;
  return incoming;
}

export function mergeCatalog(defaults: GameItem[], loaded: GameItem[]): GameItem[] {
  const remaining = [...loaded];
  const merged: GameItem[] = [];

  for (const item of defaults) {
    const index = remaining.findIndex((entry) => sameGame(item, entry));
    if (index === -1) {
      merged.push(item);
      continue;
    }
    const [match] = remaining.splice(index, 1);
    merged.push({
      ...item,
      url: preferredUrl(item.url, match.url),
      description:
        match.description && !match.description.includes("from games catalog")
          ? match.description
          : item.description,
      disabled: match.disabled ?? item.disabled,
      editorsPick: match.editorsPick ?? item.editorsPick,
      errorBug: match.errorBug ?? item.errorBug,
      verified: match.verified ?? item.verified
    });
  }

  for (const item of remaining) {
    if (!merged.some((entry) => sameGame(entry, item))) merged.push(item);
  }

  return merged;
}



function matchesCategory(game: GameItem, categoryId: CategoryId): boolean {
  if (categoryId === "all") return true;
  const tagsLower = game.tags.map((t) => t.toLowerCase());
  const nameLower = game.name.toLowerCase();

  switch (categoryId) {
    case "quality":
      return QUALITY_GAME_ID_SET.has(game.id);
    case "fresh":
      return FRESH_GAME_ID_SET.has(game.id);
    case "flash":
      return (
        tagsLower.includes("flash") ||
        game.url.toLowerCase().includes("flash") ||
        game.url.toLowerCase().includes("swf")
      );
    case "action":
      return (
        tagsLower.some((t) =>
          [
            "action",
            "combat",
            "3d combat",
            "arena",
            "brawler",
            "shooter",
            "tanks",
            "fighting",
            "crossover"
          ].includes(t)
        ) ||
        nameLower.includes("smash") ||
        nameLower.includes("brawl") ||
        nameLower.includes("tank") ||
        nameLower.includes("shootout") ||
        nameLower.includes("snout") ||
        nameLower.includes("happy wheels")
      );
    case "driving":
      return (
        tagsLower.some((t) =>
          [
            "driving",
            "racing",
            "tracks",
            "stunts",
            "drift",
            "4x4",
            "offroad",
            "cars",
            "sci-fi"
          ].includes(t)
        ) ||
        nameLower.includes("drive") ||
        nameLower.includes("moto") ||
        nameLower.includes("drift") ||
        nameLower.includes("hexgl") ||
        nameLower.includes("polytrack")
      );
    case "sports":
      return (
        tagsLower.some((t) => ["sports", "football", "basketball", "soccer"].includes(t)) ||
        nameLower.includes("bowl") ||
        nameLower.includes("basket")
      );
    case "arcade":
      return (
        tagsLower.some((t) =>
          [
            "arcade",
            "retro",
            "classic",
            "runner",
            "platformer",
            "skill",
            "speedrun",
            "parkour",
            "jumper",
            "rhythm"
          ].includes(t)
        ) ||
        nameLower.includes("jump") ||
        nameLower.includes("bird") ||
        nameLower.includes("run") ||
        nameLower.includes("ovo") ||
        nameLower.includes("hook") ||
        nameLower.includes("geometry") ||
        nameLower.includes("ice-cream") ||
        nameLower.includes("vex")
      );
    case "puzzle":
      return (
        tagsLower.some((t) =>
          [
            "puzzle",
            "logic",
            "quiz",
            "trivia",
            "brain",
            "challenge",
            "escape",
            "strategy",
            "tower defense",
            "math"
          ].includes(t)
        ) ||
        nameLower.includes("quiz") ||
        nameLower.includes("portal") ||
        nameLower.includes("school") ||
        nameLower.includes("bloxorz") ||
        nameLower.includes("2048") ||
        nameLower.includes("bloons") ||
        nameLower.includes("rope") ||
        nameLower.includes("cut the rope")
      );
    case "casual":
      return (
        tagsLower.some((t) =>
          [
            "casual",
            "idle",
            "clicker",
            "simulation",
            "cooking",
            "rpg",
            "pets",
            "training",
            "management",
            "fishing"
          ].includes(t)
        ) ||
        nameLower.includes("cookie") ||
        nameLower.includes("fishing") ||
        nameLower.includes("papa") ||
        nameLower.includes("duck") ||
        nameLower.includes("bitlife") ||
        nameLower.includes("behold")
      );
    case "multiplayer":
      return (
        tagsLower.some((t) =>
          ["multiplayer", "2 player", "battle", "co-op", "online", "pvp", "io"].includes(t)
        ) ||
        nameLower.includes("multiplayer") ||
        nameLower.includes("2 player")
      );
    case "shooting":
      return (
        tagsLower.some((t) => ["shooting", "shooter", "fps", "gun", "sniper", "tanks"].includes(t)) ||
        nameLower.includes("shoot") ||
        nameLower.includes("sniper") ||
        nameLower.includes("gun") ||
        nameLower.includes("war")
      );
    case "strategy":
      return (
        tagsLower.some((t) =>
          ["strategy", "tower defense", "tycoon", "management", "defense", "card", "rts"].includes(t)
        ) ||
        nameLower.includes("tower") ||
        nameLower.includes("tycoon") ||
        nameLower.includes("defense")
      );
    case "idle":
      return (
        tagsLower.some((t) =>
          ["idle", "clicker", "incremental", "upgrade", "simulation", "farming"].includes(t)
        ) ||
        nameLower.includes("idle") ||
        nameLower.includes("clicker") ||
        nameLower.includes("tycoon")
      );
    case "platformer":
      return (
        tagsLower.some((t) =>
          ["platformer", "parkour", "jumper", "runner", "speedrun", "obstacles", "reflex"].includes(t)
        ) ||
        nameLower.includes("jump") ||
        nameLower.includes("run")
      );
    case "adventure":
      return (
        tagsLower.some((t) =>
          ["adventure", "escape", "rpg", "quest", "survival", "space"].includes(t)
        ) ||
        nameLower.includes("adventure") ||
        nameLower.includes("quest")
      );
    case "sandbox":
      return tagsLower.some((t) =>
        ["sandbox", "physics", "building", "creation", "simulation", "3d physics"].includes(t)
      );
    case "horror":
      return (
        tagsLower.some((t) => ["horror", "scary", "zombie", "survival"].includes(t)) ||
        nameLower.includes("horror") ||
        nameLower.includes("zombie")
      );
    case "tools":
      return tagsLower.includes("tools") || tagsLower.includes("tool");
    default:
      return true;
  }
}

export function GameCatalog({
  onReportBug,
  bugReportOpen = false,
  searchQuery,
  onSearchQueryChange,
  selectedCategory,
  onSelectCategory,
  header,
  account = null,
}: {
  onReportBug?: (gameName?: string) => void;
  // While the report form is up it owns focus, not the game launcher.
  bugReportOpen?: boolean;
  // Search and the active filter live in the app and are passed down.
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  selectedCategory: CategoryId;
  onSelectCategory: (category: CategoryId) => void;
  // The top-left box (logo, search, Sites, Settings gear and account): a 2x2
  // tile in the home mosaic and a compact bar above filtered results.
  header?: React.ReactNode;
  // The signed-in player, when there is one. Popular games read and save their
  // progress through this account.
  account?: AccountSession | null;
}) {
  // Returning visitors start from the last catalog this browser saved, so the
  // board paints at once while the fresh copy loads in the background.
  const [games, setGames] = React.useState<GameItem[]>(() => withProxiedGameUrls(cachedCatalog()));
  const [catalogLoading, setCatalogLoading] = React.useState(true);
  const [catalogError, setCatalogError] = React.useState("");
  // The grid pages in, so a big category does not mount hundreds of cards at once.
  const [allGamesLimit, setAllGamesLimit] = React.useState(ALL_GAMES_PAGE_SIZE);
  // Shows the frosted fade at the top edge only once the board has scrolled.
  const [scrolledFromTop, setScrolledFromTop] = React.useState(false);
  const [launcherGame, setLauncherGame] = React.useState<GameItem | null>(null);
  const [launcherNonce, setLauncherNonce] = React.useState(0);
  const launcherReloadedRef = React.useRef(false);
  const [launcherLoaded, setLauncherLoaded] = React.useState(false);
  const launcherIframeRef = React.useRef<HTMLIFrameElement>(null);
  // False for the moment a signed-in player's cloud save is fetched and put
  // into storage, before the game frame is allowed to mount.
  const [launcherFrameReady, setLauncherFrameReady] = React.useState(true);
  // Each game open gets a number so a late cloud-save answer cannot touch a
  // game that opened after it.
  const openSeqRef = React.useRef(0);
  const accountRef = React.useRef<AccountSession | null>(account);
  accountRef.current = account;
  const [launcherIssue, setLauncherIssue] = React.useState<{ reason: HiddenGameReason; detail: string } | null>(null);
  // Minecraft 1.8 asks how to play before it starts. The choice is shown first,
  // and only then does the game open in the launcher.
  const [launchChoiceGame, setLaunchChoiceGame] = React.useState<GameItem | null>(null);
  // The launcher fades out before it unmounts, so leaving a game does not snap.
  const [launcherClosing, setLauncherClosing] = React.useState(false);
  const launcherCloseTimerRef = React.useRef<number | null>(null);
  // Every game opens on its own page (/game/<id>): the game loads in a stage and
  // suggestions sit beside it. The card that opened the page gets focus back
  // when the page closes.
  const launcherGameRef = React.useRef<GameItem | null>(null);
  launcherGameRef.current = launcherGame;
  const detailReturnFocusRef = React.useRef<HTMLElement | null>(null);
  // When the page was hidden, for the freeze recovery below.
  const hiddenSinceRef = React.useRef(0);
  // A phone pauses a game when the visitor leaves the app. Some games stay paused
  // when they come back, and the player has to reload the page. Once the hub is
  // visible again, send the game frame a visible event and a focus, so its own
  // pause code runs. This works for games served from this site (same origin).
  React.useEffect(() => {
    if (!launcherGame) return;
    let timerIds: number[] = [];
    const wakeFrame = () => {
      const frame = launcherIframeRef.current;
      if (!frame) return;
      try {
        const frameDocument = frame.contentDocument;
        const frameWindow = frame.contentWindow;
        if (!frameDocument || !frameWindow) return;
        frameDocument.dispatchEvent(new Event("visibilitychange"));
        frameWindow.dispatchEvent(new Event("focus"));
        frameWindow.dispatchEvent(new Event("resize"));
      } catch {
        // Another site's game cannot be reached from here; its own page handles it.
      }
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        hiddenSinceRef.current = Date.now();
        return;
      }
      const hiddenFor = hiddenSinceRef.current ? Date.now() - hiddenSinceRef.current : 0;
      hiddenSinceRef.current = 0;
      // A quick look at a notification does not need a wake up.
      if (hiddenFor < 1000) return;
      wakeFrame();
      timerIds.push(window.setTimeout(wakeFrame, 400), window.setTimeout(wakeFrame, 1500));
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pageshow", onVisibilityChange);
    window.addEventListener("focus", onVisibilityChange);
    return () => {
      timerIds.forEach((id) => window.clearTimeout(id));
      timerIds = [];
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pageshow", onVisibilityChange);
      window.removeEventListener("focus", onVisibilityChange);
    };
  }, [launcherGame]);

  React.useEffect(() => {
    return () => {
      if (launcherCloseTimerRef.current) window.clearTimeout(launcherCloseTimerRef.current);
    };
  }, []);
  const [recentIds, setRecentIds] = React.useState<Set<string>>(
    () => new Set(loadRecentGames().map((entry) => entry.id))
  );
  const [favoriteIds, setFavoriteIds] = React.useState<Set<string>>(() => new Set(loadFavorites()));
  const [buggyIds, setBuggyIds] = React.useState<Set<string>>(loadBuggyGameIds);

  React.useEffect(() => {
    return onBuggyGamesChange((updated) => setBuggyIds(updated));
  }, []);

  // Editor's picks are the catalog's own editorsPick flags; there is no
  // separate curated list any more.
  const isEditorPick = React.useCallback((game: GameItem) => !!game.editorsPick, []);

  const [blockedIds, setBlockedIds] = React.useState<Set<string>>(loadBlockedGameIds);
  // Per-game offline packs downloaded from Settings. The Offline filter is only
  // offered while the browser has no connection.
  const [offlinePackIds, setOfflinePackIds] = React.useState<Set<string>>(
    () => new Set(loadDownloadedPackIds())
  );
  React.useEffect(() => {
    return onDownloadedPacksChange((ids) => setOfflinePackIds(new Set(ids)));
  }, []);

  React.useEffect(() => {
    const goOnline = () => {
      // The offline filter disappears with the connection; keep a valid filter.
      if (selectedCategory === OFFLINE_CATEGORY) onSelectCategory("all");
    };
    window.addEventListener("online", goOnline);
    return () => window.removeEventListener("online", goOnline);
  }, [selectedCategory, onSelectCategory]);
  // Broken games are hidden from the main list, but a scan cannot see a game
  // that dies after loading, so the launcher adds its own detections here.
  const [hiddenGames, setHiddenGames] = React.useState<Record<string, HiddenGameEntry>>(loadHiddenGames);

  React.useEffect(() => {
    return onHiddenGamesChange((updated) => setHiddenGames(updated));
  }, []);

  const catalogScrollRef = React.useRef<HTMLDivElement>(null);
  // Sits at the end of the rendered grid and pulls in the next page on its own.
  const allGamesSentinelRef = React.useRef<HTMLDivElement>(null);
  const savedCatalogScrollRef = React.useRef(0);
  const catalogScrollTouchedRef = React.useRef(false);

  const rememberCatalogScroll = React.useCallback((top?: number) => {
    const value = Math.max(0, Math.round(top ?? catalogScrollRef.current?.scrollTop ?? 0));
    savedCatalogScrollRef.current = value;
    try {
      sessionStorage.setItem(CATALOG_SCROLL_KEY, String(value));
    } catch {}
  }, []);

  const scrollSaveTimerRef = React.useRef<number | null>(null);
  const handleCatalogScroll = React.useCallback((event: React.UIEvent<HTMLDivElement>) => {
    // Keep the position in memory at once, but write to session storage only
    // after scrolling pauses: a storage write on every scroll frame stutters.
    const value = Math.max(0, Math.round(event.currentTarget.scrollTop));
    setScrolledFromTop(value > 8);
    savedCatalogScrollRef.current = value;
    if (scrollSaveTimerRef.current) window.clearTimeout(scrollSaveTimerRef.current);
    scrollSaveTimerRef.current = window.setTimeout(() => {
      scrollSaveTimerRef.current = null;
      try {
        sessionStorage.setItem(CATALOG_SCROLL_KEY, String(savedCatalogScrollRef.current));
      } catch {}
    }, 150);
  }, []);

  React.useEffect(
    () => () => {
      if (scrollSaveTimerRef.current) window.clearTimeout(scrollSaveTimerRef.current);
    },
    []
  );

  const markCatalogScrollTouched = React.useCallback(() => {
    catalogScrollTouchedRef.current = true;
  }, []);

  // Returning from a game (including a fresh page load in this tab) should put
  // the reader back on the row they left.
  React.useEffect(() => {
    try {
      savedCatalogScrollRef.current = Number(sessionStorage.getItem(CATALOG_SCROLL_KEY) || "0") || 0;
    } catch {}
    if (savedCatalogScrollRef.current <= 0) return;
    const restore = () => {
      if (catalogScrollTouchedRef.current) return;
      const element = catalogScrollRef.current;
      if (element) element.scrollTop = savedCatalogScrollRef.current;
    };
    const frame = window.requestAnimationFrame(() => window.requestAnimationFrame(restore));
    const timers = [150, 600, 1500].map((delay) => window.setTimeout(restore, delay));
    return () => {
      window.cancelAnimationFrame(frame);
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  React.useEffect(() => {
    return onBlockedGamesChange((updated) => setBlockedIds(updated));
  }, []);

  const toggleFavorite = React.useCallback((id: string, event?: React.MouseEvent) => {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    const action = favoriteIds.has(id) ? "removed" : "added";
    setFavoriteIds((prev) => {
      const next = new Set(prev);
      if (action === "removed") {
        next.delete(id);
      } else {
        next.add(id);
      }
      try {
        localStorage.setItem(FAVORITES_GAMES_KEY, JSON.stringify(Array.from(next)));
      } catch {}
      return next;
    });
  }, [favoriteIds]);
  const markGamePlayed = React.useCallback((id: string) => {
    const next = [
      { id, playedAt: Date.now() },
      ...loadRecentGames().filter((entry) => entry.id !== id)
    ].slice(0, MAX_RECENT_GAMES);
    setRecentIds(new Set(next.map((entry) => entry.id)));
    try {
      localStorage.setItem(RECENT_GAMES_KEY, JSON.stringify(next));
    } catch {
      // Storage can be unavailable in private mode; the game link still works.
    }
  }, []);

  // The catalog ships as JSON instead of living in the bundle, so the hub shell
  // loads fast and the list can be cached or replaced without a new build.
  React.useEffect(() => {
    let active = true;
    loadCatalog()
      .then((loaded) => {
        if (!active) return;
        setGames((prev) => mergeCatalog(withProxiedGameUrls(loaded), prev));
        setCatalogError("");
      })
      .catch(() => {
        if (!active) return;
        setCatalogError("The game catalog could not be loaded. Check your connection and reload.");
      })
      .finally(() => {
        if (active) setCatalogLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  React.useEffect(() => {
    // The response carries s-maxage/stale-while-revalidate headers, so let the
    // browser and CDN reuse it instead of forcing a full download every visit.
    fetch("/games/config.json")
      .then((res) => {
        if (!res.ok) throw new Error("Config not found");
        return res.json();
      })
      .then((data) => {
        if (data && Array.isArray(data.games)) {
          const loaded: GameItem[] = data.games.map((g: any, idx: number) => ({
            id: `cfg-${g.subdomain || idx}`,
            name: g.name || "Game",
            url: g.url || "#",
            description: g.description || `${g.name} game from games catalog.`,
            tags: g.category ? [g.category.toUpperCase(), "Web"] : ["Catalog", "Web"],
            disabled: !!g.disabled,
            editorsPick: !!g.editorsPick,
            errorBug: !!g.errorBug || !!g.buggy,
            verified: !!g.verified
          }));

          // The catalog fetch may still be in flight; merging into whatever has
          // arrived so far keeps both sources (the catalog wins on duplicates).
          setGames((prev) => (prev.length ? mergeCatalog(prev, loaded) : prev));
        }
      })
      .catch(() => {});
  }, []);

  // Copies the game's current stored keys and uploads them when they changed
  // since the last cloud read or write. Guests and other games skip this, and
  // a game that writes nothing sends nothing.
  const flushLauncherSave = React.useCallback((game: GameItem | null, keepalive = false) => {
    if (!game || !accountRef.current || !canCloudSaveGame(game)) return;
    const frame = launcherGameRef.current?.id === game.id ? launcherIframeRef.current : null;
    const result = captureGameSave(game.id, frame);
    if (!result.ok) return;
    void storeCloudSave(game.id, result.items, { keepalive }).catch(() => {});
  }, []);

  const prepareCloudSave = React.useCallback(async (gameId: string, seq: number, token: string) => {
    // Never hold a game for long: on a slow or blocked network the game starts
    // with the progress this browser already has.
    let timedOut = false;
    const fallback = new Promise<null>((resolve) => {
      window.setTimeout(() => {
        timedOut = true;
        resolve(null);
      }, 2500);
    });
    const cloud = await Promise.race([loadCloudSave(gameId).catch(() => null), fallback]);
    if (openSeqRef.current !== seq) return;
    if (!timedOut && cloud && accountRef.current?.token === token) {
      try {
        const local = readGameSave(gameId);
        const cloudTime = Date.parse(cloud.updatedAt) || 0;
        if (local && local.savedAt > cloudTime) {
          // This browser holds newer progress than the server (for example a
          // save made before a dropped connection): keep it and upload it.
          rememberCloudSave(gameId, cloud.data);
          await storeCloudSave(gameId, local.items).catch(() => {});
        } else {
          applyGameSave(gameId, cloud.data, {
            replace: true,
            savedAt: cloudTime > 0 ? cloudTime : undefined,
          });
          rememberCloudSave(gameId, cloud.data);
        }
      } catch {
        // The game still opens with the browser's own copy.
      }
    }
    if (openSeqRef.current !== seq) return;
    setLauncherFrameReady(true);
  }, []);

  const openLauncher = React.useCallback(
    (game: GameItem) => {
      if (launcherCloseTimerRef.current) {
        window.clearTimeout(launcherCloseTimerRef.current);
        launcherCloseTimerRef.current = null;
      }
      const previous = launcherGameRef.current;
      // A suggestion swaps the game in place: save the one being left first.
      if (previous && previous.id !== game.id) flushLauncherSave(previous);
      if (!launcherGameRef.current) {
        // Keep the element that opened the game page; a suggestion switches
        // inside the page and must not overwrite it.
        detailReturnFocusRef.current = null;
        const active = document.activeElement;
        if (active instanceof HTMLElement && active !== document.body) {
          detailReturnFocusRef.current = active;
        }
      }
      catalogScrollTouchedRef.current = false;
      setLauncherClosing(false);
      // The saved copy goes back into this origin's storage before the frame
      // mounts, so the game reads it while it starts.
      beginGameSaveSession(game.id);
      if (isSameOriginGame(game.url) && !isProxiedFreetogameUrl(game.url)) {
        restoreGameSave(game.id);
      }
      const currentAccount = accountRef.current;
      const syncCloud = Boolean(currentAccount) && canCloudSaveGame(game);
      const seq = openSeqRef.current + 1;
      openSeqRef.current = seq;
      // Hold the frame for a moment while the cloud copy is fetched and put
      // into storage, so the game reads it as it starts.
      setLauncherFrameReady(!syncCloud);
      setLauncherGame(game);
      setLauncherNonce((value) => value + 1);
      launcherReloadedRef.current = false;
      setLauncherLoaded(false);
      setLauncherIssue(null);
      if (syncCloud && currentAccount) {
        void prepareCloudSave(game.id, seq, currentAccount.token);
      }
    },
    [flushLauncherSave, prepareCloudSave],
  );

  // A game that fails inside the launcher shows a small notice for this
  // session. It never hides the card: a blocked host or a slow frame on one
  // device is no reason to take the game away from everyone else.
  const flagLauncherBroken = React.useCallback(
    (_game: GameItem, reason: HiddenGameReason, detail: string) => {
      setLauncherIssue({ reason, detail });
    },
    [],
  );

  const inspectLauncherFrame = React.useCallback(
    (game: GameItem) => {
      // A proxied FreeToGame page runs sandboxed, so its document cannot be read.
      if (!isSameOriginGame(game.url) || isProxiedFreetogameUrl(game.url)) return;
      window.setTimeout(() => {
        try {
          const doc = launcherIframeRef.current?.contentDocument;
          const body = doc?.body;
          if (!doc || !body) return;
          const text = (body.innerText || body.textContent || "").replace(/\s+/g, " ").trim();
          const hasGameContent =
            !!doc.querySelector("canvas, embed, object, video, iframe, img, svg, audio") || doc.scripts.length > 0;
          if (/^(404|410)\b|page not found|the page could not be found|cannot get /i.test(text) && text.length < 300) {
            flagLauncherBroken(game, "not-found", `the game page says “${text.slice(0, 80)}”`);
          } else if (text.length < 10 && !hasGameContent) {
            flagLauncherBroken(game, "blank", "the game loaded with no visible content");
          }
        } catch {
          // Cross-origin frames cannot be inspected; the load/error events still cover them.
        }
      }, 2500);
    },
    [flagLauncherBroken],
  );

  const dismissLauncher = React.useCallback(() => {
    // Cancel any cloud save that is still loading for the game being closed,
    // so a late answer cannot write progress after the page is gone.
    openSeqRef.current += 1;
    // Capture the game's progress while its frame is still on screen.
    flushLauncherSave(launcherGameRef.current);
    setLauncherClosing(true);
    if (launcherCloseTimerRef.current) window.clearTimeout(launcherCloseTimerRef.current);
    launcherCloseTimerRef.current = window.setTimeout(() => {
      launcherCloseTimerRef.current = null;
      setLauncherGame(null);
      setLauncherClosing(false);
    }, 180);
  }, [flushLauncherSave]);

  const adFree = useAdFreeActive();

  const closeLauncher = React.useCallback(() => {
    finalizePlaySession();
    dismissLauncher();
  }, [dismissLauncher]);

  // Autosave for a signed-in player in a popular game: check for changed
  // progress every 45 seconds, and when the tab is hidden or unloaded. The
  // account module skips the request when nothing changed.
  React.useEffect(() => {
    if (!launcherGame || !account || !launcherFrameReady || !canCloudSaveGame(launcherGame)) return;
    const game = launcherGame;
    const timer = window.setInterval(() => flushLauncherSave(game), CLOUD_AUTOSAVE_MS);
    const onVisibility = () => {
      if (document.visibilityState === "hidden") flushLauncherSave(game);
    };
    const onPageHide = () => flushLauncherSave(game, true);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onPageHide);
    };
  }, [launcherGame, account, launcherFrameReady, flushLauncherSave]);

  // The browser history steps in and out of a game page like any other page.
  const gamesRef = React.useRef(games);
  gamesRef.current = games;
  const hiddenGamesRef = React.useRef(hiddenGames);
  hiddenGamesRef.current = hiddenGames;
  const openLauncherRef = React.useRef<(game: GameItem) => void>(() => {});
  openLauncherRef.current = openLauncher;
  const closeLauncherRef = React.useRef<() => void>(() => {});
  closeLauncherRef.current = closeLauncher;
  const skipNextHistoryPushRef = React.useRef(false);

  // Typing in the top-left search box while a game is open returns to the list,
  // so the results are on screen instead of hidden behind the game.
  const lastSearchRef = React.useRef(searchQuery);
  React.useEffect(() => {
    if (searchQuery === lastSearchRef.current) return;
    lastSearchRef.current = searchQuery;
    if (searchQuery.trim() && launcherGameRef.current) closeLauncherRef.current();
  }, [searchQuery]);

  React.useEffect(() => {
    const syncGameWithHistory = () => {
      const id = gameIdFromPath();
      const currentId = launcherGameRef.current?.id ?? null;
      if (!id) {
        if (currentId) closeLauncherRef.current();
        return;
      }
      if (id === currentId) return;
      const target = gamesRef.current.find(
        (entry) => entry.id === id && !entry.disabled && !hiddenGamesRef.current[entry.id]
      );
      if (target) {
        skipNextHistoryPushRef.current = true;
        openLauncherRef.current(target);
      }
    };
    window.addEventListener("popstate", syncGameWithHistory);
    return () => window.removeEventListener("popstate", syncGameWithHistory);
  }, []);

  const handleGameClick = (game: GameItem) => {
    noteGamePlayed(game.id, game.name);
    markGamePlayed(game.id);
    // The hub keeps the real play counts even though the UI shows placeholders.
    recordGameClick({ id: game.id, name: game.name, url: game.url }).catch(() => {});
  };

  // Every tile click, suggestion, shuffle and notification launch goes through
  // here. A playable game opens its own page (/game/<id>) at once.
  const launchGame = (game: GameItem, event?: React.MouseEvent) => {
    // The anchor never gets the chance to open a tab; disabled cards keep their
    // plain link.
    const embed = !game.disabled;
    if (!embed) {
      handleGameClick(game);
      return false;
    }
    event?.preventDefault();
    rememberCatalogScroll();
    // Minecraft 1.8 asks first: play here, or open a new tab. The new tab copy
    // is not ready yet, so the dialog shows it greyed out.
    if (game.id === "game-minecraft-1-8") {
      setLaunchChoiceGame(game);
      return true;
    }
    handleGameClick(game);
    openLauncher(game);
    return true;
  };

  // "Play here" in the Minecraft choice opens the game exactly like any other
  // tile does, so the play is counted.
  const startChosenGame = (game: GameItem) => {
    setLaunchChoiceGame(null);
    handleGameClick(game);
    openLauncher(game);
  };

  // Tiles and suggestions get one handler that never changes identity and
  // always calls the newest launchGame.
  const launchGameRef = React.useRef(launchGame);
  launchGameRef.current = launchGame;
  const playGame = React.useCallback(
    (game: GameItem, event?: React.MouseEvent) => launchGameRef.current(game, event),
    []
  );
  // Inside the game page, the next game stays on the same page.
  const playDetailGame = React.useCallback(
    (game: GameItem) => launchGameRef.current(game),
    []
  );

  // A shared /game/<id> address opens that game once the catalog has arrived,
  // and the launcher keeps the address in step while it runs. The address is a
  // real, indexable landing page, not a private app state.
  const deepLinkGameIdRef = React.useRef<string | null>(gameIdFromPath());
  React.useEffect(() => {
    const id = deepLinkGameIdRef.current;
    if (!id || launcherGame || games.length === 0) return;
    deepLinkGameIdRef.current = null;
    const game = games.find(
      (entry) => entry.id === id && !entry.disabled && !hiddenGames[entry.id]
    );
    if (!game) {
      if (gameIdFromPath()) window.history.replaceState(null, "", "/");
      applyHomeSeo(games);
      return;
    }
    handleGameClick(game);
    openLauncher(game);
  }, [games, hiddenGames, launcherGame, openLauncher]);

  const launcherWasOpenRef = React.useRef(false);
  // A game opened from a genre hub goes back to that hub when it closes.
  const genreReturnRef = React.useRef<string | null>(genreSlugFromPath());
  React.useEffect(() => {
    if (launcherGame) {
      const wasOpen = launcherWasOpenRef.current;
      launcherWasOpenRef.current = true;
      const openedFrom = genreSlugFromPath();
      if (openedFrom) genreReturnRef.current = openedFrom;
      applyGameSeo(launcherGame);
      const path = gamePath(launcherGame.id);
      // The list page to return to, with its search and category kept.
      const currentState = window.history.state as { from?: unknown } | null;
      let from =
        typeof currentState?.from === "string"
          ? currentState.from
          : `${window.location.pathname}${window.location.search}${window.location.hash}`;
      // A direct /game/<id> load has no list page behind it, so Back returns
      // to the home list instead of the game address it was opened on.
      if (gameIdFromPath(from.split(/[?#]/)[0])) from = "/";
      if (window.location.pathname !== path) {
        const state = { game: launcherGame.id, from };
        // Opening from the home page adds a history entry, so Back returns to
        // the list. A suggestion swap replaces the entry it came from.
        if (wasOpen || skipNextHistoryPushRef.current) {
          window.history.replaceState(state, "", path);
        } else {
          window.history.pushState(state, "", path);
        }
      }
      skipNextHistoryPushRef.current = false;
      return;
    }
    // A direct /game/<id> load is still resolving while the catalog arrives.
    // Keep the game's server-rendered head until it either opens or fails.
    if (deepLinkGameIdRef.current) return;
    // A /genre/<slug> page keeps its own title and canonical while the
    // catalog sits behind it.
    const genre = genreSlugFromPath();
    if (genre) {
      genreReturnRef.current = genre;
      applyGenreSeo(genre, games);
      return;
    }
    // Only rewrite the address when a game page was actually open. A direct
    // /game/<id> load keeps its URL while the catalog is still arriving, so a
    // reload during that moment does not drop the visitor on the catalog.
    if (launcherWasOpenRef.current && gameIdFromPath()) {
      launcherWasOpenRef.current = false;
      // Closing a game opened from a genre hub returns to that hub.
      if (genreReturnRef.current) {
        const returnGenre = genreReturnRef.current;
        genreReturnRef.current = null;
        applyGenreSeo(returnGenre, games);
        window.history.replaceState(null, "", genrePath(returnGenre));
        return;
      }
      const state = window.history.state as { from?: unknown } | null;
      let back = typeof state?.from === "string" && state.from.startsWith("/") ? state.from : "/";
      // Never land back on a game address while showing the list.
      if (gameIdFromPath(back.split(/[?#]/)[0])) back = "/";
      window.history.replaceState(null, "", back);
    }
    applyHomeSeo(games);
  }, [launcherGame, games]);

  // The shuffle button in the header asks for a random game; the catalog owns
  // the list, so it picks one and launches it the same way a card does.
  const launchRandomGameRef = React.useRef<() => void>(() => {});
  launchRandomGameRef.current = () => {
    const pool = games.filter((game) => !game.disabled && !hiddenGames[game.id]);
    if (pool.length === 0) return;
    const game = pool[Math.floor(Math.random() * pool.length)];
    launchGame(game);
  };
  React.useEffect(() => {
    const playRandomGame = () => launchRandomGameRef.current();
    window.addEventListener(RANDOM_GAME_EVENT, playRandomGame);
    return () => window.removeEventListener(RANDOM_GAME_EVENT, playRandomGame);
  }, []);

  // Closing the game page hands focus back to the tile that opened it.
  React.useEffect(() => {
    if (launcherGame) return;
    const target = detailReturnFocusRef.current;
    detailReturnFocusRef.current = null;
    if (target && target.isConnected) target.focus({ preventScroll: true });
  }, [launcherGame]);

  // The game page is a page, not a dialog: Escape leaves the game, and the
  // header stays usable while it is open.
  React.useEffect(() => {
    if (!launcherGame) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      if (document.querySelector('[role="dialog"]')) return;
      closeLauncher();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [launcherGame, closeLauncher]);

  React.useEffect(() => {
    if (!launcherGame) return;
    document.documentElement.dataset.gameLauncher = "open";
    return () => {
      delete document.documentElement.dataset.gameLauncher;
    };
  }, [launcherGame]);

  // The how-to-play choice closes with Escape, like the launcher does.
  React.useEffect(() => {
    if (!launchChoiceGame) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLaunchChoiceGame(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [launchChoiceGame]);

  // An ad tab can take the focus away while the game frame is still starting,
  // and the browser then leaves the frame on a blank page. Coming back to the
  // tab loads the frame once more, so the game appears without a manual
  // refresh.
  React.useEffect(() => {
    if (!launcherGame || launcherLoaded) return;
    const reloadOnReturn = () => {
      if (document.visibilityState !== "visible") return;
      if (launcherReloadedRef.current) return;
      launcherReloadedRef.current = true;
      setLauncherLoaded(false);
      setLauncherNonce((value) => value + 1);
    };
    document.addEventListener("visibilitychange", reloadOnReturn);
    return () => document.removeEventListener("visibilitychange", reloadOnReturn);
  }, [launcherGame, launcherLoaded]);

  // If the frame never reports a load, treat the game as erroring out and hide
  // it. The generous window keeps slow Unity downloads from being flagged.
  React.useEffect(() => {
    if (!launcherGame || launcherLoaded) return;
    const stuckTimer = window.setTimeout(() => {
      flagLauncherBroken(launcherGame, "error", "the game never finished loading (25s)");
    }, 25_000);
    return () => window.clearTimeout(stuckTimer);
  }, [launcherGame, launcherNonce, launcherLoaded, flagLauncherBroken]);

  // Keep search and category filter in the URL so filtered views can be shared or bookmarked.
  React.useEffect(() => {
    const url = new URL(window.location.href);
    if (searchQuery.trim()) url.searchParams.set(SEARCH_PARAM, searchQuery);
    else url.searchParams.delete(SEARCH_PARAM);

    if (selectedCategory && selectedCategory !== "all") {
      url.searchParams.set(CATEGORY_PARAM, selectedCategory);
    } else {
      url.searchParams.delete(CATEGORY_PARAM);
    }

    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }, [searchQuery, selectedCategory]);

  // The whole catalog is already in memory, so typing filters it locally with
  // no request and no debounce.

  // Trending is the ten most-played games by the same placeholder counts the
  // grid shows, so the filter matches what the cards say.
  const trendingIds = React.useMemo(
    () =>
      new Set(
        games
          .filter((game) => !game.disabled && !hiddenGames[game.id])
          .sort((a, b) => fakePlays(b.id) - fakePlays(a.id))
          .slice(0, 10)
          .map((game) => game.id)
      ),
    [games, hiddenGames]
  );

  const filteredGames = React.useMemo(() => {
    const trimmedQuery = searchQuery.trim();
    let list = games;
    if (selectedCategory !== "hidden") {
      list = list.filter((game) => !hiddenGames[game.id]);
    }
    if (selectedCategory === "favorites") {
      list = list.filter((game) => favoriteIds.has(game.id));
    } else if (selectedCategory === "recent") {
      list = list.filter((game) => recentIds.has(game.id));
    } else if (selectedCategory === "editors") {
      list = list.filter((game) => isEditorPick(game));
    } else if (selectedCategory === "hidden") {
      list = list.filter((game) => !!hiddenGames[game.id]);
    } else if (selectedCategory === "trending") {
      list = list.filter((game) => trendingIds.has(game.id));
    } else if (selectedCategory === "buggy") {
      list = list.filter((game) => buggyIds.has(game.id) || !!game.errorBug);
    } else if (selectedCategory === "blocked") {
      list = list.filter((game) => blockedIds.has(game.id));
    } else if (selectedCategory === OFFLINE_CATEGORY) {
      list = list.filter((game) => offlinePackIds.has(game.id));
    } else if (selectedCategory !== "all") {
      list = list.filter((game) => matchesCategory(game, selectedCategory));
    }
    if (!trimmedQuery) return list;
    const terms = trimmedQuery.toLowerCase().split(/\s+/).filter(Boolean);
    return list.filter((game) => {
      const searchableText = [game.name, game.description, ...game.tags]
        .join(" ")
        .toLowerCase();
      return terms.every((term) => searchableText.includes(term));
    });
  }, [games, selectedCategory, favoriteIds, buggyIds, blockedIds, trendingIds, hiddenGames, searchQuery, offlinePackIds, recentIds, isEditorPick]);

  const playableGames = React.useMemo(
    () => filteredGames.filter((game) => !game.disabled),
    [filteredGames]
  );
  const sortedPlayableGames = playableGames;

  const resetAllFilters = React.useCallback(() => {
    onSearchQueryChange("");
    onSelectCategory("all");
    document.getElementById("game-search")?.focus();
  }, [onSearchQueryChange, onSelectCategory]);

  const recentGameItems = React.useMemo(() => {
    const byId = new Map(games.map((game) => [game.id, game]));
    return loadRecentGames()
      .map((entry) => byId.get(entry.id))
      .filter((game): game is GameItem => !!game && !game.disabled && !hiddenGames[game.id]);
  }, [games, recentIds, hiddenGames]);

  const searching = searchQuery.trim().length > 0;

  const isFiltered = searching || selectedCategory !== "all";

  React.useEffect(() => {
    // A new search or category starts from the first page again.
    setAllGamesLimit(ALL_GAMES_PAGE_SIZE);
  }, [searchQuery, selectedCategory]);

  // The full grid pages itself in as the reader reaches the end. The button is
  // a fallback, and closing a game page mounts the list again, so reconnect
  // the observer whenever the launcher opens or closes.
  React.useEffect(() => {
    if (sortedPlayableGames.length <= allGamesLimit) return;
    const root = catalogScrollRef.current;
    const target = allGamesSentinelRef.current;
    if (!root || !target) return;
    if (typeof IntersectionObserver === "undefined") {
      setAllGamesLimit(sortedPlayableGames.length);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setAllGamesLimit((limit) =>
          limit < sortedPlayableGames.length ? limit + ALL_GAMES_PAGE_SIZE : limit
        );
      },
      { root, rootMargin: "0px 0px 600px 0px" }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [allGamesLimit, launcherGame, sortedPlayableGames.length]);

  // A game page closed back to the list puts the reader on the row they left.
  React.useEffect(() => {
    if (launcherGame) return;
    const top = savedCatalogScrollRef.current;
    if (top <= 0) return;
    const restore = () => {
      if (catalogScrollTouchedRef.current) return;
      const element = catalogScrollRef.current;
      if (element) element.scrollTop = top;
    };
    const frame = window.requestAnimationFrame(() => window.requestAnimationFrame(restore));
    const timer = window.setTimeout(restore, 150);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [launcherGame, catalogLoading]);

  // ---------------------------------------------------------------------------
  // Duck Math style home: a square mosaic of the top games around the
  // top-left box, then Jump back in, a filter row and the full grid. Every game
  // opens its own page (/game/<id>) with similar games beside it.
  // ---------------------------------------------------------------------------

  const showingHome = !isFiltered;

  const popularGames = React.useMemo(() => {
    const byId = new Map(
      games.filter((game) => !game.disabled && !hiddenGames[game.id]).map((game) => [game.id, game])
    );
    return QUALITY_GAME_IDS.map((id) => byId.get(id)).filter((game): game is GameItem => !!game);
  }, [games, hiddenGames]);

  const gridGames = React.useMemo(() => {
    const list = [...sortedPlayableGames];
    if (selectedCategory === "recent") {
      const order = new Map(loadRecentGames().map((entry, index) => [entry.id, index]));
      return list.sort((a, b) => (order.get(a.id) ?? 99) - (order.get(b.id) ?? 99));
    }
    return list.sort((a, b) => fakePlays(b.id) - fakePlays(a.id));
  }, [sortedPlayableGames, selectedCategory]);

  const detailSuggestions = React.useMemo<DetailGame[]>(() => {
    const current = launcherGame;
    if (!current) return [];
    const pool = games.filter((game) => !game.disabled && !hiddenGames[game.id]);
    return relatedGames(pool, current, 12).map((game) => ({
      game,
      plays: fakePlays(game.id),
      likes: fakeLikes(game.id),
      accent: gameAccent(game),
    }));
  }, [games, hiddenGames, launcherGame]);

  const hubFilters = CATEGORY_FILTERS.filter(
    (cat) => !["hidden", "trending", "fresh", "quality", "offline", "editors", "buggy", "blocked"].includes(cat.id)
  );

  const GAME_MOSAIC_CLASS = "hub-mosaic hub-mosaic-games";

  const selectFilter = (id: CategoryId) => {
    onSelectCategory(id);
    catalogScrollRef.current?.scrollTo({ top: 0, behavior: "auto" });
  };

  const gridTitle = searching
    ? `Results for “${searchQuery.trim()}”`
    : selectedCategory === "all"
      ? "All games"
      : CATEGORY_NAMES[selectedCategory];

  const renderTile = (game: GameItem, index: number, offset = 0) => {
    const shape = allGameShape(index + offset);
    return (
      <GameTile
        key={game.id}
        game={game}
        plays={fakePlays(game.id)}
        eager={index + offset < 4}
        fill
        sizes={shape === "b" ? MOSAIC_BIG_SIZES : MOSAIC_SMALL_SIZES}
        className={`hub-tile hub-tile-${shape}`}
        onPlay={playGame}
      />
    );
  };

  const visibleGridGames = gridGames.slice(0, allGamesLimit);
  const loadMoreGames = () =>
    setAllGamesLimit((limit) => Math.min(limit + ALL_GAMES_PAGE_SIZE, gridGames.length));

  return (
    <div
      className={`relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-none sm:rounded-3xl ${
        launcherGame ? "border border-white/[0.06] bg-[#0d1118]" : ""
      }`}
    >
      {launcherGame ? (
        (() => {
          // The same genre answer the served page and its BreadcrumbList use.
          const genre = gameGenre(launcherGame);
          const categoryLabel = genre?.label ?? CATEGORY_NAMES[gameCategory(launcherGame)];
          return (
            <GameDetail
              game={launcherGame}
              plays={fakePlays(launcherGame.id)}
              likes={fakeLikes(launcherGame.id)}
              accent={gameAccent(launcherGame)}
              categoryLabel={categoryLabel}
              genreHref={genre ? genrePath(genre.slug) : null}
              isFavorite={favoriteIds.has(launcherGame.id)}
              loading={!launcherLoaded}
              closing={launcherClosing}
              issueDetail={launcherIssue?.detail ?? null}
              iframeRef={launcherIframeRef}
              frameKey={`${launcherGame.id}-${launcherNonce}`}
              frameSrc={launcherGame.url}
              frameReady={launcherFrameReady}
              frameSandbox={gameFrameSandbox(launcherGame.url)}
              suggestions={detailSuggestions}
              onClose={closeLauncher}
              onToggleFavorite={() => toggleFavorite(launcherGame.id)}
              onShare={() => window.dispatchEvent(new Event(SHARE_EVENT))}
              onReport={() => onReportBug?.(launcherGame.name)}
              onReload={() => {
                flushLauncherSave(launcherGame);
                setLauncherLoaded(false);
                launcherReloadedRef.current = false;
                setLauncherNonce((value) => value + 1);
              }}
              onKeepVisible={() => {
                restoreGame(launcherGame.id);
                setLauncherIssue(null);
              }}
              onOpenGame={playDetailGame}
              onFrameLoad={() => {
                setLauncherLoaded(true);
                inspectLauncherFrame(launcherGame);
              }}
              onFrameError={() => {
                setLauncherLoaded(true);
                flagLauncherBroken(launcherGame, "error", "the browser could not load the game");
              }}
            />
          );
        })()
      ) : (
        <>
          <h1 className="sr-only">Play fun math puzzle games to boost your knowledge</h1>
          <div
            id="game-catalog-scroll"
            ref={catalogScrollRef}
            onScroll={handleCatalogScroll}
            onWheel={markCatalogScrollTouched}
            onTouchStart={markCatalogScrollTouched}
            onKeyDown={markCatalogScrollTouched}
            className="min-h-0 flex-1 overflow-y-auto"
          >
            <div className="hub-board mx-auto flex w-full max-w-[110rem] flex-col gap-6 px-1 pb-10 pt-1.5 sm:gap-8 sm:px-3 sm:pb-8 sm:pt-3">
              {catalogError && (
                <p role="alert" className="rounded-2xl border-2 border-red-700/30 bg-white/95 px-3.5 py-3 text-xs font-semibold text-red-700">
                  {catalogError}
                </p>
              )}

              {/* The top games fill the mosaic around the top-left box. */}
              <div className={showingHome ? "hub-mosaic" : "flex justify-start"}>
                <div className={showingHome ? "hub-corner-box" : "w-full sm:w-[36rem]"}>{header}</div>
                {showingHome &&
                  popularGames.map((game, index) => {
                    const shape = mosaicShape(index);
                    return (
                      <GameTile
                        key={game.id}
                        game={game}
                        plays={fakePlays(game.id)}
                        eager={index < 4}
                        fill
                        sizes={shape === "b" ? MOSAIC_BIG_SIZES : MOSAIC_SMALL_SIZES}
                        className={`hub-tile hub-tile-${shape}`}
                        onPlay={playGame}
                      />
                    );
                  })}
              </div>

              {catalogLoading && games.length === 0 && (
                <section aria-label="Loading games" role="status">
                  <SectionHeading id="hub-loading-heading" title="Loading games…" />
                  <div className={GAME_MOSAIC_CLASS} aria-hidden="true">
                    {Array.from({ length: 14 }).map((_, index) => {
                      const shape = allGameShape(index);
                      return (
                        <div
                          key={index}
                          className={`hub-tile hub-tile-${shape} animate-pulse rounded-[18px] border-[3px] border-white/70 bg-white/35`}
                        />
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Longer guides for every popular game above, folded away until
                  someone wants the details. The text is in the page for search. */}
              {showingHome && popularGames.length > 0 && (
                <details className="hub-guides group rounded-2xl border-2 border-[#2f6b3c]/20 bg-white/70 open:bg-white/85">
                  <summary className="flex cursor-pointer list-none items-center gap-2.5 rounded-2xl px-3.5 py-3 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#12351f] [&::-webkit-details-marker]:hidden">
                    <span className="text-sm font-extrabold text-[#12351f] sm:text-base">Popular game guides</span>
                    <span className="rounded-full border border-[#2f6b3c]/20 bg-white/80 px-2 py-0.5 text-[11px] font-bold text-[#2f6b3c]">{popularGames.length}</span>
                    <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-bold text-[#2f6b3c]">
                      <span className="group-open:hidden">Show descriptions</span>
                      <span className="hidden group-open:inline">Hide descriptions</span>
                      <ChevronDown aria-hidden="true" className="h-4 w-4 transition-transform group-open:rotate-180" />
                    </span>
                  </summary>
                  <div className="grid gap-2 border-t border-[#2f6b3c]/15 p-3 sm:grid-cols-2 xl:grid-cols-3">
                    {popularGames.map((game) => (
                      <article key={game.id} className="rounded-xl border border-[#2f6b3c]/12 bg-white/75 p-3">
                        <a
                          href={gamePath(game.id)}
                          onClick={(event) => playGame(game, event)}
                          className="text-sm font-extrabold text-[#12351f] underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#12351f]"
                        >
                          {game.name}
                        </a>
                        <p className="mt-1 text-xs leading-relaxed text-[#3f6049]">
                          {plainText(gameLongDescription(game))}
                        </p>
                      </article>
                    ))}
                  </div>
                </details>
              )}

              {/* Jump back in: only when this browser has history. Every cover
                  uses the same small square so the row reads as one set. */}
              {showingHome && recentGameItems.length > 0 && (
                <section aria-labelledby="hub-recent-heading">
                  <SectionHeading id="hub-recent-heading" title="Jump back in" count={recentGameItems.length} />
                  <div className={GAME_MOSAIC_CLASS}>
                    {recentGameItems.slice(0, 6).map((game) => (
                      <GameTile
                        key={game.id}
                        game={game}
                        plays={fakePlays(game.id)}
                        onPlay={playGame}
                        fill
                        sizes={MOSAIC_SMALL_SIZES}
                        className="hub-tile hub-tile-s"
                      />
                    ))}
                  </div>
                </section>
              )}

              {/* Category chips and the full grid (or the filtered results). */}
              <section aria-labelledby="hub-browse-heading">
                <SectionHeading id="hub-browse-heading" title={gridTitle} count={gridGames.length} />
                <div
                  role="group"
                  aria-label="Filter games by category"
                  className="no-scrollbar -mx-1 mb-4 flex gap-1.5 overflow-x-auto px-1 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
                >
                  {hubFilters.map((cat) => {
                    const active = selectedCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => selectFilter(cat.id as CategoryId)}
                        aria-pressed={active}
                        className={`inline-flex h-9 shrink-0 cursor-pointer items-center rounded-xl border-2 px-3 text-xs font-bold transition-[background-color,border-color,transform,box-shadow] duration-150 hover:-translate-y-0.5 active:translate-y-0 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#12351f] ${
                          active
                            ? "border-[#1f5a33] bg-[#ffd43b] text-[#1a1404] shadow-[0_3px_0_0_rgba(20,74,38,0.35)]"
                            : "border-white/80 bg-white/90 text-[#1c4a2c] shadow-[0_2px_0_0_rgba(20,74,38,0.2)] hover:border-white hover:bg-white"
                        }`}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>

                {visibleGridGames.length > 0 && (
                  <>
                    <div className={GAME_MOSAIC_CLASS}>
                      {!adFree ? (
                        <>
                          {visibleGridGames
                            .slice(0, NATIVE_AD_AFTER_CARD)
                            .map((game, index) => renderTile(game, index))}
                          <NativeAdCard framed className="hub-tile hub-tile-b" />
                          {visibleGridGames
                            .slice(NATIVE_AD_AFTER_CARD)
                            .map((game, index) => renderTile(game, index + NATIVE_AD_AFTER_CARD))}
                        </>
                      ) : (
                        visibleGridGames.map((game, index) => renderTile(game, index))
                      )}
                    </div>
                    {/* Pages the grid in as the reader nears the end. The button
                        is a fallback when the observer can not run. */}
                    {gridGames.length > allGamesLimit && (
                      <div ref={allGamesSentinelRef} className="mt-4 flex flex-col items-center gap-2">
                        <button
                          type="button"
                          onClick={loadMoreGames}
                          className="inline-flex cursor-pointer items-center gap-2 rounded-xl border-2 border-[#1f5a33] bg-[#ffd43b] px-4 py-2.5 text-sm font-extrabold text-[#1a1404] shadow-[0_3px_0_0_rgba(20,74,38,0.35)] transition-[background-color,transform] hover:-translate-y-0.5 hover:bg-[#ffe066] active:translate-y-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#12351f]"
                        >
                          Load more games
                          <span className="rounded-full bg-[#1a1404]/10 px-2 py-0.5 text-[11px] font-bold">
                            {Math.max(0, gridGames.length - allGamesLimit)} left
                          </span>
                        </button>
                        <p className="m-0 text-[11px] font-medium text-[#3f6b4d]">More games also load on their own as you reach the bottom.</p>
                      </div>
                    )}
                  </>
                )}

                {!catalogLoading && filteredGames.length === 0 && (
                  <div className="flex flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-white/70 bg-white/35 px-4 py-12 text-center">
                    <Gamepad2 aria-hidden="true" className="h-8 w-8 text-[#2f6b3c]/60" />
                    <p className="m-0 text-sm font-bold text-[#12351f]">
                      {searching
                        ? `No games found for “${searchQuery.trim()}”`
                        : selectedCategory === "favorites"
                          ? "No favorite games yet"
                          : selectedCategory === "recent"
                            ? "No recently played games yet"
                            : "No games match this filter"}
                    </p>
                    <p className="m-0 max-w-[22rem] text-xs font-medium leading-relaxed text-[#3f6b4d]">
                      {searching
                        ? "Try a shorter word or a different game name."
                        : selectedCategory === "favorites"
                          ? "Open a game and tap the heart to save it here."
                          : "Tap a category above or show all games."}
                    </p>
                    <button
                      type="button"
                      onClick={resetAllFilters}
                      className="mt-1 inline-flex cursor-pointer items-center gap-1.5 rounded-xl border-2 border-[#1f5a33] bg-[#ffd43b] px-3.5 py-2 text-xs font-bold text-[#1a1404] shadow-[0_3px_0_0_rgba(20,74,38,0.35)] transition-colors hover:bg-[#ffe066] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#12351f]"
                    >
                      <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
                      Show all games
                    </button>
                  </div>
                )}
              </section>

              {showingHome && (
                <SponsoredLink
                  tone="light"
                  className="rounded-2xl border-2 border-white/50 bg-white/55 px-3 py-2"
                />
              )}
            </div>
          </div>
          <div aria-hidden="true" className={`top-edge-blur ${scrolledFromTop ? "is-visible" : ""}`} />
          <div aria-hidden="true" className="bottom-edge-blur" />
        </>
      )}

      {/* Minecraft 1.8 asks first how to play. The in-page game page is the way
          in for now; the new-tab copy is not ready, so its card stays closed. */}
      {launchChoiceGame && typeof document !== "undefined"
        ? createPortal(
            <div
              className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4 animate-enter"
              onClick={(event) => {
                if (event.target === event.currentTarget) setLaunchChoiceGame(null);
              }}
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="launch-choice-title"
                className="w-full max-w-md rounded-2xl border border-white/[0.09] bg-[#171c26] p-4 text-zinc-100 shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)] animate-enter sm:p-5"
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-300">
                    <Boxes aria-hidden="true" className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 id="launch-choice-title" className="text-base font-semibold leading-snug">
                      {launchChoiceGame.name}
                    </h2>
                    <p className="mt-0.5 text-xs leading-relaxed text-zinc-400">Choose how to play.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setLaunchChoiceGame(null)}
                    aria-label="Close"
                    className="-mr-1 -mt-1 inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/[0.06] text-zinc-300 transition-colors hover:bg-white/[0.12] hover:text-white"
                  >
                    <X aria-hidden="true" className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    autoFocus
                    onClick={() => startChosenGame(launchChoiceGame)}
                    className="flex h-full cursor-pointer flex-col items-start gap-1.5 rounded-xl border border-white/[0.12] bg-white/[0.05] p-3 text-left transition-colors hover:border-white/25 hover:bg-white/[0.09] focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                  >
                    <span className="flex items-center gap-1.5 text-sm font-semibold text-zinc-100">
                      <Play aria-hidden="true" className="h-3.5 w-3.5 text-emerald-300" />
                      Play here
                    </span>
                    <span className="rounded-full bg-amber-400/15 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                      Laggy
                    </span>
                    <span className="text-[11px] leading-relaxed text-zinc-400">
                      Runs in this page. It may be slow.
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled
                    className="flex h-full cursor-not-allowed flex-col items-start gap-1.5 rounded-xl border border-white/[0.06] bg-white/[0.015] p-3 text-left"
                  >
                    <span className="flex items-center gap-1.5 text-sm font-semibold text-zinc-500">
                      <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
                      New tab (faster)
                    </span>
                    <span className="rounded-full border border-white/[0.08] px-2 py-0.5 text-[10px] font-semibold text-zinc-500">
                      Coming soon
                    </span>
                    <span className="text-[11px] leading-relaxed text-zinc-500">
                      Opens the game in a new tab.
                    </span>
                  </button>
                </div>
              </div>
            </div>,
            document.body
          )
        : null}
    </div>
  );
}
