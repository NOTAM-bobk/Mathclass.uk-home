import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import {
  HUB_STORAGE_KEYS as SERVER_HUB_KEYS,
  ACCOUNT_SAVE_GAME_IDS,
  createAccountHandler,
  hashPassword,
  isHubStorageKey as isServerHubKey,
  saveHash,
  sanitizeSaveData,
  validatePassword,
  validateUsername,
  verifyPassword,
} from "../supabase/functions/polytrack-player/index.ts";
import { HUB_STORAGE_KEYS as CLIENT_HUB_KEYS } from "../src/lib/gameSave.ts";

// The deployed account backend is tested against an in-memory store that
// follows the same rules as the Postgres tables (game_hub_*), through the real
// request handler. Passwords use the real PBKDF2 code.

const ORIGIN = "https://poly2.benlaunches.icu";
const PROXY_SECRET = "worker-proxy-secret-for-tests";
const DAY_MS = 24 * 60 * 60 * 1000;
const START_MS = Date.parse("2027-01-02T00:00:00.000Z");

function createFakeStore(clock) {
  let playerSeq = 0;
  const players = new Map();
  const sessions = new Map();
  const saves = new Map();
  const attempts = new Map();
  const stats = { upserts: 0, purges: 0 };

  function saveKey(playerId, gameId) {
    return `${playerId}:${gameId}`;
  }

  function dropPlayer(playerId) {
    players.delete(playerId);
    for (const [hash, session] of sessions) {
      if (session.playerId === playerId) sessions.delete(hash);
    }
    for (const key of saves.keys()) {
      if (key.startsWith(`${playerId}:`)) saves.delete(key);
    }
  }

  const store = {
    stats,
    players,
    sessions,
    saves,
    async findPlayerByKey(usernameKey) {
      for (const player of players.values()) {
        if (player.usernameKey === usernameKey) return { ...player };
      }
      return null;
    },
    async findPlayerById(id) {
      const player = players.get(id);
      return player ? { ...player } : null;
    },
    async createPlayer({ username, usernameKey, passwordHash, nowIso }) {
      for (const player of players.values()) {
        if (player.usernameKey === usernameKey) return null;
      }
      playerSeq += 1;
      const player = {
        id: `00000000-0000-4000-8000-${String(playerSeq).padStart(12, "0")}`,
        username,
        usernameKey,
        passwordHash,
        createdAt: nowIso,
        lastSeenAt: nowIso,
      };
      players.set(player.id, player);
      return { ...player };
    },
    async setLastSeen(playerId, nowIso, staleBeforeIso) {
      const player = players.get(playerId);
      if (!player) return;
      if (player.lastSeenAt < staleBeforeIso) player.lastSeenAt = nowIso;
    },
    async createSession(tokenHash, playerId, expiresAtIso) {
      sessions.set(tokenHash, { playerId, expiresAt: expiresAtIso });
    },
    async findSession(tokenHash) {
      const session = sessions.get(tokenHash);
      return session ? { ...session } : null;
    },
    async extendSession(tokenHash, expiresAtIso) {
      const session = sessions.get(tokenHash);
      if (session) session.expiresAt = expiresAtIso;
    },
    async deleteSession(tokenHash) {
      sessions.delete(tokenHash);
    },
    async deletePlayer(playerId) {
      dropPlayer(playerId);
    },
    async getSave(playerId, gameId) {
      const save = saves.get(saveKey(playerId, gameId));
      return save ? { ...save, data: { ...save.data } } : null;
    },
    async putSave(playerId, gameId, data, hash, sizeBytes, nowIso) {
      stats.upserts += 1;
      saves.set(saveKey(playerId, gameId), {
        data: { ...data },
        hash,
        sizeBytes,
        updatedAt: nowIso,
      });
    },
    async checkRateLimit(key, max, windowSeconds) {
      const nowMs = clock.now();
      const existing = attempts.get(key);
      if (!existing || nowMs >= existing.startMs + windowSeconds * 1000) {
        attempts.set(key, { count: 1, startMs: nowMs });
        return { allowed: true, resetIn: windowSeconds };
      }
      if (existing.count >= max) {
        return {
          allowed: false,
          resetIn: Math.max(1, Math.ceil((existing.startMs + windowSeconds * 1000 - nowMs) / 1000)),
        };
      }
      existing.count += 1;
      return {
        allowed: true,
        resetIn: Math.max(1, Math.ceil((existing.startMs + windowSeconds * 1000 - nowMs) / 1000)),
      };
    },
    async purgeInactive(nowIso) {
      const cutoff = Date.parse(nowIso) - 35 * DAY_MS;
      let deleted = 0;
      for (const player of [...players.values()]) {
        if (Date.parse(player.lastSeenAt) < cutoff) {
          dropPlayer(player.id);
          deleted += 1;
        }
      }
      stats.purges += 1;
      return deleted;
    },
  };
  return store;
}

