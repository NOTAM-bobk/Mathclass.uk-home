import * as React from "react";
import {
  ArrowLeft,
  Bug,
  ExternalLink,
  Heart,
  Maximize2,
  Play,
  RotateCcw,
  Share2,
} from "lucide-react";

import type { GameItem } from "@/data/gameItem";
import { formatPlays } from "@/lib/playCounts";
import { gamePath, plainText } from "@/lib/seo";
import { keepGameKeyboardOpen } from "@/lib/gameKeyboard";
import { GameTile } from "./hub/GameTile";
import { SponsoredLink } from "./SponsoredLink";

// The page a game opens on. The game loads in a framed stage, and a column on
// the right suggests other games to play next. The suggestions open on the same
// page, so the game swaps in place and the address bar follows.

const CARD = "rounded-2xl border border-white/[0.07] bg-[#141821]";

export interface DetailGame {
  game: GameItem;
  plays: number;
  accent: string;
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
  closing: boolean;
  issueDetail: string | null;
  iframeRef: React.RefObject<HTMLIFrameElement | null>;
  frameKey: string;
  frameSrc: string;
  frameSandbox?: string;
  suggestions: DetailGame[];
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

const ICON_BUTTON =
  "inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl text-zinc-400 transition-colors hover:bg-white/[0.08] hover:text-white active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd43b]";

function deviceNote(game: GameItem): string {
  if (game.mobile === true) return "Works with touch on a phone or tablet, and with a mouse and keyboard.";
  if (game.mobile === false) return "Built for a keyboard and mouse, so a laptop or Chromebook fits best.";
  return "Runs in the browser; on a phone, check the controls before you start.";
}

export function GameDetail({
  game,
  plays,
  categoryLabel,
  genreHref,
  isFavorite,
  loading,
  slow,
  closing,
  issueDetail,
  iframeRef,
  frameKey,
  frameSrc,
  frameSandbox,
  suggestions,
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

  // A suggestion swaps the game on the same page: start at the top again and
  // put focus on the back button, which the clicked tile just gave up.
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
  const tagline = description.split(/(?<=\.)\s/)[0] || `${game.name} is ready to play in your browser.`;

  return (
    <div
      ref={rootRef}
      role="region"
      aria-label={`${game.name} game page`}
      className={`absolute inset-0 z-30 overflow-y-auto bg-[#0c1017] pb-6 transition-opacity duration-150 ease-out ${
        closing ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <p role="status" aria-live="polite" className="sr-only">
        Now playing {game.name}
      </p>
      <div className="mx-auto w-full max-w-[104rem] px-3 py-3 sm:px-5 sm:py-4">
        <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_23rem]">
          <div className="flex min-w-0 flex-col gap-3">
            {/* Stage: the game, its bar, and the notices that belong to it. */}
            <div ref={stageRef} className={`${CARD} overflow-hidden shadow-[0_18px_50px_-30px_rgba(0,0,0,0.9)]`}>
              <div className="flex items-center gap-1.5 border-b border-white/[0.07] bg-[#151a23] px-2 py-2 sm:gap-2 sm:px-3">
                <button
                  ref={backRef}
                  type="button"
                  onClick={onClose}
                  className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-[#ffd43b] px-3 text-xs font-semibold text-[#1a1404] transition-colors hover:bg-[#ffe066] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd43b]"
                >
                  <ArrowLeft aria-hidden="true" className="h-4 w-4" />
                  <span className="hidden sm:inline">All games</span>
                </button>
                <h1 className="m-0 min-w-0 flex-1 truncate px-1 text-sm font-semibold text-white sm:text-base">
                  {game.name}
                </h1>
                <span
                  className="hidden shrink-0 items-center gap-1 rounded-full border border-white/[0.08] bg-black/25 px-2.5 py-1 text-[11px] font-semibold tabular-nums text-zinc-200 sm:inline-flex"
                  title={`${plays.toLocaleString()} plays`}
                >
                  <Play aria-hidden="true" className="h-2.5 w-2.5 fill-[#ffd43b] text-[#ffd43b]" />
                  {formatPlays(plays)} plays
                </span>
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
                    className={`h-4 w-4 ${isFavorite ? "fill-[#ffd43b] text-[#ffd43b]" : "stroke-[1.75]"}`}
                  />
                </button>
                <button type="button" onClick={onShare} aria-label={`Share ${game.name}`} title="Share" className={ICON_BUTTON}>
                  <Share2 aria-hidden="true" className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onReload}
                  aria-label="Reload game"
                  title="Reload game"
                  className={ICON_BUTTON}
                >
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
                  className={`${ICON_BUTTON} hidden sm:inline-flex`}
                >
                  <ExternalLink aria-hidden="true" className="h-4 w-4" />
                </a>
              </div>

              <div className="relative aspect-video w-full bg-black">
                {loading && (
                  <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[#0a0e15]">
                    <div className="flex flex-col items-center gap-3 text-xs text-zinc-400">
                      <span
                        aria-hidden="true"
                        className="h-6 w-6 animate-spin rounded-full border-2 border-white/15 border-t-[#ffd43b]"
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
                  onLoad={() => {
                    keepGameKeyboardOpen(iframeRef.current);
                    onFrameLoad();
                  }}
                  onError={onFrameError}
                  className="h-full w-full border-0 bg-black"
                  sandbox={frameSandbox}
                  allow="autoplay; fullscreen; gamepad; clipboard-write; encrypted-media; picture-in-picture"
                  allowFullScreen
                />
                {issueDetail && (
                  <div className="absolute inset-x-3 top-3 z-20 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-400/30 bg-[#1c1713]/95 px-3 py-2 text-[11px] text-zinc-200 shadow-lg">
                    <span className="flex min-w-0 items-center gap-1.5">
                      <Bug aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                      <span>The game may not have loaded here — {issueDetail}.</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={onReload}
                        className="cursor-pointer rounded-full border border-white/15 px-2.5 py-1 font-semibold text-white transition-colors hover:bg-white/[0.1]"
                      >
                        Reload
                      </button>
                      <button
                        type="button"
                        onClick={onKeepVisible}
                        className="cursor-pointer rounded-full px-2 py-1 text-zinc-300 transition-colors hover:bg-white/[0.1] hover:text-white"
                      >
                        Keep visible
                      </button>
                    </span>
                  </div>
                )}
                {slow && !loading && (
                  <div className="absolute inset-x-3 bottom-3 z-20 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#171717]/95 px-3 py-2 text-[11px] text-zinc-300 shadow-lg">
                    <span>This game is taking a while, or it may not allow embedding.</span>
                    <a
                      href={game.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-[#ffd43b] underline decoration-[#ffd43b]/40 underline-offset-2"
                    >
                      Open in a new tab
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Facts and description under the game. */}
            <div className={`${CARD} p-4`}>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="m-0 text-base font-semibold text-white">About {game.name}</h2>
                <span className="rounded-full border border-white/[0.08] bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-medium text-zinc-300">
                  {genreHref ? (
                    <a href={genreHref} className="text-zinc-200 hover:text-white">
                      {categoryLabel}
                    </a>
                  ) : (
                    categoryLabel
                  )}
                </span>
                {game.mobile === true && (
                  <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                    Plays on phones
                  </span>
                )}
              </div>
              <p className="mt-2 max-w-[75ch] text-[13px] leading-relaxed text-zinc-300">{tagline}</p>
              {description !== tagline && (
                <p className="mt-2 max-w-[75ch] text-[13px] leading-relaxed text-zinc-400">{description}</p>
              )}
              <p className="mt-3 text-[12px] leading-relaxed text-zinc-500">{deviceNote(game)}</p>
              {tags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex rounded-full border border-white/[0.06] bg-white/[0.04] px-2 py-0.5 text-[11px] font-medium text-zinc-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
              <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-zinc-500">
                <a
                  href={gamePath(game.id)}
                  className="text-zinc-400 underline decoration-white/10 underline-offset-2 hover:text-zinc-200"
                >
                  Permanent link to this game
                </a>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onReport}
                  className="cursor-pointer text-zinc-400 underline decoration-white/10 underline-offset-2 hover:text-zinc-200"
                >
                  Report a bug
                </button>
              </p>
            </div>
          </div>

          {/* Right side: other games to play next. */}
          <aside className="flex min-w-0 flex-col gap-3 lg:sticky lg:top-3 lg:self-start">
            {suggestions.length > 0 && (
              <section className={`${CARD} p-3`} aria-labelledby="detail-suggestions-heading">
                <div className="mb-2.5 flex items-center gap-2">
                  <span aria-hidden="true" className="h-4 w-1 rounded-full bg-[#ffd43b]" />
                  <h2 id="detail-suggestions-heading" className="m-0 text-sm font-semibold text-white">
                    More games to play
                  </h2>
                  {genreHref && (
                    <a
                      href={genreHref}
                      className="ml-auto shrink-0 text-[11px] font-medium text-zinc-400 underline decoration-white/10 underline-offset-2 hover:text-white"
                    >
                      See all
                    </a>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-2">
                  {suggestions.map((entry) => (
                    <GameTile
                      key={entry.game.id}
                      game={entry.game}
                      plays={entry.plays}
                      compact
                      sizes="(min-width: 1024px) 11rem, (min-width: 640px) 22vw, 30vw"
                      onPlay={(picked, event) => {
                        event.preventDefault();
                        onOpenGame(picked);
                      }}
                    />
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
