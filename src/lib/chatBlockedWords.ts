import * as React from "react";
// The editable list lives at the repository root so it can be changed on GitHub
// without touching code. It is bundled as the starting list (esbuild's text
// loader) and fetched again at runtime, so a redeploy that only changes the
// file takes effect even before the bundle is rebuilt.
import bundledList from "../../chatblockedwordlist.txt";
// The browser and the chat Edge Function share one matcher so both reject the
// exact same words.
import {
  buildBlockedWordPattern,
  hasBlockedWord,
  parseBlockedWordList,
} from "../../supabase/functions/polytrack-chat/blockedWordMatcher";
import {
  hasModerationBypassCode,
  stripModerationBypassCode,
} from "../../supabase/functions/polytrack-chat/moderationBypass";

export { buildBlockedWordPattern, hasBlockedWord, parseBlockedWordList };

const LIST_URL = "/chatblockedwordlist.txt";

/** Deletes the whole text when any blocked word matches; otherwise returns it unchanged. */
export function censorWithPattern(text: string, pattern: RegExp | null): string {
  return hasBlockedWord(text, pattern) ? "" : text;
}

let currentPattern: RegExp | null = buildBlockedWordPattern(parseBlockedWordList(bundledList));
let version = 0;
const listeners = new Set<() => void>();
let loadStarted = false;

function setList(source: string) {
  currentPattern = buildBlockedWordPattern(parseBlockedWordList(source));
  version += 1;
  for (const listener of listeners) listener();
}

/** Fetches the live list once per page load. The bundled list stays on failure. */
export function loadChatBlockedWords(): void {
  if (loadStarted || typeof window === "undefined" || typeof fetch !== "function") return;
  loadStarted = true;
  fetch(LIST_URL, { cache: "no-cache" })
    .then((res) => (res.ok ? res.text() : Promise.reject(new Error(String(res.status)))))
    .then((text) => {
      // A single-page-app fallback would hand back index.html instead of the list.
      if (/<html|<!doctype/i.test(text)) return;
      setList(text);
    })
    .catch(() => {});
}

/** True when the text contains a blocked word from the live list. */
export function hasBlockedChatWord(text: string): boolean {
  // A message with the /0311/ code skips moderation.
  if (hasModerationBypassCode(text)) return false;
  return hasBlockedWord(text, currentPattern);
}

/** Deletes the whole text of a chat message if it contains a blocked word. */
export function censorChatText(text: string): string {
  // A message with the /0311/ code is not censored; the code itself is hidden.
  if (hasModerationBypassCode(text)) return stripModerationBypassCode(text);
  return censorWithPattern(text, currentPattern);
}

/** Re-renders the caller when the live list finishes loading. */
export function useChatBlockedWords(): number {
  const [current, setCurrent] = React.useState(version);
  React.useEffect(() => {
    loadChatBlockedWords();
    const listener = () => setCurrent(version);
    listeners.add(listener);
    setCurrent(version);
    return () => {
      listeners.delete(listener);
    };
  }, []);
  return current;
}
