import * as React from "react";
import { useAdFreeActive } from "@/lib/adFree";

// This marks <html> while a free ad free hour runs so ad styles can react.
// A game on screen already adds game-running to <html> for the same reason.
export function SocialAdBar() {
  const adFree = useAdFreeActive();

  React.useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("ad-free-hour", adFree);
    return () => root.classList.remove("ad-free-hour");
  }, [adFree]);

  return null;
}
