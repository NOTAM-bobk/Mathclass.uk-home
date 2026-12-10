import * as React from "react";
import { loadPageViews, recordPageView } from "@/lib/hubApi";
import { useOnScreen } from "@/lib/useOnScreen";

// The chip re-reads the total once an hour: visits change slowly, and an open
// tab does not need to follow every other visitor minute by minute.
const VIEW_REFRESH_MS = 3_600_000;
// A reveal only refreshes a number that is truly old, so scrolling the chip off
// screen and back costs no request.
const VIEW_STALE_MS = 600_000;

// Seven-segment layout: each entry is a 7-bit mask, one bit per segment in SEGMENT_PATHS order.
const SEGMENT_MAP: number[] = [63, 6, 91, 79, 102, 109, 125, 7, 127, 111];

const SEGMENT_PATHS: string[] = [
  "M2.5 1h7",
  "M11 2.5v6.5",
  "M11 12v6.5",
  "M2.5 20h7",
  "M1 12v6.5",
  "M1 2.5v6.5",
  "M2.5 10.5h7",
];

function SegmentDigit({ digit }: { digit: number }) {
  const segments = SEGMENT_MAP[digit] ?? 0;

  return (
    <svg
      aria-hidden="true"
      className="h-7 w-[17px] shrink-0 sm:h-8 sm:w-5"
      viewBox="0 0 12 21"
    >
      {SEGMENT_PATHS.map((path, i) => (
        <path
          key={i}
          d={path}
          fill="none"
          strokeLinecap="round"
          strokeWidth="1.7"
          className={(segments >> i) & 1 ? "stroke-zinc-100" : "stroke-zinc-800"}
        />
      ))}
    </svg>
  );
}

function NumberTicker({ end }: { end: number }) {
  const [value, setValue] = React.useState(0);
  // A refresh ticks from the number on screen, not back up from zero.
  const rendered = React.useRef(0);

  React.useEffect(() => {
    const from = rendered.current;
    if (from === end) {
      setValue(end);
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      rendered.current = end;
      setValue(end);
      return;
    }

    const started = performance.now();
    const duration = 1100;
    let frame = 0;

    const animate = (now: number) => {
      const progress = Math.min((now - started) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = from + (end - from) * eased;
      rendered.current = next;
      setValue(next);
      if (progress < 1) frame = requestAnimationFrame(animate);
    };

    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [end]);

  const digits = Math.floor(value)
    .toString()
    .split("")
    .map(Number);

  return (
    <div className="inline-flex items-center gap-px">
      {digits.map((digit, i) => (
        <SegmentDigit key={`${i}-${digit}`} digit={digit} />
      ))}
    </div>
  );
}

const CHIP_STYLE: React.CSSProperties = {
  borderRadius: 999,
  background: "transparent",
  border: "1px solid rgba(255, 255, 255, 0.07)",
};

export function VisitorCounter() {
  const [count, setCount] = React.useState<number | null>(null);
  const [offline, setOffline] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const onScreen = useOnScreen(rootRef);
  // When the total last came back, so a reveal only refreshes a stale number.
  const lastReadAtRef = React.useRef(0);

  React.useEffect(() => {
    let cancelled = false;
    recordPageView()
      .then((total) => {
        lastReadAtRef.current = Date.now();
        if (!cancelled) setCount(total);
      })
      .catch(() => {
        if (cancelled) return;
        setOffline(true);
        setCount(Number(sessionStorage.getItem("polytrack_last_view_count") || 1));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Only re-read while the chip is on screen. The visit was already counted
  // above, so a reveal only refreshes when that number is stale, then keeps the
  // interval.
  React.useEffect(() => {
    if (!onScreen) return;
    let cancelled = false;
    const read = () => {
      if (document.visibilityState === "hidden") return;
      loadPageViews()
        .then((total) => {
          lastReadAtRef.current = Date.now();
          if (!cancelled) setCount(total);
        })
        .catch(() => {});
    };
    if (Date.now() - lastReadAtRef.current > VIEW_STALE_MS) read();
    const refresh = window.setInterval(read, VIEW_REFRESH_MS);
    return () => {
      cancelled = true;
      window.clearInterval(refresh);
    };
  }, [onScreen]);

  React.useEffect(() => {
    if (count !== null) sessionStorage.setItem("polytrack_last_view_count", String(count));
  }, [count]);

  return (
    <div
      ref={rootRef}
      className="solid-3d-panel w-full px-4 py-3 flex items-center justify-between gap-3"
      style={{
        background: "#1d1d1d",
        borderRadius: 16,
        border: "1px solid rgba(255, 255, 255, 0.07)",
      }}
      title={offline ? "Showing the last saved total" : "Total visits to this site"}
    >
      <div className="flex items-center gap-2">
        <span
          style={CHIP_STYLE}
          className="inline-flex items-center px-2.5 py-1 text-[11px] font-medium leading-tight text-[#8B9099]"
        >
          Visits
        </span>
      </div>
      <div
        style={{
          borderRadius: 12,
          background: "rgba(0, 0, 0, 0.22)",
          border: "1px solid rgba(255, 255, 255, 0.06)",
          padding: "3px 8px",
        }}
        className="flex items-center justify-center"
        role="img"
        aria-label={
          count === null
            ? "Loading total visits"
            : `${count.toLocaleString("en-US")} total visits`
        }
      >
        {count === null ? (
          <span aria-hidden="true" className="flex h-7 items-center px-1 font-mono text-lg leading-none text-zinc-500 sm:h-8">
            —
          </span>
        ) : (
          <NumberTicker end={count} />
        )}
      </div>
    </div>
  );
}
