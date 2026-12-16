import * as React from "react";
// The editable list lives at the repository root so it can be changed on GitHub
// without touching code. It is bundled as the starting list (esbuild's text
// loader) and fetched again at runtime, so a redeploy that only changes the
// file takes effect even before the bundle is rebuilt.
import bundledList from "../../chatblockedwordlist.txt";

const LIST_URL = "/chatblockedwordlist.txt";

// Look-alike characters people swap in to dodge the filter.
const LOOKALIKES: Record<string, string> = {
  a: "a4@",
  b: "b8",
  e: "e3",
  g: "g9",
  i: "i1!|l",
  l: "l1|",
  o: "o0",
  s: "s5$",
  t: "t7+",
  z: "z2",
};

// Dots, dashes and underscores slipped between letters ("n.i.g.g.a").
const SEPARATORS = "[._\\-]*";

function escapeClass(chars: string): string {
  return chars.replace(/[\\\]\[^-]/g, (c) => `\\${c}`);
}

function letterPattern(letter: string): string {
  const options = LOOKALIKES[letter] ?? letter;
  return `[${escapeClass(options)}]+`;
}

/** Parses the list file: one word per line, `#` comments and blanks ignored. */
export function parseBlockedWordList(source: string): string[] {
  const seen = new Set<string>();
  for (const raw of source.split(/\r?\n/)) {
    const word = raw.replace(/#.*$/, "").trim().toLowerCase();
    if (word) seen.add(word);
  }
  return [...seen];
}

/** One matcher for the whole list, longest words first so they win. */
export function buildBlockedWordPattern(words: string[]): RegExp | null {
  const parts = words
    .filter((word) => word.length > 1)
    .sort((a, b) => b.length - a.length)
    .map((word) => [...word].map(letterPattern).join(SEPARATORS));
  if (!parts.length) return null;
  // Only whole words: no letter or digit right before, no letter right after.
  return new RegExp(`(?<![\\p{L}\\p{N}])(?:${parts.join("|")})(?![\\p{L}])`, "giu");
}

/** True when the text contains a word from the blocked list. */
export function hasBlockedWord(text: string, pattern: RegExp | null): boolean {
  if (!text || !pattern) return false;
  pattern.lastIndex = 0;
  return pattern.test(text);
}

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
  return hasBlockedWord(text, currentPattern);
}

/** Deletes the whole text of a chat message if it contains a blocked word. */
export function censorChatText(text: string): string {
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