function setup() {
  const clock = { ms: START_MS, now: () => clock.ms };
  const store = createFakeStore(clock);
  const handle = createAccountHandler(store, {
    now: () => new Date(clock.ms),
    allowedOrigins: [ORIGIN],
    proxySecret: PROXY_SECRET,
  });
  async function call(route, options = {}) {
    const headers = { origin: options.origin ?? ORIGIN, "x-player-ip": options.ip ?? "203.0.113.9" };
    const proxy = "proxy" in options ? options.proxy : PROXY_SECRET;
    if (proxy !== null) headers["x-player-proxy"] = proxy;
    if (options.token) headers.authorization = `Bearer ${options.token}`;
    if (options.body !== undefined) headers["content-type"] = "application/json";
    const request = new Request(
      `https://lcqqynkfmzkbrzipmxxn.supabase.co/functions/v1/polytrack-player${route}`,
      {
        method: options.method ?? (options.body !== undefined ? "POST" : "GET"),
        headers,
        body: options.body === undefined ? undefined : JSON.stringify(options.body),
      },
    );
    const response = await handle(request);
    const data = await response.json().catch(() => null);
    return { status: response.status, headers: response.headers, data };
  }
  return { clock, store, handle, call };
}

const PASSWORD = "blue-lantern-42";

test("only the site origins may call the account service", async () => {
  const { call } = setup();
  const ok = await call("/", { method: "GET" });
  assert.equal(ok.status, 200);
  assert.equal(ok.data.service, "polytrack-player");
  assert.equal(ok.data.games, ACCOUNT_SAVE_GAME_IDS.size);
  assert.equal(ok.data.games, 13);
  assert.equal(ok.headers.get("access-control-allow-origin"), ORIGIN);

  const evil = await call("/", { method: "GET", origin: "https://evil.example" });
  assert.equal(evil.status, 403);
  assert.equal(evil.data.code, "origin_not_allowed");

  const preflight = await call("/login", { method: "OPTIONS" });
  assert.equal(preflight.status, 204);
  assert.match(preflight.headers.get("access-control-allow-methods"), /PUT/);
  assert.match(preflight.headers.get("access-control-allow-headers"), /authorization/);

  // A missing Origin and a missing Referer is not a browser on this site.
  const bare = await call("/", {
    method: "GET",
    origin: "",
  });
  assert.equal(bare.status, 403);
});

test("only the Worker with the shared proxy secret may call the account service", async () => {
  const { call, store } = setup();
  const attempts = [
    { proxy: null },
    { proxy: "" },
    { proxy: "wrong-secret" },
    { proxy: "guess", origin: ORIGIN, ip: "1.2.3.4" },
  ];
  for (const extra of attempts) {
    const res = await call("/signup", {
      method: "POST",
      body: { username: "Forged_One", password: PASSWORD },
      ...extra,
    });
    assert.equal(res.status, 403);
    assert.equal(res.data.ok, false);
    assert.equal(res.data.code, "proxy_required");
  }
  const directHealth = await call("/", { method: "GET", proxy: null });
  assert.equal(directHealth.status, 403);
  assert.equal(directHealth.data.code, "proxy_required");
  assert.equal(store.players.size, 0, "a refused call must not create a player");
});

