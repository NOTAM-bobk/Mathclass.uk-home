// Optional player accounts: a username and password that save progress in the
// 50 popular games on the server and put it back on any device.
//
// The account service is the Supabase Edge Function "polytrack-player", called
// through this site's /api/account proxy first so a school network that blocks
// supabase.co still signs in. The publishable key is public by design; the
// service key stays in Supabase's own function environment.
//
// Requests are kept low on purpose: a save is read once when a popular game
// opens, and written only when the game's stored keys changed since the last
// read or write. The edge function answers 401 when a session ends, and this
// module then forgets the session so the menu goes back to Guest.

export const ACCOUNT_CHANGE_EVENT = "polytrack-account-change";
export const ACCOUNT_STORAGE_KEY = "polytrack_player_account";
export const ACCOUNT_API_PREFIX = "/api/account";
export const ACCOUNT_SUPABASE_ORIGIN = "https://lcqqynkfmzkbrzipmxxn.supabase.co";
export const ACCOUNT_FUNCTION_ORIGIN = `${ACCOUNT_SUPABASE_ORIGIN}/functions/v1/polytrack-player`;
// Public project key. The account tables deny anon and authenticated roles, so
// only the Edge Function can read or write them with its server-side secret.
export const ACCOUNT_PUBLISHABLE_KEY = "sb_publishable_x9RUnGLEDiAKGQ-s94IgNQ_M8EXC58u";

const USERNAME_PATTERN = /^[A-Za-z0-9_]{3,20}$/;
const PASSWORD_MIN = 8;
const PASSWORD_MAX = 128;
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;
const HUB_KEY_PREFIXES = ["polytrack_", "math_class_"];

export interface AccountSession {
  username: string;
  token: string;
}

export interface CloudSave {
  data: Record<string, string>;
  updatedAt: string;
}

export class AccountError extends Error {
  readonly code: string;
  readonly status: number;
  readonly resetIn: number;

  constructor(message: string, options: { code?: string; status?: number; resetIn?: number } = {}) {
    super(message);
    this.name = "AccountError";
    this.code = options.code || "";
    this.status = options.status || 0;
    this.resetIn = options.resetIn || 0;
  }
}

// ---------------------------------------------------------------------------
// Validation (same rules and wording as the edge function)
// ---------------------------------------------------------------------------

export function validateUsername(username: string): string {
  const value = username.trim();
  if (!value) return "Enter a username.";
  if (!USERNAME_PATTERN.test(value)) {
    return "Use 3 to 20 letters, numbers or underscores for the username.";
  }
  return "";
}

export function validatePassword(password: string, username = ""): string {
  if (!password) return "Enter a password.";
  if (password.length < PASSWORD_MIN) return "Use at least 8 characters for the password.";
  if (password.length > PASSWORD_MAX) return "Use 128 characters or fewer for the password.";
  if (username && password.toLowerCase() === username.trim().toLowerCase()) {
    return "Choose a password that is not your username.";
  }
  return "";
}

// ---------------------------------------------------------------------------
// Local session
// ---------------------------------------------------------------------------

function notifyAccountChange(): void {
  if (typeof window === "undefined") return;
  try {
    window.dispatchEvent(new Event(ACCOUNT_CHANGE_EVENT));
  } catch {
    // A browser without events only misses the live menu update.
  }
}

/** The signed-in account kept in this browser, or null for a guest. */
export function loadAccount(): AccountSession | null {
  try {
    const raw = localStorage.getItem(ACCOUNT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed.username !== "string" ||
      typeof parsed.token !== "string" ||
      !TOKEN_PATTERN.test(parsed.token) ||
      !parsed.username
    ) {
      return null;
    }
    return { username: parsed.username, token: parsed.token };
  } catch {
    return null;
  }
}

function writeAccount(account: AccountSession | null): void {
  try {
    if (account) localStorage.setItem(ACCOUNT_STORAGE_KEY, JSON.stringify(account));
    else localStorage.removeItem(ACCOUNT_STORAGE_KEY);
  } catch {
    // Private mode can refuse storage; the menu still changes for this page.
  }
  if (account) clearSyncedFingerprints();
  notifyAccountChange();
}

/** Drops the stored session only when it is still the one that failed. */
function forgetAccount(token: string): void {
  const current = loadAccount();
  if (current?.token === token) writeAccount(null);
}

