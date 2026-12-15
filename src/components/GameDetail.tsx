import * as React from "react";
import {
  ArrowLeft,
  Bug,
  ExternalLink,
  Flame,
  Heart,
  Maximize2,
  Play,
  RotateCcw,
  Share2,
} from "lucide-react";

import type { GameItem } from "@/data/gameItem";
import { formatPlays } from "@/lib/playCounts";
import { gamePath, plainText } from "@/lib/seo";
import { GameCoverArt } from "./GameCoverArt";
import { SponsoredLink } from "./SponsoredLink";

// The page a popular game opens on.
//
// Popular games used to fill the screen with a bare frame. A landing page is a
// better place to play and a better page to index: the game runs in a framed
// stage, and the same page carries the heading, the description, the genre
// links and the next games to play. Every link here is a real href, so a
// crawler and a mid-page reload both reach the same place a click does.
//
// The copy only states facts the catalog holds (plays, genre, device, tags).
// There is no rating or release date, because the hub does not collect one.

const CARD = "rounded-2xl border border-white/[0.07] bg-[#1d1d1d]";

export interface DetailGame {
  game: GameItem;
  plays: number;
  accent: string;
}

export interface DetailCount {
  game: GameItem;
  plays: number;
}

export interface GameDetailProps {
  game: GameItem;
  plays: number;
  categoryLabel: string;
  /** The genre hub for this game, when the category is a real genre. */
  genreHref: string | null;
  isFavorite: boolean;
  loading: boolean;
  slow: boolean;
  issueDetail: string | null;
  iframeRef: React.RefObject<HTMLIFrameElement | null>;
  frameKey: string;
  frameSrc: string;
  frameSandbox?: string;
  related: DetailGame[];
  mostPlayed: DetailCount[];
  onClose: () => void;
  onToggleFavorite: () => void;
  onShare: () => void;
  onReport: () => void;
  onReload: () => void;
  onKeepVisible: () => void;
  onOpenGame: (game: GameItem) => void;
  onFrameLoad: () => void;
  onFrameError: () => void;
}

function deviceLabel(game: GameItem): string {
  if (game.mobile === true) return "Phone, tablet, Chromebook or laptop";
  if (game.mobile === false) return "Chromebook, laptop or desktop";
  return "Any modern browser; check the controls on a phone";
}

function controlsLabel(game: GameItem): string {
  if (game.mobile === true) return "Tap, click or drag";
  if (game.mobile === false) return "Keyboard and mouse";
  return "Keyboard, mouse or touch, depending on the game";
}

function deviceNote(game: GameItem): string {
  if (game.mobile === true) {
    return "It is marked as touch-friendly, so it plays on a phone or tablet as well as on a Chromebook or laptop with a keyboard.";
  }
  if (game.mobile === false) {
    return "It is built for a keyboard and mouse, so a school laptop or Chromebook is the better fit than a phone.";
  }
  return "It runs in the browser on a Chromebook or classroom laptop; on a phone, check the controls before you start.";
}

function CoverTile({ entry, onOpen }: { entry: DetailGame; onOpen: (game: GameItem) => void }) {
  return (
    <a
      href={gamePath(entry.game.id)}
      onClick={(event) => {
        event.preventDefault();
        onOpen(entry.game);
      }}
      aria-label={`Play ${entry.game.name}`}
      title={entry.game.name}
      className="group block min-w-0 overflow-hidden rounded-xl border border-white/[0.07] bg-[#171717] transition-colors hover:border-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
    >
      <span className="relative block aspect-[16/10] w-full overflow-hidden">
        <GameCoverArt
          game={entry.game}
          accent={entry.accent}
          sizes="(min-width: 1280px) 9rem, (min-width: 768px) 8rem, 42vw"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/35 opacity-0 transition-opacity group-hover:opacity-100"
        >
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white text-zinc-950">
            <Play className="h-3 w-3 fill-current" />
          </span>
        </span>
      </span>
      <span className="block truncate px-2 py-1.5 text-[11px] font-medium text-zinc-300 group-hover:text-white">
        {entry.game.name}
      </span>
    </a>
  );
}

const ICON_BUTTON =
  "inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-white/[0.08] hover:text-white active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300";

