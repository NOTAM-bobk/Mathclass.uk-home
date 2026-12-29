// Accent colours for game tiles. Covers carry the real art; this colour only
// tints the frame, the hover edge and the generated fallback art.

const KEYWORD_ACCENTS: [RegExp, string][] = [
  [/minecraft|sandbox|craft|build/, "#f59e0b"],
  [/gta|gun|shoot|battle|war|tank|strike|combat|sniper|fnaf|five nights|horror|baldi/, "#ef4444"],
  [/moto|drive|drift|car|racing|race|track|kart|rider|parking/, "#eab308"],
  [/football|basketball|baseball|soccer|sport|pool|bowl|boxing|golf|tennis/, "#22c55e"],
  [/puzzle|quiz|chess|sudoku|brain|word|mahjong|craft/, "#06b6d4"],
  [/tower|bloon|strategy|defend|clash|empire|openfront|territor/, "#14b8a6"],
  [/idle|breakout|clicker|incremental|tycoon|mart/, "#8b5cf6"],
  [/rush|run|parkour|jump|only up|ovo|platform|slope/, "#f97316"],
  [/multiplayer|io\b|1v1|online|battle royale|smash/, "#3b82f6"],
];

const FALLBACK_ACCENTS = [
  "#ffd43b",
  "#60a5fa",
  "#f472b6",
  "#34d399",
  "#fb923c",
  "#a78bfa",
  "#22d3ee",
];

export function tileAccent(game: { id: string; name: string; tags?: string[] }): string {
  const text = `${game.name} ${(game.tags || []).join(" ")}`.toLowerCase();
  for (const [pattern, color] of KEYWORD_ACCENTS) {
    if (pattern.test(text)) return color;
  }
  let hash = 0;
  for (let i = 0; i < game.id.length; i += 1) hash = (hash * 31 + game.id.charCodeAt(i)) >>> 0;
  return FALLBACK_ACCENTS[hash % FALLBACK_ACCENTS.length];
}
