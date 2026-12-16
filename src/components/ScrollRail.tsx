import * as React from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

// A visible side scrollbar for a panel that scrolls inside the page. The
// browser's own scrollbars are hidden or too thin to grab on some devices, so
// this rail gives the reader a large thumb to drag, a track to click and arrow
// buttons to hold down. It stays in step with normal wheel, touch and keyboard
// scrolling because it reads the target element's scroll position.

const MIN_THUMB_PX = 44;
const ARROW_STEP_PX = 88;
const HOLD_DELAY_MS = 280;
const HOLD_INTERVAL_MS = 48;

interface RailMetrics {
  scrollable: boolean;
  thumbTop: number;
  thumbHeight: number;
  progress: number;
}

const EMPTY_METRICS: RailMetrics = { scrollable: false, thumbTop: 0, thumbHeight: 0, progress: 0 };

function measure(element: HTMLElement, trackHeight: number): RailMetrics {
  const maxScroll = element.scrollHeight - element.clientHeight;
  if (maxScroll <= 1 || trackHeight <= 0) return EMPTY_METRICS;
  const thumbHeight = Math.min(
    trackHeight,
    Math.max(MIN_THUMB_PX, Math.round((trackHeight * element.clientHeight) / element.scrollHeight))
  );
  const maxTop = Math.max(0, trackHeight - thumbHeight);
  const progress = Math.min(1, Math.max(0, element.scrollTop / maxScroll));
  return {
    scrollable: true,
    thumbTop: Math.round(maxTop * progress),
    thumbHeight,
    progress,
  };
}

