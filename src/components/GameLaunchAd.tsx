import * as React from "react";
import { ArrowLeft, Play, X } from "lucide-react";
import { useDialogFocus } from "@/lib/dialogFocus";
import { consumeSponsorOfferClick, openSponsorOfferInBackground } from "@/lib/sponsorAd";
import { BidvertiserAd } from "./BidvertiserAd";

// The ad popup in front of a game launch. Its Continue button is the way into
// the game, and every second Continue also opens the sponsor's offer in its own
// tab. The game itself always opens in the hub, and the tab is requested
// straight from the click so the popup blocker accepts it. Escape or "Back to
// class" leaves the catalog where it was without opening anything.

export function GameLaunchAd({
  game,
  onComplete,
  onCancel,
}: {
  game: { name: string };
  onComplete: () => void;
  onCancel: () => void;
}) {
  const panelRef = React.useRef<HTMLDivElement>(null);
  const finishedRef = React.useRef(false);
  const goneRef = React.useRef(false);

  useDialogFocus({ active: true, onClose: onCancel, panelRef });

  React.useEffect(() => {
    return () => {
      goneRef.current = true;
    };
  }, []);

  // Closing the ad is the visitor's way into the game; it never opens the
  // sponsor, so an accidental close does not cost them a tab.
  const openGame = () => {
    if (finishedRef.current || goneRef.current) return;
    finishedRef.current = true;
    onComplete();
  };

  const continueToGame = () => {
    if (finishedRef.current || goneRef.current) return;
    if (consumeSponsorOfferClick()) {
      openSponsorOfferInBackground();
    }
    openGame();
  };

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Advertisement before ${game.name} opens`}
      tabIndex={-1}
      className="fixed inset-0 z-[95] flex flex-col bg-[#09090b] text-zinc-100 focus:outline-none"
    >
      <div
        className="flex shrink-0 items-center gap-2 border-b border-white/[0.1] bg-[#171717] px-2 pb-2 sm:px-3"
        style={{ paddingTop: "calc(0.5rem + env(safe-area-inset-top))" }}
      >
        <button
          type="button"
          onClick={onCancel}
          title="Cancel and return to the catalog"
          className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-white px-3 text-xs font-semibold text-zinc-950 transition-colors hover:bg-zinc-100 active:scale-[0.98]"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          <span>Back to class</span>
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-semibold text-zinc-100 sm:text-sm">Advertisement</p>
          <p className="truncate text-[11px] text-zinc-500">
            {game.name} starts after the ad
          </p>
        </div>
        <button
          type="button"
          onClick={openGame}
          aria-label="Close the ad and open the game"
          title="Close the ad and open the game"
          className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-white/[0.08] hover:text-white active:scale-95"
        >
          <X aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>

      <div className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto p-4 sm:p-6">
        <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#171717] p-4 shadow-[0_24px_60px_rgba(0,0,0,0.6)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-400">
              Ad
            </span>
            <a
              href="mailto:hello@base31.org?subject=Ad%20space%20on%20math_games"
              className="text-[11px] text-zinc-400 underline decoration-white/10 underline-offset-2 transition-colors hover:text-zinc-300"
            >
              Advertise
            </a>
          </div>
          <div className="mt-3 flex min-h-[96px] items-center justify-center rounded-xl bg-black/40 px-3 py-3 text-center">
            <BidvertiserAd
              slot="game-launch"
              showClose={false}
              feedMax={4}
              className="flex flex-wrap items-center justify-center gap-2"
            />
          </div>
          <button
            type="button"
            onClick={continueToGame}
            className="mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-100 active:scale-[0.98]"
          >
            <Play aria-hidden="true" className="h-4 w-4" />
            Continue to {game.name}
          </button>
          <p className="mt-2 text-center text-[11px] leading-relaxed text-zinc-500">
            {game.name} opens in the hub when you continue.
          </p>
        </div>
      </div>
    </div>
  );
}