export function GameDetail({
  game,
  plays,
  categoryLabel,
  genreHref,
  isFavorite,
  loading,
  slow,
  issueDetail,
  iframeRef,
  frameKey,
  frameSrc,
  frameSandbox,
  related,
  mostPlayed,
  onClose,
  onToggleFavorite,
  onShare,
  onReport,
  onReload,
  onKeepVisible,
  onOpenGame,
  onFrameLoad,
  onFrameError,
}: GameDetailProps) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const stageRef = React.useRef<HTMLDivElement>(null);
  const backRef = React.useRef<HTMLButtonElement>(null);
  const firstGameRef = React.useRef(true);

  // A different game on the same page starts at the top again, and focus goes
  // to the back button the tile that was clicked just gave up.
  React.useEffect(() => {
    rootRef.current?.scrollTo({ top: 0, behavior: "auto" });
    if (firstGameRef.current) {
      firstGameRef.current = false;
      return;
    }
    backRef.current?.focus({ preventScroll: true });
  }, [game.id]);

  const goFullscreen = () => {
    const stage = stageRef.current;
    if (!stage) return;
    const request =
      stage.requestFullscreen ||
      (stage as HTMLDivElement & { webkitRequestFullscreen?: () => Promise<void> })
        .webkitRequestFullscreen;
    try {
      void request?.call(stage)?.catch?.(() => {});
    } catch {
      // A browser that refuses fullscreen keeps the page as it is.
    }
  };

  const description = plainText(game.description);
  const tags = game.tags.filter(Boolean).slice(0, 8);

  return (
    <div
      ref={rootRef}
      role="region"
      aria-label={`${game.name} game page`}
      className="absolute inset-0 z-30 flex flex-col overflow-y-auto bg-[#161616] pb-[calc(4.75rem+env(safe-area-inset-bottom))] md:pb-4"
    >
      {/* A game swapped from Play next is announced even though focus stays put. */}
      <p role="status" aria-live="polite" className="sr-only">
        Now playing {game.name}
      </p>
      <div className="mx-auto w-full max-w-[100rem] px-2.5 pt-2.5 sm:px-4 sm:pt-4 lg:px-5">
        <div className="grid min-w-0 gap-3 lg:grid-cols-[minmax(0,1fr)_19rem] xl:grid-cols-[minmax(0,1fr)_21rem]">
          <div className="flex min-w-0 flex-col gap-3">
            {/* Stage: the game, its bar, and the notices that belong to it. */}
            <div ref={stageRef} className={`${CARD} overflow-hidden`}>
              <div className="relative aspect-video w-full bg-black">
                {loading && (
                  <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[#09090b]">
                    <div className="flex flex-col items-center gap-3 text-xs text-zinc-400">
                      <span
                        aria-hidden="true"
                        className="h-5 w-5 animate-spin rounded-full border-2 border-white/15 border-t-white/80"
                      />
                      Loading {game.name}…
                    </div>
                  </div>
                )}
                <iframe
                  ref={iframeRef}
                  key={frameKey}
                  src={frameSrc}
                  title={game.name}
                  onLoad={onFrameLoad}
                  onError={onFrameError}
                  className="h-full w-full border-0 bg-black"
                  sandbox={frameSandbox}
                  allow="autoplay; fullscreen; gamepad; clipboard-write; encrypted-media; picture-in-picture"
                  allowFullScreen
                />
                {issueDetail && (
                  <div className="absolute inset-x-3 top-3 z-20 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-400/30 bg-[#1c1315]/95 px-3 py-2 text-[11px] text-zinc-200 shadow-lg">
                    <span className="flex min-w-0 items-center gap-1.5">
                      <Bug aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-red-300" />
                      <span>Hidden from the catalog — {issueDetail}.</span>
                    </span>
                    <button
                      type="button"
                      onClick={onKeepVisible}
                      className="shrink-0 cursor-pointer rounded-full border border-white/15 px-2.5 py-1 font-semibold text-white transition-colors hover:bg-white/[0.1]"
                    >
                      Keep visible
                    </button>
                  </div>
                )}
                {slow && !loading && (
                  <div className="absolute inset-x-3 bottom-3 z-20 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#171717]/95 px-3 py-2 text-[11px] text-zinc-300 shadow-lg">
                    <span>This game is taking a while, or it may not allow embedding.</span>
                    <a
                      href={game.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-amber-300 underline decoration-sky-400/40 underline-offset-2"
                    >
                      Open in a new tab
                    </a>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-1.5 border-t border-white/[0.08] bg-[#1d1d1d] px-2 py-1.5">
                <button
                  ref={backRef}
                  type="button"
                  onClick={onClose}
                  autoFocus
                  className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-white px-3 text-[11px] font-semibold text-zinc-950 transition-colors hover:bg-zinc-200 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                >
                  <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
                  Games
                </button>
                <span className="min-w-0 flex-1 truncate text-[12px] font-semibold text-zinc-100">
                  {game.name}
                </span>
                {plays > 0 && (
                  <span className="hidden shrink-0 font-mono text-[11px] tabular-nums text-zinc-500 sm:inline">
                    {formatPlays(plays)} plays
                  </span>
                )}
                <button
                  type="button"
                  onClick={onToggleFavorite}
                  aria-pressed={isFavorite}
                  aria-label={isFavorite ? `Remove ${game.name} from favorites` : `Add ${game.name} to favorites`}
                  title={isFavorite ? "Remove from favorites" : "Add to favorites"}
                  className={ICON_BUTTON}
                >
                  <Heart
                    aria-hidden="true"
                    className={`h-4 w-4 ${isFavorite ? "fill-amber-400 text-amber-400" : "stroke-[1.75]"}`}
                  />
                </button>
                <button type="button" onClick={onShare} aria-label={`Share ${game.name}`} title="Share" className={ICON_BUTTON}>
                  <Share2 aria-hidden="true" className="h-4 w-4" />
                </button>
                <button type="button" onClick={onReport} aria-label={`Report a bug with ${game.name}`} title="Report a bug" className={ICON_BUTTON}>
                  <Bug aria-hidden="true" className="h-4 w-4 text-amber-400" />
                </button>
                <button type="button" onClick={onReload} aria-label="Reload game" title="Reload game" className={ICON_BUTTON}>
                  <RotateCcw aria-hidden="true" className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={goFullscreen}
                  aria-label="Play in full screen"
                  title="Full screen"
                  className={`${ICON_BUTTON} hidden sm:inline-flex`}
                >
                  <Maximize2 aria-hidden="true" className="h-4 w-4" />
                </button>
                <a
                  href={game.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Open game in a new tab"
                  title="Open game in a new tab"
                  className={ICON_BUTTON}
                >
                  <ExternalLink aria-hidden="true" className="h-4 w-4" />
                </a>
              </div>
            </div>

            {/* The landing page part: the same facts the served HTML carries. */}
            <div className={`${CARD} p-3 sm:p-4`}>
              <nav aria-label="Breadcrumb" className="mb-2 flex flex-wrap items-center gap-1 text-[11px] text-zinc-500">
                <a href="/" className="transition-colors hover:text-zinc-200">
                  All unblocked games
                </a>
                <span aria-hidden="true">›</span>
                {genreHref ? (
                  <>
                    <a href={genreHref} className="transition-colors hover:text-zinc-200">
                      {categoryLabel} games
                    </a>
                    <span aria-hidden="true">›</span>
                  </>
                ) : (
                  <>
                    <span>{categoryLabel}</span>
                    <span aria-hidden="true">›</span>
                  </>
                )}
                <span aria-current="page" className="text-zinc-300">
                  {game.name}
                </span>
              </nav>

              <div className="flex items-start justify-between gap-3">
                <h1 className="m-0 min-w-0 text-xl font-semibold leading-tight text-white sm:text-2xl">
                  {game.name}
                </h1>
                <button
                  type="button"
                  onClick={onShare}
                  className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-white/[0.06] px-3 text-[11px] font-semibold text-zinc-200 transition-colors hover:bg-white/[0.12] hover:text-white"
                >
                  <Share2 aria-hidden="true" className="h-3.5 w-3.5" />
                  Share
                </button>
              </div>

              <p className="mt-2 max-w-[70ch] text-[13px] leading-relaxed text-zinc-400">
                Play {game.name} unblocked in your browser. A free {categoryLabel.toLowerCase()} game on
                mathclass.uk, with no download and no account.
              </p>

              <dl className="mt-3 grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-3 gap-y-2 border-t border-white/[0.07] pt-3 text-[13px] sm:grid-cols-[7rem_minmax(0,1fr)]">
                <dt className="m-0 text-zinc-500">Plays</dt>
                <dd className="m-0 font-medium tabular-nums text-zinc-200">
                  {plays > 0 ? `${formatPlays(plays)} plays` : "No plays counted yet"}
                </dd>
                <dt className="m-0 text-zinc-500">Genre</dt>
                <dd className="m-0 text-zinc-200">
                  {genreHref ? (
                    <a href={genreHref} className="font-medium text-zinc-200 underline decoration-white/15 underline-offset-2 hover:text-white">
                      {categoryLabel}
                    </a>
                  ) : (
                    categoryLabel
                  )}
                </dd>
                <dt className="m-0 text-zinc-500">Device</dt>
                <dd className="m-0 text-zinc-200">{deviceLabel(game)}</dd>
                <dt className="m-0 text-zinc-500">Controls</dt>
                <dd className="m-0 text-zinc-200">{controlsLabel(game)}</dd>
                {tags.length > 0 && (
                  <>
                    <dt className="m-0 text-zinc-500">Tags</dt>
                    <dd className="m-0 flex min-w-0 flex-wrap gap-1.5">
                      {tags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex rounded-full bg-white/[0.05] px-2 py-0.5 text-[11px] font-medium text-zinc-300"
                          style={{ boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.05)" }}
                        >
                          {tag}
                        </span>
                      ))}
                    </dd>
                  </>
                )}
              </dl>

              <h2 className="mb-1 mt-4 text-sm font-semibold text-white">About {game.name}</h2>
              <p className="m-0 max-w-[72ch] text-[13px] leading-relaxed text-zinc-400">{description}</p>

              <h2 className="mb-1 mt-4 text-sm font-semibold text-white">Playing {game.name} at school</h2>
              <p className="m-0 max-w-[72ch] text-[13px] leading-relaxed text-zinc-400">
                {deviceNote(game)} The game opens in this page, so a school laptop or Chromebook has nothing to
                install.
              </p>
              <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-zinc-500">
                <a href={gamePath(game.id)} className="text-zinc-400 underline decoration-white/10 underline-offset-2 hover:text-zinc-200">
                  Permanent link to this game
                </a>
                <span aria-hidden="true">·</span>
                <a href="/compatibility" className="text-zinc-400 underline decoration-white/10 underline-offset-2 hover:text-zinc-200">
                  Device guide
                </a>
              </p>
            </div>
          </div>

          {/* Sidebar: what to play next, what everyone plays, and the sponsor. */}
          <aside className="flex min-w-0 flex-col gap-3 lg:sticky lg:top-3 lg:self-start">
            {mostPlayed.length >= 3 && (
              <section className={`${CARD} p-3`} aria-labelledby="detail-most-played">
                <div className="mb-2 flex items-center gap-1.5">
                  <Flame aria-hidden="true" className="h-3.5 w-3.5 text-amber-300" />
                  <h2 id="detail-most-played" className="m-0 text-xs font-semibold text-white">
                    Most played
                  </h2>
                </div>
                <ol className="m-0 flex list-none flex-col gap-1 p-0">
                  {mostPlayed.map((entry, index) => (
                    <li key={entry.game.id} className="min-w-0">
                      <a
                        href={gamePath(entry.game.id)}
                        onClick={(event) => {
                          event.preventDefault();
                          onOpenGame(entry.game);
                        }}
                        className="flex min-w-0 items-center gap-2 rounded-lg px-1.5 py-1.5 transition-colors hover:bg-white/[0.05]"
                      >
                        <span className="w-4 shrink-0 font-mono text-[11px] tabular-nums text-zinc-500">
                          {index + 1}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-[12px] font-medium text-zinc-200">
                          {entry.game.name}
                        </span>
                        <span className="shrink-0 font-mono text-[10px] tabular-nums text-zinc-500">
                          {formatPlays(entry.plays)}
                        </span>
                      </a>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {related.length > 0 && (
              <section className={`${CARD} p-3`} aria-labelledby="detail-play-next">
                <div className="mb-2 flex items-baseline justify-between gap-2">
                  <h2 id="detail-play-next" className="m-0 text-xs font-semibold text-white">
                    Play next
                  </h2>
                  {genreHref && (
                    <a
                      href={genreHref}
                      className="shrink-0 text-[11px] text-zinc-500 underline decoration-white/10 underline-offset-2 hover:text-zinc-200"
                    >
                      More {categoryLabel.toLowerCase()}
                    </a>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {related.map((entry) => (
                    <CoverTile key={entry.game.id} entry={entry} onOpen={onOpenGame} />
                  ))}
                </div>
              </section>
            )}

            <div className={`${CARD} px-3 py-2`}>
              <SponsoredLink />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
