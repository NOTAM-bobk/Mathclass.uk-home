// Supabase Edge Function: polytrack-player
//
// Username and password accounts for Math Class. A signed-in player's progress
// in the supported popular games (src/lib/cloudSaves.ts) is copied to Postgres
// and put back on any device.
//
// The function uses its own session tokens (not Supabase Auth): a random token
// goes to the browser and only its SHA-256 hash is stored here. Passwords are
// hashed with PBKDF2-HMAC-SHA256 and a per-player salt. The browser carries
// the project's publishable key; this function reaches the locked-down
// game_hub_* tables with the service key from its own environment.
//
// Only the site's Cloudflare Worker may call this function: every request must
// carry the shared PLAYER_PROXY_SECRET in x-player-proxy, so a direct call with
// a forged Origin or x-player-ip is refused before it can spend rate limits.
// The function still repeats the site host and origin check as a second layer.
// Accounts with no activity
// (no sign-in, site visit or saved progress) for 35 days are deleted by
// game_hub_purge_inactive(), which runs on an hourly database schedule and
// also on sign-in and sign-up.

export const ACCOUNT_SAVE_GAME_IDS: ReadonlySet<string> = new Set([
  "polytrack-050",
  "game-moto-x3m",
  "game-cookie-clicker",
  "game-drive-mad",
  "hf-monkey-mart",
  "hf-idle-breakout",
  "game-krillion",
  "game-ovo",
  "game-duck-life-5",
  "game-awsome-tanks",
  "hf-awesometanks2",
  "game-five-nights-at-epstein",
  "game-bob-the-robber",
]);

export const DEFAULT_ALLOWED_ORIGINS = [
  "https://poly2.benlaunches.icu",
  "https://games.mathclass.uk",
];

const SESSION_DAYS = 35;
const DAY_MS = 24 * 60 * 60 * 1000;
const PBKDF2_ITERATIONS = 120_000;
const PASSWORD_HASH_PREFIX = "pbkdf2-sha256";
const USERNAME_PATTERN = /^[A-Za-z0-9_]{3,20}$/;
const PASSWORD_MIN = 8;
const PASSWORD_MAX = 128;
const MAX_SAVE_BYTES = 300_000;
const MAX_SAVE_KEYS = 500;
const MAX_KEY_LENGTH = 200;
const MAX_AUTH_BODY = 16_000;
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

// The hub's own storage keys, listed one by one: PolyTrack itself saves under
// polytrack_v3_* and polytrack_v4_*, and some games keep progress under
// polytrack_<game>_*, so a polytrack_ prefix cannot mark a hub key. Keep this
// list identical to HUB_STORAGE_KEYS in src/lib/gameSave.ts (a test checks it).
export const HUB_STORAGE_KEYS: ReadonlySet<string> = new Set([
  "math_class_lock",
  "polytrack_ad_free_until",
  "polytrack_ad_free_usage",
  "polytrack_block_banner_dismissed",
  "polytrack_blocked_games",
  "polytrack_buggy_games",
  "polytrack_catalog_cache",
  "polytrack_catalog_scroll_top",
  "polytrack_favorite_games",
  "polytrack_game_packs",
  "polytrack_known_game_ids",
  "polytrack_last_blocked_emoji",
  "polytrack_notifications",
  "polytrack_notified_version",
  "polytrack_offline_packs_cache",
  "polytrack_panic_url",
  "polytrack_play_session",
  "polytrack_play_stats",
  "polytrack_play_stats_enabled",
  "polytrack_player_account",
  "polytrack_player_touch",
  "polytrack_recent_games",
  "polytrack_restored_games",
  "polytrack_runtime_hidden_games",
  "polytrack_site_lock_enabled",
  "polytrack_site_lock_password",
  "polytrack_site_meta",
  "polytrack_survey_done",
  "polytrack_tab_cloak",
  "polytrack_theme",
]);
const HUB_STORAGE_PREFIXES = ["polytrack_game_save:", "polytrack_game_keys:"];

