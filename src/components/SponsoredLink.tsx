import * as React from "react";
import { SPONSOR_OFFER_URL } from "@/lib/sponsorAd";
import { useAdFreeActive } from "@/lib/adFree";

// The one ad form the hub keeps: the sponsor's direct link. It shows no
// creative of its own, only a text link, and a click opens the offer in a new
// tab. Every visual ad unit (the BidVertiser widget and its fill) is gone.
export function SponsoredLink({ className = "" }: { className?: string }) {
  // The Go ad free hour hides the hub's last ad form too.
  const adFree = useAdFreeActive();
  if (adFree) return null;
  return (
    <div
      aria-label="Sponsored link"
      className={`flex min-w-0 items-center gap-2 text-[11px] ${className}`}
    >
      <span className="shrink-0 font-medium uppercase tracking-[0.14em] text-zinc-400">
        Sponsored
      </span>
      <span aria-hidden="true" className="h-px min-w-0 flex-1 bg-white/[0.06]" />
      <a
        href={SPONSOR_OFFER_URL}
        target="_blank"
        rel="noopener sponsored nofollow"
        className="shrink-0 truncate text-zinc-400 underline decoration-white/10 underline-offset-2 transition-colors hover:text-zinc-200"
      >
        Visit our sponsor
      </a>
    </div>
  );
}
