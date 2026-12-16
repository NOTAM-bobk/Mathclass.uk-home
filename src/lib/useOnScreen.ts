import * as React from "react";

/**
 * Whether an element is actually on screen. The chat panel and the visitor
 * counter are mounted but display:none behind the mobile tabs, and polling
 * from a panel nobody can see is pure requests.
 *
 * Falls back to true where IntersectionObserver is unavailable, so the feature
 * still works in older browsers.
 */
export function useOnScreen<T extends Element>(ref: React.RefObject<T | null>): boolean {
  const [onScreen, setOnScreen] = React.useState(
    () => typeof IntersectionObserver === "undefined"
  );

  React.useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => setOnScreen(entries[entries.length - 1]?.isIntersecting ?? false),
      { threshold: 0 }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);

  return onScreen;
}
