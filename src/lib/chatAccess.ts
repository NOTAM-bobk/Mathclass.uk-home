// Chat is only shown on the live site origin. Other mirrors still serve the
// games, but hide the chat panel, links and settings for it.

export const CHAT_HOST = "poly2.benlaunches.icu";
export const CHAT_ORIGIN = `https://${CHAT_HOST}`;

function normalizeHost(hostname: string): string {
  return String(hostname || "").trim().toLowerCase().replace(/\.$/, "");
}

export function isChatHost(hostname?: string): boolean {
  if (typeof hostname === "string") return normalizeHost(hostname) === CHAT_HOST;
  if (typeof window === "undefined") return false;
  return normalizeHost(window.location.hostname) === CHAT_HOST;
}
