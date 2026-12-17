// Supabase Edge Function: polytrack-chat
//
// Chat backend for Math Class. Messages, claimed names, photos and rate limits
// live in Postgres and Storage, with no expiry. The browser only carries the
// publishable key; this function uses the project's secret key from the Edge
// Function environment to reach the locked-down chat tables.
//
// Every outgoing message is checked by Gemini before it is stored. The Gemini
// key stays in this function's environment; the browser never sees it.

import {
  CHAT_ORIGIN,
  CHAT_ORIGIN_ERROR,
  isAllowedChatSource,
} from "./access.ts";
import {
  moderateMessage,
  NAUGHTY_MESSAGE,
  resolveModerationKey,
  type ModerationImage,
} from "./moderation.ts";
import { prepareModerationMedia } from "./imageModeration.ts";
import { serverBlockedWordReason } from "./blockedWords.ts";
import {
  hasModerationBypassCode,
  stripModerationBypassCode,
} from "./moderationBypass.ts";
import { isBlockedAdminName } from "./adminName.ts";

const FUNCTION_SLUG = "polytrack-chat";
const MESSAGE_MAX_LENGTH = 280;
const MESSAGE_PAGE_MAX = 100;
const IMAGE_BUCKET = "chat-photos";
const IMAGE_MAX_BYTES = 500 * 1024;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const IMAGE_PATH = /^\/(?:api\/)?chat\/images\/([a-zA-Z0-9-]{8,64})$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const CURSOR_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|[+-]\d{2}:\d{2})$/;
const OWNER_TOKEN = /^[a-zA-Z0-9-]{16,128}$/;

const CORS_HEADERS: Record<string, string> = {
  "access-control-allow-origin": CHAT_ORIGIN,
  "access-control-allow-methods": "GET, POST, OPTIONS",
  "access-control-allow-headers": "content-type, apikey, authorization, x-client-info",
  "access-control-max-age": "86400",
  vary: "Origin",
};

const JSON_HEADERS: Record<string, string> = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
};

function env(name: string): string {
  return Deno.env.get(name) ?? "";
}

// The Cloudflare Worker holds GEMINI_API_KEY in its environment and sends it
// on message sends only. Direct requests without that key fail closed inside
// moderateMessage, so no message is stored unless the AI check succeeds.
function geminiApiKey(request: Request): string {
  return resolveModerationKey(request.headers.get("x-chat-gemini-key"), env("GEMINI_API_KEY"));
}

function projectUrl(): string {
  return (env("CHAT_SUPABASE_URL") || env("SUPABASE_URL")).replace(/\/+$/, "");
}

function keyFromJson(raw: string): string {
  if (!raw) return "";
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && typeof parsed.default === "string") {
      return parsed.default;
    }
  } catch {
    // Fall through to the legacy key below.
  }
  return "";
}

function serviceKey(): string {
  return (
    env("CHAT_SERVICE_KEY") ||
    keyFromJson(env("SUPABASE_SECRET_KEYS")) ||
    env("SUPABASE_SERVICE_ROLE_KEY")
  );
}

function apiKeyHeaders(key: string, extra: Record<string, string> = {}): Record<string, string> {
  const headers: Record<string, string> = { ...extra, apikey: key };
  // Legacy JWT keys and new sb_secret_ keys use the gateway differently. New
  // keys must stay on apikey only; JWT keys also need the Authorization header.
  if (key.startsWith("eyJ")) headers.authorization = `Bearer ${key}`;
  return headers;
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...JSON_HEADERS, ...CORS_HEADERS },
  });
}

function fail(error: string, status = 400, extra: Record<string, unknown> = {}): Response {
  return json({ ok: false, error, ...extra }, status);
}

function originForbidden(): Response {
  return new Response(
    JSON.stringify({ ok: false, error: CHAT_ORIGIN_ERROR, code: "origin_not_allowed" }),
    {
      status: 403,
      headers: { ...JSON_HEADERS, vary: "Origin" },
    }
  );
}

