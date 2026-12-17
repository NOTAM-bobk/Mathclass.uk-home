// Chat messages, names and photos live in Supabase (Postgres + Storage) behind
// the polytrack-chat Edge Function. Presence, views, play counts and bug
// reports stay on the hub Worker, called directly so the app keeps working on
// any domain.
import { normalizeChatTime } from "./chatTime";

const WORKER_ORIGIN = "https://polytrack-hub-api.sawyerbobk563.workers.dev";
const HUB_API = `${WORKER_ORIGIN}/api`;
const PROXY_API = "/api/hub";

// Public project URL and publishable key. They are safe to ship in the browser:
// the chat tables deny anon and authenticated roles, so only the Edge Function
// can read or write them with its server-side secret.
export const CHAT_SUPABASE_ORIGIN = "https://efhwczxmqkhceamczhtx.supabase.co";
const CHAT_FUNCTION_ORIGIN = `${CHAT_SUPABASE_ORIGIN}/functions/v1/polytrack-chat`;
export const CHAT_PUBLISHABLE_KEY = "sb_publishable_6H0sq1hqJzRwnKx5HizxbA_LqSNgyg5";
const CHAT_PROXY_API = "/api/chat";
const WORKER_HOST = new URL(WORKER_ORIGIN).hostname;

const CHAT_IMAGE_PATH = /^\/api\/chat\/images\/([a-zA-Z0-9-]{8,64})$/;
const HUB_CHAT_IMAGE_PATH = /^\/api\/hub\/chat\/images\/([a-zA-Z0-9-]{8,64})$/;
const HUB_IMAGE_PATH = /^\/api\/chat\/images\/([a-zA-Z0-9-]{8,64})$/;

type ChatImageRef = { kind: "chat" | "hub"; id: string };

function chatImageRef(image: unknown): ChatImageRef | null {
  if (typeof image !== "string" || !image) return null;
  let path = image;
  if (/^https?:\/\//i.test(image)) {
    try {
      const url = new URL(image);
      // The old hub Worker keeps its own photo route; a full hub URL must not
      // be mistaken for a new Supabase photo with the same path shape.
      if (url.hostname === WORKER_HOST) {
        const id = url.pathname.match(HUB_IMAGE_PATH)?.[1];
        return id ? { kind: "hub", id } : null;
      }
      path = url.pathname;
    } catch {
      return null;
    }
  }
  const chatId = path.match(CHAT_IMAGE_PATH)?.[1];
  if (chatId) return { kind: "chat", id: chatId };
  const hubId = path.match(HUB_CHAT_IMAGE_PATH)?.[1];
  return hubId ? { kind: "hub", id: hubId } : null;
}

/**
 * Chat photos are served from this origin so a school filter that blocks
 * Supabase or the hub Worker does not turn the chat into broken images. New
 * Supabase photos use /api/chat/images/:id; older hub photos keep
 * /api/hub/chat/images/:id.
 */
export function proxiedChatImageUrl(image: unknown): string | undefined {
  if (typeof image !== "string" || !image) return undefined;
  const ref = chatImageRef(image);
  if (!ref) return /^https?:\/\//i.test(image) ? image : undefined;
  return ref.kind === "chat"
    ? `${CHAT_PROXY_API}/images/${ref.id}`
    : `${PROXY_API}/chat/images/${ref.id}`;
}

/** The backend's own URL for a photo, retried when the site proxy is missing. */
export function directChatImageUrl(image: unknown): string | undefined {
  const ref = chatImageRef(image);
  if (!ref) return undefined;
  return ref.kind === "chat"
    ? `${CHAT_SUPABASE_ORIGIN}/storage/v1/object/public/chat-photos/${ref.id}`
    : `${WORKER_ORIGIN}/api/chat/images/${ref.id}`;
}

// Stored rows can hold a bare path or a full URL; both render through the
// proxy, with the direct URL kept as the fallback in the chat component.
function resolveChatImage(image: unknown): string | undefined {
  if (typeof image !== "string" || !image) return undefined;
  return proxiedChatImageUrl(image) || image;
}

