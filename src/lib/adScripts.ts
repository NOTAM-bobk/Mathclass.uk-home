// The sponsor ad codes. Each code is a script tag: the browser runs it and the
// network opens its own popunder. Only the in-game resume popup runs a code.
// Every second game click opens the smart link instead (src/lib/sponsorAd.ts).
export interface AdCode {
  src: string;
  host: string;
}

// Runs when the visitor presses "Resume to game" in the in-game popup.
export const AD_CODE_RESUME: AdCode = {
  src: "https://abscloud.org/1/5e20f782466f1f014326afca39c2bb8c",
  host: "abscloud.org",
};

// The 160x300 sponsor banner is not here: it runs in its own frame in the
// bottom-left popup (src/components/CatalogAdSlot.tsx).

// How long the code gets to open its own tab. The popunder opens after the
// script has run, so this wait covers a slow network as well as a failure.
const POPUNDER_WAIT_MS = 3000;

// Each code stays in the page once. A later click swaps the old tag for a
// fresh one, so the network runs the code again and shows another ad.
const mounted = new Map<string, HTMLScriptElement>();

/**
 * Opens a link in a new tab. A popup blocker may refuse it, so the caller
 * learns whether a tab really opened and can try again while the click is
 * still fresh. The referrer is kept: Adsterra attributes the visit to this
 * site from it and counts no impression without it.
 */
function openInNewTab(url: string): boolean {
  const tab = window.open(url, "_blank");
  if (tab) {
    try {
      tab.opener = null;
    } catch {
      // Some browsers refuse the assignment on a cross-origin handle.
    }
  }
  return Boolean(tab);
}

/**
 * Runs one ad code. Call it straight from a click handler.
 *
 * The network's popunder opens a tab through window.open, so this watches that
 * call. If the script fails, or the tab never opens, the fallback link (the
 * smart link) takes its place.
 */
export function showAdCode(code: AdCode, fallbackUrl?: string): void {
  if (typeof document === "undefined") return;
  mounted.get(code.src)?.remove();

  let opened = false;
  const nativeOpen = window.open;
  let timer = 0;

  const wrapper = function (this: Window, ...args: Parameters<typeof window.open>) {
    const result = nativeOpen.apply(this, args);
    // A blocked popup returns null, so count only a tab that really opened.
    if (result) opened = true;
    return result;
  } as typeof window.open;

  const finish = () => {
    window.clearTimeout(timer);
    if (window.open === wrapper) window.open = nativeOpen;
  };

  // The fallback runs while the click is still fresh, so a blocked tab can be
  // tried again up to the timer. It opens once, and only when no tab opened.
  const openFallback = () => {
    if (opened || !fallbackUrl) return;
    opened = openInNewTab(fallbackUrl);
  };

  window.open = wrapper;

  const script = document.createElement("script");
  script.async = true;
  script.setAttribute("data-cfasync", "false");
  script.src = code.src;
  script.dataset.adCode = code.src;
  script.onerror = () => {
    script.remove();
    if (mounted.get(code.src) === script) mounted.delete(code.src);
    finish();
    openFallback();
  };
  document.body.appendChild(script);
  mounted.set(code.src, script);

  timer = window.setTimeout(() => {
    finish();
    openFallback();
  }, POPUNDER_WAIT_MS);
}