/** Listens for sign-in, sign-out and expired sessions. Returns an unsubscribe. */
export function subscribeAccount(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(ACCOUNT_CHANGE_EVENT, listener);
  return () => window.removeEventListener(ACCOUNT_CHANGE_EVENT, listener);
}

// ---------------------------------------------------------------------------
// Requests
// ---------------------------------------------------------------------------

function isHtmlResponse(response: Response): boolean {
  return (response.headers.get("content-type") || "").toLowerCase().includes("text/html");
}

let proxyUnavailable = false;

async function proxyMissing(response: Response): Promise<boolean> {
  if (isHtmlResponse(response)) return true;
  if (response.status !== 404) return false;
  try {
    const data = await response.clone().json();
    return data?.error === "Not found";
  } catch {
    return true;
  }
}

async function accountRequest(path: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers || {});
  if (!headers.has("Accept")) headers.set("Accept", "application/json");
  headers.set("apikey", ACCOUNT_PUBLISHABLE_KEY);
  const requestInit: RequestInit = { cache: "no-store", ...init, headers };
  if (!proxyUnavailable) {
    try {
      const response = await fetch(`${ACCOUNT_API_PREFIX}${path}`, requestInit);
      if (!(await proxyMissing(response))) return response;
      proxyUnavailable = true;
    } catch {
      proxyUnavailable = true;
    }
  }
  return fetch(`${ACCOUNT_FUNCTION_ORIGIN}${path}`, requestInit);
}

async function safeRequest(path: string, init: RequestInit = {}): Promise<Response> {
  try {
    return await accountRequest(path, init);
  } catch {
    throw new AccountError("Can't reach the account service. Check your connection and try again.", {
      code: "network",
    });
  }
}

async function errorFrom(response: Response, fallback: string): Promise<AccountError> {
  const data = await response.json().catch(() => null);
  return new AccountError(
    typeof data?.error === "string" && data.error ? data.error : fallback,
    {
      code: typeof data?.code === "string" ? data.code : "",
      status: response.status,
      resetIn: Number(data?.resetIn) > 0 ? Number(data.resetIn) : 0,
    }
  );
}

function authHeaders(token: string, extra: Record<string, string> = {}): Record<string, string> {
  return { Authorization: `Bearer ${token}`, ...extra };
}

function readSession(data: any): AccountSession | null {
  if (!data?.ok || typeof data.token !== "string" || typeof data.username !== "string") return null;
  if (!TOKEN_PATTERN.test(data.token) || !data.username) return null;
  return { username: data.username, token: data.token };
}

// ---------------------------------------------------------------------------
// Sign in, sign up, sign out, delete
// ---------------------------------------------------------------------------

export async function signUpAccount(username: string, password: string): Promise<AccountSession> {
  const name = username.trim();
  const problem = validateUsername(name) || validatePassword(password, name);
  if (problem) throw new AccountError(problem, { code: "invalid_input" });
  const response = await safeRequest("/signup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: name, password }),
  });
  if (!response.ok) throw await errorFrom(response, "Could not create your account. Try again.");
  const data = await response.json().catch(() => null);
  const session = readSession(data);
  if (!session) throw new AccountError("Could not create your account. Try again.");
  writeAccount(session);
  return session;
}

export async function signInAccount(username: string, password: string): Promise<AccountSession> {
  const name = username.trim();
  if (!name || !password) throw new AccountError("Enter your username and password.");
  const response = await safeRequest("/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: name, password }),
  });
  if (!response.ok) throw await errorFrom(response, "Could not sign in. Try again.");
  const data = await response.json().catch(() => null);
  const session = readSession(data);
  if (!session) throw new AccountError("Could not sign in. Try again.");
  writeAccount(session);
  return session;
}

/** Signs out on this device at once, and tells the server in the background. */
export async function signOutAccount(): Promise<void> {
  const current = loadAccount();
  writeAccount(null);
  if (!current) return;
  try {
    await accountRequest("/logout", {
      method: "POST",
      headers: authHeaders(current.token, { "Content-Type": "application/json" }),
      body: "{}",
      keepalive: true,
    });
  } catch {
    // The local sign-out stands even when the server cannot be reached.
  }
}

/** Deletes the account and all its cloud saves, then signs out this device. */
export async function deleteAccount(): Promise<void> {
  const current = loadAccount();
  if (!current) return;
  const response = await safeRequest("/account", {
    method: "DELETE",
    headers: authHeaders(current.token),
  });
  if (!response.ok) {
    if (response.status === 401) {
      forgetAccount(current.token);
      return;
    }
    throw await errorFrom(response, "Your account could not be deleted. Try again.");
  }
  forgetAccount(current.token);
}

