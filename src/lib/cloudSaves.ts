// The popular games whose progress lives in this site's browser storage, so an
// account can save a copy and put it back on another device.
//
// Games that keep progress in IndexedDB, on another site, or only in memory
// are not here. Their game page says that progress is not saved to an account.
// Keep this list identical to ACCOUNT_SAVE_GAME_IDS in the polytrack-player
// Edge Function; a test checks the ids and names against each other and the
// catalog.

export interface AccountSaveGame {
  id: string;
  name: string;
}

// In the same order as QUALITY_GAME_IDS on the home page, best first.
export const ACCOUNT_SAVE_GAMES: readonly AccountSaveGame[] = [
  { id: "polytrack-050", name: "PolyTrack v0.5.0" },
  { id: "game-moto-x3m", name: "Moto X3M" },
  { id: "game-cookie-clicker", name: "Cookie Clicker" },
  { id: "game-drive-mad", name: "Drive Mad" },
  { id: "hf-monkey-mart", name: "Monkey Mart" },
  { id: "hf-idle-breakout", name: "Idle Breakout" },
  { id: "game-krillion", name: "Krillion" },
  { id: "game-ovo", name: "OvO" },
  { id: "game-duck-life-5", name: "Duck Life 5: Treasure Hunt" },
  { id: "game-awsome-tanks", name: "Awesome Tanks" },
  { id: "hf-awesometanks2", name: "Awesome Tanks 2" },
  { id: "game-five-nights-at-epstein", name: "Five Nights at Epstein's" },
  { id: "game-bob-the-robber", name: "Bob the Robber" },
];

const ACCOUNT_SAVE_GAME_SET: ReadonlySet<string> = new Set(ACCOUNT_SAVE_GAMES.map((game) => game.id));

/** True when the game's progress can be saved to and restored from an account. */
export function savesToAccount(gameId: string): boolean {
  return ACCOUNT_SAVE_GAME_SET.has(gameId);
}

/** Names for the account dialog: "A, B, C and D". */
export const ACCOUNT_SAVE_GAME_NAMES: string = (() => {
  const names = ACCOUNT_SAVE_GAMES.map((game) => game.name);
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
})();