export function isHubStorageKey(key: string): boolean {
  return HUB_STORAGE_KEYS.has(key) || HUB_STORAGE_PREFIXES.some((prefix) => key.startsWith(prefix));
}

const SIGNUP_LIMIT = 12;
const SIGNUP_WINDOW_SECONDS = 3600;
const LOGIN_LIMIT = 20;
const LOGIN_WINDOW_SECONDS = 900;

export interface PlayerRecord {
  id: string;
  username: string;
  usernameKey: string;
  passwordHash: string;
  createdAt: string;
  lastSeenAt: string;
}

export interface SessionRecord {
  playerId: string;
  expiresAt: string;
}

export interface SaveRecord {
  data: Record<string, string>;
  hash: string;
  updatedAt: string;
}

export interface RateLimitResult {
  allowed: boolean;
  resetIn: number;
}

export interface PlayerStore {
  findPlayerByKey(usernameKey: string): Promise<PlayerRecord | null>;
  findPlayerById(id: string): Promise<PlayerRecord | null>;
  createPlayer(record: {
    username: string;
    usernameKey: string;
    passwordHash: string;
    nowIso: string;
  }): Promise<PlayerRecord | null>;
  setLastSeen(playerId: string, nowIso: string, staleBeforeIso: string): Promise<void>;
  createSession(tokenHash: string, playerId: string, expiresAtIso: string): Promise<void>;
  findSession(tokenHash: string): Promise<SessionRecord | null>;
  extendSession(tokenHash: string, expiresAtIso: string): Promise<void>;
  deleteSession(tokenHash: string): Promise<void>;
  deletePlayer(playerId: string): Promise<void>;
  getSave(playerId: string, gameId: string): Promise<SaveRecord | null>;
  putSave(
    playerId: string,
    gameId: string,
    data: Record<string, string>,
    hash: string,
    sizeBytes: number,
    nowIso: string,
  ): Promise<void>;
  checkRateLimit(key: string, max: number, windowSeconds: number): Promise<RateLimitResult>;
  purgeInactive(nowIso: string): Promise<number>;
}

export const PROXY_SECRET_HEADER = "x-player-proxy";

export interface AccountHandlerOptions {
  allowedOrigins?: Iterable<string>;
  now?: () => Date;
  /** Shared secret the Cloudflare Worker sends in x-player-proxy. */
  proxySecret?: string;
}

// Compares SHA-256 digests in constant time, so a wrong secret never leaks how
// many leading characters it got right.
async function secretsMatch(given: string, expected: string): Promise<boolean> {
  if (!given || !expected) return false;
  const encoder = new TextEncoder();
  const [leftDigest, rightDigest] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(given)),
    crypto.subtle.digest("SHA-256", encoder.encode(expected)),
  ]);
  const left = new Uint8Array(leftDigest);
  const right = new Uint8Array(rightDigest);
  let diff = 0;
  for (let index = 0; index < left.length; index += 1) diff |= left[index] ^ right[index];
  return diff === 0;
}

// ---------------------------------------------------------------------------
// Encoding and hashing helpers
// ---------------------------------------------------------------------------

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let index = 0; index < bytes.length; index += 1) {
    binary += String.fromCharCode(bytes[index]);
  }
  return btoa(binary);
}

function base64ToBytes(value: string): Uint8Array | null {
  try {
    const binary = atob(value);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) {
      bytes[index] = binary.charCodeAt(index);
    }
    return bytes;
  } catch {
    return null;
  }
}

function bytesToBase64Url(bytes: Uint8Array): string {
  return bytesToBase64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function bytesToHex(bytes: Uint8Array): string {
  let hex = "";
  for (let index = 0; index < bytes.length; index += 1) {
    hex += bytes[index].toString(16).padStart(2, "0");
  }
  return hex;
}

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return bytesToHex(new Uint8Array(digest));
}

function randomToken(): string {
  return bytesToBase64Url(crypto.getRandomValues(new Uint8Array(32)));
}

async function derivePassword(password: string, salt: Uint8Array, iterations: number): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
    key,
    256,
  );
  return new Uint8Array(bits);
}