async function readJson(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const body = await request.json();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

function clean(value: unknown, max: number, fallback = ""): string {
  return String(value == null ? "" : value).trim().slice(0, max) || fallback;
}

function ownerToken(value: unknown): string {
  const token = clean(value, 128);
  return OWNER_TOKEN.test(token) ? token : "";
}

function usernameKey(name: string): string {
  return String(name || "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return (
    request.headers.get("cf-connecting-ip") ||
    (forwarded ? forwarded.split(",")[0].trim() : "") ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

async function rest(path: string, init: RequestInit = {}): Promise<Response> {
  const base = projectUrl();
  const key = serviceKey();
  if (!base || !key) throw new Error("Supabase service configuration is missing");
  const headers = apiKeyHeaders(key, (init.headers as Record<string, string>) || {});
  return fetch(`${base}/rest/v1/${path}`, { ...init, headers });
}

async function storage(path: string, init: RequestInit = {}): Promise<Response> {
  const base = projectUrl();
  const key = serviceKey();
  if (!base || !key) throw new Error("Supabase service configuration is missing");
  const headers = apiKeyHeaders(key, (init.headers as Record<string, string>) || {});
  return fetch(`${base}/storage/v1/${path}`, { ...init, headers });
}

async function rateLimit(key: string, max: number, windowSeconds: number) {
  const response = await rest("rpc/chat_check_rate_limit", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ p_key: key, p_max: max, p_window_seconds: windowSeconds }),
  });
  if (!response.ok) throw new Error(`rate limit failed with ${response.status}`);
  const data = await response.json();
  return {
    allowed: data?.allowed !== false,
    resetIn: Math.max(1, Number(data?.resetIn) || windowSeconds),
  };
}

// Names are first come, first served. A name belongs to the browser token that
// claimed it first, whatever the capitals or spacing.
async function claimName(name: string, owner: string): Promise<"owned" | "taken" | "free"> {
  const key = usernameKey(name);
  if (!key) return "taken";
  const lookup = `chat_usernames?select=owner_hash&name_key=eq.${encodeURIComponent(key)}&limit=1`;

  if (!owner) {
    const response = await rest(lookup);
    if (!response.ok) throw new Error(`name lookup failed with ${response.status}`);
    const rows = await response.json();
    return Array.isArray(rows) && rows.length > 0 ? "taken" : "free";
  }

  const ownerHash = await sha256Hex("chat-owner:" + owner);
  const insert = await rest("chat_usernames", {
    method: "POST",
    headers: { "content-type": "application/json", prefer: "return=minimal" },
    body: JSON.stringify({ name_key: key, name, owner_hash: ownerHash }),
  });
  if (insert.ok) return "owned";
  if (insert.status !== 409) throw new Error(`name insert failed with ${insert.status}`);

  const response = await rest(lookup);
  if (!response.ok) throw new Error(`name lookup failed with ${response.status}`);
  const rows = await response.json();
  return Array.isArray(rows) && rows[0]?.owner_hash === ownerHash ? "owned" : "taken";
}

const ADMIN_NAME_ERROR = "That name is not allowed.";

// A browser owner is unlocked for the admin name once it has sent a message
// with the /0311/ code. The owner token never reaches the database; only its
// SHA-256 hash is stored.
async function ownerUnlockedAdmin(ownerHash: string): Promise<boolean> {
  if (!ownerHash) return false;
  const response = await rest(
    `chat_bypass_unlocks?select=owner_hash&owner_hash=eq.${encodeURIComponent(ownerHash)}&limit=1`
  );
  if (!response.ok) throw new Error(`bypass unlock lookup failed with ${response.status}`);
  const rows = await response.json();
  return Array.isArray(rows) && rows.length > 0;
}

async function recordBypassUnlock(ownerHash: string, ipHash: string): Promise<void> {
  if (!ownerHash) return;
  const response = await rest("chat_bypass_unlocks", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      prefer: "resolution=ignore-duplicates,return=minimal",
    },
    body: JSON.stringify({ owner_hash: ownerHash, ip_hash: ipHash }),
  });
  if (!response.ok) throw new Error(`bypass unlock save failed with ${response.status}`);
}

async function claimUsername(request: Request): Promise<Response> {
  const ipHash = await sha256Hex(clientIp(request));
  const limit = await rateLimit(`chat_name:${ipHash}`, 12, 600);
  if (!limit.allowed) {
    return fail("Too many name changes. Try again in a few minutes.", 429, { resetIn: limit.resetIn });
  }
  const body = await readJson(request);
  const name = clean(body?.name, 24);
  const owner = ownerToken(body?.owner);
  if (!name) return fail("Pick a name first.", 422);
  if (!owner) return fail("Missing owner token.", 422);
  if (isBlockedAdminName(name)) {
    const ownerHash = await sha256Hex("chat-owner:" + owner);
    if (!(await ownerUnlockedAdmin(ownerHash))) {
      return fail(ADMIN_NAME_ERROR, 422, { code: "name_blocked" });
    }
  }
  if ((await claimName(name, owner)) !== "owned") {
    return fail("That name is already taken. Pick a new one.", 409, { code: "name_taken" });
  }
  return json({ ok: true, name });
}

