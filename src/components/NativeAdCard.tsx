import * as React from "react";

// The network's native banner (300x250 or wider), shown as one card inside the
// game catalog. It is built like a game card: the same rounded frame, the same
// art area and the same name bar, so it reads as part of the shelf instead of a
// box glued on top of the games.
//
// The network's code needs a container with a fixed id in its own document. The
// first card renders that container in the page and loads the script once. A
// second card on the same page would repeat the id, so a card with `framed`
// runs the same code in its own frame instead.
const NATIVE_KEY = "c024b637b5d846bb70584c37eac7bb0a";
const NATIVE_SRC = `https://bauval.org/21/${NATIVE_KEY}`;
// How long the network gets to fill the card before an empty one goes away.
const FILL_WAIT_MS = 10_000;
const FILL_MARKS = "iframe, img, ins, a, svg, video, canvas";

function nativeDoc(): string {
  return `<!doctype html><html><head><meta charset="utf-8"><base target="_blank">
<meta name="color-scheme" content="dark"><style>
html,body{margin:0;padding:0;background:transparent;overflow:hidden;color-scheme:dark}
img{max-width:100%;height:auto;display:block}
</style></head><body>
<div id="container-${NATIVE_KEY}"></div>
<script async fetchpriority="high" data-cfasync="false" src="${NATIVE_SRC}"><\/script>
</body></html>`;
}

function nativeFilled(container: HTMLElement | null): boolean {
  if (!container) return false;
  return Boolean(container.querySelector(FILL_MARKS));
}

/** True when the frame holds the banner. An empty frame still shows about:blank. */
function frameFilled(frame: HTMLIFrameElement | null): boolean {
  try {
    return nativeFilled(frame?.contentDocument?.body ?? null);
  } catch {
    // A frame we cannot read has navigated to the ad itself, so it is filled.
    return true;
  }
}

/** True once the page script for this key is in the page. */
function hasNativeScript(): boolean {
  return Boolean(document.querySelector(`script[data-native-ad="${NATIVE_KEY}"]`));
}

export function NativeAdCard({
  className = "",
  framed = false,
}: {
  className?: string;
  // Run the banner in its own frame. Use this for every card after the first
  // one, because the network's container id must appear only once per document.
  framed?: boolean;
}) {
  const slotRef = React.useRef<HTMLDivElement>(null);
  const frameRef = React.useRef<HTMLIFrameElement>(null);
  // null: still waiting for the network. false: it stayed empty, so no card.
  const [filled, setFilled] = React.useState<boolean | null>(null);

  React.useEffect(() => {
    if (!framed && !hasNativeScript()) {
      const script = document.createElement("script");
      script.async = true;
      script.src = NATIVE_SRC;
      script.setAttribute("fetchpriority", "high");
      script.setAttribute("data-cfasync", "false");
      script.setAttribute("data-native-ad", NATIVE_KEY);
      document.body.appendChild(script);
    }

    // An ad blocker or an unfilled slot leaves the card empty. It then goes
    // away, so no blank box sits in the grid.
    const timer = window.setTimeout(() => {
      setFilled(framed ? frameFilled(frameRef.current) : nativeFilled(slotRef.current));
    }, FILL_WAIT_MS);
    return () => window.clearTimeout(timer);
  }, [framed]);

  if (filled === false) return null;

  return (
    <article
      aria-label="Sponsored"
      className={`game-card native-ad-card group relative flex w-full flex-col overflow-hidden rounded-[12px] border border-white/[0.07] bg-[#1d1d1d] transition-transform duration-150 ease-out ${className}`}
    >
      <div className="native-ad-card__slot relative flex w-full items-center justify-center">
        {framed ? (
          <iframe
            ref={frameRef}
            title="Sponsored"
            srcDoc={nativeDoc()}
            scrolling="no"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            style={{
              border: 0,
              display: "block",
              width: "100%",
              height: "100%",
              background: "transparent",
              colorScheme: "dark",
            }}
          />
        ) : (
          <div
            ref={slotRef}
            id={`container-${NATIVE_KEY}`}
            className="flex w-full items-center justify-center"
          />
        )}
      </div>

      <div className="flex min-w-0 items-center gap-2 px-3 py-2">
        <h4 className="min-w-0 flex-1 truncate text-[14px] font-semibold leading-5 text-zinc-100">
          Sponsored
        </h4>
        <span className="shrink-0 rounded-full bg-white/[0.06] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-zinc-400">
          Ad
        </span>
      </div>
    </article>
  );
}