export async function hashPassword(password: string, iterations = PBKDF2_ITERATIONS): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await derivePassword(password, salt, iterations);
  return `${PASSWORD_HASH_PREFIX}$${iterations}$${bytesToBase64(salt)}$${bytesToBase64(hash)}`;
}

function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let difference = 0;
  for (let index = 0; index < a.length; index += 1) {
    difference |= a[index] ^ b[index];
  }
  return difference === 0;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = String(stored || "").split("$");
  if (parts.length !== 4 || parts[0] !== PASSWORD_HASH_PREFIX) return false;
  const iterations = Number(parts[1]);
  if (!Number.isInteger(iterations) || iterations < 1000 || iterations > 2_000_000) return false;
  const salt = base64ToBytes(parts[2]);
  const expected = base64ToBytes(parts[3]);
  if (!salt || !expected) return false;
  const actual = await derivePassword(password, salt, iterations);
  return timingSafeEqual(actual, expected);
}

// Unknown usernames still pay for one password hash so the reply time does not
// tell a visitor which usernames exist.
const DUMMY_SALT = new Uint8Array([7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67]);

async function burnPasswordCheck(password: string): Promise<false> {
  await derivePassword(password, DUMMY_SALT, PBKDF2_ITERATIONS);
  return false;
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

export function validateUsername(username: string): string {
  if (!username) return "Enter a username.";
  if (!USERNAME_PATTERN.test(username)) {
    return "Use 3 to 20 letters, numbers or underscores for the username.";
  }
  return "";
}

export function validatePassword(password: string, username = ""): string {
  if (!password) return "Enter a password.";
  if (password.length < PASSWORD_MIN) return "Use at least 8 characters for the password.";
  if (password.length > PASSWORD_MAX) return "Use 128 characters or fewer for the password.";
  if (username && password.toLowerCase() === username.toLowerCase()) {
    return "Choose a password that is not your username.";
  }
  return "";
}

export function sanitizeSaveData(
  value: unknown,
): { data: Record<string, string>; sizeBytes: number } | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const data: Record<string, string> = {};
  let count = 0;
  let chars = 0;
  for (const [key, raw] of Object.entries(value as Record<string, unknown>)) {
    if (typeof raw !== "string") return null;
    if (!key || key.length > MAX_KEY_LENGTH) return null;
    // The hub's own keys never belong to a game.
    if (isHubStorageKey(key)) continue;
    count += 1;
    if (count > MAX_SAVE_KEYS) return null;
    chars += key.length + raw.length;
    if (chars > MAX_SAVE_BYTES) return null;
    data[key] = raw;
  }
  if (count === 0) return null;
  const sizeBytes = new TextEncoder().encode(JSON.stringify(data)).length;
  if (sizeBytes > MAX_SAVE_BYTES) return null;
  return { data, sizeBytes };
}

export async function saveHash(data: Record<string, string>): Promise<string> {
  const sorted: Record<string, string> = {};
  for (const key of Object.keys(data).sort()) sorted[key] = data[key];
  return sha256Hex(JSON.stringify(sorted));
}

// ---------------------------------------------------------------------------
// PostgREST-backed store used by the deployed function
// ---------------------------------------------------------------------------

function mapPlayer(row: Record<string, unknown>): PlayerRecord {
  return {
    id: String(row.id),
    username: String(row.username),
    usernameKey: String(row.username_key),
    passwordHash: String(row.password_hash),
    createdAt: String(row.created_at),
    lastSeenAt: String(row.last_seen_at),
  };
}

export interface RestStoreOptions {
  baseUrl: string;
  serviceKey: string;
  fetchImpl?: typeof fetch;
}