test("the account service refuses to run without a configured proxy secret", async () => {
  const clock = { ms: START_MS, now: () => new Date(clock.ms) };
  const store = createFakeStore(clock);
  const handle = createAccountHandler(store, {
    now: () => new Date(clock.ms),
    allowedOrigins: [ORIGIN],
  });
  const response = await handle(
    new Request("https://lcqqynkfmzkbrzipmxxn.supabase.co/functions/v1/polytrack-player/login", {
      method: "POST",
      headers: { origin: ORIGIN, "x-player-proxy": "anything", "content-type": "application/json" },
      body: JSON.stringify({ username: "Player_One", password: PASSWORD }),
    }),
  );
  assert.equal(response.status, 503);
  const data = await response.json();
  assert.equal(data.ok, false);
  assert.equal(data.code, "proxy_not_configured");
});

test("sign up creates an account and returns a session token", async () => {
  const { call, store } = setup();
  const res = await call("/signup", { body: { username: "Player_One", password: PASSWORD } });
  assert.equal(res.status, 200);
  assert.equal(res.data.ok, true);
  assert.equal(res.data.username, "Player_One");
  assert.match(res.data.token, /^[A-Za-z0-9_-]{43}$/);

  // The password is never stored as text, and only the token hash is kept.
  const player = [...store.players.values()][0];
  assert.notEqual(player.passwordHash, PASSWORD);
  assert.ok(!player.passwordHash.includes(PASSWORD));
  assert.match(player.passwordHash, /^pbkdf2-sha256\$120000\$/);
  assert.ok(!store.sessions.has(res.data.token), "the raw token is not stored");
  assert.equal(store.sessions.size, 1);
  assert.equal([...store.sessions.keys()][0].length, 64);

  // The same name in different capitals is taken.
  const again = await call("/signup", { body: { username: "player_one", password: "another-good-one" } });
  assert.equal(again.status, 409);
  assert.equal(again.data.code, "username_taken");
});

test("sign up and login reject bad usernames and weak passwords", async () => {
  const { call } = setup();
  for (const username of ["ab", "has space", "no-dashes", "a".repeat(21), "émoji"]) {
    const res = await call("/signup", { body: { username, password: PASSWORD } });
    assert.equal(res.status, 400, username);
    assert.equal(res.data.code, "invalid_username");
  }
  for (const password of ["short", "1234567", "a".repeat(129), "player_two"]) {
    const res = await call("/signup", { body: { username: "player_two", password } });
    assert.equal(res.status, 400, password.slice(0, 12));
    assert.equal(res.data.code, "invalid_password");
  }
  assert.equal(validateUsername("good_name"), "");
  assert.equal(validatePassword(PASSWORD), "");
  assert.notEqual(validatePassword("short"), "");
  assert.notEqual(validatePassword("MyName123", "myname123"), "");
});

test("saved progress follows the account to another device", async () => {
  const { call } = setup();
  const signup = await call("/signup", { body: { username: "saver", password: PASSWORD } });
  const token = signup.data.token;
  const data = {
    bitlife_save: "eyJwcm9ncmVzcyI6MX0=",
    "SAVE_1": "coins: 500; lives: 3",
    // Hub keys never travel to the server.
    polytrack_favorite_games: "[]",
    math_class_lock: "secret",
  };
  const put = await call("/save/polytrack-050", { method: "PUT", token, body: { data } });
  assert.equal(put.status, 200);
  assert.equal(put.data.ok, true);
  assert.equal(put.data.unchanged, false);

  // Another device signs in with the same name in a different case.
  const login = await call("/login", {
    body: { username: "SAVER", password: PASSWORD },
    ip: "198.51.100.7",
  });
  assert.equal(login.status, 200);
  assert.notEqual(login.data.token, token);
  assert.equal(login.data.username, "saver");

  const got = await call("/save/polytrack-050", { method: "GET", token: login.data.token });
  assert.equal(got.status, 200);
  assert.deepEqual(got.data.save.data, {
    bitlife_save: "eyJwcm9ncmVzcyI6MX0=",
    "SAVE_1": "coins: 500; lives: 3",
  });
  assert.equal(typeof got.data.save.updatedAt, "string");

  // A different player cannot read it.
  const other = await call("/signup", { body: { username: "other_player", password: PASSWORD } });
  const otherGot = await call("/save/polytrack-050", { method: "GET", token: other.data.token });
  assert.equal(otherGot.status, 200);
  assert.equal(otherGot.data.save, null);

  // A game without a save yet returns null, not an error.
  const empty = await call("/save/game-ovo", { method: "GET", token });
  assert.equal(empty.status, 200);
  assert.equal(empty.data.save, null);
});