export function ScrollRail({
  targetRef,
  label = "Scroll",
  controlsId,
  className = "",
}: {
  targetRef: React.RefObject<HTMLElement | null>;
  label?: string;
  controlsId?: string;
  className?: string;
}) {
  const trackRef = React.useRef<HTMLDivElement>(null);
  const [metrics, setMetrics] = React.useState<RailMetrics>(EMPTY_METRICS);
  const metricsRef = React.useRef(metrics);
  metricsRef.current = metrics;
  const [dragging, setDragging] = React.useState(false);
  const dragRef = React.useRef<{ pointerId: number; startY: number; startScrollTop: number } | null>(null);
  const holdRef = React.useRef<{ delay: number | null; timer: number | null }>({ delay: null, timer: null });

  const update = React.useCallback(() => {
    const element = targetRef.current;
    const track = trackRef.current;
    if (!element || !track) return;
    const next = measure(element, track.clientHeight);
    setMetrics((previous) =>
      previous.scrollable === next.scrollable &&
      previous.thumbTop === next.thumbTop &&
      previous.thumbHeight === next.thumbHeight &&
      previous.progress === next.progress
        ? previous
        : next
    );
  }, [targetRef]);

  React.useEffect(() => {
    const element = targetRef.current;
    if (!element) return;
    update();
    element.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null;
    observer?.observe(element);
    if (element.firstElementChild) observer?.observe(element.firstElementChild);
    if (trackRef.current) observer?.observe(trackRef.current);
    return () => {
      element.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      observer?.disconnect();
    };
  }, [targetRef, update]);

  const stopHold = React.useCallback(() => {
    if (holdRef.current.delay !== null) {
      window.clearTimeout(holdRef.current.delay);
      holdRef.current.delay = null;
    }
    if (holdRef.current.timer !== null) {
      window.clearInterval(holdRef.current.timer);
      holdRef.current.timer = null;
    }
  }, []);

  React.useEffect(() => stopHold, [stopHold]);

  const scrollStep = React.useCallback(
    (direction: 1 | -1) => {
      targetRef.current?.scrollBy({ top: direction * ARROW_STEP_PX, behavior: "auto" });
    },
    [targetRef]
  );

  // Press and hold an arrow to keep scrolling; a quick press scrolls one step.
  const startHold =
    (direction: 1 | -1) => (event: React.PointerEvent<HTMLButtonElement>) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      event.preventDefault();
      stopHold();
      scrollStep(direction);
      holdRef.current.delay = window.setTimeout(() => {
        holdRef.current.delay = null;
        holdRef.current.timer = window.setInterval(() => scrollStep(direction), HOLD_INTERVAL_MS);
      }, HOLD_DELAY_MS);
    };

  // Pointer presses already stepped on pointerdown; only keyboard activation
  // (Enter or Space) arrives as a click with no pointer count.
  const onArrowClick = (direction: 1 | -1) => (event: React.MouseEvent<HTMLButtonElement>) => {
    if (event.detail === 0) scrollStep(direction);
  };

  const onTrackPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const element = targetRef.current;
    const track = trackRef.current;
    if (!element || !track) return;
    event.preventDefault();
    const rect = track.getBoundingClientRect();
    const y = event.clientY - rect.top;
    const { thumbTop, thumbHeight } = metricsRef.current;
    const page = Math.max(140, Math.round(element.clientHeight * 0.85));
    if (y < thumbTop) element.scrollBy({ top: -page, behavior: "smooth" });
    else if (y > thumbTop + thumbHeight) element.scrollBy({ top: page, behavior: "smooth" });
  };

  const onThumbPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const element = targetRef.current;
    if (!element) return;
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { pointerId: event.pointerId, startY: event.clientY, startScrollTop: element.scrollTop };
    setDragging(true);
  };

  const onThumbPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const element = targetRef.current;
    const track = trackRef.current;
    if (!element || !track) return;
    const trackHeight = track.clientHeight;
    const maxScroll = element.scrollHeight - element.clientHeight;
    const current = measure(element, trackHeight);
    const maxTop = trackHeight - current.thumbHeight;
    if (maxScroll <= 0 || maxTop <= 0) return;
    const next = drag.startScrollTop + ((event.clientY - drag.startY) * maxScroll) / maxTop;
    element.scrollTop = Math.min(maxScroll, Math.max(0, next));
  };

  const endThumbDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current?.pointerId !== event.pointerId) return;
    dragRef.current = null;
    setDragging(false);
  };

  const onThumbKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const element = targetRef.current;
    if (!element) return;
    const page = Math.max(120, Math.round(element.clientHeight * 0.85));
    switch (event.key) {
      case "ArrowDown":
        element.scrollBy({ top: 56 });
        break;
      case "ArrowUp":
        element.scrollBy({ top: -56 });
        break;
      case "PageDown":
        element.scrollBy({ top: page });
        break;
      case "PageUp":
        element.scrollBy({ top: -page });
        break;
      case "Home":
        element.scrollTo({ top: 0 });
        break;
      case "End":
        element.scrollTo({ top: element.scrollHeight });
        break;
      default:
        return;
    }
    event.preventDefault();
  };

  const percent = Math.round(metrics.progress * 100);

  return (
    <div
      aria-hidden={metrics.scrollable ? undefined : true}
      // On phones the fixed bottom navigation covers the panel's lower edge, so
      // the rail stops above it and its down arrow stays visible and tappable.
      className={`absolute bottom-[4.5rem] right-1 top-1 z-20 flex w-5 touch-none select-none flex-col items-center gap-1 transition-opacity duration-150 md:bottom-1 ${
        metrics.scrollable ? "opacity-100" : "pointer-events-none opacity-0"
      } ${className}`}
    >
      <button
        type="button"
        aria-label={`${label} up`}
        title="Scroll up"
        tabIndex={metrics.scrollable ? 0 : -1}
        onPointerDown={startHold(-1)}
        onPointerUp={stopHold}
        onPointerLeave={stopHold}
        onPointerCancel={stopHold}
        onBlur={stopHold}
        onClick={onArrowClick(-1)}
        className="flex h-6 w-full shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/[0.06] bg-[#242426] text-zinc-300 shadow-[0_2px_8px_rgba(0,0,0,0.35)] transition-colors hover:bg-zinc-700 hover:text-white active:bg-zinc-600"
      >
        <ChevronUp aria-hidden="true" className="h-3.5 w-3.5" />
      </button>

      <div
        ref={trackRef}
        onPointerDown={onTrackPointerDown}
        className="relative w-full flex-1 cursor-pointer rounded-full bg-white/[0.055]"
      >
        <div
          role="scrollbar"
          aria-label={label}
          aria-orientation="vertical"
          aria-controls={controlsId}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-valuetext={`${percent}%`}
          tabIndex={metrics.scrollable ? 0 : -1}
          onPointerDown={onThumbPointerDown}
          onPointerMove={onThumbPointerMove}
          onPointerUp={endThumbDrag}
          onPointerCancel={endThumbDrag}
          onLostPointerCapture={endThumbDrag}
          onKeyDown={onThumbKeyDown}
          style={{ top: metrics.thumbTop, height: metrics.thumbHeight }}
          className={`absolute left-1/2 w-2.5 -translate-x-1/2 rounded-full transition-colors ${
            dragging ? "cursor-grabbing bg-zinc-200" : "cursor-grab bg-zinc-500 hover:bg-zinc-300"
          }`}
        />
      </div>

      <button
        type="button"
        aria-label={`${label} down`}
        title="Scroll down"
        tabIndex={metrics.scrollable ? 0 : -1}
        onPointerDown={startHold(1)}
        onPointerUp={stopHold}
        onPointerLeave={stopHold}
        onPointerCancel={stopHold}
        onBlur={stopHold}
        onClick={onArrowClick(1)}
        className="flex h-6 w-full shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/[0.06] bg-[#242426] text-zinc-300 shadow-[0_2px_8px_rgba(0,0,0,0.35)] transition-colors hover:bg-zinc-700 hover:text-white active:bg-zinc-600"
      >
        <ChevronDown aria-hidden="true" className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