function rowToMessage(row: Record<string, unknown>) {
  const message: Record<string, unknown> = {
    id: row.id,
    createdAt: row.created_at,
    author: row.author,
    text: row.text,
  };
  const image = typeof row.image_url === "string" ? row.image_url : "";
  if (image) message.image = image;
  return message;
}

// A cursor is the oldest row already seen: its timestamp and id, packed into
// URL-safe base64. The database function compares both parts so messages with
// the same timestamp are never skipped or shown twice.
function encodeCursor(createdAt: unknown, id: unknown): string {
  return btoa(`${String(createdAt || "")}|${String(id || "")}`)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function decodeCursor(value: string): { t: string; i: string } | null {
  if (!value || value.length > 200 || !/^[A-Za-z0-9_-]+$/.test(value)) return null;
  if (value.length % 4 === 1) return null;
  try {
    const pad = value.length % 4 === 2 ? "==" : value.length % 4 === 3 ? "=" : "";
    const raw = atob(value.replace(/-/g, "+").replace(/_/g, "/") + pad);
    const split = raw.indexOf("|");
    if (split < 1) return null;
    const time = raw.slice(0, split);
    const id = raw.slice(split + 1);
    if (!CURSOR_TIME.test(time) || !UUID.test(id) || !Number.isFinite(Date.parse(time))) return null;
    return { t: time, i: id };
  } catch {
    return null;
  }
}

async function listMessages(url: URL): Promise<Response> {
  const requested = Number(url.searchParams.get("limit") || 30);
  const limit = Math.min(Math.max(Number.isFinite(requested) ? Math.trunc(requested) : 30, 1), MESSAGE_PAGE_MAX);
  const rawBefore = clean(url.searchParams.get("before"), 200);
  const cursor = rawBefore ? decodeCursor(rawBefore) : null;
  if (rawBefore && !cursor) return fail("Invalid message cursor.", 400);

  const response = await rest("rpc/chat_messages_before", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      p_limit: limit + 1,
      p_before_at: cursor?.t ?? null,
      p_before_id: cursor?.i ?? null,
    }),
  });
  if (!response.ok) throw new Error(`message list failed with ${response.status}`);
  const rows = await response.json();
  const descending = (Array.isArray(rows) ? rows : []).slice(0, limit);
  const hasMore = Array.isArray(rows) && rows.length > limit;
  const oldest = descending[descending.length - 1];
  const nextCursor = hasMore && oldest ? encodeCursor(oldest.created_at, oldest.id) : "";
  const messages = [...descending].reverse().map(rowToMessage);
  return json({ ok: true, messages, hasMore, nextCursor });
}

// A message may only point at a photo this chat stored, so nobody can paste an
// off-site picture or another service's URL into the chat.
async function resolveChatImage(value: unknown): Promise<string> {
  const raw = clean(value, 300);
  if (!raw) return "";
  let pathname = raw;
  if (/^https?:\/\//i.test(raw)) {
    try {
      pathname = new URL(raw).pathname;
    } catch {
      return "";
    }
  }
  const match = pathname.match(IMAGE_PATH);
  if (!match) return "";
  const id = match[1];
  const response = await rest(
    `chat_images?select=id&id=eq.${encodeURIComponent(id)}&limit=1`
  );
  if (!response.ok) throw new Error(`image lookup failed with ${response.status}`);
  const rows = await response.json();
  return Array.isArray(rows) && rows.length > 0 ? `/api/chat/images/${rows[0].id}` : "";
}

function bytesToBase64(bytes: Uint8Array): string {
  const chunkSize = 0x8000;
  let binary = "";
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
  }
  return btoa(binary);
}