function normalizeMessage(message: any): HubMessage {
  const image = resolveChatImage(message?.image);
  return {
    id: String(message?.id || ""),
    createdAt: normalizeChatTime(message?.createdAt),
    author: String(message?.author || "Guest"),
    text: String(message?.text || ""),
    ...(image ? { image } : {}),
  };
}

/** A static host answers an unknown /api path with its HTML shell. */
function isHtmlResponse(response: Response) {
  return (response.headers.get("content-type") || "").toLowerCase().includes("text/html");
}

let directUnavailable = false;

/**
 * Calls the hub Worker directly so the app works on any domain. The same-origin
 * /api/hub proxy stays as a fallback for networks that block workers.dev or
 * deployments that have not picked up the Worker's any-origin CORS headers.
 */
async function hubRequest(path: string, init: RequestInit = {}): Promise<Response> {
  if (!directUnavailable) {
    try {
      const response = await fetch(`${HUB_API}${path}`, init);
      // A static host can answer an unknown /api path with index.html; only a
      // non-HTML response is a real hub answer.
      if (!isHtmlResponse(response)) return response;
      directUnavailable = true;
    } catch {
      // Retry every later call through the proxy rather than failing each time.
      directUnavailable = true;
    }
  }
  return fetch(`${PROXY_API}${path}`, init);
}

let chatProxyUnavailable = false;

function chatProxyMissing(response: Response) {
  return isHtmlResponse(response) || response.status === 404;
}

/**
 * Calls the Supabase chat backend through this site's /api/chat proxy first,
 * then straight to the Edge Function when the host has no proxy (for example
 * the local static preview). The publishable key rides on the apikey header.
 */
async function chatRequest(path: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers || {});
  if (!headers.has("Accept")) headers.set("Accept", "application/json");
  headers.set("apikey", CHAT_PUBLISHABLE_KEY);
  const requestInit: RequestInit = { cache: "no-store", ...init, headers };
  if (!chatProxyUnavailable) {
    try {
      const response = await fetch(`${CHAT_PROXY_API}${path}`, requestInit);
      if (!chatProxyMissing(response)) return response;
      chatProxyUnavailable = true;
    } catch {
      chatProxyUnavailable = true;
    }
  }
  return fetch(`${CHAT_FUNCTION_ORIGIN}${path}`, requestInit);
}

export interface HubMessage {
  id: string;
  createdAt: string;
  author: string;
  text: string;
  /** Hub path of the photo sent with the message, when there is one. */
  image?: string;
}

export interface GameStats {
  id: string;
  name: string;
  url: string;
  /** All clicks the hub has counted. */
  clicks: number;
  /** Clicks in the last 24 hours, once the hub reports them. */
  recentClicks?: number;
}

export interface MessagePage {
  /** Oldest-to-newest messages in this page. */
  messages: HubMessage[];
  /** True when rows older than nextCursor are still saved. */
  hasMore: boolean;
  /** Opaque cursor for the next older page; empty when hasMore is false. */
  nextCursor: string;
}

// The chat panel's first paint, its poll and the notification feed all read
// the same newest rows, so one shared read serves them: a call inside the
// window reuses the last answer, and two calls at once share one request
// instead of starting a second. A bigger cached read already holds every row
// a smaller one needs. Older history pages skip the cache and go straight to
// the backend with their cursor.
const MESSAGE_CACHE_TTL_MS = 20_000;
let messageCache: { at: number; limit: number; promise: Promise<MessagePage> } | null = null;

/** Drops the cached log so the next read is fresh (after sending a message). */
export function invalidateMessages(): void {
  messageCache = null;
}

function parseMessagePage(data: any): MessagePage {
  return {
    messages: Array.isArray(data?.messages) ? data.messages.map(normalizeMessage) : [],
    hasMore: data?.hasMore === true,
    nextCursor: typeof data?.nextCursor === "string" ? data.nextCursor : "",
  };
}

