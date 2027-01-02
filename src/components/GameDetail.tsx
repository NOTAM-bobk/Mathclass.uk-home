import * as React from "react";
import {
  ArrowLeft,
  Bug,
  Cloud,
  ExternalLink,
  Gamepad2,
  Heart,
  Mail,
  Maximize2,
  Play,
  RotateCcw,
  Share2,
} from "lucide-react";

import type { GameItem } from "@/data/gameItem";
import { formatPlays } from "@/lib/playCounts";
import { gameLongDescription, gamePath, plainText } from "@/lib/seo";
import { keepGameKeyboardOpen } from "@/lib/gameKeyboard";
import { DISCORD_URL } from "@/lib/siteMeta";
import { savesToAccount } from "@/lib/cloudSaves";
import { INFO_PAGES, infoPagePath } from "../../seo/render.mjs";
import { GameTile } from "./hub/GameTile";
import { SponsoredLink } from "./SponsoredLink";

// The page a game opens on. The game loads in a framed stage, and a column on
// the right suggests other games to play next. The suggestions open on the same
// page, so the game swaps in place and the address bar follows.

const CARD =
  "rounded-2xl border border-white/[0.08] bg-[#121925] shadow-[0_18px_45px_-30px_rgba(0,0,0,0.9)]";
const ICON_BUTTON =
  "inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-zinc-300 transition-all hover:border-white/[0.16] hover:bg-white/[0.1] hover:text-white active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd43b]";
const CHIP =
  "inline-flex items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 text-[11px] font-semibold text-zinc-300";
const FOOTER_LINK =
  "inline-flex cursor-pointer items-center gap-1 rounded text-zinc-400 underline decoration-white/10 underline-offset-2 transition-colors hover:text-[#ffe066] hover:decoration-[#ffe066]/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd43b]";

export interface DetailGame {
  game: GameItem;
  plays: number;
  likes: number;
  accent: string;
}