// Reads the stored photo so Gemini can inspect the whole message, caption and
// image together, before the message row is written.
async function loadStoredChatImage(path: string): Promise<ModerationImage | null> {
  const match = path.match(/^\/api\/chat\/images\/([a-zA-Z0-9-]{8,64})$/);
  if (!match) return null;
  const response = await storage(`object/${IMAGE_BUCKET}/${encodeURIComponent(match[1])}`);
  if (!response.ok) throw new Error(`photo read failed with ${response.status}`);
  const mimeType = (response.headers.get("content-type") || "")
    .split(";")[0]
    .trim()
    .toLowerCase();
  if (!IMAGE_TYPES.includes(mimeType)) throw new Error("stored photo has an unsupported type");
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (bytes.byteLength === 0 || bytes.byteLength > IMAGE_MAX_BYTES) {
    throw new Error("stored photo has an invalid size");
  }
  return { mimeType, dataBase64: bytesToBase64(bytes) };
}

async function postMessage(request: Request): Promise<Response> {
  const ipHash = await sha256Hex(clientIp(request));
  const limit = await rateLimit(`message:${ipHash}`, 20, 60);
  if (!limit.allowed) {
    return fail(
      `Slow down a little. Try sending again in ${Math.max(1, Math.ceil(limit.resetIn))}s.`,
      429,
      { resetIn: limit.resetIn }
    );
  }

  const body = await readJson(request);
  const rawText = clean(body?.text, MESSAGE_MAX_LENGTH);
  // The /0311/ code turns moderation off for this message and is hidden: it
  // is removed before the row is stored, so readers never see it.
  const bypassModeration = hasModerationBypassCode(rawText);
  const text = bypassModeration ? stripModerationBypassCode(rawText) : rawText;
  const author = clean(body?.author, 32, "Guest");
  const image = await resolveChatImage(body?.image);
  if (!text && !image) return fail("Write a message or add a photo first.", 422);

  if (!bypassModeration) {
    // The blocked word list is enforced here too, so a caller cannot skip the
    // browser check and store a listed word.
    const wordCheck = await serverBlockedWordReason({ text, author });
    if (wordCheck === "unavailable") {
      console.error(
        JSON.stringify({
          level: "error",
          service: FUNCTION_SLUG,
          moderation: "unavailable",
          failure: "blocked_list_unavailable",
        })
      );
      return fail("Unable to send messages.", 503, {
        code: "moderation_unavailable",
      });
    }
    if (wordCheck === "blocked") {
      console.warn(
        JSON.stringify({
          level: "warn",
          service: FUNCTION_SLUG,
          moderation: "blocked",
          reason: "blocked_word",
        })
      );
      return fail(NAUGHTY_MESSAGE, 422, { code: "message_blocked", moderated: true });
    }

    const attachment = image ? await loadStoredChatImage(image) : null;
    // Gemini cannot read GIF files, so an animated GIF is decoded into PNG
    // frames here and the AI looks at the frames across the whole animation.
    const media = attachment ? await prepareModerationMedia(attachment) : null;
    if (attachment && !media) {
      console.error(
        JSON.stringify({
          level: "error",
          service: FUNCTION_SLUG,
          moderation: "unavailable",
          failure: "unreadable_media",
        })
      );
      return fail("Unable to send messages.", 503, {
        code: "moderation_unavailable",
      });
    }
    const verdict = await moderateMessage({
      text,
      author,
      image: media?.image ?? null,
      frames: media?.frames ?? null,
      gif: media?.gif ?? null,
      apiKey: geminiApiKey(request),
      model: env("GEMINI_MODERATION_MODEL"),
    });
    if (!verdict.allowed) {
      if (verdict.blocked) {
        console.warn(
          JSON.stringify({
            level: "warn",
            service: FUNCTION_SLUG,
            moderation: "blocked",
            reason: verdict.reason,
          })
        );
        return fail(NAUGHTY_MESSAGE, 422, { code: "message_blocked", moderated: true });
      }
      console.error(
        JSON.stringify({
          level: "error",
          service: FUNCTION_SLUG,
          moderation: "unavailable",
          failure: verdict.failure,
        })
      );
      return fail("Unable to send messages.", 503, {
        code: "moderation_unavailable",
      });
    }
  }

  const owner = ownerToken(body?.owner);
  const ownerHash = owner ? await sha256Hex("chat-owner:" + owner) : "";
  // The admin names stay blocked until this browser sends a message with the
  // /0311/ code. A message with the code may also claim the name right away.
  const adminNameAllowed =
    bypassModeration || (ownerHash ? await ownerUnlockedAdmin(ownerHash) : false);
  if (isBlockedAdminName(author) && !adminNameAllowed) {
    return fail(ADMIN_NAME_ERROR, 422, { code: "name_blocked" });
  }
  if ((await claimName(author, owner)) === "taken") {
    return fail("That name is already taken. Pick a new one.", 409, { code: "name_taken" });
  }

  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  const insert = await rest("chat_messages", {
    method: "POST",
    headers: { "content-type": "application/json", prefer: "return=representation" },
    body: JSON.stringify({
      id,
      created_at: createdAt,
      author,
      text,
      ip_hash: ipHash,
      image_url: image,
    }),
  });
  if (!insert.ok) throw new Error(`message insert failed with ${insert.status}`);
  // A saved message with the code unlocks the admin name for this browser.
  if (bypassModeration && ownerHash) {
    try {
      await recordBypassUnlock(ownerHash, ipHash);
    } catch (error) {
      console.error(
        JSON.stringify({
          level: "error",
          service: FUNCTION_SLUG,
          failure: "bypass_unlock_save",
          message: error instanceof Error ? error.message : String(error),
        })
      );
    }
  }
  const rows = await insert.json();
  return json({ ok: true, message: rowToMessage(rows[0]) }, 201);
}

