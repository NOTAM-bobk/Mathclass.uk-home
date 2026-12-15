import * as React from "react";
import { createPortal } from "react-dom";
import { Play, Gamepad2, CheckCircle2, Clock3, RotateCcw, X, Flame, Sparkles, Rocket, Check, Heart, Bug, BadgeCheck, Ban, Star, ArrowLeft, ExternalLink, EyeOff, AlertTriangle, ChevronLeft, ChevronRight, LayoutGrid, Zap, Car, Trophy, Puzzle, Coffee, Users, Crosshair, Swords, Hourglass, Wrench, Layers, Compass, Boxes, Footprints, Ghost, Smartphone, Save } from "lucide-react";
import { loadBuggyGameIds, onBuggyGamesChange } from "@/lib/buggyGames";
import { loadVerifiedGameIds, onVerifiedGamesChange } from "@/lib/verifiedGames";
import { loadNotMobileGameIds, onNotMobileGamesChange } from "@/lib/notMobileGames";
import { loadBlockedGameIds, onBlockedGamesChange, getRandomBlockedEmoji } from "@/lib/blockedGames";
import { loadGameStats, recordGameClick, type GameStats } from "@/lib/hubApi";
import {
  loadHiddenGames,
  onHiddenGamesChange,
  restoreGame,
  type HiddenGameEntry,
  type HiddenGameReason,
} from "@/lib/hiddenGames";
import { finalizePlaySession, noteGamePlayed } from "@/lib/playStats";
import { formatPlays, totalPlays } from "@/lib/playCounts";
import { loadGameCardLayout, onGameCardLayoutChange, type GameCardLayout } from "@/lib/gameCardLayout";
import { loadGameOfTheDayId, onGameOfTheDayChange } from "@/lib/gameOfTheDay";
import { GameCoverArt } from "./GameCoverArt";
import { SeoContent } from "./SeoContent";
import {
  applyGameSeo,
  applyGenreSeo,
  applyHomeSeo,
  gameGenre,
  gameIdFromPath,
  gamePath,
  genrePath,
  genreSlugFromPath,
  plainText,
} from "@/lib/seo";
import { SponsoredLink } from "./SponsoredLink";
import { GameDetail, type DetailCount, type DetailGame } from "./GameDetail";
import { SHARE_EVENT } from "./ShareButton";
import { CatalogAdSlot } from "./CatalogAdSlot";
import { NativeAdCard } from "./NativeAdCard";
import { useAdFreeActive } from "@/lib/adFree";
import { RANDOM_GAME_EVENT } from "./RandomGameButton";
import { useDialogFocus } from "@/lib/dialogFocus";
import { keepGameKeyboardOpen } from "@/lib/gameKeyboard";
import { loadCatalog } from "@/lib/catalog";
import { isProxiedFreetogameUrl, proxiedFreetogameUrl } from "@/lib/freetogame";
import { detectOffline, loadDownloadedPackIds, onDownloadedPacksChange } from "@/lib/gamePacks";
import type { GameItem } from "@/data/gameItem";
import { buildInGameReportUrl } from "@/lib/siteMeta";
import { beginGameSaveSession, captureGameSave, restoreGameSave } from "@/lib/gameSave";
import { SITE_VERSION } from "@/lib/changelog";

export type { GameItem } from "@/data/gameItem";

const RECENT_GAMES_KEY = "polytrack_recent_games";
const RECENT_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_RECENT_GAMES = 6;
const SEARCH_PARAM = "q";
const CATEGORY_PARAM = "c";
// The catalog scrolls inside its own panel, so remember where it was left when a
// game takes over the screen.
const CATALOG_SCROLL_KEY = "polytrack_catalog_scroll_top";

const CHIP_STYLE: React.CSSProperties = {
  borderRadius: 999,
  background: "rgba(255, 255, 255, 0.04)",
  boxShadow: "inset 0 0 0 1px rgba(255, 255, 255, 0.02), inset 0 1px 0 0 rgba(255, 255, 255, 0.04)",
};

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

// The home catalog is a stack of genre shelves. Each shelf is two rows thick and
// scrolls sideways as one gesture.
const SHELF_GAME_LIMIT = 24;
// A shelf reserves room for its rows before it scrolls into view, so the page
// does not jump when a tall shelf paints.
const SHELF_INTRINSIC_SIZE = {
  2: "[contain-intrinsic-size:auto_30rem]",
  3: "[contain-intrinsic-size:auto_45rem]",
  4: "[contain-intrinsic-size:auto_60rem]",
} as const;
const SHELF_ROWS_CLASS = { 2: "grid-rows-2", 3: "grid-rows-3", 4: "grid-rows-4" } as const;
// Sideways scrolling into a shelf's edge appends this many cards, and the full
// grid appends its own page as the reader nears the end of the rendered cards.
const SHELF_LOAD_MORE_STEP = 24;
const ALL_GAMES_PAGE_SIZE = 60;
// A shelf rests a few pixels right of zero because of its own px-1 padding and
// scroll snapping, so the left arrow waits until the row is really scrolled.
const SHELF_EDGE_SLACK_PX = 16;
// Sideways scrolling into the end of a shelf fetches the next batch of that
// category on the spot, so the row keeps going instead of dead-ending at 24.
const SHELF_EDGE_LOAD_PX = 64;
const GENRE_SHELVES = [
  "action",
  "driving",
  "sports",
  "arcade",
  "platformer",
  "puzzle",
  "adventure",
  "casual",
  "sandbox",
  "multiplayer",
  "shooting",
  "strategy",
  "idle",
  "horror",
  "flash",
  "tools",
] as const;

// The hand-picked popular shelf under Top 10 today. This list decides which
// games make it; on the page they are ordered by plays, most played first, and
// games with the same plays keep the order they have here.
const QUALITY_GAME_IDS = [
  "game-minecraft-1-8-wasm",
  "hf-baldis-basics",
  "game-minecraft-1-12-2",
  "game-minecraft-beta",
  "game-openfront",
  "hf-krunker",
  "game-yohoho",
  "hf-1v1lol",
  "game-paper-io-2",
  "game-dune-dash",
  "game-real-pool-3d",
  "game-snow-rider-3d",
  "game-only-up",
  "game-gunspin",
  "game-basketball-legends",
  "game-baseball-bros",
  "game-football-bros",
  "game-retro-bowl",
  "game-awsome-tanks",
  "hf-awesometanks2",
  "game-drift-boss",
  "game-drive-mad",
  "game-krillion",
  "hf-idle-breakout",
  "hf-monkey-mart",
  "game-five-nights-at-epstein",
  "game-bob-the-robber",
  "game-moto-x3m",
  "game-monster-track",
  "game-duck-life-5",
  "game-impossible-quiz",
  "game-impossible-quiz-2",
  "game-age-of-war",
  "hf-bloons-tower-defense",
  "game-bloons-td4",
  "game-super-liquid-soccer",
  "og-dublix",
  "game-ovo",
  "game-ovo-2",
  "game-chess",
  "game-run3",
  "game-bitlife",
  "game-cookie-clicker",
  "game-tiny-fishing",
  "polytrack-050",
  "game-survival-race",
  "game-bottle-flip",
  "hf-moto-x3m-winter",
  "cdn-smash-karts",
  "game-geometry-dash",
] as const;
const QUALITY_GAME_ID_SET: ReadonlySet<string> = new Set(QUALITY_GAME_IDS);
// The native sponsor card sits after this many cards of the popular grid, so it
// shows among the games instead of leading the shelf.
const NATIVE_AD_AFTER_CARD = 6;

// The Released this week shelf, newest first. Each game carries the day it went
// live on the hub, and the shelf keeps this order instead of sorting by plays so
// a brand-new game is never buried at the end.
const FRESH_RELEASES = [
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

// The hero carousel leads with these three games, in this order. If none of them
// is playable, it falls back to today's pick and the editor's picks.
const HERO_GAME_IDS = [
  "game-five-nights-at-epstein",
  "hf-idle-breakout",
  "game-impossible-quiz",
] as const;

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

// Each genre's heading carries its line icon instead of an emoji, which keeps
// the shelves on the same drawing system as the rest of the chrome.
const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  flash: Layers,
  action: Zap,
  driving: Car,
  sports: Trophy,
  arcade: Gamepad2,
  puzzle: Puzzle,
  casual: Coffee,
  multiplayer: Users,
  shooting: Crosshair,
  strategy: Swords,
  idle: Hourglass,
  tools: Wrench,
  quality: Sparkles,
  fresh: Rocket,
  platformer: Footprints,
  adventure: Compass,
  sandbox: Boxes,
  horror: Ghost,
};

// The shelf headings use an emoji instead of a line icon, so each genre has a
// face of its own at a glance. Some Popular Games gets the chart picture.
const CATEGORY_EMOJI: Record<string, string> = {
  flash: "🎬",
  action: "🔫",
  driving: "🏎️",
  sports: "⚽",
  arcade: "🕹️",
  puzzle: "🧩",
  casual: "☕",
  multiplayer: "👥",
  shooting: "🎯",
  strategy: "♟️",
  idle: "⏳",
  tools: "🔧",
  quality: "📈",
  fresh: "🚀",
  platformer: "🏃",
  adventure: "🧭",
  sandbox: "📦",
  horror: "👻",
};

/** The emoji that leads a shelf heading. */
function ShelfEmoji({ emoji }: { emoji: string }) {
  return (
    <span aria-hidden="true" className="shrink-0 text-sm leading-none">
      {emoji}
    </span>
  );
}

// Covers are all the same 16:10 size; the two layouts only differ in density.
const MOSAIC_GRID_CLASS =
  "grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4";
const CLASSIC_GRID_CLASS = "grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-3";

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

/** Soft blur over both clipped edges of a sideways scroller. */
function ScrollEdgeBlur() {
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-6 backdrop-blur-[2px] [mask-image:linear-gradient(to_right,black,transparent)] [-webkit-mask-image:linear-gradient(to_right,black,transparent)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-6 backdrop-blur-[2px] [mask-image:linear-gradient(to_left,black,transparent)] [-webkit-mask-image:linear-gradient(to_left,black,transparent)]"
      />
    </>
  );
}

// The rank numeral that stands beside each card: metal for the podium places,
// a quiet grey for four to ten. The numbers carry the ranking, so the cards can
// stay small.
function topTenRank(index: number) {
  if (index === 0) {
    return "bg-gradient-to-b from-amber-100 via-amber-300 to-amber-500 bg-clip-text text-transparent drop-shadow-[0_2px_10px_rgba(251,191,36,0.35)]";
  }
  if (index === 1) {
    return "bg-gradient-to-b from-white via-zinc-200 to-zinc-500 bg-clip-text text-transparent";
  }
  if (index === 2) {
    return "bg-gradient-to-b from-orange-200 via-orange-300 to-orange-600 bg-clip-text text-transparent";
  }
  return "text-white/30 group-hover:text-amber-200/80";
}

// The same ranked row backs the Trending page and the home-page chart.
function TopTenChart({
  games,
  onLaunch,
  title = "Top 10 today",
  badge = "Past 24 hours",
  allTime = false,
}: {
  games: GameItem[];
  onLaunch: (game: GameItem, event: React.MouseEvent) => void;
  title?: string;
  badge?: string;
  allTime?: boolean;
}) {
  const scrollerRef = React.useRef<HTMLDivElement>(null);
  useStartAtFront(scrollerRef, games.length);

  return (
    <section aria-labelledby="top-ten-heading" className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <h3
          id="top-ten-heading"
          className="flex items-center gap-1.5 text-base font-semibold text-zinc-100"
        >
          {allTime ? (
            <Trophy aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-amber-300" />
          ) : (
            <span aria-hidden="true" className="text-sm leading-none">
              🔥
            </span>
          )}
          {title}
        </h3>
        <span aria-hidden="true" className="h-px flex-1 bg-white/[0.07]" />
        <span className="rounded-full bg-amber-400/15 px-2 py-0.5 text-xs font-semibold text-amber-300">
          {badge}
        </span>
      </div>
      {games.length === 0 ? (
        <p className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-4 text-xs text-zinc-500">
          No games to chart yet. The chart fills as people play.
        </p>
      ) : (
      <div className="relative">
        <div
          ref={scrollerRef}
          className="-mx-1 flex snap-x gap-2 overflow-x-auto px-1 pb-1.5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        >
          {games.map((game, index) => {
            const plays = totalPlays(game);
            return (
              <a
                key={game.id}
                href={gamePath(game.id)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(event) => onLaunch(game, event)}
                aria-label={`Number ${index + 1}: ${game.name}`}
                className="group flex shrink-0 snap-start items-center gap-2 rounded-xl transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span
                  aria-hidden="true"
                  className={`w-7 shrink-0 text-right font-semibold leading-none tracking-tight tabular-nums transition-colors sm:w-8 ${
                    index === 0 ? "text-[27px] sm:text-[30px]" : "text-[23px] sm:text-[26px]"
                  } ${topTenRank(index)}`}
                >
                  {index + 1}
                </span>
                <span
                  className={`relative block aspect-[3/4] w-20 shrink-0 overflow-hidden rounded-xl border bg-white/[0.03] transition-colors group-hover:border-amber-300/50 sm:w-[5.5rem] ${
                    index === 0 ? "border-amber-300/30" : "border-white/[0.08]"
                  }`}
                >
                  <GameCoverArt game={game} accent={gameAccent(game)} compact />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-transparent"
                  />
                  <span className="absolute inset-x-0 bottom-0 flex flex-col gap-0.5 px-1.5 pb-1.5 pt-5">
                    <span className="line-clamp-2 text-[10.5px] font-semibold leading-[1.15] text-white">
                      {game.name}
                    </span>
                    {plays > 0 && (
                      <span className="inline-flex items-center gap-0.5 text-[9.5px] font-medium leading-none text-zinc-300">
                        <Flame aria-hidden="true" className="h-2.5 w-2.5 text-amber-300/90" />
                        {formatPlays(plays)}
                      </span>
                    )}
                  </span>
                </span>
              </a>
            );
          })}
        </div>
        <ScrollEdgeBlur />
      </div>
      )}
    </section>
  );
}

