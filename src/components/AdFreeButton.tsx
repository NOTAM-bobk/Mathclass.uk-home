import * as React from "react";
import { createPortal } from "react-dom";
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  ExternalLink,
  FileText,
  Gift,
  Hourglass,
  Lock,
  Sparkles,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AD_FREE_DAILY_LIMIT,
  AD_FREE_HOUR_MS,
  adFreeFormUsed,
  adFreeHoursLeftToday,
  endAdFreeHour,
  markAdFreeFormUsed,
  onAdFreeChange,
  formatAdFreeLeft,
  remainingAdFreeMs,
  startAdFreeHour,
  useAdFreeActive,
} from "@/lib/adFree";
import { SPONSOR_OFFER_URL } from "@/lib/sponsorAd";
import { useDialogFocus } from "@/lib/dialogFocus";

// Two free ways to go ad free live in one popup: open two sponsor offers for
// one hour, or send $1 on PayPal for a permanent account. A browser may claim
// three hours a day, and the count starts again at midnight. A 5 second wait
// between the two sponsor clicks stops a double tap from claiming the hour.
const ADS_NEEDED = 2;
const CLICK_COOLDOWN_MS = 5_000;

// The paid offer. One dollar on PayPal buys permanent ad-free play plus the new
// game perks, and PayPal sends the link after the payment.
export const AD_FREE_OFFER_URL = "https://paypal.me/SawyerSchulz";

// The form offer. The form runs in this popup as an iframe. Typeform sends a
// "form-submit" message to this page when the visitor sends the form, and that
// message starts the hour. Each browser may send it once: the first send locks
// the card for good (see AD_FREE_FORM_DONE_KEY). The message carries only the form and response ids.
export const AD_FREE_FORM_URL = "https://form.typeform.com/to/wDq3NpdT";
const TYPEFORM_ORIGIN_SUFFIX = ".typeform.com";

const PERKS = ["Ad free forever", "New game perks"];

function SponsorOfferCard({
  index,
  clicked,
  cooldownLeft,
  onOpen,
}: {
  index: number;
  clicked: boolean;
  cooldownLeft: number;
  onOpen: () => void;
}) {
  const blocked = clicked || cooldownLeft > 0;
  const status = clicked ? "Opened" : cooldownLeft > 0 ? `Wait ${cooldownLeft}s` : "";
  const label = clicked
    ? `Sponsor offer ${index + 1} opened on asianfilm.org`
    : cooldownLeft > 0
      ? `Sponsor offer ${index + 1} is locked for ${cooldownLeft} more seconds`
      : `Open sponsor offer ${index + 1} on asianfilm.org in a new tab`;

  return (
    <a
      href={SPONSOR_OFFER_URL}
      target="_blank"
      rel="noopener sponsored noreferrer"
      aria-disabled={blocked || undefined}
      aria-label={label}
      tabIndex={blocked ? -1 : 0}
      onClick={(event) => {
        if (blocked) {
          event.preventDefault();
          return;
        }
        onOpen();
      }}
      className={`flex min-h-[7.5rem] flex-col rounded-xl border p-3 transition-colors ${
        blocked
          ? "cursor-not-allowed border-white/[0.06] bg-white/[0.015]"
          : "cursor-pointer border-white/[0.1] bg-white/[0.03] hover:border-white/[0.18] hover:bg-white/[0.05] focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
      }`}
    >
      <span className="flex h-4 items-center justify-between gap-2">
        <span className="text-[11px] text-zinc-500">Ad {index + 1}</span>
        <span
          className={`text-[11px] tabular-nums ${
            cooldownLeft > 0 ? "text-amber-300" : "text-zinc-500"
          }`}
        >
          {status}
        </span>
      </span>
      <span
        className={`mt-3 block text-sm font-medium ${
          blocked ? "text-zinc-400" : "text-zinc-100"
        }`}
      >
        asianfilm.org
      </span>
      <span className="mt-0.5 block text-[11px] text-zinc-500">Sponsor offer</span>
      <span className="mt-auto block pt-3 text-[11px] text-zinc-500">
        {clicked ? "Opened in a new tab" : "Opens in a new tab"}
      </span>
    </a>
  );
}

