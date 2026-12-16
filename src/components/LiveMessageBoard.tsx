import * as React from "react";
import { createPortal } from "react-dom";
import { Send, Radio, RefreshCw, AlertTriangle, ArrowDown, Sparkles, X, ImagePlus, Loader2, Smile, Bug, Check } from "lucide-react";
import {
  ChatSendError,
  HubMessage,
  claimChatName,
  directChatImageUrl,
  loadMessagePage,
  proxiedChatImageUrl,
  sameChatName,
  sendMessage,
  uploadChatImage,
} from "@/lib/hubApi";
import { CHAT_IMAGE_ACCEPT, prepareChatImage } from "@/lib/chatImages";
import { notifyNewChatMessage } from "@/lib/chatNotifications";
import { GifPicker } from "./GifPicker";
import { GifImage } from "./GifImage";
import { EmojiPicker } from "./EmojiPicker";
import { SponsoredLink } from "./SponsoredLink";
import { formatChatText } from "@/lib/chatFormat";
import { censorChatText, useChatBlockedWords } from "@/lib/chatBlockedWords";
import { useOnlineCount } from "@/lib/presence";
import { checkChatRateLimit, recordChatSend } from "@/lib/chatRateLimit";
import {
  CHAT_DISCLAIMER_TEXT,
  CHAT_PROMISE_TEXT,
  acceptChatDisclaimer,
  isChatDisclaimerAccepted,
} from "@/lib/chatDisclaimer";
import { useOnScreen } from "@/lib/useOnScreen";
import { chatTimeLabel } from "@/lib/chatTime";
import { BUG_REPORT_FORM_URL } from "@/lib/siteMeta";

export interface ChatMessage extends HubMessage {
  from: "user" | "assistant" | "system" | "racer";
  timestamp: string;
  badge?: string;
  color?: string;
}

function toChatMessage(message: HubMessage, from: ChatMessage["from"] = "racer"): ChatMessage {
  return {
    ...message,
    from,
    timestamp: chatTimeLabel(message.createdAt),
    badge: from === "user" ? "PILOT" : "RACER",
    color: from === "user" ? "cyan" : "blue",
  };
}

/**
 * A chat photo goes through this site's /api/hub proxy first. Mirrors without
 * that proxy fall back to the Worker's own URL, so a blocked Cloudflare host
 * still gets a chance to load the picture directly where that host works.
 */