/**
 * Week 1 of the hub began on this Monday. The chip beside "Released this week"
 * counts from here, so it moves on by itself every seven days.
 */
const RELEASE_WEEK_ONE_START = Date.UTC(2026, 10, 24);
const RELEASE_WEEK_NOW = 3;

function releaseWeekNumber(now = Date.now()) {
  const weeks = Math.floor((now - RELEASE_WEEK_ONE_START) / (7 * 24 * 60 * 60 * 1000));
  return Math.max(RELEASE_WEEK_NOW, RELEASE_WEEK_NOW + weeks - 2);
}

const RELEASE_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/** "2026-12-09" reads as "Dec 9" in every time zone. */
function releaseDateLabel(iso: string) {
  const [, month, day] = iso.split("-");
  const name = RELEASE_MONTHS[Number(month) - 1] ?? "";
  return `${name} ${Number(day)}`;
}

/**
 * Released this week: one sideways row like Top 10, but each card leads with the
 * day the game went live instead of a rank number.
 */
function FreshReleasesRail({
  releases,
  onSeeAll,
  onLaunch,
}: {
  releases: { game: GameItem; date: string }[];
  onSeeAll: () => void;
  onLaunch: (game: GameItem, event: React.MouseEvent) => void;
}) {
  const scrollerRef = React.useRef<HTMLDivElement>(null);
  useStartAtFront(scrollerRef, releases.length);
  const week = releaseWeekNumber();

  return (
    <section aria-labelledby="fresh-releases-heading" className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <h3
          id="fresh-releases-heading"
          className="flex items-center gap-1.5 text-base font-semibold text-zinc-100"
        >
          <ShelfEmoji emoji={CATEGORY_EMOJI.fresh} />
          Released this week
        </h3>
        <span className="rounded-full bg-white/[0.05] px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-zinc-400">
          Week {week}
        </span>
        <span aria-hidden="true" className="h-px flex-1 bg-white/[0.07]" />
        <button
          type="button"
          onClick={onSeeAll}
          className="inline-flex shrink-0 cursor-pointer items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-medium text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
        >
          See all
          <ChevronRight aria-hidden="true" className="h-3 w-3" />
        </button>
      </div>
      <div className="relative">
        <div
          ref={scrollerRef}
          className="-mx-1 flex snap-x gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        >
          {releases.map(({ game, date }) => (
            <a
              key={game.id}
              href={gamePath(game.id)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(event) => onLaunch(game, event)}
              aria-label={`${game.name}, released ${releaseDateLabel(date)}`}
              className="group flex shrink-0 snap-start flex-col gap-1 rounded-xl transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <span className="px-0.5 text-[11px] font-semibold tabular-nums text-amber-300/80">
                {releaseDateLabel(date)}
              </span>
              <span className="relative block aspect-[3/4] w-24 overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.03] transition-colors group-hover:border-amber-300/40">
                <GameCoverArt game={game} accent={gameAccent(game)} compact />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/75 to-transparent px-1.5 pb-1.5 pt-5">
                  <span className="line-clamp-2 text-[11px] font-semibold leading-tight text-white">
                    {game.name}
                  </span>
                </span>
              </span>
            </a>
          ))}
        </div>
        <ScrollEdgeBlur />
      </div>
    </section>
  );
}

/**
 * Browsers restore a panel's sideways offset on a reload, and the cards of a
 * shelf arrive a moment after its first paint. A shelf therefore opens at its
 * first card and holds it until the reader moves the shelf.
 */
function useStartAtFront(
  ref: React.RefObject<HTMLDivElement | null>,
  // Shelves mount empty and fill when the feed arrives; the count re-attaches
  // the reset to that first batch, so a restored sideways offset cannot win.
  itemCount = 0
) {
  const stopRef = React.useRef<() => void>(() => {});

  React.useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    // Scroll anchoring must not pull the shelf sideways while its cards load.
    element.style.overflowAnchor = "none";
    let readerMoved = false;
    const reset = () => {
      // The shelf rests a few pixels in because of its own padding and snapping.
      if (readerMoved || element.scrollLeft <= SHELF_EDGE_SLACK_PX) return;
      element.scrollLeft = 0;
    };
    const stop = () => {
      readerMoved = true;
    };
    stopRef.current = stop;

    reset();
    const frame = window.requestAnimationFrame(reset);
    const timers = [80, 250, 700].map((delay) => window.setTimeout(reset, delay));
    // A restore can land after load, so keep holding the start until a reader
    // gesture on the shelf hands it back.
    element.addEventListener("scroll", reset, { passive: true });
    element.addEventListener("wheel", stop, { passive: true });
    element.addEventListener("touchstart", stop, { passive: true });
    element.addEventListener("pointerdown", stop, { passive: true });
    element.addEventListener("keydown", stop);
    // A Tab into a card that sits off screen is a reader move too.
    element.addEventListener("focusin", stop);
    window.addEventListener("load", reset);
    window.addEventListener("pageshow", reset);

    return () => {
      stopRef.current = () => {};
      window.cancelAnimationFrame(frame);
      timers.forEach((timer) => window.clearTimeout(timer));
      element.removeEventListener("scroll", reset);
      element.removeEventListener("wheel", stop);
      element.removeEventListener("touchstart", stop);
      element.removeEventListener("pointerdown", stop);
      element.removeEventListener("keydown", stop);
      element.removeEventListener("focusin", stop);
          window.removeEventListener("load", reset);
    window.removeEventListener("pageshow", reset);
    };
  }, [ref, itemCount]);

  // The shelf's own arrow buttons move it too, and that move must stick.
  return React.useCallback(() => stopRef.current(), []);
}

/** One genre shelf: a heading, a See all link, and cards that scroll sideways. */
function GameRail({
  id,
  title,
  emoji,
  total,
  games,
  onSeeAll,
  renderGame,
  rows = 2,
}: {
  id: string;
  title: string;
  emoji?: string;
  total: number;
  games: GameItem[];
  /** Rows shown before the shelf is scrolled sideways. */
  rows?: 2 | 3 | 4;
  onSeeAll: () => void;
  renderGame: (game: GameItem) => React.ReactNode;
}) {
  const scrollerRef = React.useRef<HTMLDivElement>(null);
  const holdAtFront = useStartAtFront(scrollerRef, games.length);
  const [edges, setEdges] = React.useState({ left: false, right: false });
  // A shelf starts with one screenful of cards; reaching its far edge appends
  // another batch to the same row without leaving the home page.
  const [visible, setVisible] = React.useState(SHELF_GAME_LIMIT);
  const visibleGames = games.slice(0, visible);

  const updateEdges = React.useCallback(() => {
    const element = scrollerRef.current;
    if (!element) return;
    setEdges({
      left: element.scrollLeft > SHELF_EDGE_SLACK_PX,
      right: element.scrollLeft + element.clientWidth < element.scrollWidth - 4,
    });
  }, []);

  // One append per run to the end: smooth scrolling fires a burst of scroll
  // events, and each must not stack another batch on the same gesture.
  const edgeLoadArmedRef = React.useRef(true);
  const loadMoreFromEdge = React.useCallback(() => {
    const element = scrollerRef.current;
    if (!element || element.scrollLeft <= SHELF_EDGE_SLACK_PX) return;
    const atEdge =
      element.scrollLeft + element.clientWidth >= element.scrollWidth - SHELF_EDGE_LOAD_PX;
    if (!atEdge) {
      edgeLoadArmedRef.current = true;
      return;
    }
    if (!edgeLoadArmedRef.current) return;
    edgeLoadArmedRef.current = false;
    setVisible((count) => (count < games.length ? count + SHELF_LOAD_MORE_STEP : count));
  }, [games.length]);

  const handleScroll = React.useCallback(() => {
    updateEdges();
    loadMoreFromEdge();
  }, [updateEdges, loadMoreFromEdge]);

  React.useEffect(() => {
    updateEdges();
    const element = scrollerRef.current;
    let observer: ResizeObserver | undefined;
    if (element && typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(updateEdges);
      observer.observe(element);
    }
    window.addEventListener("resize", updateEdges);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", updateEdges);
    };
  }, [updateEdges, visibleGames.length]);

  const scrollShelf = (direction: 1 | -1) => {
    const element = scrollerRef.current;
    if (!element) return;
    holdAtFront();
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    element.scrollBy({
      left: direction * Math.max(element.clientWidth * 0.8, 240),
      behavior: reduceMotion ? "auto" : "smooth",
    });
  };

  const headingId = `catalog-shelf-${id}`;

  return (
    <section
      aria-labelledby={headingId}
      className={`flex flex-col gap-3 [content-visibility:auto] ${SHELF_INTRINSIC_SIZE[rows]}`}
    >
      <div className="flex items-center gap-2">
        <h3
          id={headingId}
          className="flex min-w-0 items-center gap-1.5 text-base font-semibold text-zinc-100"
        >
          {emoji && <ShelfEmoji emoji={emoji} />}
          <span className="truncate">{title}</span>
        </h3>
        <span className="rounded-full bg-white/[0.05] px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-zinc-400">
          {total}
        </span>
        <span aria-hidden="true" className="h-px flex-1 bg-white/[0.07]" />
        <button
          type="button"
          onClick={onSeeAll}
          aria-label={`See all ${total} ${title} games`}
          className="inline-flex shrink-0 cursor-pointer items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-medium text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
        >
          See all
          <ChevronRight aria-hidden="true" className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="relative">
        <div
          ref={scrollerRef}
          role="region"
          aria-label={`${title} games`}
          tabIndex={0}
          onScroll={handleScroll}
          className={`-mx-1 grid snap-x snap-mandatory grid-flow-col gap-3 overflow-x-auto px-1 pb-2 [grid-auto-columns:8.5rem] [scrollbar-width:none] [-ms-overflow-style:none] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:[grid-auto-columns:11.5rem] lg:[grid-auto-columns:13rem] xl:[grid-auto-columns:13.5rem] [&::-webkit-scrollbar]:hidden ${SHELF_ROWS_CLASS[rows]}`}
        >
          {visibleGames.map((game) => (
            <div key={game.id} className="w-full min-w-0 snap-start">
              {renderGame(game)}
            </div>
          ))}
        </div>

        <ScrollEdgeBlur />

        {edges.left && (
          <>
            <button
              type="button"
              aria-label={`Scroll ${title} left`}
              onClick={() => scrollShelf(-1)}
              className="absolute left-1 top-1/2 z-20 hidden h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-zinc-900/95 text-zinc-200 shadow-lg backdrop-blur transition hover:bg-zinc-800 sm:flex"
            >
              <ChevronLeft aria-hidden="true" className="h-4 w-4" />
            </button>
          </>
        )}

        {edges.right && (
          <>
            <button
              type="button"
              aria-label={`Scroll ${title} right`}
              onClick={() => scrollShelf(1)}
              className="absolute right-1 top-1/2 z-20 hidden h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-zinc-900/95 text-zinc-200 shadow-lg backdrop-blur transition hover:bg-zinc-800 sm:flex"
            >
              <ChevronRight aria-hidden="true" className="h-4 w-4" />
            </button>
          </>
        )}
      </div>
    </section>
  );
}

// The Bros series from Blue Wizard Digital. Each card opens the copy the hub
// already hosts, in the same launcher as every other game card.
const BRO_GAMES = [
  {
    id: "hf-basketbros-io",
    name: "Basket Bros",
    art: "/images/bros/basket.webp",
    blurb: "Dunk on your bros in fast arcade basketball.",
  },
  {
    id: "game-football-bros",
    name: "Football Bros",
    art: "/images/bros/football.webp",
    blurb: "Run, pass and score in arcade football.",
  },
  {
    id: "game-soccer-bros",
    name: "Soccer Bros",
    art: "/images/bros/soccer.webp",
    blurb: "Score goals on your bros in online soccer.",
  },
  {
    id: "game-baseball-bros",
    name: "Baseball Bros",
    art: "/images/bros/baseball.webp",
    blurb: "Bat, pitch and slide in wild baseball.",
  },
  {
    id: "game-wrestle-bros",
    name: "Wrestle Bros",
    art: "/images/bros/wrestle.webp",
    blurb: "Body slam your bros in pro wrestling.",
  },
] as const;

