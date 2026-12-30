import * as React from "react";
import { Play } from "lucide-react";

import type { GameItem } from "@/data/gameItem";
import { formatPlays } from "@/lib/playCounts";
import { gamePath } from "@/lib/seo";
import { tileAccent } from "@/lib/gameVisuals";
import { GameCoverArt } from "../GameCoverArt";

// One game block on the home page, in the All games grid and in the game page
// sidebar. Every block is a chunky rounded card with a thick ring in the
// game's genre colour, a short drop shadow, a small plays pill at the top left
// and the game name along the bottom. The ring and the fixed shadow are in
// tailwind.css under .game-tile.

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
  /** Fill the parent box (used by the square popular mosaic tiles). */
  fill?: boolean;
  className?: string;
}) {
  const accent = tileAccent(game);
  const coverSizes = sizes ?? (compact
    ? "(min-width: 1024px) 11rem, 30vw"
    : fill
      ? "(min-width: 1536px) 264px, (min-width: 1024px) 246px, (min-width: 768px) 230px, 46vw"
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
          className="pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-black/45 to-transparent"
        />
        <span
          className="tile-plays pointer-events-none absolute left-1.5 top-1.5 z-10 inline-flex items-center gap-0.5 rounded-full border border-white/20 bg-black/65 px-1.5 py-[3px] text-[9px] font-bold leading-none tabular-nums text-white sm:gap-1 sm:px-2 sm:text-[10px]"
          title={`${plays.toLocaleString()} plays`}
        >
          <Play aria-hidden="true" className="h-2 w-2 fill-[#ffd43b] text-[#ffd43b] sm:h-2.5 sm:w-2.5" />
          {formatPlays(plays)}
          <span className="sr-only"> plays</span>
        </span>
        {/* The name sits on a dark fade at the bottom of every block. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/90 via-black/45 to-transparent"
        />
        {!game.disabled && (
          <span className="tile-caption pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-end px-2 pb-1.5 pt-6 sm:pb-2">
            <span className="tile-caption-title line-clamp-2 font-bold leading-tight text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
              {game.name}
            </span>
          </span>
        )}
      </span>
    </>
  );

  const accentStyle = { "--tile-accent": accent } as React.CSSProperties;

  if (game.disabled) {
    return (
      <div
        style={accentStyle}
        className={`game-tile relative block overflow-hidden rounded-[18px] bg-[#141821] opacity-60 ${
          fill ? "h-full w-full" : ""
        } ${className}`}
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
      style={accentStyle}
      className={`game-tile group relative block overflow-hidden rounded-[18px] bg-[#141821] ${
        fill ? "h-full w-full" : ""
      } ${className}`}
    >
      {inner}
    </a>
  );
}
