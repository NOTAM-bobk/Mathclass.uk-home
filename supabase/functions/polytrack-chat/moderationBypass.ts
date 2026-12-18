// The /0311/ code turns off chat moderation for one message. The code is
// removed before the message is stored or shown, in the browser and on the
// server, so it is hidden from everyone.
export const MODERATION_BYPASS_CODE = "/0311/";

/** True when the message text includes the /0311/ code, slashes included. */
export function hasModerationBypassCode(text: string): boolean {
  return typeof text === "string" && text.includes(MODERATION_BYPASS_CODE);
}

/** Removes every /0311/ code and tidies the spaces it leaves behind. */
export function stripModerationBypassCode(text: string): string {
  const raw = typeof text === "string" ? text : "";
  if (!hasModerationBypassCode(raw)) return raw;
  return raw
    .split(MODERATION_BYPASS_CODE)
    .join(" ")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}
