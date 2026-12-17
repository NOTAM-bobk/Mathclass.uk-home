// Browser notifications for new games and site updates.
// The permission prompt must come from a user gesture, so it is driven by the
// Settings toggle. Delivery goes through a small service worker so the browser
// (not the page) shows the notification, and it only fires when the catalog has
// actually gained a game since this device last looked.

import { SITE_VERSION } from "./changelog";

export const NOTIFICATIONS_KEY = "polytrack_notifications";
export const LAST_NOTIFIED_VERSION_KEY = "polytrack_notified_version";
export const KNOWN_GAMES_KEY = "polytrack_known_game_ids";

export const NEW_GAME_TITLE = "A new game dropped! 🎮";
export const NEW_GAME_BODY =
  "Fresh picks are live on math_games. Open the catalog and hit Play.";

export function notificationsSupported(): boolean {
  return typeof window !== "undefined" && "Notification" in window;
}

export function notificationPermission(): NotificationPermission | "unsupported" {
  if (!notificationsSupported()) return "unsupported";
  return Notification.permission;
}

/** Notifications are off until the visitor turns them on. */
export function isNotificationsEnabled(): boolean {
  try {
    return localStorage.getItem(NOTIFICATIONS_KEY) === "on";
  } catch {
    return false;
  }
}

export function setNotificationsEnabled(enabled: boolean) {
  try {
    localStorage.setItem(NOTIFICATIONS_KEY, enabled ? "on" : "off");
  } catch {
    // Storage can be unavailable in private mode; the choice still applies until reload.
  }
}

/** Must be called from a click/tap handler so the browser shows its prompt. */
export async function requestNotificationPermission(): Promise<NotificationPermission | "unsupported"> {
  if (!notificationsSupported()) return "unsupported";
  if (Notification.permission === "granted") return "granted";
  if (Notification.permission === "denied") return "denied";
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

// Registered on its own scope so it never replaces the ad network's worker at "/".
let workerRegistration: Promise<ServiceWorkerRegistration | null> | null = null;

function notificationWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) {
    return Promise.resolve(null);
  }
  if (!workerRegistration) {
    workerRegistration = navigator.serviceWorker
      .register("/notification-sw.js", { scope: "/notifications/" })
      .then((registration) => registration)
      .catch(() => null);
  }
  return workerRegistration;
}

/**
 * Shows a notification through the service worker when possible (so it lands in
 * the OS notification centre), falling back to a page-level Notification.
 */
export async function deliverNotification(title: string, body: string, tag: string): Promise<boolean> {
  if (!notificationsSupported() || Notification.permission !== "granted") return false;

  const registration = await notificationWorker();
  if (registration && typeof registration.showNotification === "function") {
    try {
      await registration.showNotification(title, {
        body,
        tag,
        icon: "/images/app-icon-192.png",
        badge: "/images/app-icon-192.png",
        data: { url: "/" },
      });
      return true;
    } catch {
      // Fall through to the page-level notification below.
    }
  }

  try {
    const notification = new Notification(title, {
      body,
      tag,
      icon: "/images/app-icon-192.png",
    });
    notification.onclick = () => {
      window.focus();
      notification.close();
    };
    return true;
  } catch {
    return false;
  }
}

/** Shows the "new game dropped" alert. Resolves false when it could not be shown. */
export async function showNewGameNotification(body: string = NEW_GAME_BODY): Promise<boolean> {
  const shown = await deliverNotification(NEW_GAME_TITLE, body, "polytrack-new-game-preview");
  if (shown) {
    try {
      localStorage.setItem(LAST_NOTIFIED_VERSION_KEY, "preview");
    } catch {
      // Not fatal: the alert was already shown.
    }
  }
  return shown;
}

/**
 * Tells the visitor a newer build or version is live. Delivery happens even
 * when the hub is the focused tab, so nobody has to notice the small banner.
 * One alert per version/build, remembered on this device.
 */
export async function notifySiteUpdate(version: string, buildIso?: string): Promise<boolean> {
  if (!isNotificationsEnabled()) return false;
  if (!notificationsSupported() || Notification.permission !== "granted") return false;

  const key = `${version || SITE_VERSION}|${buildIso || ""}`;
  try {
    if (localStorage.getItem(LAST_NOTIFIED_VERSION_KEY) === key) return false;
  } catch {}

  const newerVersion = version && version !== SITE_VERSION;
  const shown = await deliverNotification(
    "Update ready 🚀",
    newerVersion
      ? `Version ${version} is live. Reload to get the new games and fixes.`
      : "A fresh build is live. Reload to pick up the latest fixes.",
    `polytrack-update-${version || "build"}`
  );
  if (shown) {
    try {
      localStorage.setItem(LAST_NOTIFIED_VERSION_KEY, key);
    } catch {}
  }
  return shown;
}

