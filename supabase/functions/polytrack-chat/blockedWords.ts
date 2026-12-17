// Server-side blocked-word check for chat messages.
//
// The Edge Function loads the same root list the browser uses from the live
// site, so edits to chatblockedwordlist.txt take effect without redeploying
// the function. A good list is cached briefly; if no list can be loaded and no
// good copy is cached, moderation fails closed instead of checking nothing.

import {
  buildBlockedWordPattern,
  hasBlockedWord,
  parseBlockedWordList,
} from "./blockedWordMatcher.ts";
import { hasModerationBypassCode } from "./moderationBypass.ts";

export {
  buildBlockedWordPattern,
  hasBlockedWord,
  parseBlockedWordList,
} from "./blockedWordMatcher.ts";

export const BLOCKED_WORD_LIST_URL = "https://poly2.benlaunches.icu/chatblockedwordlist.txt";
export const BLOCKED_WORD_LIST_TTL_MS = 60_000;

export interface BlockedWordListOptions {
  url?: string;
  fetchImpl?: typeof fetch;
  now?: () => number;
  cacheTtlMs?: number;
}

let cached: { pattern: RegExp; fetchedAt: number } | null = null;
let inFlight: Promise<RegExp | null> | null = null;

/** Clears the in-memory copy. Used by tests. */
export function resetBlockedWordListCache(): void {
  cached = null;
  inFlight = null;
}

export async function loadBlockedWordPattern(
  options: BlockedWordListOptions = {}
): Promise<RegExp | null> {
  const now = options.now || Date.now;
  const ttl =
    typeof options.cacheTtlMs === "number" ? options.cacheTtlMs : BLOCKED_WORD_LIST_TTL_MS;
  if (cached && now() - cached.fetchedAt < ttl) return cached.pattern;
  if (inFlight) return inFlight;

  const fetchImpl = options.fetchImpl || fetch;
  const url = options.url || BLOCKED_WORD_LIST_URL;
  inFlight = (async () => {
    try {
      const response = await fetchImpl(url, { cache: "no-store" });
      if (!response.ok) throw new Error(`blocked word list failed with ${response.status}`);
      const source = await response.text();
      // A single-page-app fallback would hand back index.html instead of the list.
      if (!source || /<html|<!doctype/i.test(source)) {
        throw new Error("blocked word list is not plain text");
      }
      const pattern = buildBlockedWordPattern(parseBlockedWordList(source));
      if (!pattern) throw new Error("blocked word list is empty");
      cached = { pattern, fetchedAt: now() };
      return pattern;
    } catch {
      return cached ? cached.pattern : null;
    } finally {
      inFlight = null;
    }
  })();
  return inFlight;
}

export type ServerBlockedWordResult = "blocked" | "unavailable" | null;

/**
 * Checks the display name and message text against the blocked word list.
 * Returns "unavailable" when the list cannot be loaded, so the caller can fail
 * closed instead of storing a message unchecked.
 */
export async function serverBlockedWordReason(
  input: { text?: string; author?: string },
  options: BlockedWordListOptions = {}
): Promise<ServerBlockedWordResult> {
  // A message with the /0311/ code skips moderation, so the list is not checked.
  if (hasModerationBypassCode(input.text || "")) return null;
  const pattern = await loadBlockedWordPattern(options);
  if (!pattern) return "unavailable";
  const combined = `${input.author || ""}\n${input.text || ""}`;
  return hasBlockedWord(combined, pattern) ? "blocked" : null;
}