async function requestMessagePage(limit: number, before: string): Promise<MessagePage> {
  const params = new URLSearchParams({ limit: String(limit) });
  if (before) params.set("before", before);
  const response = await chatRequest(`/messages?${params.toString()}`);
  if (!response.ok) throw new Error("Message service unavailable");
  const data = await response.json();
  return parseMessagePage(data);
}

/**
 * Loads one page of chat messages. Without a cursor it reads the newest page;
 * with nextCursor from the previous page it reads the older messages before it.
 */
export async function loadMessagePage(limit = 50, before = ""): Promise<MessagePage> {
  const safeLimit = Math.min(Math.max(Math.trunc(limit), 1), 100);
  const cursor = typeof before === "string" ? before : "";
  if (cursor) return requestMessagePage(safeLimit, cursor);

  const now = Date.now();
  if (
    messageCache &&
    now - messageCache.at < MESSAGE_CACHE_TTL_MS &&
    messageCache.limit >= safeLimit
  ) {
    return messageCache.promise;
  }
  const promise = requestMessagePage(safeLimit, "");
  messageCache = { at: now, limit: safeLimit, promise };
  // A failed read is not cached, so the next caller retries.
  promise.catch(() => {
    if (messageCache?.promise === promise) messageCache = null;
  });
  return promise;
}

export async function loadMessages(limit = 50): Promise<HubMessage[]> {
  return (await loadMessagePage(limit)).messages;
}

const CHAT_OWNER_KEY = "polytrack_chat_owner";

/**
 * A random token that proves this browser owns its chat name. It never leaves
 * the hub's name check and is kept for good, so the name stays this browser's.
 */
export function chatOwnerToken(): string {
  try {
    const saved = localStorage.getItem(CHAT_OWNER_KEY);
    if (saved && /^[a-zA-Z0-9-]{16,128}$/.test(saved)) return saved;
    const token =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? `${crypto.randomUUID()}-${crypto.randomUUID()}`
        : Array.from({ length: 48 }, () => Math.floor(Math.random() * 36).toString(36)).join("");
    localStorage.setItem(CHAT_OWNER_KEY, token);
    return token;
  } catch {
    return "";
  }
}

/** Compares names the way the hub does: capitals and extra spaces don't count. */
export function sameChatName(a: string, b: string): boolean {
  const key = (v: string) => v.normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
  return key(a) === key(b);
}

export type ClaimResult = { ok: true; checked: boolean } | { ok: false; taken: boolean; error: string };

/**
 * Asks the hub for a chat name. Names are first come, first served: once a
 * name belongs to someone, nobody else can switch to it.
 */
export async function claimChatName(name: string): Promise<ClaimResult> {
  let response: Response;
  try {
    response = await chatRequest(`/username`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, owner: chatOwnerToken() }),
    });
  } catch {
    return { ok: false, taken: false, error: "Couldn't check that name. Try again." };
  }
  // A hub that predates name claiming has no such route; the message check and
  // the names already in the chat still apply there.
  if (response.status === 404 || response.status === 405) return { ok: true, checked: false };
  const data = await response.json().catch(() => ({}));
  if (response.ok) return { ok: true, checked: true };
  return {
    ok: false,
    taken: response.status === 409,
    error: data.error || (response.status === 409 ? "That name is already taken. Pick a new one." : "Couldn't check that name. Try again."),
  };
}

export interface BugReportPayload {
  title: string;
  description: string;
  gameUrl: string;
  pageUrl: string;
  browserInfo: string;
}

/** Posts a bug report; the modal handles validation and rate-limit responses. */
export async function submitBugReport(payload: BugReportPayload): Promise<Response> {
  return hubRequest(`/bugs`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload),
  });
}

/** A send failure the composer can tell apart, such as a moderation block. */
export class ChatSendError extends Error {
  readonly code: string;
  readonly status: number;
  readonly moderated: boolean;