export function createRestStore({
  baseUrl,
  serviceKey,
  fetchImpl = fetch,
}: RestStoreOptions): PlayerStore {
  const root = `${baseUrl.replace(/\/+$/, "")}/rest/v1`;
  // Legacy JWT service keys go in both headers; new sb_secret_ keys use apikey
  // only, exactly like the previous Supabase functions in this repo.
  const baseHeaders: Record<string, string> = { apikey: serviceKey };
  if (serviceKey.startsWith("eyJ")) baseHeaders.Authorization = `Bearer ${serviceKey}`;

  async function rest(
    path: string,
    init: {
      method?: string;
      body?: unknown;
      prefer?: string;
      headers?: Record<string, string>;
    } = {},
  ): Promise<Response> {
    const headers: Record<string, string> = {
      ...baseHeaders,
      Accept: "application/json",
      ...(init.headers || {}),
    };
    if (init.body !== undefined) headers["Content-Type"] = "application/json";
    if (init.prefer) headers.Prefer = init.prefer;
    return fetchImpl(`${root}${path}`, {
      method: init.method || "GET",
      headers,
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
    });
  }

  async function readRows<T>(response: Response): Promise<T[]> {
    if (!response.ok) throw new Error(`Store request failed (${response.status})`);
    const parsed = await response.json().catch(() => []);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  }

  return {
    async findPlayerByKey(usernameKey) {
      const response = await rest(
        `/game_hub_players?username_key=eq.${encodeURIComponent(usernameKey)}&select=*&limit=1`,
      );
      const list = await readRows<Record<string, unknown>>(response);
      return list[0] ? mapPlayer(list[0]) : null;
    },

    async findPlayerById(id) {
      const response = await rest(
        `/game_hub_players?id=eq.${encodeURIComponent(id)}&select=*&limit=1`,
      );
      const list = await readRows<Record<string, unknown>>(response);
      return list[0] ? mapPlayer(list[0]) : null;
    },

    async createPlayer({ username, usernameKey, passwordHash, nowIso }) {
      const response = await rest("/game_hub_players?select=*", {
        method: "POST",
        prefer: "return=representation",
        body: {
          username,
          username_key: usernameKey,
          password_hash: passwordHash,
          created_at: nowIso,
          last_seen_at: nowIso,
        },
      });
      if (response.status === 409) return null;
      const list = await readRows<Record<string, unknown>>(response);
      return list[0] ? mapPlayer(list[0]) : null;
    },

    async setLastSeen(playerId, nowIso, staleBeforeIso) {
      const response = await rest(
        `/game_hub_players?id=eq.${encodeURIComponent(playerId)}&last_seen_at=lt.${encodeURIComponent(staleBeforeIso)}`,
        { method: "PATCH", body: { last_seen_at: nowIso }, prefer: "return=minimal" },
      );
      if (!response.ok) throw new Error(`Store request failed (${response.status})`);
    },

    async createSession(tokenHash, playerId, expiresAtIso) {
      const response = await rest("/game_hub_sessions", {
        method: "POST",
        prefer: "return=minimal",
        body: { token_hash: tokenHash, player_id: playerId, expires_at: expiresAtIso },
      });
      if (!response.ok) throw new Error(`Store request failed (${response.status})`);
    },

    async findSession(tokenHash) {
      const response = await rest(
        `/game_hub_sessions?token_hash=eq.${encodeURIComponent(tokenHash)}&select=player_id,expires_at&limit=1`,
      );
      const list = await readRows<{ player_id: string; expires_at: string }>(response);
      if (!list[0]) return null;
      return { playerId: String(list[0].player_id), expiresAt: String(list[0].expires_at) };
    },

    async extendSession(tokenHash, expiresAtIso) {
      const response = await rest(
        `/game_hub_sessions?token_hash=eq.${encodeURIComponent(tokenHash)}`,
        { method: "PATCH", body: { expires_at: expiresAtIso }, prefer: "return=minimal" },
      );
      if (!response.ok) throw new Error(`Store request failed (${response.status})`);
    },

    async deleteSession(tokenHash) {
      const response = await rest(
        `/game_hub_sessions?token_hash=eq.${encodeURIComponent(tokenHash)}`,
        { method: "DELETE", prefer: "return=minimal" },
      );
      if (!response.ok) throw new Error(`Store request failed (${response.status})`);
    },

    async deletePlayer(playerId) {
      const response = await rest(`/game_hub_players?id=eq.${encodeURIComponent(playerId)}`, {
        method: "DELETE",
        prefer: "return=minimal",
      });
      if (!response.ok) throw new Error(`Store request failed (${response.status})`);
    },

    async getSave(playerId, gameId) {
      const response = await rest(
        `/game_hub_saves?player_id=eq.${encodeURIComponent(playerId)}&game_id=eq.${encodeURIComponent(gameId)}&select=data,data_hash,updated_at&limit=1`,
      );
      const list = await readRows<{ data: unknown; data_hash: string; updated_at: string }>(response);
      const row = list[0];
      if (!row || !row.data || typeof row.data !== "object" || Array.isArray(row.data)) return null;
      return {
        data: row.data as Record<string, string>,
        hash: String(row.data_hash),
        updatedAt: String(row.updated_at),
      };
    },

    async putSave(playerId, gameId, data, hash, sizeBytes, nowIso) {
      const response = await rest("/game_hub_saves?on_conflict=player_id,game_id", {
        method: "POST",
        prefer: "resolution=merge-duplicates,return=minimal",
        body: {
          player_id: playerId,
          game_id: gameId,
          data,
          data_hash: hash,
          size_bytes: sizeBytes,
          updated_at: nowIso,
        },
      });
      if (!response.ok) throw new Error(`Store request failed (${response.status})`);
    },

    async checkRateLimit(key, max, windowSeconds) {
      const response = await rest("/rpc/game_hub_check_rate_limit", {
        method: "POST",
        body: { p_key: key, p_max: max, p_window_seconds: windowSeconds },
      });
      if (!response.ok) throw new Error(`Store request failed (${response.status})`);
      const parsed = (await response.json().catch(() => null)) as
        | { allowed?: unknown; resetIn?: unknown }
        | null;
      return {
        allowed: parsed?.allowed !== false,
        resetIn: Number(parsed?.resetIn) > 0 ? Number(parsed?.resetIn) : windowSeconds,
      };
    },

    async purgeInactive(nowIso) {
      const response = await rest("/rpc/game_hub_purge_inactive", {
        method: "POST",
        body: { p_now: nowIso },
      });
      if (!response.ok) throw new Error(`Store request failed (${response.status})`);
      const value = await response.json().catch(() => 0);
      return Number(value) || 0;
    },
  };
}

