// The chat backend only answers requests that came from the live site origin.
// This is not a login system: it keeps the chat out of every other host that
// serves a copy of the app, including old mirrors and the retired chat embed.

export const CHAT_HOST = "poly2.benlaunches.icu";
export const CHAT_ORIGIN = `https://${CHAT_HOST}`;
export const CHAT_ORIGIN_ERROR = `Chat is only available on ${CHAT_HOST}.`;

function refererOrigin(value: string): string {
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.origin : "";
  } catch {
    return "";
  }
}

export function isAllowedChatSource(
  origin: string | null | undefined,
  referer: string | null | undefined
): boolean {
  const originValue = typeof origin === "string" ? origin.trim() : "";
  const refererValue = typeof referer === "string" ? referer.trim() : "";
  if (originValue) {
    if (originValue !== CHAT_ORIGIN) return false;
    return !refererValue || refererOrigin(refererValue) === CHAT_ORIGIN;
  }
  return Boolean(refererValue) && refererOrigin(refererValue) === CHAT_ORIGIN;
}