test("wrong passwords and unknown names get the same answer", async () => {
  const { call } = setup();
  await call("/signup", { body: { username: "member", password: PASSWORD } });
  const wrong = await call("/login", { body: { username: "member", password: "wrong-password-1" } });
  assert.equal(wrong.status, 401);
  assert.equal(wrong.data.code, "invalid_credentials");
  const missing = await call("/login", { body: { username: "nobody", password: "wrong-password-1" } });
  assert.equal(missing.status, 401);
  assert.equal(missing.data.code, "invalid_credentials");
  assert.equal(wrong.data.error, missing.data.error);
});

test("only games that save progress in the browser keep cloud saves", async () => {
  const { call } = setup();
  const { data } = await call("/signup", { body: { username: "picker", password: PASSWORD } });
  // game-2048 is not popular; the others are popular but keep progress in
  // IndexedDB or on another site, so the server refuses them too.
  for (const gameId of ["game-2048", "game-chess", "game-minecraft-1-8-wasm", "hf-1v1lol"]) {
    const refused = await call(`/save/${gameId}`, {
      method: "PUT",
      token: data.token,
      body: { data: { score: "10" } },
    });
    assert.equal(refused.status, 404, gameId);
    assert.equal(refused.data.code, "game_not_supported");
    const getRefused = await call(`/save/${gameId}`, { method: "GET", token: data.token });
    assert.equal(getRefused.status, 404, gameId);
  }
});

test("an unchanged save is not written again", async () => {
  const { call, store } = setup();
  const { data } = await call("/signup", { body: { username: "idle_saver", password: PASSWORD } });
  const token = data.token;
  const body = { data: { B: "2", A: "1" } };
  const first = await call("/save/game-ovo", { method: "PUT", token, body });
  assert.equal(first.data.unchanged, false);
  const second = await call("/save/game-ovo", {
    method: "PUT",
    token,
    body: { data: { A: "1", B: "2" } },
  });
  assert.equal(second.status, 200);
  assert.equal(second.data.unchanged, true);
  assert.equal(store.stats.upserts, 1, "the second identical save must not write");
  const changed = await call("/save/game-ovo", {
    method: "PUT",
    token,
    body: { data: { A: "1", B: "3" } },
  });
  assert.equal(changed.data.unchanged, false);
  assert.equal(store.stats.upserts, 2);
});

test("malformed, huge and hub-only saves are refused", async () => {
  const { call, store } = setup();
  const { data } = await call("/signup", { body: { username: "guard", password: PASSWORD } });
  const token = data.token;
  const cases = [
    { data: { polytrack_favorite_games: "[]" } },
    { data: { "": "x" } },
    { data: { ok: 5 } },
    { data: ["not", "an", "object"] },
    { data: Object.fromEntries(Array.from({ length: 501 }, (_, i) => [`k${i}`, "v"])) },
    { data: { big: "x".repeat(300_001) } },
    "not-an-object",
  ];
  for (const body of cases) {
    const res = await call("/save/game-ovo", { method: "PUT", token, body });
    assert.ok(res.status === 400 || res.status === 413, `expected refusal, got ${res.status}`);
  }
  assert.equal(store.stats.upserts, 0);
  assert.equal(sanitizeSaveData({ polytrack_play_stats: "1" }), null);
  assert.deepEqual(sanitizeSaveData({ a: "1", polytrack_play_stats: "2" })?.data, { a: "1" });
  assert.deepEqual(sanitizeSaveData({ "polytrack_v4_prod_user_0": "{}" })?.data, { "polytrack_v4_prod_user_0": "{}" });

  const noToken = await call("/save/game-ovo", { method: "PUT", body: { data: { a: "1" } } });
  assert.equal(noToken.status, 401);
  assert.equal(noToken.data.code, "not_signed_in");
  const badToken = await call("/save/game-ovo", { method: "GET", token: "x".repeat(43) });
  assert.equal(badToken.status, 401);
  assert.equal(badToken.data.code, "session_expired");
});

