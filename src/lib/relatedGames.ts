import type { GameItem } from "@/data/gameItem";
import { fakePlays } from "@/lib/fakePlays";
import { gameGenre } from "@/lib/seo";

// Picks the games that sit beside the one being played. Two games are "like"
// each other when they share tags (rare tags count for more than tags half
// the catalog carries), live in the same genre, or belong to the same series
// (Minecraft builds, Bloons Tower Defense, OvO, and so on). Popular games win
// ties so a recognisable title comes first.

// Tags that describe how a game is played rather than what it is. Sharing one
// of these is a weak hint, so it counts for much less than a rare tag.
const GENERIC_TAGS = new Set([
  "2d",
  "2 player",
  "3d",
  "3d physics",
  "action",
  "arcade",
  "battle",
  "casual",
  "challenge",
  "classic",
  "fun",
  "funny",
  "game",
  "games",
  "html5",
  "io",
  "management",
  "multiplayer",
  "online",
  "physics",
  "puzzle",
  "quick play",
  "reflex",
  "retro",
  "runner",
  "simulation",
  "singleplayer",
  "skill",
  "tycoon",
  "upgrades",
  "web",
]);

// Genres too broad to mean "similar" on their own: almost anything casual or
// arcade-shaped shares them, so they count for less than a focused shelf such
// as strategy, sports or driving.
const BROAD_GENRES = new Set(["action", "arcade", "casual"]);

// A shared rare tag or a focused genre clears this; a single generic tag does
// not, so unrelated casual titles stay out of a football game's suggestions.
const LINK_SCORE = 1.5;

// Words that do not tell two series apart when they appear in a game name.
const NAME_NOISE = new Set([
  "a",
  "an",
  "and",
  "at",
  "deluxe",
  "edition",
  "for",
  "game",
  "games",
  "hd",
  "hunt",
  "in",
  "land",
  "new",
  "of",
  "on",
  "online",
  "party",
  "pool",
  "remastered",
  "spooky",
  "summer",
  "the",
  "to",
  "treasure",
  "unblocked",
  "winter",
  "world",
]);

// The catalog also carries the network's own chat, movie and tool links; they
// are not games and never belong in a suggestions list.
const NON_GAME_TAGS = new Set(["tools", "movies", "streaming"]);

function normalizeTag(tag: string): string {
  return tag.trim().toLowerCase();
}

function isPlayableGame(game: GameItem): boolean {
  return !(game.tags || []).some((tag) => NON_GAME_TAGS.has(normalizeTag(tag)));
}

/** A name reduced to its series core: no bracketed notes, numbers or filler. */
export function seriesKey(name: string): string {
  return name
    .toLowerCase()
    .replace(/\([^)]*\)/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\bv?\d+(?:\.\d+)*\b/g, " ")
    .split(" ")
    .filter((word) => word && !NAME_NOISE.has(word))
    .join(" ")
    .trim();
}

function sameSeries(a: string, b: string): boolean {
  if (a.length < 4 || b.length < 4) return false;
  return a === b || a.startsWith(`${b} `) || b.startsWith(`${a} `);
}

/**
 * Games similar to `current`, best first. Only games with a real link to the
 * current one are ranked (shared tag, same genre or the same series); if that
 * leaves fewer than `count`, the rest comes from the same genre and then the
 * most popular games, never a random unrelated title.
 */
export function relatedGames(pool: GameItem[], current: GameItem, count = 12): GameItem[] {
  const others = pool.filter(
    (game) => game && game.id !== current.id && !game.disabled && isPlayableGame(game),
  );
  if (others.length === 0 || count <= 0) return [];

  const tagCounts = new Map<string, number>();
  for (const game of others) {
    for (const tag of new Set(game.tags.map(normalizeTag).filter(Boolean))) {
      tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
    }
  }
  const total = others.length;
  const currentTags = new Set(current.tags.map(normalizeTag).filter(Boolean));
  const currentSeries = seriesKey(current.name);
  const currentGenre = gameGenre(current)?.slug ?? "";

  const byPopularity = (a: GameItem, b: GameItem) =>
    fakePlays(b.id) - fakePlays(a.id) || a.name.localeCompare(b.name);

  const scored = others.map((game) => {
    let score = 0;
    const tags = new Set(game.tags.map(normalizeTag).filter(Boolean));
    for (const tag of tags) {
      if (!currentTags.has(tag)) continue;
      const count = tagCounts.get(tag) ?? 1;
      score += Math.log(1 + total / count) * (GENERIC_TAGS.has(tag) ? 0.35 : 1.5);
    }
    const genre = gameGenre(game)?.slug ?? "";
    if (currentGenre && genre === currentGenre) {
      score += BROAD_GENRES.has(currentGenre) ? 0.5 : 1.5;
    }
    if (sameSeries(currentSeries, seriesKey(game.name))) score += 7;
    return { game, score };
  });

  const linked = scored
    .filter((entry) => entry.score >= LINK_SCORE)
    .sort((a, b) => b.score - a.score || byPopularity(a.game, b.game));
  const picked = linked.slice(0, count).map((entry) => entry.game);

  if (picked.length < count) {
    const seen = new Set(picked.map((game) => game.id));
    const add = (list: GameItem[]) => {
      for (const game of list) {
        if (picked.length >= count) return;
        if (seen.has(game.id)) continue;
        seen.add(game.id);
        picked.push(game);
      }
    };
    const popular = [...others].sort(byPopularity);
    if (currentGenre) add(popular.filter((game) => gameGenre(game)?.slug === currentGenre));
    add(popular);
  }

  return picked;
}