/** The five Bros games, in one row that scrolls sideways on small screens. */
function BroGamesSection({
  games,
  onLaunch,
}: {
  games: GameItem[];
  onLaunch: (game: GameItem, event: React.MouseEvent) => void;
}) {
  const cards = React.useMemo(() => {
    const byId = new Map(games.map((game) => [game.id, game]));
    return BRO_GAMES.flatMap((entry) => {
      const game = byId.get(entry.id);
      return game ? [{ entry, game }] : [];
    });
  }, [games]);

  if (cards.length === 0) return null;

  return (
    <section aria-labelledby="catalog-bros-heading" className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <h3
          id="catalog-bros-heading"
          className="flex min-w-0 items-center gap-1.5 text-base font-semibold text-zinc-100"
        >
          <ShelfEmoji emoji="🎮" />
          <span className="truncate">Bro games series</span>
        </h3>
        <span className="rounded-full bg-white/[0.05] px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-zinc-400">
          {cards.length}
        </span>
        <span aria-hidden="true" className="h-px flex-1 bg-white/[0.07]" />
        <span className="hidden shrink-0 text-[11px] text-zinc-500 sm:inline">Plays in the hub</span>
      </div>

      <div className="-mx-1 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-1 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {cards.map(({ entry, game }) => (
          <a
            key={entry.id}
            href={gamePath(game.id)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(event) => onLaunch(game, event)}
            aria-label={`Play ${entry.name} in the hub`}
            className="group flex w-[15.5rem] shrink-0 snap-start flex-col overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.035] transition-colors hover:border-white/[0.18] hover:bg-white/[0.06] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:w-[17rem]"
          >
            <span className="relative block aspect-[16/10] w-full overflow-hidden bg-black">
              <img
                src={entry.art}
                alt=""
                aria-hidden="true"
                draggable={false}
                loading="lazy"
                width={960}
                height={600}
                className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
              />
              <span
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent"
              />
              <span className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 px-3 pb-2">
                <span className="truncate text-xs font-semibold text-white">{entry.name}</span>
                <Play
                  aria-hidden="true"
                  className="h-3 w-3 shrink-0 text-white/60 transition-colors group-hover:text-white"
                />
              </span>
            </span>
            <span className="flex flex-1 flex-col gap-1 p-3">
              <span className="text-[11px] leading-snug text-zinc-400">{entry.blurb}</span>
              <span className="mt-auto text-[11px] font-medium text-amber-300">
                Play in the hub
              </span>
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}

// Game series that get a row of their own. Each entry names a game the hub
// already has, so a row only shows the cards that can really launch.
type CollectionEntry = { id: string; name: string; blurb: string };
type GameCollection = {
  headingId: string;
  title: string;
  hint: string;
  icon: string;
  entries: readonly CollectionEntry[];
};

// The Moto X3M series from Code This Lab. The hub hosts all five games, so each
// card opens the copy it already keeps, in the same launcher as every other card.
const MOTO_X3M_COLLECTION: GameCollection = {
  headingId: "catalog-moto-x3m-heading",
  title: "Moto X3M collection",
  hint: "Every X3M game on this site",
  icon: "🏍️",
  entries: [
    {
      id: "game-moto-x3m",
      name: "Moto X3M",
      blurb: "The first game: time every jump over saw blades and bombs.",
    },
    {
      id: "hf-moto-x3m-2",
      name: "Moto X3M 2",
      blurb: "Season 2 adds new bikes, loops and harder tracks.",
    },
    {
      id: "game-moto-x3m-3",
      name: "Moto X3M 3",
      blurb: "Season 3: 22 tracks of saw blades, ramps and timed flips.",
    },
    {
      id: "hf-moto-x3m-winter",
      name: "Moto X3M Winter",
      blurb: "Snowy tracks, ice ramps and slippery landings.",
    },
    {
      id: "hf-moto-x3m-pool",
      name: "Moto X3M Pool Party",
      blurb: "The summer edition: flips and dives over water.",
    },
    {
      id: "hf-moto-x3m-spooky",
      name: "Moto X3M Spooky Land",
      blurb: "The Halloween edition, with pumpkins and haunted ramps.",
    },
  ],
};

// The Duck Life series, from the first training game to Treasure Hunt. Ducklife 4
// only lives on the mirror, and the row opens it in the same launcher.
const DUCK_LIFE_COLLECTION: GameCollection = {
  headingId: "catalog-duck-life-heading",
  title: "Duck Life collection",
  hint: "Every Duck Life game on this site",
  icon: "🦆",
  entries: [
    {
      id: "game-duck-life",
      name: "Duck Life",
      blurb: "The first game: train a duck to run, swim and fly, then win the farm.",
    },
    {
      id: "game-duck-life-2",
      name: "Duck Life 2: World Champion",
      blurb: "World trophies, harder tracks and more training.",
    },
    {
      id: "game-duck-life-3",
      name: "Duck Life 3: Evolution",
      blurb: "Pick a breed and evolve a champion.",
    },
    {
      id: "hf-ducklife4",
      name: "Ducklife 4",
      blurb: "The fourth game: new races, new training and a bigger island.",
    },
    {
      id: "game-duck-life-5",
      name: "Duck Life 5: Treasure Hunt",
      blurb: "Sail for treasure, train the crew and race the rivals.",
    },
  ],
};

// The Bloons Tower Defense series, from the first game to the fifth. The hub
// keeps every game here, so a card opens the copy it already hosts.
const BLOONS_COLLECTION: GameCollection = {
  headingId: "catalog-bloons-heading",
  title: "Bloons Tower Defense collection",
  hint: "Every Bloons game on this site",
  icon: "🎈",
  entries: [
    {
      id: "hf-bloons-tower-defense",
      name: "Bloons Tower Defense",
      blurb: "The first game: dart monkeys, tack shooters and the first bloon waves.",
    },
    {
      id: "hf-bloons-tower-defense-2",
      name: "Bloons Tower Defense 2",
      blurb: "The second game: more towers, more tracks and tougher bloons.",
    },
    {
      id: "game-bloons-td4",
      name: "Bloons Tower Defense 4",
      blurb: "The fourth game: new upgrades, new tracks and the bloon beacon.",
    },
    {
      id: "hf-bloons-tower-defense-5",
      name: "Bloons Tower Defense 5",
      blurb: "The fifth game: heroes, specialty buildings and huge waves.",
    },
  ],
};

/** One game series, in a row that scrolls sideways on small screens. */
function GameCollectionSection({
  collection,
  games,
  onLaunch,
}: {
  collection: GameCollection;
  games: GameItem[];
  onLaunch: (game: GameItem, event: React.MouseEvent) => void;
}) {
  const cards = React.useMemo(() => {
    const byId = new Map(games.map((game) => [game.id, game]));
    return collection.entries.flatMap((entry) => {
      const game = byId.get(entry.id);
      return game ? [{ entry, game }] : [];
    });
  }, [collection, games]);

  if (cards.length === 0) return null;

  return (
    <section aria-labelledby={collection.headingId} className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <h3
          id={collection.headingId}
          className="flex min-w-0 items-center gap-1.5 text-base font-semibold text-zinc-100"
        >
          <ShelfEmoji emoji={collection.icon} />
          <span className="truncate">{collection.title}</span>
        </h3>
        <span className="rounded-full bg-white/[0.05] px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-zinc-400">
          {cards.length}
        </span>
        <span aria-hidden="true" className="h-px flex-1 bg-white/[0.07]" />
        <span className="hidden shrink-0 text-[11px] text-zinc-500 sm:inline">
          {collection.hint}
        </span>
      </div>

      <div className="-mx-1 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-1 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {cards.map(({ entry, game }) => (
          <a
            key={entry.id}
            href={gamePath(game.id)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(event) => onLaunch(game, event)}
            aria-label={`Play ${entry.name} in the hub`}
            className="group flex w-[15.5rem] shrink-0 snap-start flex-col overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.035] transition-colors hover:border-white/[0.18] hover:bg-white/[0.06] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:w-[17rem]"
          >
            <span className="relative block aspect-[16/10] w-full overflow-hidden bg-black">
              <img
                src={`/covers/${entry.id}.webp?v=${SITE_VERSION}`}
                alt=""
                aria-hidden="true"
                draggable={false}
                loading="lazy"
                width={512}
                height={512}
                className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
              />
              <span
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent"
              />
              <span className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 px-3 pb-2">
                <span className="truncate text-xs font-semibold text-white">{entry.name}</span>
                <Play
                  aria-hidden="true"
                  className="h-3 w-3 shrink-0 text-white/60 transition-colors group-hover:text-white"
                />
              </span>
            </span>
            <span className="flex flex-1 flex-col gap-1 p-3">
              <span className="text-[11px] leading-snug text-zinc-400">{entry.blurb}</span>
              <span className="mt-auto text-[11px] font-medium text-amber-300">
                Play in the hub
              </span>
            </span>
          </a>
        ))}
      </div>
    </section>
  );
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

type SortOption = "popular" | "featured" | "recent" | "az" | "default";

const DEFAULT_SORT: SortOption = "popular";

const SORT_OPTIONS: { id: SortOption; label: string }[] = [
  { id: "popular", label: "Most played" },
  { id: "featured", label: "Featured first" },
  { id: "recent", label: "Recently played" },
  { id: "az", label: "Name: A to Z" },
  { id: "default", label: "Default order" },
];

function initialSortOption(): SortOption {
  try {
    const sort = new URLSearchParams(window.location.search).get("sort");
    if (sort && SORT_OPTIONS.some((option) => option.id === sort)) {
      return sort as SortOption;
    }
  } catch {}
  return DEFAULT_SORT;
}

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
  // A /genre/<slug> page opens on that genre, the same shelf ?c=<slug> shows.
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

function topGameIdsByClicks(stats: { id: string; clicks: number }[]): Set<string> {
  return new Set(
    [...stats]
      .filter((game) => game.clicks > 0)
      .sort((a, b) => b.clicks - a.clicks)
      .slice(0, 3)
      .map((game) => game.id)
  );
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

function escapeRegExp(value: string) {
  const meta = new Set([".", "*", "+", "?", "^", "$", "{", "}", "(", ")", "|", "[", "]", "\\"]);
  return [...value].map((character) => (meta.has(character) ? `\\${character}` : character)).join("");
}

function HighlightText({ text, query }: { text: string; query: string }) {
  const terms = query.trim().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return <>{text}</>;

  const termSet = new Set(terms.map((term) => term.toLocaleLowerCase()));
  const matcher = new RegExp(
    `(${[...terms].sort((a, b) => b.length - a.length).map(escapeRegExp).join("|")})`,
    "gi"
  );

  return (
    <>
      {text.split(matcher).map((part, index) =>
        termSet.has(part.toLocaleLowerCase()) ? (
          <mark
            key={`${index}-${part}`}
            className="rounded-sm bg-amber-300 px-0.5 text-zinc-950"
          >
            {part}
          </mark>
        ) : (
          part
        )
      )}
    </>
  );
}

function VerifiedBadge() {
  const [open, setOpen] = React.useState(false);
  const rootRef = React.useRef<HTMLSpanElement>(null);
  const tipId = React.useId();

  React.useEffect(() => {
    if (!open) return;
    const closeOnOutside = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  const canHover = () =>
    typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  return (
    <span ref={rootRef} className="relative inline-flex shrink-0 items-center">
      <button
        type="button"
        aria-label="Verified game — what does this mean?"
        aria-expanded={open}
        aria-describedby={open ? tipId : undefined}
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          setOpen((value) => !value);
        }}
        onMouseEnter={() => {
          if (canHover()) setOpen(true);
        }}
        onMouseLeave={() => {
          if (canHover()) setOpen(false);
        }}
        className="inline-flex cursor-help items-center justify-center text-amber-300"
      >
        <BadgeCheck aria-hidden="true" className="h-3.5 w-3.5 text-amber-300" />
      </button>
      {open && (
        <span
          id={tipId}
          role="tooltip"
          className="absolute left-1/2 top-full z-30 mt-1.5 w-40 -translate-x-1/2 rounded-lg border border-white/10 bg-[#1c1c1e] px-2 py-1.5 text-[11px] font-normal leading-snug text-zinc-300 shadow-[0_8px_24px_rgba(0,0,0,0.6)] sm:w-44"
        >
          Checked by the site team — this game loads and plays.
        </span>
      )}
    </span>
  );
}

// Cover art request sizes per placement: a rail card is a fraction of a grid
// card, so asking for the same file there wastes most of the download.
const RAIL_COVER_SIZES =
  "(min-width: 1280px) 13.5rem, (min-width: 1024px) 13rem, (min-width: 640px) 11.5rem, 8.5rem";
const MOSAIC_COVER_SIZES = "(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw";
const CLASSIC_COVER_SIZES = "(min-width: 1536px) 33vw, (min-width: 640px) 50vw, 100vw";
// The hero backdrop covers the whole banner, so it asks for a larger file than
// the small frame beside the title.
const HERO_BACKDROP_SIZES = "(min-width: 1024px) 64rem, 100vw";

const GameCard = React.memo(function GameCard({
  game,
  isPopular,
  isFavorite,
  isBuggy,
  isVerified,
  isEditorPick,
  isNotMobile,
  isBlocked,
  hiddenInfo,
  plays,
  searchQuery,
  onPlay,
  onToggleFavorite,
  onRestoreHidden,
  variant = "classic",
  placement = "grid",
}: {
  game: GameItem;
  isRecent: boolean;
  isPopular: boolean;
  isFavorite: boolean;
  isBuggy: boolean;
  isVerified: boolean;
  isEditorPick: boolean;
  isNotMobile: boolean;
  isBlocked: boolean;
  hiddenInfo?: HiddenGameEntry | null;
  blockedEmoji: string;
  plays: number;
  searchQuery: string;
  onPlay: (game: GameItem, event?: React.MouseEvent) => void;
  onToggleFavorite: (id: string, event?: React.MouseEvent) => void;
  onRestoreHidden?: (id: string) => void;
  variant?: GameCardLayout;
  sizeClass?: string;
  // Rails render much narrower cards than the grid, so the cover can ask the
  // browser for a smaller file there.
  placement?: "rail" | "grid";
}) {
  // Every playable game opens in the hub's launcher, whatever host serves it,
  // so the player always keeps the launcher's header (back, favourites, reload).
  const opensInHub = !game.disabled;
  const category = gameCategory(game);
  const CategoryIcon = CATEGORY_ICONS[category] ?? Gamepad2;
  const accent = CATEGORY_ACCENTS[category] ?? "#6366f1";

  const marks: { key: string; title: string; node: React.ReactNode }[] = [
    isVerified && {
      key: "verified",
      title: "Verified: checked by the site team",
      node: <BadgeCheck aria-hidden="true" className="h-3.5 w-3.5 text-zinc-200" />,
    },
    isEditorPick && {
      key: "pick",
      title: "Editor's pick",
      node: <Star aria-hidden="true" className="h-3.5 w-3.5 text-amber-300" />,
    },
    isPopular && {
      key: "popular",
      title: "Most played",
      node: <Flame aria-hidden="true" className="h-3.5 w-3.5 text-zinc-200" />,
    },
    isBuggy && {
      key: "bug",
      title: "Known bug or issue reported",
      node: <Bug aria-hidden="true" className="h-3.5 w-3.5 text-red-400" />,
    },
    isBlocked && {
      key: "blocked",
      title: "Blocked site or game",
      node: <Ban aria-hidden="true" className="h-3.5 w-3.5 text-zinc-200" />,
    },
    hiddenInfo && {
      key: "hidden",
      title: hiddenInfo.detail || "Hidden game",
      node: <EyeOff aria-hidden="true" className="h-3.5 w-3.5 text-zinc-300" />,
    },
  ].filter(Boolean) as { key: string; title: string; node: React.ReactNode }[];

  return (
    <article
      className={`game-card group relative flex w-full flex-col overflow-hidden rounded-[12px] border border-white/[0.07] bg-[#1d1d1d] transition-transform duration-150 ease-out will-change-transform hover:-translate-y-0.5 hover:scale-[1.01] focus-within:-translate-y-0.5 focus-within:scale-[1.01] ${
        game.disabled ? "opacity-70" : ""
      }`}
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden">
        <GameCoverArt
          game={game}
          accent={accent}
          icon={CategoryIcon}
          sizes={
            placement === "rail"
              ? RAIL_COVER_SIZES
              : variant === "mosaic"
                ? MOSAIC_COVER_SIZES
                : CLASSIC_COVER_SIZES
          }
        />

        {/* One glass pill holds every mark, so a game with five badges still
            reads as one quiet label. Amber is kept for the editor's pick. */}
        {marks.length > 0 && (
          <div className="absolute left-2 top-2 z-10 flex max-w-[calc(100%-1rem)] items-center gap-0.5 rounded-full border border-white/[0.08] bg-black/60 px-1.5 py-0.5">
            {marks.map((mark) => (
              <span
                key={mark.key}
                title={mark.title}
                className="inline-flex h-4 w-4 items-center justify-center [&>svg]:h-3.5 [&>svg]:w-3.5"
              >
                {mark.node}
                <span className="sr-only">{mark.title}</span>
              </span>
            ))}
          </div>
        )}

        {!game.disabled && (
          <div className="absolute right-2 top-2 z-20 flex items-center gap-1 opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100">
            <button
              type="button"
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                onToggleFavorite(game.id, event);
              }}
              aria-label={isFavorite ? `Remove ${game.name} from favorites` : `Add ${game.name} to favorites`}
              title={isFavorite ? "Remove from favorites" : "Add to favorites"}
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-black/60 text-zinc-100 backdrop-blur-sm transition-colors hover:bg-black/80 hover:text-amber-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-400"
            >
              <Heart
                aria-hidden="true"
                className={`pointer-events-none h-3.5 w-3.5 ${isFavorite ? "fill-amber-400 text-amber-400" : "stroke-[1.75]"}`}
              />
            </button>
          </div>
        )}

        {!game.disabled && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
          >
            <span className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-3.5 text-[12px] font-semibold text-zinc-950">
              <Play className="h-3 w-3 fill-current" />
              Play
            </span>
          </span>
        )}

        {/* The play count belongs on the art, like a play tally on a shelf
            tag, so the row under the title stays one line high. */}
        {plays > 0 && (
          <span
            className="pointer-events-none absolute bottom-2 left-2 z-20 inline-flex items-center gap-1 rounded-full bg-black/65 px-1.5 py-[3px] text-[10px] font-medium leading-none tabular-nums text-white backdrop-blur-sm"
            title={`${plays.toLocaleString()} plays`}
          >
            <Play aria-hidden="true" className="h-2.5 w-2.5 fill-current" />
            {formatPlays(plays)} plays
          </span>
        )}

        {/* The mobile tag sits on the art, not on the title row, so the row
            holds the game name alone. */}
        {game.mobile && (
          <span
            title="Works on phones and tablets"
            className="pointer-events-none absolute bottom-2 right-2 z-20 inline-flex items-center gap-1 rounded-full bg-black/65 px-1.5 py-[3px] text-[10px] font-medium leading-none text-emerald-300"
          >
            <Smartphone aria-hidden="true" className="h-2.5 w-2.5" />
            Mobile
          </span>
        )}
        {(game.notMobile || isNotMobile) && (
          <span
            title="Not optimized for mobile"
            className="pointer-events-none absolute bottom-2 right-2 z-20 inline-flex items-center gap-1 rounded-full bg-black/65 px-1.5 py-[3px] text-[10px] font-medium leading-none text-amber-300"
          >
            <Smartphone aria-hidden="true" className="h-2.5 w-2.5" />
            No mobile
          </span>
        )}
      </div>

      <div className="flex min-w-0 items-center gap-2 px-3 py-2">
        <h4
          className="min-w-0 flex-1 truncate text-[14px] font-semibold leading-5 text-zinc-100"
          title={game.name}
        >
          <HighlightText text={game.name} query={searchQuery} />
        </h4>
        {hiddenInfo && onRestoreHidden && (
          <button
            type="button"
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              onRestoreHidden(game.id);
            }}
            title="Put this game back in the main catalog"
            className="relative z-20 shrink-0 cursor-pointer rounded-full px-1.5 py-0.5 text-[11px] font-medium text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            Restore
          </button>
        )}
      </div>

      {!game.disabled && (
        <a
          href={gamePath(game.id)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(event) => onPlay(game, event)}
          title={game.name}
          aria-label={`Open ${game.name}, ${CATEGORY_NAMES[category]}, ${opensInHub ? "in the hub" : "in a new tab"}`}
          className="game-card-link absolute inset-0 z-[15] rounded-[12px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
        />
      )}
    </article>
  );
});

