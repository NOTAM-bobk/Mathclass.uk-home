import * as React from "react";
import { Loader2, Search, X } from "lucide-react";
import { ChatGif, downloadChatGif, searchChatGifs } from "@/lib/gifs";
import { GifImage } from "./GifImage";

const SEARCH_DEBOUNCE_MS = 350;
// How close to the bottom of the list, in pixels, asks for the next page.
const LOAD_MORE_THRESHOLD_PX = 160;

/**
 * A drop-up GIF picker for the chat composer. It opens on trending GIFs, then
 * searches as the rider types; picking one downloads the largest rendition that
 * fits the chat upload limit and hands the bytes back to the composer.
 *
 * Results page in: the list keeps scrolling and each new page is appended, so
 * the picker is not limited to the first screenful of GIFs.
 */
export function GifPicker({
  onPick,
  onClose,
}: {
  onPick: (gif: Blob) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = React.useState("");
  const [gifs, setGifs] = React.useState<ChatGif[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [loadingMore, setLoadingMore] = React.useState(false);
  const [hasMore, setHasMore] = React.useState(false);
  const [error, setError] = React.useState("");
  const [moreError, setMoreError] = React.useState("");
  const [addingId, setAddingId] = React.useState<string | null>(null);
  const [reloadKey, setReloadKey] = React.useState(0);
  // Every new search bumps this, so a page still in flight for the previous
  // query (or an earlier "load more") is recognised and dropped.
  const generationRef = React.useRef(0);

  // Trending first, then whatever is typed. Each request aborts the previous
  // one so a slow search cannot overwrite newer results.
  React.useEffect(() => {
    const controller = new AbortController();
    const generation = generationRef.current + 1;
    generationRef.current = generation;
    setLoading(true);
    setLoadingMore(false);
    setHasMore(false);
    setMoreError("");
    const timer = window.setTimeout(
      async () => {
        try {
          const page = await searchChatGifs(query, controller.signal, 0);
          if (controller.signal.aborted || generation !== generationRef.current) return;
          setGifs(page.gifs);
          setHasMore(page.hasMore);
          setError("");
        } catch (searchError) {
          if (controller.signal.aborted || generation !== generationRef.current) return;
          setGifs([]);
          setHasMore(false);
          setError(
            searchError instanceof Error ? searchError.message : "GIF search is unavailable right now."
          );
        } finally {
          if (!controller.signal.aborted && generation === generationRef.current) setLoading(false);
        }
      },
      query ? SEARCH_DEBOUNCE_MS : 0
    );
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [query, reloadKey]);

  // The next page is appended to what is already there, so the grid keeps its
  // scroll position instead of jumping back to the top.
  const loadMore = React.useCallback(async () => {
    if (loading || loadingMore || !hasMore) return;
    const generation = generationRef.current;
    setLoadingMore(true);
    setMoreError("");
    try {
      const page = await searchChatGifs(query, undefined, gifs.length);
      if (generation !== generationRef.current) return;
      setGifs((current) => {
        const seen = new Set(current.map((gif) => gif.id));
        return [...current, ...page.gifs.filter((gif) => !seen.has(gif.id))];
      });
      setHasMore(page.hasMore);
    } catch (moreLoadError) {
      if (generation !== generationRef.current) return;
      setMoreError(
        moreLoadError instanceof Error ? moreLoadError.message : "More GIFs could not be loaded."
      );
    } finally {
      if (generation === generationRef.current) setLoadingMore(false);
    }
  }, [gifs.length, hasMore, loading, loadingMore, query]);

  const handleListScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const list = event.currentTarget;
    if (list.scrollHeight - list.scrollTop - list.clientHeight > LOAD_MORE_THRESHOLD_PX) return;
    void loadMore();
  };

  React.useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    // The toggle is left out so clicking it closes the picker once, not twice.
    const closeOnOutside = (event: PointerEvent) => {
      const target = event.target as Element | null;
      if (target?.closest("[data-gif-picker]") || target?.closest("[data-gif-toggle]")) return;
      onClose();
    };
    document.addEventListener("keydown", closeOnEscape);
    document.addEventListener("pointerdown", closeOnOutside);
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.removeEventListener("pointerdown", closeOnOutside);
    };
  }, [onClose]);

  const choose = async (gif: ChatGif) => {
    if (addingId) return;
    setAddingId(gif.id);
    setError("");
    try {
      const blob = await downloadChatGif(gif);
      onPick(blob);
      onClose();
    } catch (pickError) {
      setError(pickError instanceof Error ? pickError.message : "That GIF could not be added.");
    } finally {
      setAddingId(null);
    }
  };

  const showSkeletons = loading && gifs.length === 0 && !error;

  return (
    <div
      role="dialog"
      aria-label="GIF picker"
      data-gif-picker
      className="absolute bottom-full left-0 right-0 z-40 mb-2 overflow-hidden rounded-2xl border border-white/10 bg-[#242424] shadow-[0_18px_40px_rgba(0,0,0,0.55)] animate-enter"
    >
      <div className="flex items-center gap-1.5 border-b border-white/[0.06] px-2 py-1.5">
        <Search aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
        <label htmlFor="chat-gif-search" className="sr-only">
          Search GIFs
        </label>
        <input
          id="chat-gif-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search GIFs"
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
          aria-label="Close GIF picker"
          title="Close GIF picker"
          className="flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-white/10 hover:text-zinc-200"
        >
          <X aria-hidden="true" className="h-3 w-3" />
        </button>
      </div>

      <div
        onScroll={handleListScroll}
        className="h-[min(15rem,42vh)] touch-pan-y overflow-y-auto overscroll-contain p-2 [-webkit-overflow-scrolling:touch] [scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.15)_transparent]"
      >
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
        ) : showSkeletons ? (
          <div aria-hidden="true" className="grid grid-cols-3 gap-1.5">
            {Array.from({ length: 9 }, (_, index) => (
              <div key={index} className="aspect-[4/3] animate-pulse rounded-lg bg-white/[0.06]" />
            ))}
          </div>
        ) : gifs.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center px-4 text-center">
            <p className="text-[11px] text-zinc-400">
              {query ? `No GIFs found for “${query.trim()}”` : "No trending GIFs right now"}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-1.5">
            {gifs.map((gif) => (
              <button
                key={gif.id}
                type="button"
                onClick={() => void choose(gif)}
                disabled={addingId !== null}
                aria-label={`Send GIF${gif.title ? `: ${gif.title}` : ""}`}
                title={gif.title}
                className="group relative aspect-[4/3] cursor-pointer touch-pan-y select-none overflow-hidden rounded-lg bg-white/[0.04] transition-transform active:scale-95 disabled:cursor-wait"
              >
                {/* The proxy is the first choice; GIPHY's own link is the fallback. */}
                <GifImage
                  src={gif.previewUrl}
                  fallbackSrc={gif.directPreviewUrl}
                  alt=""
                  loading="lazy"
                  draggable={false}
                  className="pointer-events-none h-full w-full object-cover transition-transform duration-150 group-hover:scale-105"
                />
                {addingId === gif.id && (
                  <span className="absolute inset-0 flex items-center justify-center bg-black/60">
                    <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin text-white" />
                  </span>
                )}
              </button>
            ))}
            {hasMore && (
              <div className="col-span-3 flex flex-col items-center gap-1 pt-1">
                <button
                  type="button"
                  onClick={() => void loadMore()}
                  disabled={loadingMore}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white/[0.08] px-3 py-1 text-[11px] font-medium text-zinc-200 transition-colors hover:bg-white/[0.14] hover:text-white disabled:cursor-wait disabled:opacity-70"
                >
                  {loadingMore && <Loader2 aria-hidden="true" className="h-3 w-3 animate-spin" />}
                  {loadingMore ? "Loading more…" : "Load more GIFs"}
                </button>
                {moreError && (
                  <p role="alert" className="text-[11px] leading-snug text-zinc-400">
                    {moreError}
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-white/[0.06] px-2.5 py-1">
        <a
          href="https://giphy.com"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[10px] font-medium text-zinc-500 transition-colors hover:text-zinc-300"
        >
          Powered by GIPHY
        </a>
        <span className="text-[10px] text-zinc-500">
          {gifs.length > 0 ? `${gifs.length} shown` : query.trim() ? "Results" : "Trending"}
        </span>
      </div>
    </div>
  );
}
