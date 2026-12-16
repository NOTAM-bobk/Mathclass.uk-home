import { censorChatText } from "./chatBlockedWords";
import { deliverNotification } from "./gameNotifications";

export const CHAT_NOTIFICATIONS_KEY = "polytrack_chat_notifications";

export function isChatNotificationsEnabled(): boolean {
  try {
    return localStorage.getItem(CHAT_NOTIFICATIONS_KEY) === "on";
  } catch {
    return false;
  }
}

export function setChatNotificationsEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(CHAT_NOTIFICATIONS_KEY, enabled ? "on" : "off");
  } catch {}
}

export function notifyNewChatMessage(author: string, text: string): void {
  if (!isChatNotificationsEnabled()) return;
  if (typeof Notification === "undefined" || Notification.permission !== "granted") return;

  // Delivered even while this tab is focused: the point is to hear about chat
  // while browsing the hub, not only when the tab is hidden.
  text = censorChatText(text);
  void deliverNotification(
    `New chat message from ${censorChatText(author)}`,
    text.length > 120 ? text.slice(0, 117) + "…" : text,
    "polytrack-chat-msg"
  );
}
