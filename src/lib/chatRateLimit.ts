// Chat sending is limited in the browser, not by the hub. The timestamps live
// in localStorage so a reload, a new tab or a restarted browser cannot reset
// the cooldown.
// No `polytrack_` prefix: this is an ephemeral limit, not a setting that the
// cookie mirror should restore after localStorage is cleared.
const STORAGE_KEY = "math_class_chat_send_times";
const SEND_COOLDOWN_MS = 4_000;
const WINDOW_MS = 60_000;
const WINDOW_MAX = 6;

export type ChatRateLimit =
  | { allowed: true }
  | { allowed: false; message: string; retryInMs: number };

// Used when localStorage is blocked (private mode, security settings).
let memoryTimes: number[] = [];

function recent(now: number): number[] {
  const cutoff = now - WINDOW_MS;
  let times = memoryTimes;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      // The key is the source of truth when storage is available and empty.
      times = [];
    } else {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        times = parsed.filter(
          (value): value is number => typeof value === "number" && Number.isFinite(value)
        );
      }
    }
  } catch {
    // Keep the in-memory copy.
  }
  const fresh = times
    .filter((stamp) => stamp > cutoff && stamp <= now + 1_000)
    .sort((a, b) => a - b)
    .slice(-WINDOW_MAX);
  memoryTimes = fresh;
  return fresh;
}

function persist(times: number[]) {
  memoryTimes = times;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(times));
  } catch {
    // The in-memory copy still applies for this tab.
  }
}

/** Whether a message may be sent now, with the wait when it may not. */
export function checkChatRateLimit(now = Date.now()): ChatRateLimit {
  const times = recent(now);
  const last = times.length ? times[times.length - 1] : 0;
  const cooldownLeft = last ? SEND_COOLDOWN_MS - (now - last) : 0;
  if (cooldownLeft > 0) {
    return {
      allowed: false,
      retryInMs: cooldownLeft,
      message: `Slow down — try again in ${Math.ceil(cooldownLeft / 1000)}s.`,
    };
  }
  if (times.length >= WINDOW_MAX) {
    const retryInMs = Math.max(0, WINDOW_MS - (now - times[0]));
    return {
      allowed: false,
      retryInMs,
      message: `Message limit reached. Try again in ${Math.max(1, Math.ceil(retryInMs / 1000))}s.`,
    };
  }
  return { allowed: true };
}

/** Records a successful send so the next check sees it. */
export function recordChatSend(now = Date.now()) {
  persist([...recent(now), now].slice(-WINDOW_MAX));
}