// ---------------------------------------------------------------------------
// Request handler
// ---------------------------------------------------------------------------

function refererOrigin(value: string): string {
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.origin : "";
  } catch {
    return "";
  }
}

export function allowedCorsOrigin(request: Request, allowedOrigins: Set<string>): string | null {
  const origin = (request.headers.get("origin") || "").trim();
  const referer = (request.headers.get("referer") || "").trim();
  const refOrigin = referer ? refererOrigin(referer) : "";
  if (origin) {
    if (!allowedOrigins.has(origin)) return null;
    if (referer && refOrigin !== origin) return null;
    return origin;
  }
  return refOrigin && allowedOrigins.has(refOrigin) ? refOrigin : null;
}

function routeOf(pathname: string): string {
  const marker = "/polytrack-player";
  const at = pathname.indexOf(marker);
  const suffix = at >= 0 ? pathname.slice(at + marker.length) : pathname;
  return suffix.replace(/\/+$/, "") || "/";
}

export function createAccountHandler(store: PlayerStore, options: AccountHandlerOptions = {}) {
  const allowedOrigins = new Set(options.allowedOrigins || DEFAULT_ALLOWED_ORIGINS);
  const now = options.now || (() => new Date());
  const proxySecret = (options.proxySecret || "").trim();

  return async function handle(request: Request): Promise<Response> {
    const corsOrigin = allowedCorsOrigin(request, allowedOrigins);
    const corsHeaders: Record<string, string> = {
      Vary: "Origin",
      ...(corsOrigin
        ? {
            "Access-Control-Allow-Origin": corsOrigin,
            "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
            "Access-Control-Allow-Headers": "content-type, apikey, authorization",
            "Access-Control-Max-Age": "86400",
          }
        : {}),
    };

    const json = (data: unknown, status = 200, extraHeaders: Record<string, string> = {}) =>
      new Response(JSON.stringify(data), {
        status,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "no-store",
          ...corsHeaders,
          ...extraHeaders,
        },
      });

    const fail = (error: string, status = 400, extra: Record<string, unknown> = {}) =>
      json({ ok: false, error, ...extra }, status);

    // The Cloudflare Worker is the only allowed caller. Without the shared
    // secret, even a request with a valid Origin is refused before any route,
    // rate limit or database work runs.
    if (!proxySecret) {
      return fail("The account service is not set up yet. Try again later.", 503, {
        code: "proxy_not_configured",
      });
    }
    if (!(await secretsMatch((request.headers.get(PROXY_SECRET_HEADER) || "").trim(), proxySecret))) {
      return fail("Accounts are only available through the website.", 403, {
        code: "proxy_required",
      });
    }
    if (!corsOrigin) {
      return fail("Accounts are only available on mathclass.uk.", 403, {
        code: "origin_not_allowed",
      });
    }
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    const nowDate = now();
    const nowMs = nowDate.getTime();
    const nowIso = nowDate.toISOString();
    const route = routeOf(new URL(request.url).pathname);

    async function readBody(maxChars: number): Promise<Record<string, unknown> | null> {
      const text = await request.text();
      if (text.length > maxChars) return null;
      try {
        const parsed = JSON.parse(text);
        return parsed && typeof parsed === "object" && !Array.isArray(parsed)
          ? (parsed as Record<string, unknown>)
          : null;
      } catch {
        return null;
      }
    }

    async function clientKey(): Promise<string> {
      // The Cloudflare Worker copies the real visitor address into x-player-ip
      // and overwrites anything the client sent. Only the Worker can reach this
      // function, so the header cannot be forged.
      const direct = (request.headers.get("x-player-ip") || "").trim();
      const forwarded = (request.headers.get("x-forwarded-for") || "").split(",")[0].trim();
      const ip = direct || forwarded || request.headers.get("cf-connecting-ip") || "unknown";
      return (await sha256Hex(`ip:${ip}`)).slice(0, 32);
    }

    async function purgeQuietly(): Promise<void> {
      try {
        await store.purgeInactive(nowIso);
      } catch (error) {
        console.error("polytrack-player purge failed", error);
      }
    }

    type AuthResult =
      | { ok: true; player: PlayerRecord; tokenHash: string }
      | { ok: false; response: Response };

    async function authenticate(): Promise<AuthResult> {
      const header = (request.headers.get("authorization") || "").trim();
      const match = /^Bearer\s+(.+)$/i.exec(header);
      const token = match ? match[1].trim() : "";
      if (!TOKEN_PATTERN.test(token)) {
        return {
          ok: false,
          response: fail("Sign in to save your progress.", 401, { code: "not_signed_in" }),
        };
      }
      const tokenHash = await sha256Hex(token);
      const session = await store.findSession(tokenHash);
      const expired = !session || !Number.isFinite(Date.parse(session.expiresAt))
        ? true
        : Date.parse(session.expiresAt) <= nowMs;
      if (expired) {
        if (session) {
          try {
            await store.deleteSession(tokenHash);
          } catch {
            // An expired session that cannot be removed still cannot be used.
          }
        }
        return {
          ok: false,
          response: fail("Your sign-in has ended. Sign in again.", 401, {
            code: "session_expired",
          }),
        };
      }
      const player = await store.findPlayerById(session.playerId);
      if (!player) {
        return {
          ok: false,
          response: fail("Your sign-in has ended. Sign in again.", 401, {
            code: "session_expired",
          }),
        };
      }
      // Slide the 35-day session and mark the account active, at most once a
      // day: this keeps database writes low while the inactivity clock stays
      // accurate to within a day.
      if (Date.parse(session.expiresAt) < nowMs + (SESSION_DAYS - 1) * DAY_MS) {
        try {
          await store.extendSession(tokenHash, new Date(nowMs + SESSION_DAYS * DAY_MS).toISOString());
          await store.setLastSeen(player.id, nowIso, nowIso);
        } catch (error) {
          console.error("polytrack-player keepalive failed", error);
        }
      }
      return { ok: true, player, tokenHash };
    }

    try {
      if (route === "/" && request.method === "GET") {
        return json({ ok: true, service: "polytrack-player", games: ACCOUNT_SAVE_GAME_IDS.size });
      }

      if (route === "/signup" && request.method === "POST") {
        const body = await readBody(MAX_AUTH_BODY);
        if (!body) return fail("That request could not be read.", 400);
        const username = typeof body.username === "string" ? body.username.trim() : "";
        const password = typeof body.password === "string" ? body.password : "";
        const usernameError = validateUsername(username);
        if (usernameError) return fail(usernameError, 400, { code: "invalid_username" });
        const passwordError = validatePassword(password, username);
        if (passwordError) return fail(passwordError, 400, { code: "invalid_password" });

        const ipKey = await clientKey();
        const limit = await store.checkRateLimit(
          `signup:${ipKey}`,
          SIGNUP_LIMIT,
          SIGNUP_WINDOW_SECONDS,
        );
        if (!limit.allowed) {
          return fail("Too many new accounts from this connection. Try again later.", 429, {
            code: "rate_limited",
            resetIn: limit.resetIn,
          });
        }
        await purgeQuietly();

        const usernameKey = username.toLowerCase();
        if (await store.findPlayerByKey(usernameKey)) {
          return fail("That username is taken. Try another one.", 409, {
            code: "username_taken",
          });
        }
        const passwordHash = await hashPassword(password);
        const player = await store.createPlayer({ username, usernameKey, passwordHash, nowIso });
        if (!player) {
          return fail("That username is taken. Try another one.", 409, {
            code: "username_taken",
          });
        }
        const token = randomToken();
        await store.createSession(
          await sha256Hex(token),
          player.id,
          new Date(nowMs + SESSION_DAYS * DAY_MS).toISOString(),
        );
        return json({ ok: true, token, username: player.username });
      }

      if (route === "/login" && request.method === "POST") {
        const body = await readBody(MAX_AUTH_BODY);
        if (!body) return fail("That request could not be read.", 400);
        const username = typeof body.username === "string" ? body.username.trim() : "";
        const password = typeof body.password === "string" ? body.password : "";
        if (!username || !password) return fail("Enter your username and password.", 400);

        const usernameKey = username.toLowerCase();
        const ipKey = await clientKey();
        const limit = await store.checkRateLimit(
          `login:${ipKey}:${usernameKey}`,
          LOGIN_LIMIT,
          LOGIN_WINDOW_SECONDS,
        );
        if (!limit.allowed) {
          return fail("Too many tries. Wait a few minutes and try again.", 429, {
            code: "rate_limited",
            resetIn: limit.resetIn,
          });
        }
        await purgeQuietly();

        const player = await store.findPlayerByKey(usernameKey);
        const valid = player
          ? await verifyPassword(password, player.passwordHash)
          : await burnPasswordCheck(password);
        if (!player || !valid) {
          return fail("Wrong username or password.", 401, { code: "invalid_credentials" });
        }
        const token = randomToken();
        await store.createSession(
          await sha256Hex(token),
          player.id,
          new Date(nowMs + SESSION_DAYS * DAY_MS).toISOString(),
        );
        await store.setLastSeen(player.id, nowIso, nowIso);
        return json({ ok: true, token, username: player.username });
      }

      if (route === "/logout" && request.method === "POST") {
        const header = (request.headers.get("authorization") || "").trim();
        const match = /^Bearer\s+(.+)$/i.exec(header);
        const token = match ? match[1].trim() : "";
        if (TOKEN_PATTERN.test(token)) {
          try {
            await store.deleteSession(await sha256Hex(token));
          } catch {
            // Signing out locally still works when the server cannot be reached.
          }
        }
        return json({ ok: true });
      }

      if (route === "/account" && request.method === "DELETE") {
        const auth = await authenticate();
        if (!auth.ok) return auth.response;
        await store.deletePlayer(auth.player.id);
        return json({ ok: true });
      }

      // Daily activity check from the browser: authenticate() slides the
      // 35-day session and marks the account active at most once a day, and
      // keeps a signed-in player alive while the site is visited even if no
      // popular game is opened.
      if (route === "/touch" && request.method === "POST") {
        const auth = await authenticate();
        if (!auth.ok) return auth.response;
        return json({ ok: true, username: auth.player.username });
      }

      const saveMatch = /^\/save\/([^/]+)$/.exec(route);
      if (saveMatch) {
        let gameId = "";
        try {
          gameId = decodeURIComponent(saveMatch[1]);
        } catch {
          return fail("No such game.", 400);
        }
        if (!ACCOUNT_SAVE_GAME_IDS.has(gameId)) {
          return fail("That game does not keep cloud saves.", 404, { code: "game_not_supported" });
        }
        const auth = await authenticate();
        if (!auth.ok) return auth.response;

        if (request.method === "GET") {
          const save = await store.getSave(auth.player.id, gameId);
          return json({
            ok: true,
            save: save ? { data: save.data, updatedAt: save.updatedAt } : null,
          });
        }

        if (request.method === "PUT") {
          const text = await request.text();
          if (text.length > MAX_SAVE_BYTES + 8192) {
            return fail("That save is too large.", 413, { code: "save_too_large" });
          }
          let parsed: unknown;
          try {
            parsed = JSON.parse(text);
          } catch {
            return fail("That save could not be read.", 400, { code: "invalid_save" });
          }
          const payload =
            parsed && typeof parsed === "object" && !Array.isArray(parsed)
              ? (parsed as Record<string, unknown>)
              : null;
          const sanitized = sanitizeSaveData(payload?.data);
          if (!sanitized) {
            return fail("That save could not be saved.", 400, { code: "invalid_save" });
          }
          const hash = await saveHash(sanitized.data);
          const existing = await store.getSave(auth.player.id, gameId);
          if (existing && existing.hash === hash) {
            return json({ ok: true, unchanged: true, updatedAt: existing.updatedAt });
          }
          await store.putSave(
            auth.player.id,
            gameId,
            sanitized.data,
            hash,
            sanitized.sizeBytes,
            nowIso,
          );
          return json({ ok: true, unchanged: false, updatedAt: nowIso });
        }

        return fail("Use GET or PUT for a save.", 405);
      }

      return fail("No such account route.", 404);
    } catch (error) {
      console.error("polytrack-player error", error);
      return fail("The account service is unavailable right now. Try again.", 500);
    }
  };
}

