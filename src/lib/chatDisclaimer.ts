// The chat asks first-time visitors to read the moderation notice and tick the
// good-behavior promise before messages or the composer appear.
export const CHAT_DISCLAIMER_KEY = "polytrack_chat_disclaimer_v1";
export const CHAT_DISCLAIMER_TEXT =
  "Due to reports of bad behavior, this chat has to be moderated. Every message is checked by AI before it is sent.";
export const CHAT_PROMISE_TEXT = "I will be a good boy";

/** Whether this browser has already accepted the chat disclaimer. */
export function isChatDisclaimerAccepted(): boolean {
  try {
    return localStorage.getItem(CHAT_DISCLAIMER_KEY) === "accepted";
  } catch {
    return false;
  }
}

/** Remembers the acceptance so the disclaimer only shows on the first open. */
export function acceptChatDisclaimer(): void {
  try {
    localStorage.setItem(CHAT_DISCLAIMER_KEY, "accepted");
  } catch {
    // The gate still opens for this page view when storage is blocked.
  }
}
