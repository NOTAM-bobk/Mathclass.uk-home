import * as React from "react";

import seoContent from "@/data/seoContent.json";
import type { GameItem } from "@/data/gameItem";
import { gamePath, plainText } from "@/lib/seo";
import { pickPopular } from "../../seo/render.mjs";

// The readable bottom of the catalog: what this hub is, how to browse it, and
// the questions people actually ask about unblocked games at school.
//
// The same copy is prerendered into index.html by scripts/build-seo.mjs, so a
// crawler that does not run JavaScript reads this text in the initial HTML and
// the FAQPage structured data matches what is on the page.

interface SeoContentProps {
  games: GameItem[];
  onOpenGame: (game: GameItem) => void;
}

const POPULAR_LIMIT = 18;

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

  return (
    <section
      id="about-unblocked-games"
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

      <nav aria-label="Browse unblocked games by genre" className="flex flex-col gap-2">
        <h3 className="m-0 text-xs font-semibold text-zinc-200">Browse unblocked games by genre</h3>
        <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
          {seoContent.categories.map((category) => (
            <li key={category.slug}>
              <a
                href={`/?c=${category.slug}`}
                title={category.note}
                className="inline-flex rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-[12px] font-medium text-zinc-300 transition-colors hover:border-white/[0.16] hover:bg-white/[0.07] hover:text-white"
              >
                {category.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="flex flex-col gap-2">
        <h3 className="m-0 text-xs font-semibold text-zinc-200">Popular unblocked games</h3>
        <ul className="m-0 grid list-none grid-cols-2 gap-x-4 gap-y-1 p-0 sm:grid-cols-3">
          {popular.map((game) => (
            <li key={game.id} className="min-w-0">
              <a
                href={gamePath(game.id)}
                onClick={(event) => {
                  event.preventDefault();
                  onOpenGame(game);
                }}
                className="block truncate text-[13px] text-zinc-400 underline decoration-white/10 underline-offset-2 transition-colors hover:text-white hover:decoration-white/40"
              >
                {plainText(game.name)}
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-col">
        <h3 className="m-0 mb-1 text-xs font-semibold text-zinc-200">
          Questions about unblocked games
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
    </section>
  );
}