export interface GameDetailProps {
  game: GameItem;
  plays: number;
  likes: number;
  accent: string;
  categoryLabel: string;
  /** The genre hub for this game, when the category is a real genre. */
  genreHref: string | null;
  isFavorite: boolean;
  loading: boolean;
  closing: boolean;
  issueDetail: string | null;
  iframeRef: React.RefObject<HTMLIFrameElement | null>;
  frameKey: string;
  frameSrc: string;
  /** False while a signed-in player's cloud save is put into storage first. */
  frameReady?: boolean;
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

function deviceNote(game: GameItem): string {
  if (game.mobile === true) return "Works with touch on a phone or tablet, and with a mouse and keyboard.";
  if (game.mobile === false) return "Built for a keyboard and mouse, so a laptop or Chromebook fits best.";
  return "Runs in the browser; on a phone, check the controls before you start.";
}

/** Splits the guide copy after its first sentence for a stronger lead line. */
function splitLead(text: string): { lead: string; rest: string } {
  const clean = text.trim();
  const match = clean.match(/^(.+?[.!?])(?:\s+|$)([\s\S]*)$/);
  if (!match) return { lead: clean, rest: "" };
  return { lead: match[1], rest: match[2].trim() };
}

export function GameDetail({
  game,
  plays,
  likes,
  accent,
  categoryLabel,
  genreHref,
  isFavorite,
  loading,
  closing,
  issueDetail,
  iframeRef,
  frameKey,
  frameSrc,
  frameReady = true,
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

  const descriptionText =
    plainText(gameLongDescription(game)) || `${game.name} is ready to play in your browser.`;
  const { lead, rest } = splitLead(descriptionText);
  const tags = game.tags.filter(Boolean).slice(0, 8);
  const accountSave = savesToAccount(game.id);
  const likeCount = likes + (isFavorite ? 1 : 0);
  const year = new Date().getFullYear();

  return (
    <div
      ref={rootRef}
      role="region"
      aria-label={`${game.name} game page`}
      className={`absolute inset-0 z-30 overflow-y-auto bg-[#080c13] text-zinc-100 transition-opacity duration-150 ease-out ${
        closing ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      {/* A soft wash of the game's accent colour behind the stage. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[26rem]"
        style={{
          background: `radial-gradient(70% 100% at 50% 0%, ${accent}30 0%, rgba(8, 12, 19, 0) 72%)`,
        }}
      />
      <p role="status" aria-live="polite" className="sr-only">
        Now playing {game.name}
      </p>

      <div className="relative mx-auto flex min-h-full w-full max-w-[104rem] flex-col px-2 pb-2 pt-2 sm:px-5 sm:pb-4 sm:pt-4">
        <div className="grid min-w-0 flex-1 gap-4 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_23rem]">
          <div className="flex min-w-0 flex-col gap-3.5">
            {/* Stage: the game, its bar, and the notices that belong to it. */}
            <div
              ref={stageRef}
              className={`${CARD} overflow-hidden`}
              style={{
                borderColor: `${accent}55`,
                boxShadow: `0 24px 60px -34px ${accent}66`,
              }}
            >
              <div className="flex items-center gap-1 border-b border-white/[0.08] bg-[#0f1520]/95 px-2 py-2 sm:gap-2 sm:px-3.5 sm:py-2.5">
                <button
                  ref={backRef}
                  type="button"
                  onClick={onClose}
                  className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-[#ffd43b] px-2.5 text-xs font-bold text-[#1a1404] shadow-[0_2px_0_0_rgba(0,0,0,0.35)] transition-all hover:bg-[#ffe066] active:translate-y-0.5 active:shadow-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd43b] sm:px-3"
                >
                  <ArrowLeft aria-hidden="true" className="h-4 w-4" />
                  <span className="hidden sm:inline">All games</span>
                  <span className="sr-only sm:hidden">Back to all games</span>
                </button>
                <div className="min-w-0 flex-1 px-1">
                  <h1 className="m-0 truncate text-sm font-extrabold tracking-tight text-white sm:text-base">
                    {game.name}
                  </h1>
                  <p className="m-0 mt-0.5 hidden truncate text-[11px] font-medium text-zinc-500 sm:block">
                    {genreHref ? (
                      <a
                        href={genreHref}
                        className="text-zinc-400 transition-colors hover:text-[#ffe066]"
                      >
                        {categoryLabel}
                      </a>
                    ) : (
                      categoryLabel
                    )}
                    <span aria-hidden="true"> · </span>
                    Free in your browser
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onToggleFavorite}
                  aria-pressed={isFavorite}
                  aria-label={isFavorite ? `Remove ${game.name} from favorites` : `Add ${game.name} to favorites`}
                  title={
                    isFavorite
                      ? `Remove from favorites (${likeCount.toLocaleString()} likes)`
                      : `Add to favorites (${likeCount.toLocaleString()} likes)`
                  }
                  className={`inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border px-2.5 text-xs font-bold tabular-nums transition-all active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd43b] ${
                    isFavorite
                      ? "border-[#ffd43b]/45 bg-[#ffd43b]/15 text-[#ffe066] hover:border-[#ffd43b]/70 hover:bg-[#ffd43b]/20"
                      : "border-white/[0.08] bg-white/[0.04] text-zinc-200 hover:border-[#ffd43b]/35 hover:bg-white/[0.09] hover:text-[#ffe066]"
                  }`}
                >
                  <Heart
                    aria-hidden="true"
                    className={`h-4 w-4 transition-transform ${
                      isFavorite ? "scale-110 fill-[#ffd43b] text-[#ffd43b]" : "stroke-[1.9]"
                    }`}
                  />
                  <span>{formatPlays(likeCount)}</span>
                  <span className="sr-only"> likes</span>
                </button>

                <button
                  type="button"
                  onClick={onShare}
                  aria-label={`Share ${game.name}`}
                  title="Share"
                  className={ICON_BUTTON}
                >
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

              <div className="relative aspect-video w-full overflow-hidden bg-black">
                {loading && (
                  <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center overflow-hidden bg-[#0a0e15]">
                    {game.cover && (
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 scale-110 bg-cover bg-center opacity-25 blur-xl"
                        style={{ backgroundImage: `url("${game.cover}")` }}
                      />
                    )}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0"
                      style={{
                        background: `radial-gradient(60% 70% at 50% 45%, ${accent}33 0%, rgba(10, 14, 21, 0.86) 70%)`,
                      }}
                    />
                    <div className="relative flex flex-col items-center gap-3 px-4 text-center">
                      <span
                        aria-hidden="true"
                        className="h-8 w-8 animate-spin rounded-full border-2 border-white/15 border-t-[#ffd43b]"
                      />
                      <div>
                        <p className="m-0 text-sm font-bold text-white">Loading {game.name}…</p>
                        <p className="m-0 mt-1 text-[11px] font-medium text-zinc-400">
                          The game will open here in a moment.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
                {frameReady && (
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
                )}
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
              </div>
            </div>

            {/* Facts and description under the game. */}
            <div className={`${CARD} relative overflow-hidden p-4 sm:p-5`}>
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-1"
                style={{ background: `linear-gradient(90deg, ${accent}, ${accent}33 55%, transparent)` }}
              />
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="m-0 text-base font-extrabold tracking-tight text-white sm:text-lg">
                  About {game.name}
                </h2>
                <span className="rounded-full border border-white/[0.08] bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-semibold text-zinc-300">
                  {genreHref ? (
                    <a href={genreHref} className="text-zinc-200 transition-colors hover:text-[#ffe066]">
                      {categoryLabel}
                    </a>
                  ) : (
                    categoryLabel
                  )}
                </span>
                {game.mobile === true && (
                  <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                    Plays on phones
                  </span>
                )}
              </div>

              <p className="mt-3 max-w-[78ch] text-sm leading-relaxed text-zinc-200">{lead}</p>
              {rest && (
                <p className="mt-2.5 max-w-[78ch] text-[13px] leading-relaxed text-zinc-400">{rest}</p>
              )}

              <div className="mt-4 flex flex-wrap gap-2">
                <span className={CHIP} title={`${plays.toLocaleString()} plays`}>
                  <Play aria-hidden="true" className="h-3 w-3 fill-[#ffd43b] text-[#ffd43b]" />
                  {formatPlays(plays)} plays
                </span>
                <span className={CHIP} title={`${likeCount.toLocaleString()} likes`}>
                  <Heart aria-hidden="true" className="h-3 w-3 fill-[#ff6b81] text-[#ff6b81]" />
                  {formatPlays(likeCount)} likes
                </span>
                <span className={CHIP}>Free in your browser</span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                    accountSave
                      ? "border-emerald-400/25 bg-emerald-400/10 text-emerald-300"
                      : "border-white/[0.08] bg-white/[0.04] text-zinc-300"
                  }`}
                >
                  <Cloud aria-hidden="true" className="h-3 w-3" />
                  {accountSave ? "Saves to your account" : "Not saved to your account"}
                </span>
              </div>

              <p className="mt-3 flex items-start gap-2 text-[12px] leading-relaxed text-zinc-500">
                <Gamepad2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" />
                <span>{deviceNote(game)}</span>
              </p>

              <p
                className={`mt-2 flex items-start gap-2 rounded-xl border px-3 py-2 text-[12px] leading-relaxed ${
                  accountSave
                    ? "border-emerald-400/20 bg-emerald-400/[0.06] text-zinc-200"
                    : "border-white/[0.07] bg-white/[0.03] text-zinc-400"
                }`}
              >
                <Cloud
                  aria-hidden="true"
                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                    accountSave ? "text-emerald-300" : "text-zinc-500"
                  }`}
                />
                <span>
                  {accountSave
                    ? "Progress in this game saves to your account. Sign in to keep it on other devices."
                    : "Progress in this game is not saved to your account."}
                </span>
              </p>

              {tags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex rounded-full border border-white/[0.06] bg-white/[0.03] px-2 py-0.5 text-[11px] font-medium text-zinc-400"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-white/[0.07] pt-3 text-xs">
                <a
                  href={gamePath(game.id)}
                  className="text-zinc-400 underline decoration-white/10 underline-offset-2 transition-colors hover:text-[#ffe066]"
                >
                  Permanent link to this game
                </a>
                <span aria-hidden="true" className="text-zinc-700">
                  ·
                </span>
                <button
                  type="button"
                  onClick={onReport}
                  className="inline-flex cursor-pointer items-center gap-1 text-zinc-400 underline decoration-white/10 underline-offset-2 transition-colors hover:text-[#ffe066]"
                >
                  <Bug aria-hidden="true" className="h-3.5 w-3.5" />
                  Report a bug
                </button>
              </div>
            </div>
          </div>

          {/* Right side: other games to play next. */}
          <aside className="flex min-w-0 flex-col gap-3 lg:sticky lg:top-3 lg:self-start">
            {suggestions.length > 0 && (
              <section className={`${CARD} p-3`} aria-labelledby="detail-suggestions-heading">
                <div className="mb-2.5 flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="h-4 w-1 rounded-full"
                    style={{ backgroundColor: accent }}
                  />
                  <h2 id="detail-suggestions-heading" className="m-0 text-sm font-extrabold text-white">
                    More games to play
                  </h2>
                  {genreHref && (
                    <a
                      href={genreHref}
                      className="ml-auto shrink-0 text-[11px] font-semibold text-zinc-400 underline decoration-white/10 underline-offset-2 transition-colors hover:text-[#ffe066]"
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

        {/* Footer at the bottom of the game page: contact and legal links. */}
        <footer
          aria-label="Game page footer"
          className="mt-6 border-t border-white/[0.08] pt-5 text-xs text-zinc-500"
        >
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-md">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg text-left text-sm font-extrabold text-white transition-colors hover:text-[#ffe066] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd43b]"
              >
                <img
                  src="/images/app-icon.svg?v=2"
                  alt=""
                  width={24}
                  height={24}
                  className="h-6 w-6 rounded-lg"
                />
                mathclass.uk
              </button>
              <p className="mt-2 leading-relaxed">
                Free browser games for quick brain breaks. Play fairly and follow your school rules.
              </p>
              <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
                <a href="mailto:games@mathclass.uk" className={FOOTER_LINK}>
                  <Mail aria-hidden="true" className="h-3.5 w-3.5" />
                  games@mathclass.uk
                </a>
                <button type="button" onClick={onReport} className={FOOTER_LINK}>
                  <Bug aria-hidden="true" className="h-3.5 w-3.5" />
                  Report a bug
                </button>
                <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer" className={FOOTER_LINK}>
                  Discord
                  <ExternalLink aria-hidden="true" className="h-3 w-3" />
                </a>
              </p>
            </div>

            <nav aria-label="Legal and site links" className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold sm:max-w-md lg:justify-end">
              {INFO_PAGES.map((page) => (
                <a key={page.slug} href={infoPagePath(page.slug)} className={FOOTER_LINK}>
                  {page.label}
                </a>
              ))}
            </nav>
          </div>
          <p className="mt-5 border-t border-white/[0.06] pt-3 text-[11px] leading-relaxed text-zinc-600">
            © {year} mathclass.uk. Game names, artwork and trademarks belong to their owners.
            mathclass.uk is not affiliated with them.
          </p>
        </footer>
      </div>
    </div>
  );
}
