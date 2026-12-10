// The sponsor's direct link. The resume popup opens it on every second
// "Continue to <game>" click, and the ad-free reward offers the same link, so
// the visitor stays in the hub while the offer opens in its own tab.
export const SPONSOR_OFFER_URL = "https://asiafilm.org/4/a4cde414575965d242593c10e8c5b999";

const SPONSOR_OFFER_EVERY = 2;
const SPONSOR_CLICK_KEY = "polytrack_sponsor_continue_clicks";

// Kept outside localStorage so a browser that refuses storage still counts
// clicks for the current page.
let memoryClicks = 0;

/** Counts one Continue click and says whether this one opens the offer. */
export function consumeSponsorOfferClick(): boolean {
  let clicks = memoryClicks + 1;
  try {
    const stored = Number(localStorage.getItem(SPONSOR_CLICK_KEY));
    clicks = (Number.isFinite(stored) && stored > 0 ? Math.floor(stored) : 0) + 1;
    localStorage.setItem(SPONSOR_CLICK_KEY, String(clicks));
  } catch {
    // Storage is optional; the in-memory count still holds this visit.
  }
  memoryClicks = clicks;
  return clicks % SPONSOR_OFFER_EVERY === 0;
}

/**
 * Opens the sponsor offer in a background tab, leaving the visitor where they
 * were. The window is requested straight from the click so popup blockers
 * accept it, then focus is handed back to this tab so the game that is already
 * playing on screen is not replaced by the offer.
 */
export function openSponsorOfferInBackground(): void {
  const opened = window.open(SPONSOR_OFFER_URL, "_blank");
  if (opened) {
    // noopener in the features string would hide the handle, so drop the
    // reference to this page by hand instead.
    try {
      opened.opener = null;
    } catch {
      // Some browsers refuse the assignment on a cross-origin handle.
    }
    try {
      opened.blur();
    } catch {
      // Focus control is best effort.
    }
    window.focus();
    return;
  }
  // A popup blocker refused the window; a plain link click still opens a tab.
  const link = document.createElement("a");
  link.href = SPONSOR_OFFER_URL;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  link.remove();
}