test("signing out ends only that session", async () => {
  const { call } = setup();
  await call("/signup", { body: { username: "two_devices", password: PASSWORD } });
  const first = await call("/login", { body: { username: "two_devices", password: PASSWORD } });
  const second = await call("/login", { body: { username: "two_devices", password: PASSWORD } });
  const out = await call("/logout", { method: "POST", token: first.data.token, body: {} });
  assert.equal(out.status, 200);
  const firstUse = await call("/save/game-ovo", { method: "GET", token: first.data.token });
  assert.equal(firstUse.status, 401);
  const secondUse = await call("/save/game-ovo", { method: "GET", token: second.data.token });
  assert.equal(secondUse.status, 200);
  // Signing out again, or without a real token, still answers OK.
  const again = await call("/logout", { method: "POST", token: "x".repeat(43), body: {} });
  assert.equal(again.status, 200);
});

test("a session lasts 35 days, and use slides it forward", async () => {
  const { call, clock } = setup();
  const signup = await call("/signup", { body: { username: "slider", password: PASSWORD } });
  const token = signup.data.token;

  clock.ms += 2 * DAY_MS;
  const used = await call("/save/game-ovo", { method: "GET", token });
  assert.equal(used.status, 200);

  // 34 days after that use: still signed in, and the inactivity clock moved.
  clock.ms = START_MS + 36 * DAY_MS;
  const stillValid = await call("/save/game-ovo", { method: "GET", token });
  assert.equal(stillValid.status, 200);
  const login = await call("/login", { body: { username: "slider", password: PASSWORD } });
  assert.equal(login.status, 200, "a player active 34 days ago must not be purged");

  // Stop using it: after 35 more days the session is over and the account is purged.
  clock.ms += 36 * DAY_MS;
  const expired = await call("/save/game-ovo", { method: "GET", token });
  assert.equal(expired.status, 401);
  assert.equal(expired.data.code, "session_expired");
  const relogin = await call("/login", { body: { username: "slider", password: PASSWORD } });
  assert.equal(relogin.status, 401, "an account idle for 35 days is gone");
  assert.equal(clock.ms > START_MS, true);
});

test("inactive accounts and their saves are deleted; active ones stay", async () => {
  const { call, clock, store } = setup();
  const oldAccount = await call("/signup", { body: { username: "old_timer", password: PASSWORD } });
  const keeper = await call("/signup", { body: { username: "daily_player", password: PASSWORD } });
  await call("/save/polytrack-050", {
    method: "PUT",
    token: oldAccount.data.token,
    body: { data: { progress: "lots" } },
  });

  // The keeper comes back at day 20 and at day 34.
  clock.ms = START_MS + 20 * DAY_MS;
  assert.equal((await call("/save/polytrack-050", { method: "GET", token: keeper.data.token })).status, 200);
  clock.ms = START_MS + 34 * DAY_MS;
  assert.equal((await call("/save/polytrack-050", { method: "GET", token: keeper.data.token })).status, 200);

  // Day 36: the old account has been idle for 36 days; the keeper has not.
  clock.ms = START_MS + 36 * DAY_MS;
  const keeperLogin = await call("/login", { body: { username: "daily_player", password: PASSWORD } });
  assert.equal(keeperLogin.status, 200);
  assert.equal((await call("/login", { body: { username: "old_timer", password: PASSWORD } })).status, 401);
  assert.equal([...store.players.values()].length, 1);
  assert.equal(store.players.values().next().value.usernameKey, "daily_player");
  assert.equal(store.saves.size, 0, "the deleted account's saves are gone");
  assert.equal(store.sessions.size > 0, true);
});