function readKnownGameIds(): string[] | null {
  try {
    const raw = localStorage.getItem(KNOWN_GAMES_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : null;
  } catch {
    return null;
  }
}

function writeKnownGameIds(ids: string[]) {
  try {
    localStorage.setItem(KNOWN_GAMES_KEY, JSON.stringify(ids.slice(0, 500)));
  } catch {}
}

/** Games added since this device last checked, while remembering the full set. */
export function collectNewGames(games: { id: string; name: string }[]): { id: string; name: string }[] {
  if (games.length === 0) return [];
  const known = readKnownGameIds();
  const currentIds = games.map((game) => game.id);
  if (!known) {
    // First visit: record the catalog instead of announcing every game as new.
    writeKnownGameIds(currentIds);
    return [];
  }
  const knownSet = new Set(known);
  const added = games.filter((game) => !knownSet.has(game.id));
  writeKnownGameIds([...currentIds, ...known.filter((id) => !currentIds.includes(id))]);
  return added;
}

/**
 * On load, deliver an alert when the catalog actually gained games, once per
 * newly added game. Returns true when a notification was shown.
 */
export async function maybeNotifyNewGames(
  games: { id: string; name: string }[] = []
): Promise<boolean> {
  const added = collectNewGames(games);
  // The worker needs the version this device has seen so its background check
  // only announces a real change. It is told on every visit, so enabling alerts
  // later never replays an update the visitor has already seen.
  if (isNotificationsEnabled()) void syncBackgroundBaseline(games);
  if (added.length === 0) return false;
  if (!isNotificationsEnabled()) return false;
  if (!notificationsSupported() || Notification.permission !== "granted") return false;

  // Keep the check that runs without a hub tab registered, even for someone
  // who turned alerts on before this build.
  void startBackgroundNotifications();

  const names = added.slice(0, 3).map((game) => game.name);
  const rest = added.length - names.length;
  const body =
    added.length === 1
      ? `${names[0]} is now live. Tap to play.`
      : `${names.join(", ")}${rest > 0 ? ` and ${rest} more` : ""} are now live. Tap to play.`;

  return deliverNotification(
    NEW_GAME_TITLE,
    body,
    `polytrack-new-games-${added.map((game) => game.id).slice(0, 5).join("-")}`
  );
}

// ---------------------------------------------------------------------------
// Background delivery
//
// A page can only check for updates while its tab is open. The notification
// service worker can be woken by the browser on its own, so the same version
// check is also registered there as a periodic background sync task: an installed
// hub keeps receiving "update ready" alerts with no tab on the site. The page
// hands the worker the version and games it has already seen, so only a real
// change is announced.
// ---------------------------------------------------------------------------

export const BACKGROUND_SYNC_TAG = "polytrack-updates";

// Chrome wakes the task on its own schedule, no more often than this.
const BACKGROUND_SYNC_MIN_INTERVAL_MS = 6 * 60 * 60 * 1000;

interface PeriodicSyncManager {
  register(tag: string, options?: { minInterval?: number }): Promise<void>;
  unregister(tag: string): Promise<void>;
  getTags(): Promise<string[]>;
}

function periodicSyncOf(registration: ServiceWorkerRegistration | null) {
  if (!registration) return null;
  const manager = (registration as ServiceWorkerRegistration & {
    periodicSync?: PeriodicSyncManager;
  }).periodicSync;
  return manager ?? null;
}

/** Waits for the notification worker to activate, so a message is not lost. */
async function activeNotificationWorker(): Promise<ServiceWorker | null> {
  const registration = await notificationWorker();
  if (!registration) return null;
  if (registration.active) return registration.active;

  const pending = registration.installing ?? registration.waiting;
  if (!pending) return null;
  return new Promise((resolve) => {
    const finish = () => resolve(registration.active ?? null);
    pending.addEventListener("statechange", () => {
      if (pending.state === "activated") finish();
    });
    // A worker that was already activated between the two reads still counts.
    window.setTimeout(finish, 3000);
  });
}

/** Tells the worker which version and games this device has already seen. */
export async function syncBackgroundBaseline(
  games: { id: string }[] = [],
  version: string = SITE_VERSION
): Promise<void> {
  const worker = await activeNotificationWorker();
  if (!worker) return;
  try {
    worker.postMessage({
      type: "polytrack:notification-baseline",
      version,
      gameIds: games.slice(0, 2000).map((game) => game.id),
    });
  } catch {
    // Losing the baseline only means the next background run stores it again.
  }
}

/**
 * Registers the background check that runs without a hub tab. Resolves false
 * when the browser has no periodic background sync (Safari and Firefox do not);
 * the page-level checks still run on every visit.
 */
export async function startBackgroundNotifications(): Promise<boolean> {
  const manager = periodicSyncOf(await notificationWorker());
  if (!manager) return false;
  try {
    const tags = await manager.getTags();
    if (!tags.includes(BACKGROUND_SYNC_TAG)) {
      await manager.register(BACKGROUND_SYNC_TAG, {
        minInterval: BACKGROUND_SYNC_MIN_INTERVAL_MS,
      });
    }
    return true;
  } catch {
    return false;
  }
}

export async function stopBackgroundNotifications(): Promise<void> {
  const manager = periodicSyncOf(await notificationWorker());
  if (!manager) return;
  try {
    await manager.unregister(BACKGROUND_SYNC_TAG);
  } catch {}
}