export function GameCatalog({
  onReportBug,
  bugReportOpen = false,
  searchQuery,
  onSearchQueryChange,
  selectedCategory,
  onSelectCategory,
}: {
  onReportBug?: (gameName?: string) => void;
  // While the report form is up it owns focus, not the game launcher.
  bugReportOpen?: boolean;
  // Search and the active filter live in the top nav and side nav, so they are
  // owned by the app and passed down.
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  selectedCategory: CategoryId;
  onSelectCategory: (category: CategoryId) => void;
}) {
  const [games, setGames] = React.useState<GameItem[]>([]);
  const [catalogLoading, setCatalogLoading] = React.useState(true);
  const [catalogError, setCatalogError] = React.useState("");
  const [sortOption, setSortOption] = React.useState<SortOption>(initialSortOption);
  // The full grid is kept behind a Browse all button on the unfiltered home view.
  const [showAllGames, setShowAllGames] = React.useState(false);
  // The grid pages in, so a big category does not mount hundreds of cards at once.
  const [allGamesLimit, setAllGamesLimit] = React.useState(ALL_GAMES_PAGE_SIZE);
  const [cardLayout, setCardLayout] = React.useState<GameCardLayout>(loadGameCardLayout);
  React.useEffect(() => onGameCardLayoutChange(setCardLayout), []);
  const [launcherGame, setLauncherGame] = React.useState<GameItem | null>(null);
  const [launcherNonce, setLauncherNonce] = React.useState(0);
  const launcherReloadedRef = React.useRef(false);
  const [launcherLoaded, setLauncherLoaded] = React.useState(false);
  const [launcherSlow, setLauncherSlow] = React.useState(false);
  const launcherIframeRef = React.useRef<HTMLIFrameElement>(null);
  const [launcherIssue, setLauncherIssue] = React.useState<{ reason: HiddenGameReason; detail: string } | null>(null);
  // A short message over the game: "Progress saved", or why it could not be.
  const [launcherNotice, setLauncherNotice] = React.useState<string | null>(null);
  const launcherNoticeTimerRef = React.useRef<number | null>(null);
  // Minecraft 1.8 asks how to play before it starts. The choice is shown first,
  // and only then does the game open in the launcher.
  const [launchChoiceGame, setLaunchChoiceGame] = React.useState<GameItem | null>(null);
  // The launcher fades out before it unmounts, so leaving a game does not snap.
  const [launcherClosing, setLauncherClosing] = React.useState(false);
  const launcherCloseTimerRef = React.useRef<number | null>(null);
  // Popular games open as a page with the game, its facts and the next games
  // to play. Every other game keeps the full-screen launcher.
  const [detailMode, setDetailMode] = React.useState(false);
  const popularDetailIdsRef = React.useRef<Set<string>>(new Set<string>());
  // The card that opened the detail page gets focus back when the page closes.
  const detailReturnFocusRef = React.useRef<HTMLElement | null>(null);
  // A shared /game/<id> link picks the detail page or the launcher from play
  // counts, and the stats arrive after the catalog on a cold load. These two
  // flags hold the link until the counts are on the cards that are ranked.
  const [statsSettled, setStatsSettled] = React.useState(false);
  const [statsApplied, setStatsApplied] = React.useState(false);
  // When the page was hidden, for the freeze recovery below.
  const hiddenSinceRef = React.useRef(0);
  // While a game fills the screen, the catalog behind it (thousands of cards,
  // ads and the chat) is still laid out and painted on every frame the game
  // draws. Skipping its rendering frees that work and memory for the game; the
  // catalog keeps its state and scroll position and comes back on close.
  React.useEffect(() => {
    const root = document.documentElement;
    const covering = !!launcherGame && launcherLoaded && !launcherClosing && !detailMode;
    root.classList.toggle("game-running", covering);
    return () => root.classList.remove("game-running");
  }, [launcherGame, launcherLoaded, launcherClosing, detailMode]);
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
  const launcherPanelRef = React.useRef<HTMLDivElement>(null);
  const launcherBackRef = React.useRef<HTMLButtonElement>(null);
  const [popularGameIds, setPopularGameIds] = React.useState<Set<string>>(() => new Set());
  // The hub's stats request can finish before catalog.json does, so keep the
  // last answer and re-apply it when the cards finally exist.
  const serverStatsRef = React.useRef<GameStats[]>([]);

  const applyGameStats = React.useCallback((stats: GameStats[]) => {
    serverStatsRef.current = stats;
    if (!stats.length) return;
    const byId = new Map(stats.map((item) => [item.id, item]));
    const byUrl = new Map(stats.filter((item) => item.url).map((item) => [urlKey(item.url), item]));
    const byName = new Map(stats.map((item) => [nameKey(item.name), item]));
    setGames((current) =>
      current.map((game) => {
        const stat =
          byId.get(game.id) ||
          (game.url ? byUrl.get(urlKey(game.url)) : undefined) ||
          byName.get(nameKey(game.name));
        if (!stat) return game;
        return {
          ...game,
          clicks: Math.max(game.clicks || 0, stat.clicks),
          recentClicks: stat.recentClicks ?? game.recentClicks,
        };
      })
    );
    setPopularGameIds(topGameIdsByClicks(stats));
  }, []);
  const [recentIds, setRecentIds] = React.useState<Set<string>>(
    () => new Set(loadRecentGames().map((entry) => entry.id))
  );
  const [favoriteIds, setFavoriteIds] = React.useState<Set<string>>(() => new Set(loadFavorites()));
  const [buggyIds, setBuggyIds] = React.useState<Set<string>>(loadBuggyGameIds);

  React.useEffect(() => {
    return onBuggyGamesChange((updated) => setBuggyIds(updated));
  }, []);

  const [verifiedIds, setVerifiedIds] = React.useState<Set<string>>(loadVerifiedGameIds);

  React.useEffect(() => {
    return onVerifiedGamesChange((updated) => setVerifiedIds(updated));
  }, []);

  // Editor's picks are the catalog's own editorsPick flags; there is no
  // separate curated list any more.
  const isEditorPick = React.useCallback((game: GameItem) => !!game.editorsPick, []);

  const [notMobileIds, setNotMobileIds] = React.useState<Set<string>>(loadNotMobileGameIds);

  React.useEffect(() => {
    return onNotMobileGamesChange((updated) => setNotMobileIds(updated));
  }, []);

  const [blockedIds, setBlockedIds] = React.useState<Set<string>>(loadBlockedGameIds);
  const [blockedEmoji] = React.useState<string>(() => getRandomBlockedEmoji());
  // Per-game offline packs downloaded from Settings. The Offline filter is only
  // offered while the browser has no connection.
  const [offlinePackIds, setOfflinePackIds] = React.useState<Set<string>>(
    () => new Set(loadDownloadedPackIds())
  );
  const [offlineNow, setOfflineNow] = React.useState(
    () => typeof navigator !== "undefined" && !navigator.onLine
  );

  React.useEffect(() => {
    return onDownloadedPacksChange((ids) => setOfflinePackIds(new Set(ids)));
  }, []);

  React.useEffect(() => {
    // Only visitors who downloaded a game have a reason to see the filter.
    if (loadDownloadedPackIds().length > 0) void detectOffline().then(setOfflineNow);
    const goOnline = () => {
      setOfflineNow(false);
      // The offline filter disappears with the connection; keep a valid filter.
      if (selectedCategory === OFFLINE_CATEGORY) onSelectCategory("all");
    };
    const goOffline = () => setOfflineNow(true);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, [selectedCategory, onSelectCategory]);
  // Broken games are hidden from the main list, but a scan cannot see a game
  // that dies after loading, so the launcher adds its own detections here.
  const [hiddenGames, setHiddenGames] = React.useState<Record<string, HiddenGameEntry>>(loadHiddenGames);

  React.useEffect(() => {
    return onHiddenGamesChange((updated) => setHiddenGames(updated));
  }, []);

  // The featured game is stored on this device.
  const [gameOfTheDayId, setGameOfTheDayId] = React.useState<string>(loadGameOfTheDayId);

  React.useEffect(() => {
    return onGameOfTheDayChange((entry) => setGameOfTheDayId(entry?.gameId || ""));
  }, []);

  const catalogScrollRef = React.useRef<HTMLDivElement>(null);
  const allGamesSectionRef = React.useRef<HTMLElement>(null);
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

  // The two soft bands over the list's edges only show while there is more to
  // scroll that way, so a list that fits the screen keeps clean edges.
  const [scrollEdges, setScrollEdges] = React.useState({ top: false, bottom: false });

  const updateScrollEdges = React.useCallback(() => {
    const element = catalogScrollRef.current;
    if (!element) return;
    const remaining = element.scrollHeight - element.clientHeight - element.scrollTop;
    const top = element.scrollTop > 2;
    const bottom = remaining > 2;
    setScrollEdges((previous) =>
      previous.top === top && previous.bottom === bottom ? previous : { top, bottom }
    );
  }, []);

  React.useEffect(() => {
    updateScrollEdges();
    const element = catalogScrollRef.current;
    if (!element) return;
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(updateScrollEdges) : null;
    observer?.observe(element);
    return () => observer?.disconnect();
  }, [updateScrollEdges]);

  const handleCatalogScroll = React.useCallback(
    (event: React.UIEvent<HTMLDivElement>) => {
      rememberCatalogScroll(event.currentTarget.scrollTop);
      updateScrollEdges();
    },
    [rememberCatalogScroll, updateScrollEdges]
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

  React.useEffect(() => {
    let active = true;
    // A shared link can wait a moment for its counts, but not forever.
    const fallback = window.setTimeout(() => {
      if (active) setStatsSettled(true);
    }, 4000);
    loadGameStats()
      .then((stats) => {
        if (!active) return;
        applyGameStats(stats);
        setStatsSettled(true);
      })
      .catch(() => {
        if (active) setStatsSettled(true);
      })
      .finally(() => window.clearTimeout(fallback));
    return () => {
      active = false;
      window.clearTimeout(fallback);
    };
  }, [applyGameStats]);

  React.useEffect(() => {
    // The catalog arrived after the stats (the usual case on a cold load), so
    // apply them again now that there are cards to put the numbers on.
    if (catalogLoading) return;
    applyGameStats(serverStatsRef.current);
    // Only from here on do the cards hold the counts the ranking reads.
    if (statsSettled) setStatsApplied(true);
  }, [catalogLoading, statsSettled, applyGameStats]);

  const showLauncherNotice = React.useCallback((text: string) => {
    setLauncherNotice(text);
    if (launcherNoticeTimerRef.current) window.clearTimeout(launcherNoticeTimerRef.current);
    launcherNoticeTimerRef.current = window.setTimeout(() => {
      launcherNoticeTimerRef.current = null;
      setLauncherNotice(null);
    }, 4000);
  }, []);

  React.useEffect(
    () => () => {
      if (launcherNoticeTimerRef.current) window.clearTimeout(launcherNoticeTimerRef.current);
    },
    [],
  );

  const openLauncher = React.useCallback(
    (game: GameItem, asDetail = false) => {
      if (launcherCloseTimerRef.current) {
        window.clearTimeout(launcherCloseTimerRef.current);
        launcherCloseTimerRef.current = null;
      }
      if (asDetail) {
        // Keep the first element that opened the page; Play next switches
        // inside the page and must not overwrite it.
        if (!detailReturnFocusRef.current) {
          const active = document.activeElement;
          if (
            active instanceof HTMLElement &&
            active !== document.body &&
            !active.closest('[aria-label$="game page"]')
          ) {
            detailReturnFocusRef.current = active;
          }
        }
      } else {
        detailReturnFocusRef.current = null;
      }
      setLauncherClosing(false);
      setDetailMode(asDetail);
      // The saved copy goes back into this origin's storage before the frame
      // mounts, so the game reads it while it starts.
      beginGameSaveSession(game.id);
      const restored =
        isSameOriginGame(game.url) && !isProxiedFreetogameUrl(game.url)
          ? restoreGameSave(game.id).ok
          : false;
      setLauncherGame(game);
      setLauncherNonce((value) => value + 1);
      launcherReloadedRef.current = false;
      setLauncherLoaded(false);
      setLauncherSlow(false);
      setLauncherIssue(null);
      if (restored) showLauncherNotice(`Loaded your saved ${game.name} progress.`);
      else if (launcherNoticeTimerRef.current) {
        window.clearTimeout(launcherNoticeTimerRef.current);
        launcherNoticeTimerRef.current = null;
        setLauncherNotice(null);
      }
    },
    [showLauncherNotice],
  );

  // The Save button copies the game's own storage into its slot right away.
  // The next open puts that copy back before the game's scripts run.
  const saveLauncherProgress = React.useCallback(() => {
    if (!launcherGame) return;
    const result = captureGameSave(launcherGame.id, launcherIframeRef.current);
    if (result.ok) {
      showLauncherNotice("Progress saved in this browser.");
      return;
    }
    if (result.reason === "empty") {
      showLauncherNotice("This game has not written any progress here yet.");
    } else if (result.reason === "blocked") {
      showLauncherNotice("This game saves on another site, so the browser will not let this site copy it.");
    } else {
      showLauncherNotice("This browser blocked local storage.");
    }
  }, [launcherGame, showLauncherNotice]);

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
    if (launcherNoticeTimerRef.current) {
      window.clearTimeout(launcherNoticeTimerRef.current);
      launcherNoticeTimerRef.current = null;
    }
    setLauncherNotice(null);
    setLauncherClosing(true);
    if (launcherCloseTimerRef.current) window.clearTimeout(launcherCloseTimerRef.current);
    launcherCloseTimerRef.current = window.setTimeout(() => {
      launcherCloseTimerRef.current = null;
      setLauncherGame(null);
      setDetailMode(false);
      setLauncherSlow(false);
      setLauncherClosing(false);
    }, 180);
  }, []);

  const adFree = useAdFreeActive();

  const closeLauncher = React.useCallback(() => {
    finalizePlaySession();
    dismissLauncher();
    // Coming back from a game refreshes the published counts, so the card the
    // visitor just left shows the number the hub saved for it.
    loadGameStats().then(applyGameStats).catch(() => {});
    const element = catalogScrollRef.current;
    if (element && savedCatalogScrollRef.current > 0) element.scrollTop = savedCatalogScrollRef.current;
  }, [dismissLauncher, applyGameStats]);

  const handleGameClick = (game: GameItem) => {
    noteGamePlayed(game.id, game.name);
    markGamePlayed(game.id);
    setGames((current) =>
      current.map((item) =>
        item.id === game.id ? { ...item, clicks: (item.clicks || 0) + 1 } : item
      )
    );
    setPopularGameIds(
      topGameIdsByClicks(
        games.map((item) => ({
          id: item.id,
          clicks: (item.clicks || 0) + (item.id === game.id ? 1 : 0),
        }))
      )
    );
    recordGameClick({ id: game.id, name: game.name, url: game.url })
      .then((updated) => {
        if (!updated) return;
        setGames((current) =>
          current.map((item) =>
            item.id === game.id ? { ...item, clicks: updated.clicks } : item
          )
        );
        // The click response already holds the new count, so the Top 10 is
        // rebuilt from this device's list instead of reading the whole table
        // of counts again.
        setPopularGameIds(
          topGameIdsByClicks(
            games.map((item) => ({
              id: item.id,
              clicks: item.id === game.id ? updated.clicks : item.clicks || 0,
            }))
          )
        );
      })
      .catch(() => {});
  };

  // Every card click, shuffle and notification launch goes through here. A
  // playable game opens in the launcher at once.
  const launchGame = (game: GameItem, event?: React.MouseEvent, forceDetail = false) => {
    // A playable game always opens in the launcher, so the anchor never gets
    // the chance to open a tab. Disabled cards keep their plain link.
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
    openLauncher(game, forceDetail || popularDetailIdsRef.current.has(game.id));
    return true;
  };

  // "Play here" in the Minecraft choice opens the game exactly like any other
  // card does, so the play is counted.
  const startChosenGame = (game: GameItem) => {
    setLaunchChoiceGame(null);
    handleGameClick(game);
    openLauncher(game, popularDetailIdsRef.current.has(game.id));
  };

  // Cards are memoized, so they get one handler that never changes identity and
  // always calls the newest launchGame. Without it every catalog render (the
  // hero carousel ticks every 5 s) re-rendered every card on the page.
  const launchGameRef = React.useRef(launchGame);
  launchGameRef.current = launchGame;
  const playGame = React.useCallback(
    (game: GameItem, event?: React.MouseEvent) => launchGameRef.current(game, event),
    []
  );
  // Inside the detail page, the next game stays on the same page.
  const playDetailGame = React.useCallback(
    (game: GameItem) => launchGameRef.current(game, undefined, true),
    []
  );

  // A shared /game/<id> address opens that game once the catalog has arrived,
  // and the launcher keeps the address in step while it runs. The address is a
  // real, indexable landing page, not a private app state.
  const deepLinkGameIdRef = React.useRef<string | null>(gameIdFromPath());
  React.useEffect(() => {
    const id = deepLinkGameIdRef.current;
    if (!id || launcherGame || games.length === 0 || !statsApplied) return;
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
    openLauncher(game, popularDetailIdsRef.current.has(game.id));
  }, [games, hiddenGames, launcherGame, openLauncher, statsApplied]);

  const launcherWasOpenRef = React.useRef(false);
  // A game opened from a genre hub goes back to that hub when it closes.
  const genreReturnRef = React.useRef<string | null>(genreSlugFromPath());
  React.useEffect(() => {
    if (launcherGame) {
      launcherWasOpenRef.current = true;
      const openedFrom = genreSlugFromPath();
      if (openedFrom) genreReturnRef.current = openedFrom;
      applyGameSeo(launcherGame);
      const path = gamePath(launcherGame.id);
      if (window.location.pathname !== path) {
        window.history.replaceState({ game: launcherGame.id }, "", path);
      }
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
    // Only rewrite the address when the launcher was actually open. A direct
    // /game/<id> load keeps its URL while the catalog is still arriving, so a
    // reload during that moment does not drop the visitor on the catalog.
    if (launcherWasOpenRef.current && gameIdFromPath()) {
      // Closing a game opened from a genre hub returns to that hub.
      if (genreReturnRef.current) {
        applyGenreSeo(genreReturnRef.current, games);
        window.history.replaceState(null, "", genrePath(genreReturnRef.current));
        return;
      }
      window.history.replaceState(null, "", "/");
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

  // The in-page launcher stays open while the game runs; Escape or the return
  // bar closes it, and only then is the play session finalized.
  useDialogFocus({
    active: !!launcherGame && !detailMode && !bugReportOpen,
    onClose: closeLauncher,
    panelRef: launcherPanelRef,
    initialFocusRef: launcherBackRef,
  });

  // Closing the detail page hands focus back to the card that opened it.
  React.useEffect(() => {
    if (launcherGame || detailMode) return;
    const target = detailReturnFocusRef.current;
    detailReturnFocusRef.current = null;
    if (target && target.isConnected) target.focus({ preventScroll: true });
  }, [launcherGame, detailMode]);

  // On a wide screen the detail page needs the width the chat column takes,
  // the same way the full-screen launcher already hides it. The chat stays
  // mounted, so its connection and messages are there again on the way back.
  React.useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("game-detail-open", !!launcherGame && detailMode);
    return () => root.classList.remove("game-detail-open");
  }, [launcherGame, detailMode]);

  // The detail page is a page, not a dialog: Escape still leaves the game, but
  // the header and the chat stay usable while it is open.
  React.useEffect(() => {
    if (!detailMode || !launcherGame) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      if (document.querySelector('[role="dialog"]')) return;
      closeLauncher();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [detailMode, launcherGame, closeLauncher]);

  React.useEffect(() => {
    if (!launcherGame) return;
    document.documentElement.dataset.gameLauncher = "open";
    const slowTimer = window.setTimeout(() => setLauncherSlow(true), 8000);
    return () => {
      delete document.documentElement.dataset.gameLauncher;
      window.clearTimeout(slowTimer);
    };
  }, [launcherGame, launcherNonce]);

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
      setLauncherSlow(false);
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

    if (sortOption !== DEFAULT_SORT) url.searchParams.set("sort", sortOption);
    else url.searchParams.delete("sort");

    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }, [searchQuery, selectedCategory, sortOption]);

  // The whole catalog is already in memory, so typing filters it locally with
  // no request and no debounce.

  // The ten most played games drive both the Trending view and its Top 10
  // chart, ranked like a streaming service.
  const trendingGames = React.useMemo(
    () =>
      games
        .filter((game) => !game.disabled && !hiddenGames[game.id])
        .sort((a, b) => totalPlays(b) - totalPlays(a))
        .slice(0, 10),
    [games, hiddenGames]
  );
  const trendingIds = React.useMemo(
    () => new Set(trendingGames.map((game) => game.id)),
    [trendingGames]
  );

  // The home chart is "today" for real: only games the hub counted in the last
  // 24 hours, ranked by those clicks. The hub only reports that count once its
  // hourly buckets exist, so until then (and on a day with no plays at all) the
  // chart falls back instead of showing an empty row: the all-time leaders when
  // the hub answered, or the curated popular games when it did not.
  const todayGames = React.useMemo(() => {
    const available = games.filter(
      (game) =>
        !game.disabled &&
        !hiddenGames[game.id] &&
        !game.id.startsWith("tool-") &&
        !matchesCategory(game, "tools")
    );
    const recent = available
      .filter((game) => (game.recentClicks || 0) > 0)
      .sort((a, b) => (b.recentClicks || 0) - (a.recentClicks || 0))
      .slice(0, 10);
    if (recent.length > 0) return recent;
    const ranked = [...available].sort((a, b) => totalPlays(b) - totalPlays(a));
    if (ranked.length > 0 && totalPlays(ranked[0]) > 0) return ranked.slice(0, 10);
    const byId = new Map(available.map((game) => [game.id, game]));
    const curated = QUALITY_GAME_IDS.map((id) => byId.get(id)).filter(
      (game): game is GameItem => !!game
    );
    return (curated.length > 0 ? curated : ranked).slice(0, 10);
  }, [games, hiddenGames]);
  // The heading only promises "today" when the hub really counted today.
  const todayGamesAreRecent = React.useMemo(
    () => todayGames.some((game) => (game.recentClicks || 0) > 0),
    [todayGames]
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
  }, [games, selectedCategory, favoriteIds, buggyIds, blockedIds, verifiedIds, trendingIds, hiddenGames, searchQuery, offlinePackIds, recentIds, isEditorPick]);

  const playableGames = React.useMemo(
    () => filteredGames.filter((game) => !game.disabled),
    [filteredGames]
  );
  const sortGames = React.useCallback((items: GameItem[]) => {
    const sorted = [...items];
    switch (sortOption) {
      case "popular":
        return sorted.sort((a, b) => {
          const diff = totalPlays(b) - totalPlays(a);
          if (diff !== 0) return diff;
          if (!!b.editorsPick !== !!a.editorsPick) return Number(!!b.editorsPick) - Number(!!a.editorsPick);
          return Number(!!b.featured) - Number(!!a.featured);
        });
      case "az":
        return sorted.sort((a, b) => a.name.localeCompare(b.name));
      case "recent": {
        const playedAt = new Map(loadRecentGames().map((entry) => [entry.id, entry.playedAt]));
        return sorted.sort((a, b) => (playedAt.get(b.id) || 0) - (playedAt.get(a.id) || 0));
      }
      case "featured":
        return sorted.sort((a, b) => {
          if (!!b.editorsPick !== !!a.editorsPick) return Number(!!b.editorsPick) - Number(!!a.editorsPick);
          return Number(!!b.featured) - Number(!!a.featured);
        });
      default:
        return sorted;
    }
  }, [sortOption]);

  const sortedPlayableGames = React.useMemo(
    () => sortGames(playableGames),
    [playableGames, sortGames]
  );
  const clearSearch = React.useCallback(() => {
    onSearchQueryChange("");
    document.getElementById("game-search")?.focus();
  }, [onSearchQueryChange]);

  const resetAllFilters = React.useCallback(() => {
    onSearchQueryChange("");
    onSelectCategory("all");
    setSortOption(DEFAULT_SORT);
    document.getElementById("game-search")?.focus();
  }, [onSearchQueryChange, onSelectCategory]);

  const gameOfTheDay = React.useMemo(() => {
    if (!gameOfTheDayId) return null;
    const game = games.find((item) => item.id === gameOfTheDayId);
    if (!game || game.disabled || hiddenGames[game.id]) return null;
    return game;
  }, [games, gameOfTheDayId, hiddenGames]);

  // The hero always has a base game: the featured pick for today, or the
  // most-played game in the catalog when no pick has been set.
  const topGameToday = React.useMemo(() => {
    if (gameOfTheDay) return gameOfTheDay;
    const candidates = games.filter((game) => !game.disabled && !hiddenGames[game.id]);
    if (candidates.length === 0) return null;
    return candidates.reduce((best, game) =>
      totalPlays(game) > totalPlays(best) ? game : best
    );
  }, [gameOfTheDay, games, hiddenGames]);

  // The hero leads with the curated popular games, then falls back to today's
  // pick and the editor's picks when none of them is playable. The dots below
  // the card report and switch the active game.
  const heroGames = React.useMemo(() => {
    const byId = new Map(games.map((game) => [game.id, game]));
    const featured = HERO_GAME_IDS.map((id) => byId.get(id)).filter(
      (game): game is GameItem => !!game && !game.disabled && !hiddenGames[game.id]
    );
    if (featured.length > 0) return featured;
    const picks = games.filter(
      (game) => isEditorPick(game) && !game.disabled && !hiddenGames[game.id]
    );
    if (!topGameToday) return picks;
    return [topGameToday, ...picks.filter((game) => game.id !== topGameToday.id)];
  }, [games, hiddenGames, topGameToday, isEditorPick]);

  const [heroIndex, setHeroIndex] = React.useState(0);
  const [heroPaused, setHeroPaused] = React.useState(false);
  const [heroCycle, setHeroCycle] = React.useState(0);
  const heroTouchStart = React.useRef<{ x: number; y: number; time: number } | null>(null);
  const heroTouchDelta = React.useRef({ dx: 0, dy: 0 });
  // A swipe still ends in a click on the card underneath it. Swallow that one
  // click so flicking between cards never launches a game by accident.
  const heroIgnoreClickUntil = React.useRef(0);

  React.useEffect(() => {
    setHeroIndex(0);
  }, [heroGames.length]);

  // Advance on its own, but not while the reader is hovering or tabbing through
  // the card, and never when the OS asks for reduced motion.
  React.useEffect(() => {
    // A running game covers the catalog, so the carousel has nothing to show.
    if (heroGames.length < 2 || heroPaused || launcherGame) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setHeroIndex((index) => (index + 1) % heroGames.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [heroGames.length, heroPaused, heroCycle, launcherGame]);

  const selectHeroGame = (index: number) => {
    setHeroIndex(index);
    // Restart the timer so a manual pick gets a full turn on screen.
    setHeroCycle((value) => value + 1);
  };

  const stepHeroGame = (direction: 1 | -1) => {
    if (heroGames.length < 2) return;
    selectHeroGame((heroIndex + direction + heroGames.length) % heroGames.length);
  };

  const commitHeroSwipe = (dx: number, dy: number, elapsed: number) => {
    if (heroGames.length < 2) return;
    // Ignore slow drags and mostly-vertical gestures: those are catalog scrolls.
    if (elapsed > 700) return;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.2) return;

    heroIgnoreClickUntil.current = Date.now() + 350;
    stepHeroGame(dx < 0 ? 1 : -1);
  };

  const onHeroTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0];
    if (!touch) return;
    // Hold the auto-rotation still while a finger is on the card.
    setHeroPaused(true);
    heroTouchStart.current = { x: touch.clientX, y: touch.clientY, time: Date.now() };
    heroTouchDelta.current = { dx: 0, dy: 0 };
  };

  const onHeroTouchMove = (event: React.TouchEvent<HTMLDivElement>) => {
    const start = heroTouchStart.current;
    const touch = event.touches[0];
    if (!start || !touch) return;
    heroTouchDelta.current = {
      dx: touch.clientX - start.x,
      dy: touch.clientY - start.y,
    };
  };

  const onHeroTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    setHeroPaused(false);
    const start = heroTouchStart.current;
    const touch = event.changedTouches[0];
    heroTouchStart.current = null;
    heroTouchDelta.current = { dx: 0, dy: 0 };
    if (!start || !touch) return;
    commitHeroSwipe(touch.clientX - start.x, touch.clientY - start.y, Date.now() - start.time);
  };

  // Safari cancels the touch sequence when it hands a gesture to the scroller;
  // use the last recorded drag so a horizontal flick still changes the card.
  const onHeroTouchCancel = () => {
    const start = heroTouchStart.current;
    const delta = heroTouchDelta.current;
    heroTouchStart.current = null;
    heroTouchDelta.current = { dx: 0, dy: 0 };
    setHeroPaused(false);
    if (!start) return;
    commitHeroSwipe(delta.dx, delta.dy, Date.now() - start.time);
  };

  const recentGameItems = React.useMemo(() => {
    const byId = new Map(games.map((game) => [game.id, game]));
    return loadRecentGames()
      .map((entry) => byId.get(entry.id))
      .filter((game): game is GameItem => !!game && !game.disabled && !hiddenGames[game.id]);
  }, [games, recentIds, hiddenGames]);

  const searching = searchQuery.trim().length > 0;

  const isFiltered = searching || selectedCategory !== "all";

  React.useEffect(() => {
    // A new search or category always starts from the shelves again.
    setShowAllGames(false);
    setAllGamesLimit(ALL_GAMES_PAGE_SIZE);
  }, [searchQuery, selectedCategory]);

  // The full grid pages itself in as the reader reaches the end, so there is no
  // Load more button to press.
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
  }, [allGamesLimit, sortedPlayableGames.length, showAllGames, isFiltered]);

  React.useEffect(() => {
    // Swapping the tall shelves for the grid must not leave the reader scrolled
    // past the start of that grid.
    if (showAllGames) allGamesSectionRef.current?.scrollIntoView({ block: "start" });
  }, [showAllGames]);

  const qualityGames = React.useMemo(() => {
    const byId = new Map(playableGames.map((game) => [game.id, game]));
    return QUALITY_GAME_IDS.map((id) => byId.get(id))
      .filter((game): game is GameItem => !!game)
      .map((game, index) => ({ game, index, plays: totalPlays(game) }))
      .sort((a, b) => b.plays - a.plays || a.index - b.index)
      .map(({ game }) => game);
  }, [playableGames]);

  // "Popular games" means every game the home page presents as popular: the
  // hero picks, Some Popular Games, both Top 10 charts and the hub's most-played
  // marks. Only those open the detail page; the rest keep the launcher.
  const popularDetailIds = React.useMemo(() => {
    const ids = new Set<string>();
    for (const game of trendingGames) ids.add(game.id);
    for (const game of todayGames) ids.add(game.id);
    for (const game of heroGames) ids.add(game.id);
    for (const game of qualityGames) ids.add(game.id);
    for (const id of popularGameIds) ids.add(id);
    return ids;
  }, [trendingGames, todayGames, heroGames, qualityGames, popularGameIds]);
  popularDetailIdsRef.current = popularDetailIds;

  // Same genre first, then the rest of the catalog, so Play next is never
  // empty on a small shelf.
  const detailRelated = React.useMemo<DetailGame[]>(() => {
    const current = launcherGame;
    if (!current) return [];
    const category = gameCategory(current);
    const pool = games.filter((game) => !game.disabled && !hiddenGames[game.id] && game.id !== current.id);
    const same = new Set(pool.filter((game) => matchesCategory(game, category)));
    const rest = pool.filter((game) => !same.has(game));
    return [...same, ...rest].slice(0, 8).map((game) => ({
      game,
      plays: totalPlays(game),
      accent: gameAccent(game),
    }));
  }, [games, hiddenGames, launcherGame]);

  const detailMostPlayed = React.useMemo<DetailCount[]>(() => {
    const currentId = launcherGame?.id;
    return games
      .filter((game) => !game.disabled && !hiddenGames[game.id] && game.id !== currentId && totalPlays(game) > 0)
      .sort((a, b) => totalPlays(b) - totalPlays(a))
      .slice(0, 5)
      .map((game) => ({ game, plays: totalPlays(game) }));
  }, [games, hiddenGames, launcherGame]);

  const freshReleases = React.useMemo(() => {
    const byId = new Map(playableGames.map((game) => [game.id, game]));
    return FRESH_RELEASES.map((release) => {
      const game = byId.get(release.id);
      return game ? { game, date: release.date } : null;
    }).filter((entry): entry is { game: GameItem; date: string } => !!entry);
  }, [playableGames]);

  const genreShelves = React.useMemo(() => {
    if (isFiltered) return [];
    return GENRE_SHELVES.map((id) => {
      const matches = sortedPlayableGames.filter((game) => matchesCategory(game, id));
      return {
        id,
        title: CATEGORY_NAMES[id],
        emoji: CATEGORY_EMOJI[id] ?? "🎮",
        total: matches.length,
        games: matches,
      };
    }).filter((shelf) => shelf.games.length >= 3);
  }, [isFiltered, sortedPlayableGames]);

  const seeAllCategory = (id: CategoryId) => {
    onSelectCategory(id);
    catalogScrollRef.current?.scrollTo({ top: 0, behavior: "auto" });
  };

  const renderGameCard = (game: GameItem, placement: "rail" | "grid" = "grid") => (
    <GameCard
      key={game.id}
      game={game}
      variant={cardLayout}
      placement={placement}
      isRecent={recentIds.has(game.id)}
      isPopular={popularGameIds.has(game.id)}
      isFavorite={favoriteIds.has(game.id)}
      isBuggy={buggyIds.has(game.id) || !!game.errorBug}
      isVerified={verifiedIds.has(game.id) || !!game.verified}
      isEditorPick={isEditorPick(game)}
      isNotMobile={notMobileIds.has(game.id)}
      isBlocked={blockedIds.has(game.id)}
      hiddenInfo={hiddenGames[game.id] ?? null}
      blockedEmoji={blockedEmoji}
      plays={totalPlays(game)}
      searchQuery={searchQuery}
      onPlay={playGame}
      onToggleFavorite={toggleFavorite}
      onRestoreHidden={restoreGame}
    />
  );

  return (
    <div className="solid-3d-panel relative flex min-h-0 flex-1 flex-col overflow-hidden">
      {/* One h1 per view: the catalog title here, the game title in the detail
          page and the launcher, both of which hide this one while they run. */}
      {!launcherGame && (
        <h1 className="sr-only">Unblocked games at school — free browser games for the break</h1>
      )}
      <div
        className="flex min-h-0 flex-1 flex-col"
        inert={detailMode}
        aria-hidden={detailMode || undefined}
      >
      {/* Catalog top controls with search and category filters */}
      <div className="flex shrink-0 flex-col gap-2 border-b border-white/[0.06] p-2.5 sm:gap-2.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-2 overflow-x-auto sm:overflow-visible">
            <h2
              aria-live="polite"
              className="flex min-w-max items-baseline gap-1.5 whitespace-nowrap text-sm font-semibold text-zinc-100 sm:min-w-0 sm:truncate sm:text-base"
            >
              {(() => {
                const CategoryIcon = CATEGORY_ICONS[selectedCategory];
                return CategoryIcon ? (
                  <CategoryIcon aria-hidden="true" className="h-3.5 w-3.5 shrink-0 self-center text-zinc-400" />
                ) : null;
              })()}
              <span className="tabular-nums">{filteredGames.length}</span>
              <span className="font-normal text-zinc-400">
                {filteredGames.length === 1 ? "game" : "games"} in
              </span>
              <span>{CATEGORY_NAMES[selectedCategory]}</span>
              {searchQuery.trim() && (
                <span className="text-xs font-normal text-zinc-500">
                  for “{searchQuery.trim()}”
                </span>
              )}
            </h2>
          </div>
        </div>
      </div>

      {/* Game list. The list scrolls inside this wrapper so the two blur bands
          can sit over its clipped top and bottom edges. */}
      <div className="relative flex min-h-0 flex-1 flex-col">
        <div
          ref={catalogScrollRef}
          onScroll={handleCatalogScroll}
          onWheel={markCatalogScrollTouched}
          onTouchStart={markCatalogScrollTouched}
          onKeyDown={markCatalogScrollTouched}
          className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-4"
          style={{
            background: "rgba(0, 0, 0, 0.18)",
            boxShadow: "inset 0 1px 4px rgba(0, 0, 0, 0.3)",
          }}
        >
          <div className="flex flex-col gap-8">
            {/* The top games carousel scrolls with the catalog, just below the filters. */}
            {!isFiltered && heroGames.length > 0 && (
              <section aria-labelledby="top-game-heading" className="flex flex-col gap-3">
                <div
                  role="group"
                  aria-roledescription="carousel"
                  onMouseEnter={() => setHeroPaused(true)}
                  onMouseLeave={() => setHeroPaused(false)}
                  onFocusCapture={() => setHeroPaused(true)}
                  onBlurCapture={() => setHeroPaused(false)}
                  onTouchStart={onHeroTouchStart}
                  onTouchMove={onHeroTouchMove}
                  onTouchEnd={onHeroTouchEnd}
                  onTouchCancel={onHeroTouchCancel}
                  style={{ touchAction: "pan-y" }}
                  className="relative grid overflow-hidden rounded-2xl border border-white/[0.07] bg-[#1b1b1b]"
                >
                  {heroGames.map((game, index) => {
                    const active = index === heroIndex % heroGames.length;
                    const heroCategory = gameCategory(game);
                    const HeroCategoryIcon = CATEGORY_ICONS[heroCategory] ?? Gamepad2;
                    return (
                      <a
                        key={game.id}
                        href={gamePath(game.id)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(event) => {
                          if (Date.now() < heroIgnoreClickUntil.current) {
                            event.preventDefault();
                            return;
                          }
                          launchGame(game, event);
                        }}
                        aria-hidden={!active}
                        tabIndex={active ? undefined : -1}
                        className={`group relative col-start-1 row-start-1 min-w-0 overflow-hidden transition-opacity duration-200 ease-out ${
                          active ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0"
                        }`}
                      >
                        {/* The cover also fills the card as a dim backdrop, so the
                            banner reads like a game shelf instead of a text box.
                            The sharp frame beside the title stays on top. */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 overflow-hidden"
                        >
                          <div className="absolute inset-0 opacity-60 sm:scale-110 sm:blur-xl">
                            <GameCoverArt
                              game={game}
                              accent={gameAccent(game)}
                              eager={index === 0}
                              sizes={HERO_BACKDROP_SIZES}
                            />
                          </div>
                          <div className="absolute inset-0 bg-[#0d0d0f]/30" />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#131315] via-[#151517]/85 to-[#151517]/45 sm:bg-gradient-to-r sm:from-[#151517] sm:via-[#151517]/85 sm:to-[#151517]/20" />
                        </div>
                        <div className="relative flex h-full">
                          <div className="flex min-w-0 flex-1 flex-col justify-center gap-2 p-4 sm:p-5">
                            <h2
                              id={active ? "top-game-heading" : undefined}
                              className="line-clamp-2 text-[22px] font-semibold leading-[1.15] text-white sm:text-[28px] lg:text-[30px]"
                            >
                              {game.name}
                            </h2>
                            <p className="line-clamp-2 max-w-[46ch] text-[13px] leading-relaxed text-zinc-300">
                              {game.description}
                            </p>
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 pt-0.5">
                              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-[12px] font-semibold text-zinc-950 transition-colors group-hover:bg-zinc-200">
                                <Play aria-hidden="true" className="h-3 w-3 fill-current" />
                                Play
                              </span>
                              <span className="flex min-w-0 items-center gap-1.5 font-mono text-[11px] tabular-nums text-zinc-500">
                                <HeroCategoryIcon aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                                <span className="truncate">{CATEGORY_NAMES[heroCategory]}</span>
                                {totalPlays(game) > 0 && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="truncate">{formatPlays(totalPlays(game))} plays</span>
                                  </>
                                )}
                              </span>
                            </div>
                          </div>

                          {/* Phones let the backdrop carry the art, so the title
                              gets the full width. Wider screens keep the frame. */}
                          <div className="hidden w-[34%] max-w-[19rem] shrink-0 items-center p-3 pl-0 sm:flex sm:w-[38%]">
                            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/[0.08] bg-black/30">
                              <GameCoverArt
                                game={game}
                                accent={gameAccent(game)}
                                eager={index === 0}
                                sizes="(min-width: 1024px) 20rem, 34vw"
                              />
                            </div>
                          </div>
                        </div>
                      </a>
                    );
                  })}
                </div>

                {heroGames.length > 1 && (
                  <div
                    role="group"
                    aria-label="Choose the top game"
                    className="flex items-center justify-center gap-1.5"
                  >
                    {heroGames.map((game, index) => {
                      const active = index === heroIndex % heroGames.length;
                      return (
                        <button
                          key={game.id}
                          type="button"
                          aria-label={`Show ${game.name}`}
                          aria-pressed={active}
                          title={game.name}
                          onClick={() => selectHeroGame(index)}
                          className="group/dot flex h-6 w-6 cursor-pointer items-center justify-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300"
                        >
                          <span
                            aria-hidden="true"
                            className={`block rounded-full transition-[width,background-color] duration-150 ease-out ${
                              active
                                ? "h-1 w-5 bg-amber-300"
                                : "h-1 w-1.5 bg-white/20 group-hover/dot:bg-white/40"
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {catalogLoading && games.length === 0 && (
              <div
                role="status"
                className="flex items-center gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.02] px-3.5 py-3 text-xs text-zinc-400"
              >
                <span
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0 animate-spin rounded-full border-2 border-white/15 border-t-white/80"
                />
                <span>Loading the game catalog…</span>
              </div>
            )}

            {catalogError && (
              <p role="alert" className="rounded-xl border border-red-500/25 bg-red-500/10 px-3.5 py-3 text-xs text-red-300">
                {catalogError}
              </p>
            )}

            {!isFiltered && recentGameItems.length > 0 && (
              <section aria-labelledby="catalog-recent-heading" className="flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  <h3 id="catalog-recent-heading" className="text-base font-semibold text-zinc-100">Recently played</h3>
                  <span aria-hidden="true" className="h-px flex-1 bg-white/[0.07]" />
                </div>
                <div className="relative">
                <div className="flex gap-2 overflow-x-auto pb-2 [scrollbar-width:thin]">
                  {recentGameItems.map((game) => (
                    <a key={game.id} href={gamePath(game.id)} target="_blank" rel="noopener noreferrer" onClick={(event) => launchGame(game, event)} className="group flex w-44 shrink-0 items-center gap-2.5 rounded-xl border border-white/[0.08] bg-white/[0.035] p-2.5 text-left transition hover:border-white/[0.16] hover:bg-white/[0.07]">
                      <span className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg ring-1 ring-inset ring-white/[0.08]">
                        <GameCoverArt game={game} accent={gameAccent(game)} compact />
                      </span>
                      <span className="min-w-0 flex-1"><span className="block truncate text-xs font-medium text-zinc-100">{game.name}</span><span className="mt-0.5 block text-[11px] text-zinc-500">Play again</span></span>
                      <Play className="h-3.5 w-3.5 shrink-0 text-zinc-500 transition group-hover:text-zinc-200" />
                    </a>
                  ))}
                </div>
                <ScrollEdgeBlur />
                </div>
              </section>
            )}

            <SponsoredLink className="px-1" />

            {!isFiltered && (
              <TopTenChart
                games={todayGames}
                onLaunch={launchGame}
                title={todayGamesAreRecent ? "Top 10 today" : "Top 10 all time"}
                badge={todayGamesAreRecent ? "Past 24 hours" : "Most played"}
              />
            )}

            {selectedCategory === "trending" && !searching && trendingGames.length > 0 && (
              <TopTenChart
                games={trendingGames}
                onLaunch={launchGame}
                title="Top 10 all time"
                badge="Most played"
                allTime
              />
            )}

            {!isFiltered && qualityGames.length > 0 && (
              <section aria-labelledby="catalog-quality-heading" className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <h3
                    id="catalog-quality-heading"
                    className="flex min-w-0 items-center gap-1.5 text-base font-semibold text-zinc-100"
                  >
                    <ShelfEmoji emoji={CATEGORY_EMOJI.quality} />
                    <span className="truncate">{CATEGORY_NAMES.quality}</span>
                  </h3>
                  <span className="rounded-full bg-white/[0.05] px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-zinc-400">
                    {qualityGames.length}
                  </span>
                  <span aria-hidden="true" className="h-px flex-1 bg-white/[0.07]" />
                  <button
                    type="button"
                    onClick={() => seeAllCategory("quality")}
                    aria-label={`See all ${qualityGames.length} ${CATEGORY_NAMES.quality} games`}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-medium text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                  >
                    See all
                    <ChevronRight aria-hidden="true" className="h-3.5 w-3.5" />
                  </button>
                </div>
                {/* The hand-picked list reads down the page in tight rows, so it
                    scrolls up and down with the catalog instead of sideways. */}
                <div className="grid grid-cols-2 items-start gap-2 sm:grid-cols-3 xl:grid-cols-4">
                  {qualityGames.slice(0, NATIVE_AD_AFTER_CARD).map((game) => renderGameCard(game, "rail"))}
                  {!adFree && (
                    <NativeAdCard className="self-stretch" />
                  )}
                  {qualityGames.slice(NATIVE_AD_AFTER_CARD).map((game) => renderGameCard(game, "rail"))}
                  {/* A second sponsor card closes the shelf, built like a game card. */}
                  {!adFree && <NativeAdCard framed className="self-stretch" />}
                </div>
              </section>
            )}

            {!isFiltered && freshReleases.length > 0 && (
              <FreshReleasesRail
                releases={freshReleases}
                onSeeAll={() => seeAllCategory("fresh")}
                onLaunch={launchGame}
              />
            )}

            {!isFiltered && <BroGamesSection games={playableGames} onLaunch={launchGame} />}

            {!isFiltered && (
              <GameCollectionSection
                collection={BLOONS_COLLECTION}
                games={playableGames}
                onLaunch={launchGame}
              />
            )}

            {/* The Moto X3M and Duck Life rows sit right above Driving, and the Duck
                Life row follows the Moto X3M one. When Driving has too few games for
                a shelf of its own, the rows lead the genre shelves. */}
            {!isFiltered &&
              genreShelves.length > 0 &&
              !genreShelves.some((shelf) => shelf.id === "driving") && (
                <>
                  <GameCollectionSection
                    collection={MOTO_X3M_COLLECTION}
                    games={playableGames}
                    onLaunch={launchGame}
                  />
                  <GameCollectionSection
                    collection={DUCK_LIFE_COLLECTION}
                    games={playableGames}
                    onLaunch={launchGame}
                  />
                </>
              )}

            {!isFiltered && genreShelves.length > 0 && (
              <div className="flex flex-col gap-8">
                {genreShelves.map((shelf, index) => (
                  <React.Fragment key={shelf.id}>
                    {shelf.id === "driving" && (
                      <>
                        <GameCollectionSection
                          collection={MOTO_X3M_COLLECTION}
                          games={playableGames}
                          onLaunch={launchGame}
                        />
                        <GameCollectionSection
                          collection={DUCK_LIFE_COLLECTION}
                          games={playableGames}
                          onLaunch={launchGame}
                        />
                      </>
                    )}
                    <GameRail
                      id={shelf.id}
                      title={shelf.title}
                      emoji={shelf.emoji}
                      total={shelf.total}
                      games={shelf.games}
                      onSeeAll={() => seeAllCategory(shelf.id)}
                      renderGame={(game) => renderGameCard(game, "rail")}
                    />
                  </React.Fragment>
                ))}
              </div>
            )}

            {!isFiltered && playableGames.length > 0 && !showAllGames && (
              <div className="flex flex-col items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowAllGames(true)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.04] px-4 py-2 text-xs font-semibold text-zinc-200 transition-colors hover:border-white/20 hover:bg-white/[0.08] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <LayoutGrid aria-hidden="true" className="h-3.5 w-3.5" />
                  Browse all {playableGames.length} games
                </button>
              </div>
            )}

            {!isFiltered && <SeoContent games={games} onOpenGame={(game) => launchGame(game)} />}

            {playableGames.length > 0 && (isFiltered || showAllGames) && (
              <section
                ref={allGamesSectionRef}
                aria-labelledby="catalog-play-heading"
                className="flex flex-col gap-3"
              >
                <div className="flex items-center gap-2">
                  <h3 id="catalog-play-heading" className="text-base font-semibold text-zinc-100">
                    {isFiltered ? "Filtered matches" : "All games"}
                  </h3>
                  <span aria-hidden="true" className="h-px flex-1 bg-white/[0.07]" />
                  {!isFiltered && showAllGames && (
                    <button
                      type="button"
                      onClick={() => setShowAllGames(false)}
                      className="shrink-0 cursor-pointer rounded-full px-1.5 py-0.5 text-[11px] font-medium text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                    >
                      Back to categories
                    </button>
                  )}
                  <span className="rounded-full bg-white/[0.05] px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-zinc-400">
                    {playableGames.length}
                  </span>
                </div>
                <div className={cardLayout === "mosaic" ? MOSAIC_GRID_CLASS : CLASSIC_GRID_CLASS}>
                {sortedPlayableGames.slice(0, Math.min(NATIVE_AD_AFTER_CARD, allGamesLimit)).map((game) => (
                  <React.Fragment key={game.id}>
                    {renderGameCard(game)}
                  </React.Fragment>
                ))}
                {/* The second sponsor card. It runs in its own frame, because the
                    network's container id can appear only once in the page. */}
                {!adFree && <NativeAdCard framed className="self-stretch" />}
                {sortedPlayableGames.slice(NATIVE_AD_AFTER_CARD, allGamesLimit).map((game) => (
                  <React.Fragment key={game.id}>
                    {renderGameCard(game)}
                  </React.Fragment>
                ))}
                </div>
                {/* The grid pages itself in: this sentinel asks for the next
                    batch as the reader reaches the end of the rendered cards. */}
                {sortedPlayableGames.length > allGamesLimit && (
                  <div ref={allGamesSentinelRef} aria-hidden="true" className="h-px w-full" />
                )}
              </section>
            )}

            {filteredGames.length === 0 && (
              <div className="flex flex-col items-center gap-2 py-12 text-center">
                {selectedCategory === "hidden" ? (
                  <>
                    <CheckCircle2 className="h-8 w-8 text-amber-300/50" aria-hidden="true" />
                    <p className="text-sm font-medium text-zinc-300">No hidden games</p>
                    <p className="max-w-[20rem] text-xs leading-relaxed text-zinc-500">
                      Every game passed the broken-game check. Games are hidden when they 404, error out, load blank, or fail inside the launcher.
                    </p>
                  </>
                ) : selectedCategory === "recent" ? (
                  <>
                    <Clock3 className="h-8 w-8 text-zinc-600" aria-hidden="true" />
                    <p className="text-sm font-medium text-zinc-300">No recently played games yet</p>
                    <p className="max-w-[18rem] text-xs leading-relaxed text-zinc-500">
                      Games you open show up here for the next week, so you can jump back in.
                    </p>
                  </>
                ) : selectedCategory === "favorites" ? (
                  <>
                    <Heart className="h-8 w-8 text-amber-400/50" aria-hidden="true" />
                    <p className="text-sm font-medium text-zinc-300">
                      No favorite games yet
                    </p>
                    <p className="max-w-[18rem] text-xs leading-relaxed text-zinc-500">
                      Click the heart on any game card to bookmark your favorites for quick access!
                    </p>
                  </>
                ) : (
                  <>
                    <Gamepad2 className="h-8 w-8 text-zinc-600" aria-hidden="true" />
                    <p className="text-sm font-medium text-zinc-300">
                      {selectedCategory === OFFLINE_CATEGORY
                        ? "No games downloaded for offline"
                        : "No games match your filters"}
                    </p>
                    <p className="max-w-[16rem] text-xs leading-relaxed text-zinc-500">
                      {selectedCategory === OFFLINE_CATEGORY
                        ? "Open Settings › Offline mode while connected and download a game to play it here."
                        : searchQuery
                          ? `No games found for "${searchQuery}" in ${selectedCategory}.`
                          : "No games found in this category."}
                    </p>
                  </>
                )}
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-zinc-100"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  Reset filters
                </button>
              </div>
            )}
          </div>
        </div>
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 top-0 z-10 h-7 bg-gradient-to-b from-[#171717] via-[#171717]/70 to-transparent backdrop-blur-[2px] transition-opacity duration-200 [mask-image:linear-gradient(to_bottom,black,transparent)] [-webkit-mask-image:linear-gradient(to_bottom,black,transparent)] ${
            scrollEdges.top ? "opacity-100" : "opacity-0"
          }`}
        />
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 bottom-0 z-10 h-7 bg-gradient-to-t from-[#171717] via-[#171717]/70 to-transparent backdrop-blur-[2px] transition-opacity duration-200 [mask-image:linear-gradient(to_top,black,transparent)] [-webkit-mask-image:linear-gradient(to_top,black,transparent)] ${
            scrollEdges.bottom ? "opacity-100" : "opacity-0"
          }`}
        />
      </div>
      </div>

      {launcherGame && detailMode && (() => {
        // The same genre answer the served page and its BreadcrumbList use.
        const genre = gameGenre(launcherGame);
        const categoryLabel = genre?.label ?? CATEGORY_NAMES[gameCategory(launcherGame)];
        return (
          <GameDetail
            game={launcherGame}
            plays={totalPlays(launcherGame)}
            categoryLabel={categoryLabel}
            genreHref={genre ? genrePath(genre.slug) : null}
            isFavorite={favoriteIds.has(launcherGame.id)}
            loading={!launcherLoaded}
            slow={launcherSlow}
            issueDetail={launcherIssue?.detail ?? null}
            iframeRef={launcherIframeRef}
            frameKey={`${launcherGame.id}-${launcherNonce}`}
            frameSrc={launcherGame.url}
            frameSandbox={gameFrameSandbox(launcherGame.url)}
            related={detailRelated}
            mostPlayed={detailMostPlayed}
            onClose={closeLauncher}
            onToggleFavorite={() => toggleFavorite(launcherGame.id)}
            onShare={() => window.dispatchEvent(new Event(SHARE_EVENT))}
            onReport={() => onReportBug?.(launcherGame.name)}
            onReload={() => {
              setLauncherLoaded(false);
              setLauncherSlow(false);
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
      })()}

      {/* The sponsor banner pops up now and then at the bottom left of the
          screen, outside the catalog. The ad free hour leaves it out. */}
      {!adFree && typeof document !== "undefined" && createPortal(<CatalogAdSlot />, document.body)}

      {/* Minecraft 1.8 asks first how to play. The in-page launcher is the way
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
                className="w-full max-w-md rounded-2xl border border-white/[0.09] bg-[#1c1c1c] p-4 text-zinc-100 shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)] animate-enter sm:p-5"
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-300">
                    <Boxes aria-hidden="true" className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2
                      id="launch-choice-title"
                      className="text-base font-semibold leading-snug"
                    >
                      {launchChoiceGame.name}
                    </h2>
                    <p className="mt-0.5 text-xs leading-relaxed text-zinc-400">
                      Choose how to play.
                    </p>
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

      {launcherGame && !detailMode && typeof document !== "undefined"
        ? createPortal(
            <div
              ref={launcherPanelRef}
              className={`fixed inset-0 z-[60] flex flex-col bg-[#09090b] transition-[opacity,transform] duration-200 ease-out ${
                launcherClosing ? "pointer-events-none scale-[0.99] opacity-0" : "opacity-100"
              }`}
              role="dialog"
              aria-modal={bugReportOpen ? undefined : "true"}
              aria-hidden={bugReportOpen || undefined}
              inert={bugReportOpen}
              aria-label={`${launcherGame.name} game`}
            >
              <div
                className="flex shrink-0 items-center gap-1.5 border-b border-white/[0.1] bg-[#171717] px-2 pb-2 sm:gap-2 sm:px-3"
                style={{ paddingTop: "calc(0.5rem + env(safe-area-inset-top))" }}
              >
                {/* Back to class leads the bar, then the game name, then the
                    tools together at the right. */}
                <button
                  ref={launcherBackRef}
                  type="button"
                  onClick={closeLauncher}
                  className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-white px-3 text-xs font-semibold text-zinc-950 transition-colors hover:bg-zinc-100 active:scale-[0.98]"
                >
                  <ArrowLeft aria-hidden="true" className="h-4 w-4" />
                  <span>
                    Back<span className="hidden sm:inline"> to class</span>
                  </span>
                </button>
                <div className="min-w-0 flex-1 pl-1">
                  {/* The open game is its own page, so the rendered page must
                      name it in a heading and say what it is, like the served
                      HTML does, or every /game/<id> renders the same catalog. */}
                  <h1 className="m-0 truncate text-xs font-semibold text-zinc-100 sm:text-sm">
                    {launcherGame.name}
                  </h1>
                  <div className="hidden truncate text-[11px] leading-snug text-zinc-500 sm:block">
                    {launcherGame.description
                      ? plainText(launcherGame.description)
                      : "Playing inside the hub"}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={saveLauncherProgress}
                  aria-label={`Save ${launcherGame.name} progress in this browser`}
                  title="Save progress in this browser"
                  className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full text-zinc-400 transition-colors hover:bg-white/[0.08] hover:text-emerald-300 active:scale-95 sm:w-auto sm:px-2.5"
                >
                  <Save aria-hidden="true" className="h-4 w-4 text-emerald-300" />
                  <span className="hidden text-xs font-medium text-zinc-300 sm:inline">Save</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleFavorite(launcherGame.id)}
                  aria-pressed={favoriteIds.has(launcherGame.id)}
                  aria-label={
                    favoriteIds.has(launcherGame.id)
                      ? `Remove ${launcherGame.name} from favorites`
                      : `Add ${launcherGame.name} to favorites`
                  }
                  title={favoriteIds.has(launcherGame.id) ? "Remove from favorites" : "Add to favorites"}
                  className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-white/[0.08] hover:text-amber-300 active:scale-95"
                >
                  <Heart
                    aria-hidden="true"
                    className={`h-4 w-4 ${
                      favoriteIds.has(launcherGame.id)
                        ? "fill-amber-400 text-amber-400"
                        : "stroke-[1.75]"
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLauncherLoaded(false);
                    setLauncherSlow(false);
                    launcherReloadedRef.current = false;
                    setLauncherNonce((value) => value + 1);
                  }}
                  aria-label="Reload game"
                  title="Reload game"
                  className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-white/[0.08] hover:text-white"
                >
                  <RotateCcw aria-hidden="true" className="h-4 w-4" />
                </button>
                <a
                  href={launcherGame.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={dismissLauncher}
                  aria-label="Open game in a new tab"
                  title="Open game in a new tab"
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-2 text-xs font-medium text-zinc-300 transition-colors hover:bg-white/[0.08] hover:text-white sm:px-2.5"
                >
                  <ExternalLink aria-hidden="true" className="h-4 w-4" />
                  <span className="hidden sm:inline">New tab</span>
                </a>
                <a
                  href={buildInGameReportUrl(launcherGame.name)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Report a bug with ${launcherGame.name}`}
                  title="Report a bug"
                  className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-2 text-xs font-medium text-zinc-300 transition-colors hover:bg-white/[0.08] hover:text-white active:scale-95 sm:px-2.5"
                >
                  <Bug aria-hidden="true" className="h-4 w-4 text-amber-400" />
                  <span className="hidden sm:inline">Report bug</span>
                </a>
              </div>

              <div className="relative min-h-0 flex-1 bg-black">
                {launcherNotice && (
                  <div
                    role="status"
                    className="pointer-events-none absolute left-1/2 top-3 z-30 w-[min(92%,24rem)] -translate-x-1/2 rounded-xl border border-white/15 bg-[#171717]/95 px-3 py-2 text-center text-[11px] font-medium leading-relaxed text-zinc-100 shadow-lg"
                  >
                    {launcherNotice}
                  </div>
                )}
                {launcherIssue && (
                  <div className="absolute inset-x-3 top-3 z-20 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-400/30 bg-[#1c1713]/95 px-3 py-2 text-[11px] text-zinc-200 shadow-lg">
                    <span className="flex min-w-0 items-center gap-1.5">
                      <AlertTriangle aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                      <span>The game may not have loaded here — {launcherIssue.detail}.</span>
                    </span>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setLauncherLoaded(false);
                          setLauncherSlow(false);
                          setLauncherIssue(null);
                          launcherReloadedRef.current = false;
                          setLauncherNonce((value) => value + 1);
                        }}
                        className="cursor-pointer rounded-full border border-white/15 px-2.5 py-1 font-semibold text-white transition-colors hover:bg-white/[0.1]"
                      >
                        Reload
                      </button>
                      <button
                        type="button"
                        onClick={() => setLauncherIssue(null)}
                        aria-label="Dismiss this notice"
                        className="cursor-pointer rounded-full p-1 text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
                      >
                        <X aria-hidden="true" className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}
                {!launcherLoaded && (
                  <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[#09090b]">
                    <div className="flex flex-col items-center gap-3 text-xs text-zinc-400">
                      <span
                        aria-hidden="true"
                        className="h-5 w-5 animate-spin rounded-full border-2 border-white/15 border-t-white/80"
                      />
                      Loading {launcherGame.name}…
                    </div>
                  </div>
                )}
                <iframe
                  ref={launcherIframeRef}
                  key={`${launcherGame.id}-${launcherNonce}`}
                  src={launcherGame.url}
                  title={launcherGame.name}
                  onLoad={() => {
                    setLauncherLoaded(true);
                    // Games that ask for typing pin the text box to the bottom
                    // of the screen. On an iPad the keyboard would cover it and
                    // then close, so lift the box while the keyboard is up.
                    keepGameKeyboardOpen(launcherIframeRef.current);
                    if (launcherGame) inspectLauncherFrame(launcherGame);
                  }}
                  onError={() => {
                    setLauncherLoaded(true);
                    if (launcherGame) flagLauncherBroken(launcherGame, "error", "the browser could not load the game");
                  }}
                  className="h-full w-full border-0 bg-black"
                  sandbox={
                    isProxiedFreetogameUrl(launcherGame.url)
                      ? "allow-scripts allow-forms allow-popups allow-modals allow-downloads allow-pointer-lock allow-orientation-lock allow-presentation"
                      : undefined
                  }
                  allow="autoplay; fullscreen; gamepad; clipboard-write; encrypted-media; picture-in-picture"
                  allowFullScreen
                />
                {launcherSlow && !launcherLoaded && (
                  <div className="absolute inset-x-3 bottom-3 z-20 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#171717]/95 px-3 py-2 text-[11px] text-zinc-300 shadow-lg">
                    <span>This game is taking a while, or it may not allow embedding.</span>
                    <a
                      href={launcherGame.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={dismissLauncher}
                      className="font-semibold text-amber-300 underline decoration-sky-400/40 underline-offset-2"
                    >
                      Open in a new tab
                    </a>
                  </div>
                )}
              </div>
            </div>,
            document.body
          )
        : null}

    </div>
  );
}
