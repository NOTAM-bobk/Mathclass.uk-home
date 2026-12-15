// iPad and Android draw the screen keyboard on top of the page instead of
// shrinking it. A game that pins its text box to the bottom of the screen
// (Krillion's answer bar is one) then sits underneath the keyboard. The browser
// scrolls the page to bring the box back, and that scroll closes the keyboard.
//
// Lifting the fixed box by the height of the keyboard keeps the box in sight,
// so the browser has no reason to scroll and the keyboard stays open. Only the
// fixed element that holds the focused field moves; the rest of the game stays
// where it is. The lift is removed as soon as the keyboard goes away.
export function keepGameKeyboardOpen(frame: HTMLIFrameElement | null) {
  if (!frame) return;
  let win: (Window & typeof globalThis) | null = null;
  let doc: Document | null = null;
  try {
    win = frame.contentWindow as (Window & typeof globalThis) | null;
    doc = frame.contentDocument;
  } catch {
    // A game on another origin cannot be reached from here.
    return;
  }
  if (!win || !doc) return;

  const viewport = win.visualViewport;
  if (!viewport) return;

  let lifted: HTMLElement | null = null;
  let originalTransform = "";

  const restore = () => {
    if (!lifted) return;
    lifted.style.transform = originalTransform;
    lifted = null;
  };

  const apply = () => {
    const keyboard = Math.max(0, win.innerHeight - viewport.height - viewport.offsetTop);
    if (keyboard < 80) {
      restore();
      return;
    }
    const active = doc.activeElement as HTMLElement | null;
    if (!active || !/^(INPUT|TEXTAREA)$/.test(active.tagName)) {
      restore();
      return;
    }
    let node: HTMLElement | null = active;
    while (node && node !== doc.body) {
      const style = win.getComputedStyle(node);
      if (style.position === "fixed" && style.bottom !== "auto") break;
      node = node.parentElement;
    }
    if (!node || node === doc.body) {
      restore();
      return;
    }
    if (lifted && lifted !== node) restore();
    if (!lifted) {
      originalTransform = node.style.transform || "";
      lifted = node;
    }
    node.style.transform = `translateY(-${keyboard}px)`;
  };

  viewport.addEventListener("resize", apply);
  viewport.addEventListener("scroll", apply);
  // The keyboard takes a moment to slide in, so check again after it settles.
  doc.addEventListener(
    "focusin",
    () => {
      win.setTimeout(apply, 250);
      win.setTimeout(apply, 700);
    },
    true
  );
  doc.addEventListener(
    "focusout",
    () => {
      win.setTimeout(apply, 200);
    },
    true
  );
}