  constructor(message: string, options: { code?: string; status?: number; moderated?: boolean } = {}) {
    super(message);
    this.name = "ChatSendError";
    this.code = options.code || "";
    this.status = options.status || 0;
    this.moderated = options.moderated === true;
  }
}

export async function sendMessage(author: string, text: string, image?: string): Promise<HubMessage> {
  const owner = chatOwnerToken();
  const response = await chatRequest(`/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(image ? { author, text, image, owner } : { author, text, owner }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.message) {
    const code = typeof data.code === "string" ? data.code : "";
    const moderationUnavailable = response.status === 503 || code === "moderation_unavailable";
    throw new ChatSendError(
      moderationUnavailable ? "Unable to send messages." : data.error || "Message could not be sent",
      {
        code,
        status: response.status,
        moderated: data.moderated === true || data.code === "message_blocked",
      }
    );
  }
  // The log just grew, so the next read must not reuse the older copy.
  invalidateMessages();
  return normalizeMessage(data.message);
}

/**
 * Uploads a chat photo to Supabase Storage through the chat backend and
 * returns the path to send with the message.
 */
export async function uploadChatImage(file: Blob): Promise<string> {
  const response = await chatRequest(`/upload`, {
    method: "POST",
    headers: { "Content-Type": file.type || "image/jpeg" },
    body: file,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.path) throw new Error(data.error || "That photo could not be uploaded");
  return data.path as string;
}

export async function recordPageView(): Promise<number> {
  const response = await hubRequest(`/views`, { method: "POST", headers: { Accept: "application/json" } });
  if (!response.ok) throw new Error("View counter unavailable");
  const data = await response.json();
  return Number(data.total || 0);
}

/**
 * Reads the total page views without counting this load as another visit, so
 * an open tab can follow the number every minute without inflating it.
 */
export async function loadPageViews(): Promise<number> {
  const response = await hubRequest(`/views`, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  if (!response.ok) throw new Error("View counter unavailable");
  const data = await response.json();
  return Number(data.total || 0);
}

/**
 * Posts this tab's heartbeat and returns how many people are on the site now.
 * The hub counts every session that pinged inside its presence window, and it
 * reports that window so the browser can beat at a rate that fits it.
 */
export async function reportPresence(
  sessionId: string
): Promise<{ online: number; windowSeconds: number }> {
  const response = await hubRequest(`/presence`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ id: sessionId }),
    cache: "no-store",
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error("Online counter unavailable");
  return {
    online: Number(data.online || 0),
    windowSeconds: Number(data.windowSeconds || 0),
  };
}

// Click counts change slowly and two places ask for them (catalog mount and a
// closed game), so one read every five minutes serves both and the page asks
// the Worker for fewer numbers.
const GAME_STATS_TTL_MS = 300_000;
let gameStatsCache: { at: number; promise: Promise<GameStats[]> } | null = null;

/** Drops the cached counts so the next read is fresh (after a click). */
export function invalidateGameStats(): void {
  gameStatsCache = null;
}

export async function loadGameStats(): Promise<GameStats[]> {
  const now = Date.now();
  if (gameStatsCache && now - gameStatsCache.at < GAME_STATS_TTL_MS) {
    return gameStatsCache.promise;
  }
  const promise = (async () => {
    const response = await hubRequest(`/games/stats`, { headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error("Game stats unavailable");
    const data = await response.json();
    return Array.isArray(data.games) ? data.games : [];
  })();
  gameStatsCache = { at: now, promise };
  // A failed read is not cached, so the next caller retries.
  promise.catch(() => {
    if (gameStatsCache?.promise === promise) gameStatsCache = null;
  });
  return promise;
}

export async function recordGameClick(game: { id: string; name: string; url: string }): Promise<GameStats | null> {
  const response = await hubRequest(`/games/click`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(game),
  });
  if (!response.ok) throw new Error("Game click could not be recorded");
  const data = await response.json();
  // The count just changed, so the next stats read must not reuse the old list.
  invalidateGameStats();
  return data.game || null;
}


