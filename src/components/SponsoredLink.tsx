import * as React from "react";
import { SPONSOR_OFFER_URL } from "@/lib/sponsorAd";
import { useAdFreeActive } from "@/lib/adFree";

// The one ad form the hub keeps: the sponsor's direct link. It shows no
// creative of its own, only a text link, and a click opens the offer in a new
// tab. Every visual ad unit (the BidVertiser widget and its fill) is gone.
// tone="light" is for the bright home board; the default dark is for the game
// page sidebar.
export function SponsoredLink({
  className = "",
  tone = "dark",
}: {
  className?: string;
  tone?: "dark" | "light";
}) {
  // The Go ad free hour hides the hub's last ad form too.
  const adFree = useAdFreeActive();
  if (adFree) return null;
  const light = tone === "light";
  return (
    <div
      aria-label="Sponsored link"
      className={`flex min-w-0 items-center gap-2 text-[11px] ${className}`}
    >
      <span
        className={`shrink-0 font-bold uppercase tracking-[0.14em] ${
          light ? "text-[#2c5c3d]" : "font-medium text-zinc-400"
        }`}
      >
        Sponsored
      </span>
      <span
        aria-hidden="true"
        className={`h-px min-w-0 flex-1 ${light ? "bg-[#12351f]/15" : "bg-white/[0.06]"}`}
      />
      <a
        href={SPONSOR_OFFER_URL}
        target="_blank"
        rel="noopener sponsored nofollow"
        className={`shrink-0 truncate underline underline-offset-2 transition-colors ${
          light
            ? "font-semibold text-[#1c4a2c] decoration-[#12351f]/25 hover:text-[#0d2a18]"
            : "text-zinc-400 decoration-white/10 hover:text-zinc-200"
        }`}
      >
        Download now
      </a>
    </div>
  );
}
