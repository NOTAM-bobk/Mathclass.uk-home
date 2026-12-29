import * as React from "react";
import { Play } from "lucide-react";

import type { GameItem } from "@/data/gameItem";
import { formatPlays } from "@/lib/playCounts";
import { gamePath } from "@/lib/seo";
import { tileAccent } from "@/lib/gameVisuals";
import { GameCoverArt } from "../GameCoverArt";

// One game block on the home page and in the game page sidebar. The block is
// only the art and a small plays pill; the game name fades in when the pointer
// is over it (and on keyboard focus). Touch screens have no hover, so the name
// stays visible there (see .tile-caption in tailwind.css).

export function GameTile({
  game,
  plays,
  onPlay,
  eager = false,
  compact = false,
  sizes,
  fill = false,
  className = "",
}: {
  game: GameItem;
  plays: number;
  onPlay: (game: GameItem, event: React.MouseEvent) => void;
  eager?: boolean;
  compact?: boolean;
  sizes?: string;
  /** Fill the parent box (used by the mixed-size popular mosaic). */
  fill?: boolean;
  className?: string;
}) {
  const accent = tileAccent(game);
  const coverSizes = sizes ?? (compact
    ? "(min-width: 1024px) 11rem, 30vw"
    : fill
      ? "(min-width: 1536px) 34vw, (min-width: 1280px) 40vw, (min-width: 768px) 50vw, (min-width: 640px) 66vw, 100vw"
      : "(min-width: 1536px) 16rem, (min-width: 1280px) 20vw, (min-width: 768px) 25vw, 50vw");

  const inner = (
    <>
      <span
        className={
          fill
            ? "absolute inset-0 block overflow-hidden"
            : "relative block aspect-[4/3] w-full overflow-hidden"
        }
      >
        <GameCoverArt game={game} accent={accent} eager={eager} sizes={coverSizes} />
        {/* Soft top shade keeps the plays pill readable on bright covers. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-black/45 to-transparent"
        />
        <span
          className="pointer-events-none absolute left-2 top-2 z-10 inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/70 px-2 py-[3px] text-[10px] font-semibold leading-none tabular-nums text-white"
          title={`${plays.toLocaleString()} plays`}
        >
          <Play aria-hidden="true" className="h-2.5 w-2.5 fill-[#ffd43b] text-[#ffd43b]" />
          {formatPlays(plays)}
          <span className="sr-only"> plays</span>
        </span>
        {!game.disabled && (
          <span
            className={`tile-caption pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-end bg-gradient-to-t from-black/95 via-black/60 to-transparent px-2.5 pb-2.5 pt-10 transition-opacity duration-150 ease-out group-hover:opacity-100 group-focus-visible:opacity-100 ${
              compact ? "opacity-100 lg:opacity-0" : "opacity-0"
            }`}
          >
            <span
              className={`line-clamp-2 font-semibold leading-tight text-white ${
                compact ? "text-[11px]" : "text-[13px]"
              }`}
            >
              {game.name}
            </span>
          </span>
        )}
      </span>
    </>
  );

  const sizeClass = fill ? "h-full w-full" : "";

  if (game.disabled) {
    return (
      <div
        className={`relative block overflow-hidden rounded-2xl border border-white/[0.07] bg-[#141821] opacity-60 ${sizeClass} ${className}`}
      >
        {inner}
      </div>
    );
  }

  return (
    <a
      href={gamePath(game.id)}
      onClick={(event) => onPlay(game, event)}
      title={game.name}
      aria-label={`Play ${game.name}, ${plays.toLocaleString()} plays`}
      className={`group relative block overflow-hidden rounded-2xl border border-white/[0.08] bg-[#141821] shadow-[0_10px_28px_-18px_rgba(0,0,0,0.9)] transition-[transform,border-color,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:border-[#ffd43b]/60 hover:shadow-[0_16px_34px_-16px_rgba(0,0,0,0.95)] focus-visible:border-[#ffd43b]/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd43b] active:translate-y-0 ${sizeClass} ${className}`}
    >
      {inner}
    </a>
  );
}
