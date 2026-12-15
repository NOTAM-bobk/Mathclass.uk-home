import * as React from "react";
import { useAdFreeActive } from "@/lib/adFree";

// The 160x300 sponsor banner sits in a rail on the right side of the catalog
// (CatalogAdSlot), which leaves it out while an ad free hour runs. This marks
// <html> while a free ad free hour runs so other ad styles can react. A game on screen already adds
// game-running to <html> for the same reason.
export function SocialAdBar() {
  const adFree = useAdFreeActive();

  React.useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("ad-free-hour", adFree);
    return () => root.classList.remove("ad-free-hour");
  }, [adFree]);

  return null;
}