test("deleting an account removes the player, sessions and saves at once", async () => {
  const { call, store } = setup();
  const { data } = await call("/signup", { body: { username: "leaver", password: PASSWORD } });
  await call("/save/polytrack-050", {
    method: "PUT",
    token: data.token,
    body: { data: { progress: "1" } },
  });
  const removed = await call("/account", { method: "DELETE", token: data.token });
  assert.equal(removed.status, 200);
  assert.equal(store.players.size, 0);
  assert.equal(store.sessions.size, 0);
  assert.equal(store.saves.size, 0);
  const after = await call("/save/polytrack-050", { method: "GET", token: data.token });
  assert.equal(after.status, 401);
  const noAuth = await call("/account", { method: "DELETE" });
  assert.equal(noAuth.status, 401);
});

test("repeated wrong passwords are rate limited", async () => {
  const { call, clock } = setup();
  await call("/signup", { body: { username: "guesser", password: PASSWORD, ip: "192.0.2.5" } });
  let limited = null;
  for (let attempt = 0; attempt < 25; attempt += 1) {
    const res = await call("/login", {
      body: { username: "guesser", password: "not-the-password" },
      ip: "192.0.2.5",
    });
    if (res.status === 429) {
      limited = res;
      break;
    }
    assert.equal(res.status, 401);
  }
  assert.ok(limited, "the 21st try should be limited");
  assert.equal(limited.data.code, "rate_limited");
  assert.ok(limited.data.resetIn > 0);
  // Another connection is not blocked by this one.
  const other = await call("/login", {
    body: { username: "guesser", password: PASSWORD },
    ip: "192.0.2.6",
  });
  assert.equal(other.status, 200);
  clock.ms += 16 * 60 * 1000;
  const later = await call("/login", {
    body: { username: "guesser", password: PASSWORD },
    ip: "192.0.2.5",
  });
  assert.equal(later.status, 200);
});

test("password hashing is salted and verifies only the right password", async () => {
  const one = await hashPassword(PASSWORD, 1000);
  const two = await hashPassword(PASSWORD, 1000);
  assert.notEqual(one, two, "each hash uses a fresh salt");
  assert.equal(await verifyPassword(PASSWORD, one), true);
  assert.equal(await verifyPassword("another-password", one), false);
  assert.equal(await verifyPassword(PASSWORD, "plain-text"), false);
  const hash = await saveHash({ b: "2", a: "1" });
  assert.equal(hash, await saveHash({ a: "1", b: "2" }));
  assert.match(hash, /^[0-9a-f]{64}$/);
});

test("PolyTrack and other game keys that start with polytrack_ are saved; real hub keys are not", async () => {
  const { call } = setup();
  const { data } = await call("/signup", { body: { username: "track_player", password: PASSWORD } });
  const put = await call("/save/polytrack-050", {
    method: "PUT",
    token: data.token,
    body: {
      data: {
        polytrack_v4_prod_migrated: "true",
        polytrack_v4_prod_user_0: "{}",
        polytrack_v3_settings: "{}",
        polytrack_bloons_td4_progress_backup: "{}",
        polytrack_theme: "dark",
        polytrack_player_touch: "x",
        math_class_lock: "x",
      },
    },
  });
  assert.equal(put.status, 200);
  assert.equal(put.data.unchanged, false);
  const got = await call("/save/polytrack-050", { token: data.token });
  assert.deepEqual(got.data.save.data, {
    polytrack_v4_prod_migrated: "true",
    polytrack_v4_prod_user_0: "{}",
    polytrack_v3_settings: "{}",
    polytrack_bloons_td4_progress_backup: "{}",
  });

  // The client and the Edge Function must agree on which keys belong to the hub.
  assert.deepEqual([...SERVER_HUB_KEYS].sort(), [...CLIENT_HUB_KEYS].sort());
  for (const key of ["polytrack_theme", "polytrack_play_stats", "polytrack_player_account", "polytrack_game_save:polytrack-050", "math_class_lock"]) {
    assert.equal(isServerHubKey(key), true, key);
  }
  for (const key of ["polytrack_v3_settings", "polytrack_v4_prod_user_0", "polytrack_bloons_td4_progress_backup", "minecraft_perf_v3"]) {
    assert.equal(isServerHubKey(key), false, key);
  }
});

