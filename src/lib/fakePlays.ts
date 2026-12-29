// Placeholder play counts for the new home page and game page.
//
// The hub's real counts arrive later. Until then every game shows a made-up
// count between a few hundred and a few thousand. The number comes from the
// game id, so the same game shows the same count on every visit and reload.

export const FAKE_PLAYS_MIN = 320;
export const FAKE_PLAYS_MAX = 9800;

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
