// The chat emoji picker's data lives in src/data/emojis.ts and is split into
// its own lazy chunk, so the picker works without a separate static request.

import type { ChatEmoji } from "../data/emojis";

export type { ChatEmoji };

let cache: ChatEmoji[] | null = null;
let pending: Promise<ChatEmoji[]> | null = null;

/** Loads the emoji list once per visit and reuses it for every later open. */
export function loadChatEmojis(): Promise<ChatEmoji[]> {
  if (cache) return Promise.resolve(cache);
  if (!pending) {
    pending = import("../data/emojis")
      .then(({ CHAT_EMOJIS }) => {
        cache = CHAT_EMOJIS.filter(
          (item) => item && typeof item.emoji === "string" && item.emoji
        );
        return cache;
      })
      .finally(() => {
        pending = null;
      });
  }
  return pending;
}

/** Filters on the name, category and aliases/tags the data supplies. */
export function searchChatEmojis(emojis: ChatEmoji[], query: string): ChatEmoji[] {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return emojis;
  const terms = trimmed.split(/\s+/);
  return emojis.filter((item) => {
    const haystack = `${item.name} ${item.category} ${item.keywords}`.toLowerCase();
    return terms.every((term) => haystack.includes(term));
  });
}