export function AdFreeButton() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [formOpen, setFormOpen] = React.useState(false);
  const [clickedSlots, setClickedSlots] = React.useState<number[]>([]);
  const [cooldownUntil, setCooldownUntil] = React.useState(0);
  const [now, setNow] = React.useState(Date.now);
  // One form sending buys one hour; the flag stops a second message from
  // claiming a second hour from the same submission.
  const formClaimedRef = React.useRef(false);
  const clickedCount = clickedSlots.length;
  const cooldownLeft = Math.max(0, Math.ceil((cooldownUntil - now) / 1000));
  const active = useAdFreeActive();
  // The form pays out once per browser. Once it is sent, the card locks and
  // stays locked, even after a reload or in another tab.
  const [formUsed, setFormUsed] = React.useState(adFreeFormUsed);
  const panelRef = React.useRef<HTMLDivElement>(null);

  useDialogFocus({ active: isOpen, onClose: () => setIsOpen(false), panelRef });

  React.useEffect(() => onAdFreeChange(() => setFormUsed(adFreeFormUsed())), []);

  // One ticker runs the 5 second wait and the header countdown, so the chip
  // moves down by itself while the hour is running.
  React.useEffect(() => {
    setNow(Date.now());
    if (!isOpen && !active) return;
    const timer = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(timer);
  }, [isOpen, active]);

  React.useEffect(() => {
    if (clickedCount < ADS_NEEDED) return;
    // The claim is refused once today's three hours are used; put the slots
    // back so the popup never looks stuck.
    if (startAdFreeHour() === null) {
      setClickedSlots([]);
      setCooldownUntil(0);
    }
  }, [clickedCount]);

  // If the hour ends while this popup is open, the two clicked slots must come
  // back so a new hour can be earned without closing the popup.
  React.useEffect(() => {
    if (isOpen && !active && clickedSlots.length >= ADS_NEEDED) {
      setClickedSlots([]);
      setCooldownUntil(0);
    }
  }, [isOpen, active, clickedSlots.length]);

  // The form is an iframe on Typeform's own site, so the browser posts its
  // events here rather than calling a function. Only a message from a
  // typeform.com page counts, and only the submit event claims the hour.
  React.useEffect(() => {
    if (!isOpen || !formOpen) return;
    const onMessage = (event: MessageEvent) => {
      if (!event.origin.endsWith(TYPEFORM_ORIGIN_SUFFIX)) return;
      const data = event.data as unknown;
      const type =
        typeof data === "string"
          ? data
          : data && typeof data === "object"
            ? (data as { type?: unknown }).type
            : null;
      if (type !== "form-submit" || formClaimedRef.current) return;
      formClaimedRef.current = true;
      // A browser that already sent the form gets no second hour.
      if (adFreeFormUsed()) {
        setFormUsed(true);
        setFormOpen(false);
        return;
      }
      markAdFreeFormUsed();
      setFormUsed(true);
      const until = startAdFreeHour();
      setNow(Date.now());
      if (until === null) {
        // Another tab may have used the last hour while this form was open;
        // the offers view explains that the free hours start again at midnight.
        setFormOpen(false);
        return;
      }
      setFormOpen(false);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [isOpen, formOpen]);

  const open = () => {
    setClickedSlots([]);
    setCooldownUntil(0);
    setNow(Date.now());
    setFormOpen(false);
    setFormUsed(adFreeFormUsed());
    formClaimedRef.current = false;
    setIsOpen(true);
  };

  const close = () => {
    setIsOpen(false);
    setFormOpen(false);
  };

  const openOffer = (index: number) => {
    if (clickedSlots.includes(index) || Date.now() < cooldownUntil) return;
    setClickedSlots((slots) => (slots.includes(index) ? slots : [...slots, index]));
    setCooldownUntil(Date.now() + CLICK_COOLDOWN_MS);
    setNow(Date.now());
  };

  // Read the reward with the ticker's clock so the header countdown moves.
  const leftMs = remainingAdFreeMs(now);
  // The daily allowance is read on the same beat, so the free card flips to
  // its midnight message without a reload.
  const hoursLeft = adFreeHoursLeftToday(new Date(now));
  const freeHoursUsed = hoursLeft <= 0;

  return (
    <>
      <Button
        variant="primary"
        size="sm"
        onClick={open}
        title={
          active
            ? `Ad free for ${formatAdFreeLeft(leftMs)} more`
            : freeHoursUsed
              ? "Today's free hours are used. Go ad free for $1."
              : "Go ad free for $1 or 1 hour free"
        }
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        className="h-8 shrink-0 gap-1.5 px-2.5 text-[11px] sm:h-9 sm:px-3"
      >
        <Check aria-hidden="true" data-icon className="h-3.5 w-3.5 shrink-0" />
        <span>{active ? "Ad-free" : "Go ad free"}</span>
        {active ? (
          <span className="font-mono tabular-nums opacity-80" aria-live="off">
            {formatAdFreeLeft(leftMs)}
          </span>
        ) : (
          <span className="font-mono tabular-nums opacity-80">$1</span>
        )}
      </Button>

      {isOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[96] flex items-start justify-center overflow-y-auto overscroll-contain bg-black/75 p-3 pt-16 animate-enter sm:items-center sm:p-6"
            onClick={(event) => {
              if (event.target === event.currentTarget) close();
            }}
          >
            <div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="ad-free-title"
              tabIndex={-1}
              className={`relative w-full rounded-2xl border border-white/[0.09] bg-[#1c1c1c] p-4 text-zinc-100 shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)] outline-none animate-enter sm:p-5 ${formOpen && !formUsed ? "max-w-xl" : "max-w-md"}`}
            >
              {formOpen && !formUsed ? (
                <div className="flex items-start gap-2">
                  <button
                    type="button"
                    onClick={() => setFormOpen(false)}
                    aria-label="Back to the ad free offers"
                    className="-ml-1 inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-white/[0.08] hover:text-white"
                  >
                    <ArrowLeft aria-hidden="true" className="h-4 w-4" />
                  </button>
                  <div className="min-w-0 flex-1">
                    <h2 id="ad-free-title" className="text-base font-semibold">
                      Fill in the form
                    </h2>
                    <p className="mt-0.5 text-xs leading-relaxed text-zinc-400">
                      Send the form and get 1 hour ad free.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={close}
                    aria-label="Close"
                    className="-mr-1 inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-white/[0.08] hover:text-white"
                  >
                    <X aria-hidden="true" className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300">
                    <Sparkles aria-hidden="true" className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 id="ad-free-title" className="text-base font-semibold">
                      Go ad free
                    </h2>
                    <p className="mt-0.5 text-xs leading-relaxed text-zinc-400">
                      Get up to {AD_FREE_DAILY_LIMIT} free hours a day, or send $1 for ad free
                      forever.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={close}
                    aria-label="Close"
                    className="-mr-1 -mt-1 inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-white/[0.08] hover:text-white"
                  >
                    <X aria-hidden="true" className="h-4 w-4" />
                  </button>
                </div>
              )}

              {formOpen && !formUsed ? (
                <div className="mt-3">
                  <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-white">
                    <iframe
                      src={AD_FREE_FORM_URL}
                      title="The form for 1 hour ad free"
                      className="h-[60vh] min-h-[26rem] w-full border-0"
                      allow="camera; microphone; autoplay; encrypted-media;"
                      referrerPolicy="strict-origin-when-cross-origin"
                    />
                  </div>
                  <p className="mt-2 text-center text-[10px] leading-relaxed text-zinc-500">
                    Your hour starts by itself when you send the form.
                  </p>
                </div>
              ) : (
                <>
              {active && (
                <div className="mt-4 rounded-xl border border-emerald-400/25 bg-emerald-400/[0.07] p-4">
                  <p className="flex items-center gap-2 text-sm font-semibold text-emerald-200">
                    <BadgeCheck aria-hidden="true" className="h-4 w-4" />
                    You are ad free
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-300">
                    {formatAdFreeLeft(leftMs)} left. No sponsored link and no resume popup while
                    the hour runs.
                  </p>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
                    <div
                      aria-hidden="true"
                      className="h-full rounded-full bg-emerald-400 transition-[width] duration-500"
                      style={{ width: `${Math.min(100, Math.max(0, (leftMs / AD_FREE_HOUR_MS) * 100))}%` }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      endAdFreeHour();
                      setClickedSlots([]);
                      setCooldownUntil(0);
                      setNow(Date.now());
                    }}
                    className="mt-3 w-full cursor-pointer rounded-full border border-white/[0.12] px-4 py-2 text-sm font-medium text-zinc-300 transition-colors hover:border-white/25 hover:bg-white/[0.05] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                  >
                    End ad free session
                  </button>
                </div>
              )}

              {!active && (
                <div className="mt-4 rounded-xl border border-white/[0.08] bg-white/[0.025] p-3">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-medium text-zinc-100">Open 2 ads for 1 hour</h3>
                    <span className="ml-auto font-mono text-[11px] tabular-nums text-zinc-500">
                      {hoursLeft} of {AD_FREE_DAILY_LIMIT} left today
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
                    Free. Both open asianfilm.org in a new tab. Wait 5 seconds between clicks.
                  </p>
                  {freeHoursUsed ? (
                    <p
                      role="status"
                      className="mt-3 rounded-lg border border-white/[0.08] bg-black/20 p-3 text-[11px] leading-relaxed text-zinc-400"
                    >
                      You have used all {AD_FREE_DAILY_LIMIT} free hours today. The free hours
                      start again at midnight.
                    </p>
                  ) : (
                    <>
                      <p role="status" aria-live="polite" className="sr-only">
                        {clickedCount === 1 && cooldownLeft === 0
                          ? "The second ad is ready to open."
                          : ""}
                      </p>
                      <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        {Array.from({ length: ADS_NEEDED }, (_, index) => (
                          <SponsorOfferCard
                            key={index}
                            index={index}
                            clicked={clickedSlots.includes(index)}
                            cooldownLeft={cooldownLeft}
                            onOpen={() => openOffer(index)}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}

              <div className="mt-3 rounded-xl border border-white/[0.08] bg-white/[0.025] p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <FileText aria-hidden="true" className="h-4 w-4 shrink-0 text-amber-300" />
                  <h3 className="text-sm font-semibold text-zinc-100">Fill in a short form</h3>
                  <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-amber-400/15 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                    <Hourglass aria-hidden="true" className="h-3 w-3" />
                    1 hour
                  </span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
                  Send the form once and get 1 hour free. The form opens here.
                </p>
                {formUsed ? (
                  <p
                    role="status"
                    className="mt-3 flex items-start gap-2 rounded-lg border border-white/[0.08] bg-black/20 p-3 text-[11px] leading-relaxed text-zinc-400"
                  >
                    <Lock aria-hidden="true" className="mt-px h-3.5 w-3.5 shrink-0 text-zinc-500" />
                    <span>You already sent this form, so you can't fill it out anymore.</span>
                  </p>
                ) : freeHoursUsed ? (
                  <p className="mt-3 rounded-lg border border-white/[0.08] bg-black/20 p-3 text-[11px] leading-relaxed text-zinc-400">
                    Today's free hours are used. The form gives a free hour again at midnight.
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      formClaimedRef.current = false;
                      setFormOpen(true);
                    }}
                    className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-white/[0.12] px-4 py-2 text-sm font-medium text-zinc-200 transition-colors hover:border-white/25 hover:bg-white/[0.05] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                  >
                    <FileText aria-hidden="true" className="h-3.5 w-3.5" />
                    Open the form
                  </button>
                )}
              </div>

              <div className="mt-3 rounded-xl border border-white/[0.08] bg-white/[0.025] p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Gift aria-hidden="true" className="h-4 w-4 shrink-0 text-amber-300" />
                  <h3 className="text-sm font-semibold text-zinc-100">Pay $1</h3>
                  <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-amber-400/15 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                    <Hourglass aria-hidden="true" className="h-3 w-3" />
                    Forever
                  </span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
                  Send $1 on PayPal and you will get a link.
                </p>
                <ul className="mt-2 flex flex-col gap-1.5">
                  {PERKS.map((perk) => (
                    <li key={perk} className="flex items-center gap-2 text-xs text-zinc-200">
                      <Check aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
                      {perk}
                    </li>
                  ))}
                </ul>
                <a
                  href={AD_FREE_OFFER_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={close}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-100 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                >
                  Send $1 on PayPal
                  <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
                </a>
              </div>

              <p className="mt-3 text-center text-[10px] leading-relaxed text-zinc-500">
                The free hours are saved in this browser and start again at midnight. PayPal sends
                your link after the payment.
              </p>
                </>
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