function ChatPhoto({ message }: { message: ChatMessage }) {
  const proxied = proxiedChatImageUrl(message.image) || message.image || "";
  const direct = directChatImageUrl(message.image);
  const [viewerOpen, setViewerOpen] = React.useState(false);
  const closeRef = React.useRef<HTMLButtonElement>(null);

  // The photo opens in a viewer on the page, so the chat keeps its place and
  // no new tab is needed. Escape or the backdrop closes the viewer again.
  React.useEffect(() => {
    if (!viewerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setViewerOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    closeRef.current?.focus();
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [viewerOpen]);

  return (
    <>
      <button
        type="button"
        onClick={() => setViewerOpen(true)}
        title="View photo"
        aria-label={`View the photo from ${message.author}`}
        className="block cursor-zoom-in rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
      >
        <GifImage
          src={proxied}
          fallbackSrc={direct}
          alt={`Photo from ${message.author}`}
          loading="lazy"
          className={`max-h-52 w-auto max-w-full rounded-xl object-cover ${message.text ? "mb-1.5" : ""}`}
        />
      </button>

      {viewerOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Photo from ${message.author}`}
            onClick={() => setViewerOpen(false)}
            className="fixed inset-0 z-[130] flex items-center justify-center bg-black/85 p-3 backdrop-blur-sm animate-enter"
          >
            <div
              onClick={(event) => event.stopPropagation()}
              className="relative flex max-h-full w-full max-w-3xl flex-col items-center gap-2"
            >
              <div className="flex w-full items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#1d1d1d]/95 px-3 py-2 text-zinc-200">
                <span className="min-w-0 truncate text-xs font-semibold">
                  Photo from {censorChatText(message.author)}
                </span>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={() => setViewerOpen(false)}
                  aria-label="Close photo"
                  title="Close photo (Esc)"
                  className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-zinc-300 transition-colors hover:bg-white/[0.1] hover:text-white"
                >
                  <X aria-hidden="true" className="h-4 w-4" />
                </button>
              </div>
              <GifImage
                src={proxied}
                fallbackSrc={direct}
                alt={`Photo from ${message.author}`}
                className="max-h-[calc(100dvh-8rem)] w-auto max-w-full rounded-xl bg-black object-contain shadow-[0_24px_60px_rgba(0,0,0,0.6)]"
              />
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

const LOCAL_SENT_MESSAGES_KEY = "polytrack_sent_messages";

function readStoredMessages(key: string): ChatMessage[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (message): message is ChatMessage =>
        !!message &&
        typeof message.id === "string" &&
        typeof message.createdAt === "string" &&
        typeof message.author === "string" &&
        typeof message.text === "string" &&
        typeof message.from === "string"
    );
  } catch {
    return [];
  }
}

function loadLocalSentMessages(): ChatMessage[] {
  return readStoredMessages(LOCAL_SENT_MESSAGES_KEY);
}

// Loaded history is kept whole; the local storage snapshots below are the
// only places that cap the copy at 100 rows.
function mergeMessages(...groups: ChatMessage[][]): ChatMessage[] {
  const unique = new Map<string, ChatMessage>();
  for (const message of groups.flat()) unique.set(message.id, message);
  return [...unique.values()].sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));
}

function persistSentMessage(message: ChatMessage) {
  try {
    const saved = mergeMessages(loadLocalSentMessages(), [message]).slice(-100);
    localStorage.setItem(LOCAL_SENT_MESSAGES_KEY, JSON.stringify(saved));
  } catch {}
}

const fallbackMessages = (): ChatMessage[] =>
  mergeMessages(readStoredMessages("polytrack_chat_history"), loadLocalSentMessages()).slice(-100);

declare global {
  interface Window {
    PolyTrackChat?: {
      addMessage: (msg: Partial<ChatMessage> & { text: string }) => void;
      setMessages: (msgs: ChatMessage[]) => void;
      getMessages: () => ChatMessage[];
      onSend: (cb: (msg: ChatMessage) => void) => void;
      clear: () => void;
    };
  }
}

const CHIP_STYLE: React.CSSProperties = {
  borderRadius: 999,
  background: "rgba(255, 255, 255, 0.04)",
  boxShadow: "inset 0 0 0 1px rgba(255, 255, 255, 0.02), inset 0 1px 0 0 rgba(255, 255, 255, 0.04)",
};

// Chat paints a page of messages instead of the whole backlog, grows a page on
// request, and polls only the newest slice on each refresh.

const INITIAL_VISIBLE_MESSAGES = 25;
const OLDER_PAGE_SIZE = 25;
// The first read loads the newest 100 messages, then a shorter tail on each
// poll instead of the backlog. When the reader reaches the oldest loaded row,
// the next older 100 messages are fetched with the backend's before cursor.
const FETCH_LIMIT = 100;
const HISTORY_PAGE_SIZE = 100;
const POLL_LIMIT = 15;
// Three minutes is plenty for a chat panel: a sent message paints at once and
// the poll only adds other people's messages, so it can read less often. It
// still pauses entirely while the tab is hidden rather than reading all day.
const POLL_MS = 180_000;

// A chat name belongs to one person, so a rename is also rate limited: one
// change per five minutes in this browser.
const NICKNAME_COOLDOWN_KEY = "polytrack_nickname_changed_at";
export const NICKNAME_COOLDOWN_MS = 5 * 60 * 1000;

function nicknameCooldownLeft(now = Date.now()) {
  try {
    const changedAt = Number(localStorage.getItem(NICKNAME_COOLDOWN_KEY));
    if (!Number.isFinite(changedAt) || changedAt <= 0) return 0;
    return Math.max(0, changedAt + NICKNAME_COOLDOWN_MS - now);
  } catch {
    return 0;
  }
}

function formatNicknameWait(ms: number) {
  const totalSeconds = Math.ceil(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return minutes > 0
    ? `${minutes}m ${String(seconds).padStart(2, "0")}s`
    : `${seconds}s`;
}


export function LiveMessageBoard({
  title = "Chat",
  onClose,
}: {
  title?: string;
  onClose?: () => void;
}) {
  // Re-render once the live blocked word list (chatblockedwordlist.txt) loads.
  useChatBlockedWords();
  const [messages, setMessages] = React.useState<ChatMessage[]>(fallbackMessages);
  // The panel is also the visibility probe for the online count and the chat
  // poll: behind the mobile Games tab it is display:none and off screen, and a
  // hidden chat must not spend requests.
  const panelRef = React.useRef<HTMLDivElement>(null);
  // The disclaimer gate is remembered per browser, so it is only shown on the
  // first open. Messages and presence do not start until it is accepted.
  const [disclaimerAccepted, setDisclaimerAccepted] = React.useState(isChatDisclaimerAccepted);
  const [promiseChecked, setPromiseChecked] = React.useState(false);
  const panelOnScreen = useOnScreen(panelRef);
  const chatActive = panelOnScreen && disclaimerAccepted;
  // How many people are on the site right now, straight from the hub.
  const onlineCount = useOnlineCount(chatActive);
  const [nickname, setNickname] = React.useState(() => localStorage.getItem("polytrack_nickname") || `Racer_${Math.floor(100 + Math.random() * 900)}`);
  // What's typed in the name box. It only becomes the chat name once the hub
  // confirms nobody else has it; a taken name snaps back to the current one.
  const [nameDraft, setNameDraft] = React.useState(nickname);
  const [checkingName, setCheckingName] = React.useState(false);
  // The name box stays locked until the five minute wait has passed.
  const [nameCooldownUntil, setNameCooldownUntil] = React.useState(
    () => Date.now() + nicknameCooldownLeft()
  );
  const [nameClock, setNameClock] = React.useState(Date.now);
  const nameWaitMs = Math.max(0, nameCooldownUntil - nameClock);
  const nameLocked = nameWaitMs > 0;

  React.useEffect(() => {
    if (!nameLocked) return;
    const timer = window.setInterval(() => setNameClock(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [nameLocked]);
  const [inputText, setInputText] = React.useState("");
  // A picked photo is shown as a preview until it goes out with the message.
  const [pendingImage, setPendingImage] = React.useState<{ blob: Blob; url: string } | null>(null);
  const [preparingImage, setPreparingImage] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const messageInputRef = React.useRef<HTMLInputElement>(null);
  const [loading, setLoading] = React.useState(true);
  const [sending, setSending] = React.useState(false);
  const [error, setError] = React.useState("");
  // A blocked message has nothing to retry: the writer edits the draft instead.
  const [errorRetryable, setErrorRetryable] = React.useState(true);
  const [refreshing, setRefreshing] = React.useState(false);
  const [showEmojiBar, setShowEmojiBar] = React.useState(false);
  const [showGifPicker, setShowGifPicker] = React.useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = React.useState(false);
  const [isScrolledUp, setIsScrolledUp] = React.useState(false);
  const [unreadCount, setUnreadCount] = React.useState(0);
  const [visibleCount, setVisibleCount] = React.useState(INITIAL_VISIBLE_MESSAGES);
  // Once a page older than the newest 100 is fetched, every loaded message is
  // rendered so new rows can be added above without slicing the history away.
  const [showAllLoaded, setShowAllLoaded] = React.useState(false);
  const [hasMore, setHasMore] = React.useState(false);
  const [loadingOlder, setLoadingOlder] = React.useState(false);
  const hasMoreRef = React.useRef(false);
  const olderCursorRef = React.useRef("");
  const loadingOlderRef = React.useRef(false);
  // The message the reader is looking at, captured just before an older page is
  // inserted above it, so it can be put back on the same pixel afterwards.
  const pendingAnchorRef = React.useRef<{ node: HTMLElement | null; offset: number; height: number } | null>(null);
  // When the log last arrived from the hub, so a reveal only catches up when
  // the copy on screen is actually old.
  const lastLoadedAtRef = React.useRef(0);

  const closeGifPicker = React.useCallback(() => setShowGifPicker(false), []);
  const closeEmojiPicker = React.useCallback(() => setShowEmojiPicker(false), []);

  // The preview belongs to the current selection; replacing or clearing it
  // releases the object URL instead of leaving it alive for the whole visit.
  React.useEffect(() => {
    return () => {
      if (pendingImage) URL.revokeObjectURL(pendingImage.url);
    };
  }, [pendingImage]);

  const scrollContainerRef = React.useRef<HTMLDivElement>(null);
  const messagesEndRef = React.useRef<HTMLDivElement>(null);
  const onSendCallbackRef = React.useRef<((msg: ChatMessage) => void) | null>(null);

  // Smooth scroll to bottom
  const scrollToBottom = React.useCallback((smooth = true) => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({
        top: scrollContainerRef.current.scrollHeight,
        behavior: smooth ? "smooth" : "auto",
      });
      setIsScrolledUp(false);
      setUnreadCount(0);
    }
  }, []);

  // Reveals the next local page, or fetches the next older page from the
  // backend once every loaded message is visible. The message on screen is
  // captured first so it stays exactly where it was while older rows appear.
  const loadOlderMessages = React.useCallback(async () => {
    const container = scrollContainerRef.current;
    if (!container || loadingOlderRef.current || pendingAnchorRef.current) return;
    const anchor = container.querySelector<HTMLElement>("[data-chat-message-id]");
    const captureAnchor = () => {
      pendingAnchorRef.current = {
        node: anchor,
        offset: anchor
          ? anchor.getBoundingClientRect().top - container.getBoundingClientRect().top
          : 0,
        height: container.scrollHeight,
      };
    };

    if (!showAllLoaded && visibleCount < messages.length) {
      captureAnchor();
      setVisibleCount((count) => Math.min(messages.length, count + OLDER_PAGE_SIZE));
      return;
    }

    const cursor = olderCursorRef.current;
    if (!hasMoreRef.current || !cursor) return;
    captureAnchor();
    loadingOlderRef.current = true;
    setLoadingOlder(true);
    setError("");
    try {
      const page = await loadMessagePage(HISTORY_PAGE_SIZE, cursor);
      if (page.messages.length === 0) {
        hasMoreRef.current = false;
        olderCursorRef.current = "";
        setHasMore(false);
        pendingAnchorRef.current = null;
        return;
      }
      const older = page.messages.map((message) => toChatMessage(message));
      hasMoreRef.current = page.hasMore;
      olderCursorRef.current = page.nextCursor;
      setHasMore(page.hasMore);
      setShowAllLoaded(true);
      setMessages((prev) => mergeMessages(older, prev));
    } catch {
      pendingAnchorRef.current = null;
      setError("Older messages could not load. Check your connection, then retry.");
    } finally {
      loadingOlderRef.current = false;
      setLoadingOlder(false);
    }
  }, [messages.length, showAllLoaded, visibleCount]);

  // The two soft bands over the log's edges, shown only while there is more to
  // scroll that way.
  const [scrollEdges, setScrollEdges] = React.useState({ top: false, bottom: false });

  const updateScrollEdges = React.useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const remaining = el.scrollHeight - el.clientHeight - el.scrollTop;
    const top = el.scrollTop > 2;
    const bottom = remaining > 2;
    setScrollEdges((previous) =>
      previous.top === top && previous.bottom === bottom ? previous : { top, bottom }
    );
  }, []);

  // A new message, an older page or a window resize all move the log's edges.
  React.useEffect(() => {
    updateScrollEdges();
    window.addEventListener("resize", updateScrollEdges);
    return () => window.removeEventListener("resize", updateScrollEdges);
  }, [updateScrollEdges, messages.length, visibleCount, showAllLoaded, loading]);

  // Handle scroll detection
  const handleScroll = React.useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceToBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    // Consider scrolled up if more than 120px from bottom
    const scrolledUp = distanceToBottom > 120;
    setIsScrolledUp(scrolledUp);
    if (!scrolledUp) {
      setUnreadCount(0);
    }
    updateScrollEdges();
    // Reaching the top of the log loads the next page of older messages.
    if (el.scrollTop <= 24) void loadOlderMessages();
  }, [loadOlderMessages, updateScrollEdges]);

  const refreshMessages = React.useCallback(async (mode: "full" | "poll" = "full") => {
    if (mode === "full") setRefreshing(true);
    // Stamped when the read starts, so the panel's reveal check cannot fire a
    // second read for the same log while this one is still in flight.
    lastLoadedAtRef.current = Date.now();
    try {
      const page = await loadMessagePage(mode === "poll" ? POLL_LIMIT : FETCH_LIMIT);
      const loaded = page.messages;
      setMessages((prev) => {
        const fetched = loaded.map((message) => toChatMessage(message));
        const next =
          mode === "poll"
            ? mergeMessages(prev, fetched, loadLocalSentMessages())
            : mergeMessages(fetched, loadLocalSentMessages());
        const prevIds = new Set(prev.map((message) => message.id));
        const incoming = next.filter((message) => !prevIds.has(message.id) && message.author !== nickname);
        // Notify only about messages this tab has not seen before.
        if (incoming.length > 0) {
          const newest = incoming[incoming.length - 1];
          notifyNewChatMessage(newest.author, newest.text || "Sent a photo");
          if (isScrolledUp) setUnreadCount((count) => count + incoming.length);
        }
        return next;
      });
      if (mode === "full") {
        hasMoreRef.current = page.hasMore;
        olderCursorRef.current = page.nextCursor;
        setHasMore(page.hasMore);
        setShowAllLoaded(false);
        setVisibleCount(INITIAL_VISIBLE_MESSAGES);
      }
      setError("");
    } catch {
      setError("Chat is offline. Check your connection, then retry.");
    } finally {
      setLoading(false);
      if (mode === "full") setRefreshing(false);
    }
  }, [isScrolledUp, nickname]);

  // The first paint and the interval read through a ref: scrolling or renaming
  // recreates refreshMessages, and that must not turn into another request or
  // restart the timer.
  const refreshMessagesRef = React.useRef(refreshMessages);
  React.useEffect(() => {
    refreshMessagesRef.current = refreshMessages;
  }, [refreshMessages]);

  // The first paint reads the log once, and only after the panel is on screen:
  // a chat hidden behind the phone's Games tab spends no request until it is
  // opened.
  const firstLoadDoneRef = React.useRef(false);
  React.useEffect(() => {
    if (!chatActive || firstLoadDoneRef.current) return;
    firstLoadDoneRef.current = true;
    void refreshMessagesRef.current("full");
  }, [chatActive]);

  // Only read while the panel is on screen. The mount above already loaded the
  // log, so a reveal only catches up once that copy is stale, then settles into
  // the poll.
  React.useEffect(() => {
    if (!chatActive) return;
    // The first paint above already covers a panel that has never been read.
    if (lastLoadedAtRef.current !== 0 && Date.now() - lastLoadedAtRef.current > 15_000) {
      void refreshMessagesRef.current("poll");
    }
    const interval = window.setInterval(() => {
      // Presence keeps a hidden tab counted; it does not need chat reads.
      if (document.visibilityState === "hidden") return;
      void refreshMessagesRef.current("poll");
    }, POLL_MS);
    return () => window.clearInterval(interval);
  }, [chatActive]);

  // The first paint jumps to the newest message; everything after that glides
  // down, so a poll never snaps the log out from under the reader.
  const autoScrolledRef = React.useRef(false);
  React.useEffect(() => {
    if (!disclaimerAccepted || isScrolledUp || messages.length === 0) return;
    scrollToBottom(autoScrolledRef.current);
    autoScrolledRef.current = true;
  }, [messages.length, isScrolledUp, scrollToBottom, disclaimerAccepted]);

  // A reload always lands on the newest message. Browsers restore the scroll
  // position of scrollable panels, and the phone's chat tab starts hidden with
  // no height to scroll, so every early layout pins the log to the bottom.
  // A reader who scrolls away by hand keeps their place.
  const userScrolledRef = React.useRef(false);
  const markUserScroll = React.useCallback(() => {
    userScrolledRef.current = true;
  }, []);
  const pinToLatestOnLoad = React.useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container || userScrolledRef.current) return;
    // Nothing to pin while the panel is hidden: wait for its first layout.
    if (container.scrollHeight <= container.clientHeight) return;
    // An instant jump, not a glide: the newest message is on screen from the
    // first frame, with no animation the browser can interrupt.
    container.scrollTop = container.scrollHeight;
    setIsScrolledUp(false);
    setUnreadCount(0);
  }, []);

  React.useLayoutEffect(() => {
    pinToLatestOnLoad();
  }, [pinToLatestOnLoad, messages.length]);

  // Photos and fonts can change the log's height a frame or two after the first
  // paint, so the newest message is pinned again while the visit settles.
  React.useEffect(() => {
    const timers = [120, 400, 900].map((delay) =>
      window.setTimeout(pinToLatestOnLoad, delay)
    );
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [pinToLatestOnLoad, messages.length, disclaimerAccepted]);

  React.useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => pinToLatestOnLoad());
    observer.observe(container);
    return () => observer.disconnect();
  }, [pinToLatestOnLoad, disclaimerAccepted]);

  React.useEffect(() => {
    window.PolyTrackChat = {
      addMessage: (newMessage) => {
        const message = toChatMessage({
          id: newMessage.id || `msg-${Date.now()}`,
          createdAt: newMessage.createdAt || new Date().toISOString(),
          author: newMessage.author || "Guest",
          text: newMessage.text,
        }, newMessage.from || "racer");
        if (newMessage.author && newMessage.author !== nickname) {
          notifyNewChatMessage(newMessage.author, newMessage.text);
        }
        setMessages((current) => mergeMessages(current, [message]));
        if (!isScrolledUp) {
          setTimeout(() => scrollToBottom(true), 50);
        } else {
          setUnreadCount((c) => c + 1);
        }
      },
      setMessages: (newMessages) => setMessages(newMessages),
      getMessages: () => messages,
      onSend: (callback) => { onSendCallbackRef.current = callback; },
      clear: () => setMessages([]),
    };
  }, [messages, isScrolledUp, scrollToBottom]);

  const handleImagePicked = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Let the same photo be picked again after it has been removed.
    event.target.value = "";
    if (!file) return;
    setPreparingImage(true);
    setError("");
    try {
      const prepared = await prepareChatImage(file);
      setPendingImage({ blob: prepared, url: URL.createObjectURL(prepared) });
    } catch (pickError) {
      setError(pickError instanceof Error ? pickError.message : "That photo could not be added.");
    } finally {
      setPreparingImage(false);
    }
  };

  // A picked GIF waits in the composer like a photo, so it can go out with a
  // caption and gets uploaded through the same hub route on send.
  const handleGifPicked = React.useCallback((gif: Blob) => {
    setError("");
    setPendingImage({ blob: gif, url: URL.createObjectURL(gif) });
  }, []);

  // Picks land at the caret, so an emoji can be added inside a sentence, and
  // the picker stays open for the next one.
  const handleEmojiPicked = React.useCallback((emoji: string) => {
    const input = messageInputRef.current;
    setInputText((current) => {
      const start = input?.selectionStart ?? current.length;
      const end = input?.selectionEnd ?? start;
      const room = Math.max(0, 280 - (current.length - Math.max(0, end - start)));
      const insert = emoji.slice(0, room);
      const next = `${current.slice(0, start)}${insert}${current.slice(end)}`;
      const caret = start + insert.length;
      window.requestAnimationFrame(() => {
        const field = messageInputRef.current;
        if (!field) return;
        field.focus();
        field.setSelectionRange(caret, caret);
      });
      return next;
    });
  }, []);

  const handleAcceptDisclaimer = (event: React.FormEvent) => {
    event.preventDefault();
    if (!promiseChecked) return;
    acceptChatDisclaimer();
    setDisclaimerAccepted(true);
  };

  const handleSendMessage = async (event?: React.FormEvent) => {
    event?.preventDefault();
    if (!disclaimerAccepted) return;
    const cleanText = inputText.trim();
    const photo = pendingImage;
    if ((!cleanText && !photo) || sending) return;
    const limit = checkChatRateLimit();
    if (!limit.allowed) {
      setError(limit.message);
      return;
    }
    setSending(true);
    setError("");
    try {
      // The photo goes up first; the message then stores the hub's path for it.
      const imagePath = photo ? await uploadChatImage(photo.blob) : undefined;
      const saved = await sendMessage(nickname.trim() || "Guest", cleanText, imagePath);
      recordChatSend();
      const message = toChatMessage(saved, "user");
      persistSentMessage(message);
      setMessages((current) => mergeMessages(current, [message]));
      setInputText("");
      setPendingImage(null);
      onSendCallbackRef.current?.(message);
      setTimeout(() => scrollToBottom(true), 60);
    } catch (sendError) {
      if (sendError instanceof ChatSendError && sendError.moderated) {
        setError(sendError.message || "Don't be a naughty boy.");
        setErrorRetryable(false);
      } else {
        setError(sendError instanceof Error ? sendError.message : "Message could not be sent.");
        setErrorRetryable(true);
      }
    } finally {
      setSending(false);
    }
  };

  // Names are first come, first served: switching to a name someone else
  // already has is refused, so every name in the chat belongs to one person.
  const commitNickname = async () => {
    const wanted = nameDraft.trim().slice(0, 24);
    if (!wanted) {
      setNameDraft(nickname);
      return;
    }
    if (wanted === nickname.trim() || checkingName) {
      setNameDraft(nickname);
      return;
    }
    const waitMs = nicknameCooldownLeft();
    if (waitMs > 0) {
      setNameCooldownUntil(Date.now() + waitMs);
      setNameClock(Date.now());
      setNameDraft(nickname);
      setError(`You can change your name once every 5 minutes. Try again in ${formatNicknameWait(waitMs)}.`);
      return;
    }
    setCheckingName(true);
    try {
      const result = await claimChatName(wanted);
      // An older hub can't check names itself, so fall back to the names
      // other people are already using in the chat.
      const usedHere =
        result.ok &&
        !result.checked &&
        messages.some((message) => message.from !== "user" && message.author && sameChatName(message.author, wanted));
      if (!result.ok || usedHere) {
        setNameDraft(nickname);
        setError(result.ok ? "That name is already taken. Pick a new one." : result.error);
        return;
      }
      setNickname(wanted);
      setNameDraft(wanted);
      localStorage.setItem("polytrack_nickname", wanted);
      localStorage.setItem(NICKNAME_COOLDOWN_KEY, String(Date.now()));
      setNameCooldownUntil(Date.now() + NICKNAME_COOLDOWN_MS);
      setNameClock(Date.now());
      setError("");
    } finally {
      setCheckingName(false);
    }
  };

  const visibleMessages = React.useMemo(
    () => (showAllLoaded ? messages : messages.slice(-visibleCount)),
    [messages, showAllLoaded, visibleCount]
  );

  // Keep the reader's place when older messages are prepended: the captured
  // message goes back to the same offset in one instant jump.
  React.useLayoutEffect(() => {
    const container = scrollContainerRef.current;
    const pending = pendingAnchorRef.current;
    pendingAnchorRef.current = null;
    if (!container || !pending) return;
    if (pending.node?.isConnected) {
      const offset =
        pending.node.getBoundingClientRect().top - container.getBoundingClientRect().top;
      container.scrollTop += offset - pending.offset;
      return;
    }
    container.scrollTop += container.scrollHeight - pending.height;
  }, [visibleCount, showAllLoaded, messages.length]);

  const remainingChars = 280 - inputText.length;

  return (
    <div
      ref={panelRef}
      className="solid-3d-panel flex-1 flex flex-col min-h-0 overflow-hidden"
      style={{
        background: "#1d1d1d",
        borderRadius: 16,
        border: "1px solid rgba(255, 255, 255, 0.07)",
      }}
    >
      {/* Chat Top Header */}
      <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-white/[0.06] shrink-0">
        <div className="flex items-center gap-2">
          <div style={CHIP_STYLE} className="p-1.5 text-zinc-300">
            <Radio aria-hidden="true" className="w-3.5 h-3.5" />
          </div>
          <h2 className={`font-semibold text-zinc-200 ${onClose ? "text-sm" : "text-xs"}`}>{title}</h2>
        </div>
        <div className="flex items-center gap-1.5">
          {disclaimerAccepted && (
            <>
          {/* One merged label, and nothing at all until the first heartbeat answers. */}
          {onlineCount !== null && (
            <span
              role="status"
              aria-label={`Live chat, ${onlineCount} ${onlineCount === 1 ? "person" : "people"} online`}
              title="People on the site right now"
              style={CHIP_STYLE}
              className="flex shrink-0 items-center gap-1.5 px-2 py-1"
            >
              <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
              <span className="text-[11px] font-medium tabular-nums text-zinc-200">
                Live · {onlineCount}
              </span>
            </span>
          )}
          <button
            type="button"
            onClick={() => void refreshMessages()}
            disabled={refreshing}
            title="Refresh chat"
            aria-label="Refresh chat"
            style={CHIP_STYLE}
            className="p-1.5 text-zinc-400 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <RefreshCw aria-hidden="true" className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
          </button>
          {error && errorRetryable && (
            <span role="status" className="flex items-center gap-1.5 rounded-full border border-white/[0.07] px-2 py-1">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-zinc-500" />
              <span className="text-[11px] font-medium text-zinc-400">Offline</span>
            </span>
          )}
            </>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              title="Close chat"
              aria-label="Close chat"
              style={CHIP_STYLE}
              className="p-1.5 text-zinc-400 hover:text-white transition-colors cursor-pointer"
            >
              <X aria-hidden="true" className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {!disclaimerAccepted ? (
        <form
          onSubmit={handleAcceptDisclaimer}
          aria-labelledby="chat-disclaimer-title"
          className="flex flex-1 min-h-0 flex-col justify-center gap-4 overflow-y-auto p-5"
        >
          <div className="mx-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-amber-400/20 bg-amber-400/10 text-amber-300">
            <AlertTriangle aria-hidden="true" className="h-5 w-5" />
          </div>
          <div className="text-center">
            <h3 id="chat-disclaimer-title" className="text-sm font-semibold text-zinc-100">
              Before you join the chat
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-zinc-400">{CHAT_DISCLAIMER_TEXT}</p>
          </div>
          <div className="rounded-xl border border-amber-400/15 bg-amber-400/[0.06] px-3 py-2.5 text-[11px] leading-relaxed text-amber-200/90">
            Bad messages are not sent. Chat is also rate limited, so take your time between messages.
          </div>
          <label
            htmlFor="chat-disclaimer-check"
            className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/[0.07] bg-white/[0.03] p-3 transition-colors hover:border-white/[0.14]"
          >
            <input
              id="chat-disclaimer-check"
              name="good-boy"
              type="checkbox"
              checked={promiseChecked}
              onChange={(event) => setPromiseChecked(event.target.checked)}
              className="peer sr-only"
            />
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border border-white/20 bg-white/[0.04] text-zinc-950 transition-colors peer-checked:border-amber-400 peer-checked:bg-amber-400 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-amber-300"
            >
              {promiseChecked && <Check className="h-3 w-3" strokeWidth={3} />}
            </span>
            <span className="min-w-0">
              <span className="block text-xs font-semibold text-zinc-100">{CHAT_PROMISE_TEXT}</span>
              <span className="mt-0.5 block text-[11px] leading-snug text-zinc-500">
                I understand that bad messages are blocked and spam is limited.
              </span>
            </span>
          </label>
          <button
            type="submit"
            disabled={!promiseChecked}
            className="w-full shrink-0 cursor-pointer rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-zinc-950 shadow-sm transition-[background-color,transform] duration-150 ease-out hover:bg-zinc-200 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-30"
          >
            Agree and open chat
          </button>
        </form>
      ) : (
        <>
      {/* Smooth Scrollable Messages Container */}
      <div
        className="flex-1 min-h-0 relative flex flex-col"
        style={{
          background: "rgba(0, 0, 0, 0.16)",
        }}
      >
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          onWheel={markUserScroll}
          onTouchMove={markUserScroll}
          onPointerDown={markUserScroll}
          role="log"
          aria-live="polite"
          aria-relevant="additions"
          aria-label="Chat messages"
          tabIndex={0}
          className="flex-1 overflow-y-auto overscroll-contain p-3 space-y-3 focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-white [scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.15)_transparent]"
          style={{
            WebkitOverflowScrolling: "touch",
            // The scroll position is corrected by hand when a page is
            // prepended; native anchoring would apply the shift a second time.
            overflowAnchor: "none",
          }}
        >
          {messages.length === 0 && !loading && !error && (
            <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
              <Sparkles className="w-6 h-6 text-zinc-600 mb-2" />
              <p className="text-xs font-medium text-zinc-400">No messages yet</p>
              <p className="text-[11px] text-zinc-400 mt-1 max-w-[180px]">
                Say hi or share your best PolyTrack times with fellow racers!
              </p>
            </div>
          )}

          {loading && (
            <div className="flex items-center justify-center py-12 text-xs text-zinc-500 gap-2">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-zinc-600" />
              <span>Connecting to chat…</span>
            </div>
          )}

          {((!showAllLoaded && visibleCount < messages.length) || hasMore) && (
            <div className="flex justify-center pb-1">
              <button
                type="button"
                onClick={() => void loadOlderMessages()}
                disabled={loadingOlder}
                style={CHIP_STYLE}
                className="inline-flex min-h-6 cursor-pointer items-center gap-1.5 px-3 py-1 text-[11px] font-medium text-zinc-300 transition-colors hover:bg-white/[0.08] hover:text-white disabled:cursor-wait disabled:opacity-60"
              >
                {loadingOlder ? (
                  <Loader2 aria-hidden="true" className="h-3 w-3 animate-spin" />
                ) : (
                  <ArrowDown aria-hidden="true" className="h-3 w-3 rotate-180" />
                )}
                <span>{loadingOlder ? "Loading older messages\u2026" : "Load older messages"}</span>
              </button>
            </div>
          )}

          {visibleMessages.map((message) => {
            const isUser = message.from === "user";
            return (
              <div
                key={message.id}
                data-chat-message-id={message.id}
                className={`group flex flex-col transition-opacity duration-150 ease-out ${
                  isUser ? "items-end" : "items-start"
                }`}
              >
                <div className="flex items-center gap-1.5 px-1 mb-1 text-[11px]">
                  <span className="font-semibold text-zinc-300">
                    {censorChatText(message.author)}
                  </span>
                  <span className="text-zinc-500 text-[11px]">
                    {chatTimeLabel(message.createdAt) || message.timestamp}
                  </span>
                </div>

                <div
                  className={`max-w-[88%] whitespace-pre-wrap px-3 py-2 text-xs leading-relaxed break-words shadow-sm transition ${
                    isUser
                      ? "bg-white text-zinc-950 rounded-2xl font-medium"
                      : "text-[#d4d4d8] rounded-2xl"
                  }`}
                  style={
                    isUser
                      ? {}
                                              : {
                            background: "rgba(255, 255, 255, 0.055)",
                            border: "1px solid rgba(255, 255, 255, 0.06)",
                          }
                  }
                >
                  {message.image && <ChatPhoto message={message} />}
                  {message.text ? formatChatText(message.text) : null}
                </div>

              </div>
            );
          })}
          <div ref={messagesEndRef} className="h-1" />
        </div>

        {/* Soft blur over the clipped top and bottom edges of the log. */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 top-0 z-10 h-6 bg-gradient-to-b from-[#171717] via-[#171717]/70 to-transparent backdrop-blur-[2px] transition-opacity duration-200 [mask-image:linear-gradient(to_bottom,black,transparent)] [-webkit-mask-image:linear-gradient(to_bottom,black,transparent)] ${
            scrollEdges.top ? "opacity-100" : "opacity-0"
          }`}
        />
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 bottom-0 z-10 h-6 bg-gradient-to-t from-[#171717] via-[#171717]/70 to-transparent backdrop-blur-[2px] transition-opacity duration-200 [mask-image:linear-gradient(to_top,black,transparent)] [-webkit-mask-image:linear-gradient(to_top,black,transparent)] ${
            scrollEdges.bottom ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Floating "Scroll to latest" button when scrolled up */}
        {isScrolledUp && (
          <button
            type="button"
            onClick={() => scrollToBottom(true)}
            className="absolute bottom-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-800/95 hover:bg-zinc-700 text-white border border-white/10 text-xs font-semibold shadow-lg backdrop-blur-md transition-[background-color,transform] duration-150 ease-out active:scale-95 cursor-pointer z-10 animate-enter"
          >
            <ArrowDown className="w-3.5 h-3.5 text-amber-300" />
            <span>Latest messages</span>
            {unreadCount > 0 && (
              <span className="rounded-full bg-amber-400 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-zinc-950">
                +{unreadCount}
              </span>
            )}
          </button>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="mx-2.5 mb-1.5 flex items-center gap-2 rounded-xl bg-amber-500/10 px-2.5 py-2 text-[11px] text-amber-200 sm:mx-3"
        >
          <AlertTriangle aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
          <span className="min-w-0 flex-1 leading-snug">{error}</span>
          {errorRetryable && (
            <button
              type="button"
              onClick={() => void refreshMessages()}
              className="shrink-0 cursor-pointer rounded-full bg-amber-400/15 px-2 py-0.5 font-medium text-amber-100 transition-colors hover:bg-amber-400/25"
            >
              Retry
            </button>
          )}
        </div>
      )}

      {/* The direct link ad: a text link, with no creative of its own. */}
      <SponsoredLink className="shrink-0 border-t border-white/[0.04] px-3 py-1.5" />

      {/* The pending attachment and the composer share one anchored block, so
          the GIF picker drops up above all of it. */}
      <div className="relative shrink-0">
      <div className="px-3 pt-2 pb-1 border-t border-white/[0.06] flex items-center justify-between gap-1 shrink-0 bg-white/[0.01]">
        {/* GIF and emoji sit together so the emoji button stays right beside GIF. */}
        <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          data-gif-toggle
          onClick={() => {
            setShowEmojiPicker(false);
            setShowGifPicker((open) => !open);
          }}
          disabled={sending}
          aria-label="Search GIFs"
          aria-expanded={showGifPicker}
          title="Send a GIF"
          className={`flex h-6 shrink-0 cursor-pointer items-center justify-center rounded-md border px-1.5 text-[9px] font-bold leading-none tracking-[0.02em] text-white transition-colors disabled:cursor-not-allowed disabled:opacity-30 ${
            showGifPicker
              ? "border-violet-400 bg-violet-700"
              : "border-violet-500 bg-violet-600 hover:border-violet-400 hover:bg-violet-500"
          }`}
        >
          GIF
        </button>
        <button
          type="button"
          data-emoji-toggle
          onClick={() => {
            setShowGifPicker(false);
            setShowEmojiPicker((open) => !open);
          }}
          disabled={sending}
          aria-label="Insert an emoji"
          aria-expanded={showEmojiPicker}
          title="Add an emoji"
          className={`flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md border text-zinc-900 transition-colors disabled:cursor-not-allowed disabled:opacity-30 ${
            showEmojiPicker
              ? "border-amber-400 bg-amber-600"
              : "border-amber-400 bg-amber-500 hover:border-amber-300 hover:bg-amber-400"
          }`}
        >
          <Smile aria-hidden="true" className="h-3 w-3" />
        </button>
        </div>
        <span className="text-[11px] text-zinc-500 font-mono shrink-0 pl-1">
          {remainingChars <= 40 ? `${remainingChars} left` : ""}
        </span>
        <a
          href={BUG_REPORT_FORM_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Report a bug or request a feature"
          title="Report a bug or request a feature"
          className="flex h-6 shrink-0 items-center justify-center gap-1 rounded-md border border-red-500/60 bg-red-600/90 px-1.5 text-[10px] font-semibold leading-none text-white transition-colors hover:border-red-400 hover:bg-red-500"
        >
          <Bug aria-hidden="true" className="h-3 w-3" />
          <span>Bug</span>
        </a>
      </div>

      {pendingImage && (
        <div className="flex shrink-0 items-center gap-2.5 border-t border-white/[0.04] bg-[#191919] px-3 pt-2">
          <div className="relative">
            <GifImage
              src={pendingImage.url}
              blob={pendingImage.blob}
              alt="Photo ready to send"
              className="h-12 w-12 rounded-lg object-cover"
            />
            <button
              type="button"
              onClick={() => setPendingImage(null)}
              aria-label="Remove photo"
              title="Remove photo"
              className="absolute -right-1.5 -top-1.5 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-zinc-800 text-zinc-300 ring-1 ring-white/15 transition-colors hover:bg-zinc-700 hover:text-white"
            >
              <X aria-hidden="true" className="h-3 w-3" />
            </button>
          </div>
          <span className="text-[11px] text-zinc-400">
            {pendingImage.blob.type === "image/gif" ? "GIF ready to send" : "Photo ready to send"}
          </span>
        </div>
      )}

      {showGifPicker && (
        <GifPicker onPick={handleGifPicked} onClose={closeGifPicker} />
      )}

      {showEmojiPicker && (
        <EmojiPicker onPick={handleEmojiPicked} onClose={closeEmojiPicker} />
      )}

      {/* Input Form with Enter-to-send */}
      <form
        onSubmit={handleSendMessage}
        className="p-2.5 sm:p-3 border-t border-white/[0.04] flex items-center gap-2 shrink-0 bg-[#191919]"
      >
        <label htmlFor="chat-name" className="sr-only">
          Your display name
        </label>
        <input
          id="chat-name"
          name="nickname"
          type="text"
          value={nameDraft}
          onChange={(event) => setNameDraft(event.target.value)}
          onBlur={() => void commitNickname()}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              void commitNickname();
              messageInputRef.current?.focus();
            } else if (event.key === "Escape") {
              setNameDraft(nickname);
            }
          }}
          disabled={checkingName || nameLocked}
          aria-busy={checkingName}
          placeholder="Nickname"
          title={
            nameLocked
              ? `You can change your name once every 5 minutes. Try again in ${formatNicknameWait(nameWaitMs)}.`
              : "Your display name in chat. You can change it once every 5 minutes."
          }
          maxLength={24}
          autoComplete="nickname"
          spellCheck={false}
          style={{
            ...CHIP_STYLE,
            borderRadius: 8,
            background: "rgba(255, 255, 255, 0.04)",
          }}
          className="w-20 shrink-0 px-2.5 py-2 text-[11px] font-medium text-[#caccd2] placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-white/20"
        />

        <div className="relative min-w-0 flex-1">
          <label htmlFor="chat-message" className="sr-only">
            Message
          </label>
          <input
            id="chat-message"
            ref={messageInputRef}
            name="message"
            type="text"
            value={inputText}
            onChange={(event) => setInputText(event.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void handleSendMessage();
              }
            }}
            placeholder={pendingImage ? "Add a caption" : "Message"}
            maxLength={280}
            enterKeyHint="send"
            autoComplete="off"
            style={{
              ...CHIP_STYLE,
              borderRadius: 8,
              background: "rgba(255, 255, 255, 0.04)",
            }}
            className="w-full px-3 py-2 pr-16 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-white/20"
          />
          <kbd
            aria-hidden="true"
            className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 font-mono text-[10px] font-medium text-zinc-500 sm:block"
          >
            ↵ Enter
          </kbd>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept={CHAT_IMAGE_ACCEPT}
          className="hidden"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(event) => void handleImagePicked(event)}
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={sending || preparingImage}
          aria-label="Send a photo"
          title="Send a photo"
          style={{ borderRadius: 8 }}
          className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center text-zinc-300 transition-colors hover:bg-white/[0.08] hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
        >
          {preparingImage ? (
            <Loader2 aria-hidden="true" className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <ImagePlus aria-hidden="true" className="w-3.5 h-3.5" />
          )}
        </button>

        <button
          type="submit"
          disabled={(!inputText.trim() && !pendingImage) || sending}
          aria-label={sending ? "Sending message" : "Send message"}
          style={{
            borderRadius: 8,
          }}
          className="flex items-center justify-center w-8 h-8 bg-white text-zinc-950 hover:bg-zinc-200 disabled:opacity-30 disabled:cursor-not-allowed transition-[background-color,transform] duration-150 ease-out active:scale-95 cursor-pointer shrink-0 shadow-sm"
        >
          <Send aria-hidden="true" className={`w-3.5 h-3.5 ${sending ? "animate-pulse" : ""}`} />
        </button>
      </form>
      </div>
        </>
      )}
    </div>
  );
}