// ---------------------------------------------------------------------------
// Runtime wiring (Deno only; Node tests import the helpers above)
// ---------------------------------------------------------------------------

function runtimeEnv(name: string): string {
  const deno = (globalThis as any).Deno;
  if (deno?.env?.get) return deno.env.get(name) ?? "";
  return (globalThis as any).process?.env?.[name] ?? "";
}

function serviceKeyFromEnv(): string {
  const raw = runtimeEnv("SUPABASE_SECRET_KEYS");
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && typeof parsed.default === "string") {
        return parsed.default;
      }
    } catch {
      // Fall through to the legacy key name.
    }
  }
  return runtimeEnv("SUPABASE_SERVICE_ROLE_KEY");
}

const denoRuntime = (globalThis as any).Deno;
if (denoRuntime?.serve) {
  const baseUrl = (runtimeEnv("SUPABASE_URL") || `https://${runtimeEnv("SUPABASE_PROJECT_ID")}.supabase.co`).replace(/\/+$/, "");
  const serviceKey = serviceKeyFromEnv();
  if (!serviceKey) {
    console.error("polytrack-player: no service key in the function environment");
  }
  const proxySecret = runtimeEnv("PLAYER_PROXY_SECRET").trim();
  if (!proxySecret) {
    console.error("polytrack-player: no PLAYER_PROXY_SECRET in the function environment; every request will be refused");
  }
  const store = createRestStore({ baseUrl, serviceKey });
  denoRuntime.serve(createAccountHandler(store, { proxySecret }));
}
