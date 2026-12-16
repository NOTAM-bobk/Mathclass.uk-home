import * as React from "react";
import { Loader2, Search, X } from "lucide-react";
import { loadChatEmojis, searchChatEmojis, type ChatEmoji } from "@/lib/emojis";

// Enough to browse, few enough that a school Chromebook is not asked to build
// two thousand buttons. Typing narrows the list long before this matters.
const MAX_RESULTS = 360;

/**
 * A drop-up emoji picker for the chat composer. The list is a lazy-loaded
 * client module, and search filters names, categories and aliases locally so
 * results appear as fast as the visitor types. Picking an emoji inserts it into
 * the draft and leaves the picker open for the next one.
 */
export function EmojiPicker({
  onPick,
  onClose,
}: {
  onPick: (emoji: string) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = React.useState("");
  const [emojis, setEmojis] = React.useState<ChatEmoji[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const [reloadKey, setReloadKey] = React.useState(0);

  React.useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    loadChatEmojis()
      .then((list) => {
        if (!active) return;
        setEmojis(list);
        setLoading(false);
      })
      .catch((loadError) => {
        if (!active) return;
        setEmojis([]);
        setLoading(false);
        setError(
          loadError instanceof Error ? loadError.message : "The emoji list is unavailable right now."
        );
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const results = React.useMemo(() => searchChatEmojis(emojis, query), [emojis, query]);
  const shown = results.slice(0, MAX_RESULTS);
  const trimmedQuery = query.trim();

  React.useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    // The toggle is left out so clicking it closes the picker once, not twice.
    const closeOnOutside = (event: PointerEvent) => {
      const target = event.target as Element | null;
      if (target?.closest("[data-emoji-picker]") || target?.closest("[data-emoji-toggle]")) return;
      onClose();
    };
    document.addEventListener("keydown", closeOnEscape);
    document.addEventListener("pointerdown", closeOnOutside);
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.removeEventListener("pointerdown", closeOnOutside);
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-label="Emoji picker"
      data-emoji-picker
      className="absolute bottom-full left-0 right-0 z-40 mb-2 overflow-hidden rounded-2xl border border-white/10 bg-[#242424] shadow-[0_18px_40px_rgba(0,0,0,0.55)] animate-enter"
    >
      <div className="flex items-center gap-1.5 border-b border-white/[0.06] px-2 py-1.5">
        <Search aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
        <label htmlFor="chat-emoji-search" className="sr-only">
          Search emojis
        </label>
        <input
          id="chat-emoji-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search emojis"
          maxLength={50}
          autoFocus
          autoComplete="off"
          spellCheck={false}
          className="min-w-0 flex-1 bg-transparent py-1 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        {loading && <Loader2 aria-hidden="true" className="h-3.5 w-3.5 shrink-0 animate-spin text-zinc-500" />}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close emoji picker"
          title="Close emoji picker"
          className="flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-white/10 hover:text-zinc-200"
        >
          <X aria-hidden="true" className="h-3 w-3" />
        </button>
      </div>

      <div className="h-[min(15rem,42vh)] overflow-y-auto overscroll-contain p-1.5 [scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.15)_transparent]">
        {error ? (
          <div role="alert" className="flex h-full flex-col items-center justify-center gap-2 px-4 text-center">
            <p className="text-[11px] leading-snug text-zinc-400">{error}</p>
            <button
              type="button"
              onClick={() => setReloadKey((key) => key + 1)}
              className="cursor-pointer rounded-full bg-white/[0.08] px-2.5 py-1 text-[11px] font-medium text-zinc-200 transition-colors hover:bg-white/[0.14] hover:text-white"
            >
              Try again
            </button>
          </div>
        ) : loading ? (
          <div aria-hidden="true" className="grid grid-cols-8 gap-0.5 sm:grid-cols-10">
            {Array.from({ length: 40 }, (_, index) => (
              <div key={index} className="h-8 animate-pulse rounded-md bg-white/[0.06]" />
            ))}
          </div>
        ) : shown.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center px-4 text-center">
            <p className="text-[11px] text-zinc-400">
              {trimmedQuery ? `No emojis found for “${trimmedQuery}”` : "No emojis available right now"}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-8 gap-0.5 sm:grid-cols-10">
            {shown.map((item) => (
              <button
                key={`${item.emoji}-${item.name}`}
                type="button"
                onClick={() => onPick(item.emoji)}
                aria-label={`Insert ${item.name}`}
                title={item.name}
                className="flex h-8 cursor-pointer items-center justify-center rounded-md text-lg leading-none transition-transform hover:bg-white/[0.08] active:scale-90"
              >
                <span aria-hidden="true">{item.emoji}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-white/[0.06] px-2.5 py-1">
        <a
          href="https://github.com/github/gemoji"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[10px] font-medium text-zinc-500 transition-colors hover:text-zinc-300"
        >
          Emoji data by gemoji
        </a>
        <span className="text-[10px] text-zinc-500">
          {results.length > MAX_RESULTS
            ? `Showing ${MAX_RESULTS} of ${results.length} — keep typing`
            : results.length > 0
              ? `${results.length} shown`
              : trimmedQuery
                ? "Results"
                : "All emojis"}
        </span>
      </div>
    </div>
  );
}
