import * as React from "react";

import seoContent from "@/data/seoContent.json";
import type { GameItem } from "@/data/gameItem";
import { gameLongDescription, gamePath, plainText } from "@/lib/seo";
import { formatPlays, totalPlays } from "@/lib/playCounts";
import {
  GENRES,
  INFO_PAGES,
  POPULAR_LIMIT,
  genrePath,
  infoPagePath,
  pickPopular,
} from "../../seo/render.mjs";

// The readable bottom of the catalog: what this hub is, how to browse it, and
// the questions people actually ask about math puzzle games and brain breaks.
//
// The same copy is prerendered into index.html by scripts/build-seo.mjs, so a
// crawler that does not run JavaScript reads this text in the initial HTML and
// the FAQPage structured data matches what is on the page.

interface SeoContentProps {
  games: GameItem[];
  onOpenGame: (game: GameItem) => void;
}

export function SeoContent({ games, onOpenGame }: SeoContentProps) {
  // Same selection the build uses for the prerendered list, so the crawlable
  // copy and the rendered copy name the same games.
  const popular = React.useMemo(
    () =>
      pickPopular(
        games.filter((game) => !game.disabled),
        seoContent.popularIds,
        POPULAR_LIMIT,
      ),
    [games],
  );

  // Real play counts from the hub, never an estimate. The block only appears
  // once a few games have been opened, so a new catalog shows no numbers rather
  // than a row of zeros.
  const mostPlayed = React.useMemo(() => {
    const ranked = games
      .filter((game) => !game.disabled)
      .map((game) => ({ game, plays: totalPlays(game) }))
      .filter((entry) => entry.plays > 0)
      .sort((a, b) => b.plays - a.plays)
      .slice(0, 6);
    return ranked.length >= 3 ? ranked : [];
  }, [games]);

  return (
    <section
      id="about-math-puzzle-games"
      aria-labelledby="about-games-heading"
      className="mt-1 flex flex-col gap-6 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4 sm:p-5"
    >
      <div className="flex flex-col gap-2">
        <p className="m-0 text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-500">
          {seoContent.eyebrow}
        </p>
        <h2 id="about-games-heading" className="m-0 text-lg font-semibold text-white sm:text-xl">
          {seoContent.heading}
        </h2>
        {seoContent.intro.map((paragraph) => (
          <p key={paragraph.slice(0, 32)} className="m-0 max-w-[72ch] text-[13px] leading-relaxed text-zinc-400">
            {paragraph}
          </p>
        ))}
      </div>

      <nav aria-label="Browse math and puzzle games by genre" className="flex flex-col gap-2">
        <h3 className="m-0 text-xs font-semibold text-zinc-200">Browse math and puzzle games by genre</h3>
        <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
          {GENRES.map((genre) => (
            <li key={genre.slug}>
              <a
                href={genrePath(genre.slug)}
                title={genre.note}
                className="inline-flex rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-[12px] font-medium text-zinc-300 transition-colors hover:border-white/[0.16] hover:bg-white/[0.07] hover:text-white"
              >
                {genre.label} games
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="flex flex-col gap-2">
        <h3 className="m-0 text-xs font-semibold text-zinc-200">Popular math puzzle games</h3>
        <ul className="m-0 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2">
          {popular.map((game) => (
            <li key={game.id} className="min-w-0 border-t border-white/[0.06] pt-2">
              <a
                href={gamePath(game.id)}
                onClick={(event) => {
                  event.preventDefault();
                  onOpenGame(game);
                }}
                className="text-[13px] font-semibold text-zinc-200 underline decoration-white/10 underline-offset-2 transition-colors hover:text-white hover:decoration-white/40"
              >
                {plainText(game.name)}
              </a>
              <p className="m-0 mt-1 text-[12px] leading-relaxed text-zinc-500">
                {plainText(gameLongDescription(game))}
              </p>
            </li>
          ))}
        </ul>
      </div>

      {mostPlayed.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="m-0 text-xs font-semibold text-zinc-200">Most played games</h3>
          <p className="m-0 text-[12px] text-zinc-500">
            Counted by this hub each time a game is opened. No account is needed to play.
          </p>
          <ul className="m-0 grid list-none grid-cols-1 gap-x-4 gap-y-1 p-0 sm:grid-cols-2">
            {mostPlayed.map(({ game, plays }) => (
              <li key={game.id} className="flex min-w-0 items-baseline justify-between gap-2">
                <a
                  href={gamePath(game.id)}
                  onClick={(event) => {
                    event.preventDefault();
                    onOpenGame(game);
                  }}
                  className="truncate text-[13px] text-zinc-400 underline decoration-white/10 underline-offset-2 transition-colors hover:text-white hover:decoration-white/40"
                >
                  {plainText(game.name)}
                </a>
                <span className="shrink-0 font-mono text-[11px] tabular-nums text-zinc-500">
                  {formatPlays(plays)} plays
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-col">
        <h3 className="m-0 mb-1 text-xs font-semibold text-zinc-200">
          Questions about math puzzle games
        </h3>
        <div className="border-t border-white/[0.07]">
          {seoContent.faq.map((entry) => (
            <details key={entry.q} className="group border-b border-white/[0.07] py-2.5">
              <summary className="cursor-pointer list-none text-[13px] font-medium text-zinc-200 transition-colors marker:hidden hover:text-white [&::-webkit-details-marker]:hidden">
                {entry.q}
              </summary>
              <p className="m-0 mt-1.5 max-w-[72ch] text-[13px] leading-relaxed text-zinc-400">
                {entry.a}
              </p>
            </details>
          ))}
        </div>
      </div>

      <nav
        aria-label="About this site"
        className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-white/[0.07] pt-3 text-[12px] text-zinc-500"
      >
        {INFO_PAGES.map((page) => (
          <a
            key={page.slug}
            href={infoPagePath(page.slug)}
            className="underline decoration-white/10 underline-offset-2 transition-colors hover:text-zinc-200 hover:decoration-white/40"
          >
            {page.label}
          </a>
        ))}
        <a
          href="/bug"
          className="underline decoration-white/10 underline-offset-2 transition-colors hover:text-zinc-200 hover:decoration-white/40"
        >
          Report a bug
        </a>
      </nav>

      <div>
        <a href="https://twelve.tools" target="_blank" className="inline-block">
          <img
            src="https://twelve.tools/badge0-white.svg"
            alt="Featured on Twelve Tools"
            width={148}
            height={40}
            className="block"
          />
        </a>
      </div>
    </section>
  );
}