async function uploadImage(request: Request): Promise<Response> {
  const ipHash = await sha256Hex(clientIp(request));
  const limit = await rateLimit(`chat_image:${ipHash}`, 6, 600);
  if (!limit.allowed) {
    return fail(
      `Too many photos. Try again in ${Math.ceil(limit.resetIn / 60)} minute(s).`,
      429,
      { resetIn: limit.resetIn }
    );
  }

  const type = (request.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
  if (!IMAGE_TYPES.includes(type)) {
    return fail("Only JPG, PNG, WebP or GIF photos can be sent.", 415);
  }
  const bytes = new Uint8Array(await request.arrayBuffer());
  if (bytes.byteLength === 0) return fail("That photo is empty.", 422);
  if (bytes.byteLength > IMAGE_MAX_BYTES) {
    return fail("That photo is too large — keep it under 500 KB.", 413);
  }

  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  const uploaded = await storage(`object/${IMAGE_BUCKET}/${id}`, {
    method: "POST",
    headers: {
      "content-type": type,
      "cache-control": "public, max-age=31536000, immutable",
      "x-upsert": "false",
    },
    body: bytes,
  });
  if (!uploaded.ok) throw new Error(`photo upload failed with ${uploaded.status}`);

  const inserted = await rest("chat_images", {
    method: "POST",
    headers: { "content-type": "application/json", prefer: "return=minimal" },
    body: JSON.stringify({
      id,
      content_type: type,
      size: bytes.byteLength,
      created_at: createdAt,
      ip_hash: ipHash,
    }),
  });
  if (!inserted.ok) {
    await storage(`object/${IMAGE_BUCKET}/${id}`, { method: "DELETE" }).catch(() => undefined);
    throw new Error(`photo record failed with ${inserted.status}`);
  }

  return json({ ok: true, id, path: `/api/chat/images/${id}` }, 201);
}

function routePath(url: URL): string {
  const path = url.pathname;
  for (const prefix of [`/functions/v1/${FUNCTION_SLUG}`, `/${FUNCTION_SLUG}`]) {
    if (path === prefix) return "/";
    if (path.startsWith(`${prefix}/`)) return path.slice(prefix.length);
  }
  return path;
}

Deno.serve(async (request: Request) => {
  if (!isAllowedChatSource(request.headers.get("origin"), request.headers.get("referer"))) {
    return originForbidden();
  }
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  let path = "/";
  try {
    const url = new URL(request.url);
    path = routePath(url).replace(/\/+$/, "") || "/";

    if (request.method === "GET" && (path === "/" || path === "/health")) {
      return json({ ok: true, service: FUNCTION_SLUG, storage: true });
    }
    if (path === "/messages") {
      if (request.method === "GET") return await listMessages(url);
      if (request.method === "POST") return await postMessage(request);
      return fail("Method not allowed.", 405);
    }
    if (path === "/username") {
      if (request.method !== "POST") return fail("Use POST to pick a chat name.", 405);
      return await claimUsername(request);
    }
    if (path === "/upload") {
      if (request.method !== "POST") return fail("Use POST to upload a chat photo.", 405);
      return await uploadImage(request);
    }
    return fail("No such endpoint.", 404);
  } catch (error) {
    console.error(
      JSON.stringify({
        level: "error",
        service: FUNCTION_SLUG,
        path,
        message: error instanceof Error ? error.message : String(error),
      })
    );
    return fail("The chat service is unavailable right now.", 500);
  }
});