// ---------------------------------------------------------------------------
// Cloud saves (popular games only; the server also keeps its own allowlist)
// ---------------------------------------------------------------------------

// Fingerprints of what the server already holds, per session and game. A game
// that closes without changing its stored keys sends nothing.
const syncedFingerprints = new Map<string, string>();

function clearSyncedFingerprints(): void {
  syncedFingerprints.clear();
}

/** Test hook: forget which saves this tab believes the server holds. */
export function resetAccountSaveCache(): void {
  syncedFingerprints.clear();
  proxyUnavailable = false;
}

function filterGameKeys(data: Record<string, unknown>): Record<string, string> {
  const clean: Record<string, string> = {};
  Object.entries(data).forEach(([key, value]) => {
    if (typeof value !== "string" || !key) return;
    if (HUB_KEY_PREFIXES.some((prefix) => key.startsWith(prefix))) return;
    clean[key] = value;
  });
  return clean;
}

/** Stable text for a save, so key order never counts as a change. */
export function saveFingerprint(data: Record<string, string>): string {
  return JSON.stringify(Object.keys(data).sort().map((key) => [key, data[key]]));
}

/** Records that the server already holds this save for the game. */
export function rememberCloudSave(gameId: string, data: Record<string, string>): void {
  const current = loadAccount();
  if (!current) return;
  const clean = filterGameKeys(data);
  if (Object.keys(clean).length === 0) return;
  syncedFingerprints.set(`${current.token}:${gameId}`, saveFingerprint(clean));
}

/**
 * Reads the signed-in player's save for one popular game. Returns null when
 * there is no save yet or nobody is signed in. A 401 forgets the session.
 */
export async function loadCloudSave(gameId: string): Promise<CloudSave | null> {
  const current = loadAccount();
  if (!current) return null;
  const response = await safeRequest(`/save/${encodeURIComponent(gameId)}`, {
    headers: authHeaders(current.token),
  });
  if (response.status === 401) {
    forgetAccount(current.token);
    throw await errorFrom(response, "Your sign-in has ended. Sign in again.");
  }
  if (!response.ok) throw await errorFrom(response, "Saved progress could not be loaded.");
  const data = await response.json().catch(() => null);
  if (!data?.ok) throw new AccountError("Saved progress could not be loaded.");
  const save = data.save;
  if (!save || typeof save !== "object" || !save.data || typeof save.data !== "object") return null;
  const clean = filterGameKeys(save.data as Record<string, unknown>);
  if (Object.keys(clean).length === 0) return null;
  return { data: clean, updatedAt: typeof save.updatedAt === "string" ? save.updatedAt : "" };
}

/**
 * Uploads a game's stored keys when they differ from the last copy known to be
 * on the server. Returns "skipped" for a guest or empty save, "unchanged" when
 * the server already holds this exact save, and "saved" after a real write.
 */
export async function storeCloudSave(
  gameId: string,
  data: Record<string, string>,
  options: { keepalive?: boolean } = {}
): Promise<"saved" | "unchanged" | "skipped"> {
  const current = loadAccount();
  if (!current) return "skipped";
  const clean = filterGameKeys(data);
  if (Object.keys(clean).length === 0) return "skipped";
  const cacheKey = `${current.token}:${gameId}`;
  const fingerprint = saveFingerprint(clean);
  if (syncedFingerprints.get(cacheKey) === fingerprint) return "unchanged";

  const response = await safeRequest(`/save/${encodeURIComponent(gameId)}`, {
    method: "PUT",
    keepalive: options.keepalive === true,
    headers: authHeaders(current.token, { "Content-Type": "application/json" }),
    body: JSON.stringify({ data: clean }),
  });
  if (response.status === 401) {
    forgetAccount(current.token);
    throw await errorFrom(response, "Your sign-in has ended. Sign in again.");
  }
  if (!response.ok) throw await errorFrom(response, "Progress could not be saved.");
  const result = await response.json().catch(() => null);
  if (!result?.ok) throw new AccountError("Progress could not be saved.");
  syncedFingerprints.set(cacheKey, fingerprint);
  return result.unchanged === true ? "unchanged" : "saved";
}