test("the daily activity check keeps an account alive and slides its session", async () => {
  const { call, clock, store } = setup();
  const signup = await call("/signup", { body: { username: "visitor", password: PASSWORD } });
  const token = signup.data.token;
  const seenAtSignup = [...store.players.values()][0].lastSeenAt;

  clock.ms = START_MS + 25 * 60 * 60 * 1000;
  const touched = await call("/touch", { method: "POST", token, body: {} });
  assert.equal(touched.status, 200);
  assert.equal(touched.data.ok, true);
  assert.equal(touched.data.username, "visitor");
  assert.ok(
    [...store.players.values()][0].lastSeenAt > seenAtSignup,
    "the activity check moves the inactivity clock",
  );
  const again = await call("/touch", { method: "POST", token, body: {} });
  assert.equal(again.status, 200);

  const noToken = await call("/touch", { method: "POST", body: {} });
  assert.equal(noToken.status, 401);
  assert.equal(noToken.data.code, "not_signed_in");
  const wrongMethod = await call("/touch", { token });
  assert.equal(wrongMethod.status, 404);
});

test("the save allowlist matches the client list and the popular games", () => {
  const read = (file) => fs.readFileSync(path.join(process.cwd(), file), "utf8");
  const catalog = JSON.parse(read("catalog.json"));
  const catalogGames = catalog.games || catalog;
  const byId = new Map(catalogGames.map((game) => [game.id, game]));

  const catalogSource = read("src/components/GameCatalog.tsx");
  const start = catalogSource.indexOf("const QUALITY_GAME_IDS = [");
  const block = catalogSource.slice(start, catalogSource.indexOf("] as const;", start));
  const popularIds = [...block.matchAll(/"([^"]+)"/g)].map((match) => match[1]);
  assert.equal(popularIds.length, 50);

  const clientSource = read("src/lib/cloudSaves.ts");
  const entryStart = clientSource.indexOf("export const ACCOUNT_SAVE_GAMES");
  const entryBlock = clientSource.slice(entryStart, clientSource.indexOf("];", entryStart));
  const clientGames = [...entryBlock.matchAll(/\{\s*id:\s*"([^"]+)",\s*name:\s*"([^"]+)"\s*\}/g)].map(
    (match) => ({ id: match[1], name: match[2] }),
  );
  assert.equal(clientGames.length, 13);
  assert.deepEqual(
    clientGames.map((game) => game.id),
    [...ACCOUNT_SAVE_GAME_IDS],
    "the server allowlist must match src/lib/cloudSaves.ts in the same order",
  );
  for (const game of clientGames) {
    assert.ok(popularIds.includes(game.id), `${game.id} must be one of the 50 popular games`);
    const entry = byId.get(game.id);
    assert.ok(entry, `${game.id} must be in the catalog`);
    assert.equal(game.name, entry.name, `${game.id} name must match the catalog`);
    assert.ok(entry.url.startsWith("/"), `${game.id} must run on this site for its storage to be read`);
  }

  // The home page no longer carries the folded guide dropdown; the long text
  // stays on each game page.
  assert.doesNotMatch(catalogSource, /Popular game guides|hub-guides/);

  // Inactivity cleanup: the migration and schedule both say 35 days.
  const migration = fs.readFileSync(
    path.join(process.cwd(), "supabase/migrations/20270102000000_game_accounts.sql"),
    "utf8",
  );
  assert.match(migration, /interval '35 days'/);
  assert.match(migration, /game_hub_purge_inactive/);
  assert.match(migration, /revoke all on table public\.game_hub_saves from public, anon, authenticated;/);

  // The cleanup migration keeps the same 35-day cutoff and also removes dead sessions.
  const cleanup = fs.readFileSync(
    path.join(process.cwd(), "supabase/migrations/20270102000002_game_hub_session_cleanup.sql"),
    "utf8",
  );
  assert.match(cleanup, /delete from public\.game_hub_sessions\s+where expires_at < p_now;/);
  assert.match(cleanup, /interval '35 days'/);
});
