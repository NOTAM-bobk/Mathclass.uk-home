// Placeholder play and like counts for the home page and game page.
//
// The hub's real counts arrive later. Until then every game shows made-up
// counts. Each number comes from the game id, so the same game shows the same
// count on every visit and reload.

export const FAKE_PLAYS_MIN = 320;
export const FAKE_PLAYS_MAX = 9800;
export const FAKE_LIKES_MIN = 180;
export const FAKE_LIKES_MAX = 6400;

function hashId(id: string): number {
  let hash = 2166136261;
  for (let i = 0; i < id.length; i += 1) {
    hash ^= id.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** A stable, made-up play count for a game id. Not real data. */
export function fakePlays(id: string): number {
  const span = FAKE_PLAYS_MAX - FAKE_PLAYS_MIN + 1;
  return FAKE_PLAYS_MIN + (hashId(id) % span);
}

/** A stable, made-up like count for a game id. Not real data. */
export function fakeLikes(id: string): number {
  const span = FAKE_LIKES_MAX - FAKE_LIKES_MIN + 1;
  return FAKE_LIKES_MIN + (hashId(`likes:${id}`) % span);
}
