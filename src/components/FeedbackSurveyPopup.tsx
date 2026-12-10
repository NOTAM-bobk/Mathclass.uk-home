import * as React from "react";
import { createPortal } from "react-dom";
import { BadgeCheck, X } from "lucide-react";
import { adFreeFormUsed, markAdFreeFormUsed, startAdFreeHour } from "@/lib/adFree";
import { useDialogFocus } from "@/lib/dialogFocus";

// The feedback survey opens by itself on the visitor's second visit, then at
// most once a day. Sending the form buys one ad free hour through the same
// claim the Go ad free popup uses. A finished survey never opens again.
const SURVEY_URL = "https://form.typeform.com/to/wDq3NpdT";
const TYPEFORM_ORIGIN_SUFFIX = ".typeform.com";
const VISITS_KEY = "polytrack_visit_count";
const LAST_SHOWN_KEY = "polytrack_survey_last_shown";
const DONE_KEY = "polytrack_survey_done";
// The hub paints its first screen before this opens, so the popup never hides
// the loading state or fights the boot loader.
const SHOW_DELAY_MS = 2500;

function dayKey(date = new Date()): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage can be unavailable; the popup still works for this visit.
  }
}

// One count per page load, even when React mounts this twice in development.
let visitCounted = false;

function countVisit(): number {
  const saved = Number(read(VISITS_KEY));
  const previous = Number.isFinite(saved) && saved > 0 ? Math.floor(saved) : 0;
  if (!visitCounted) {
    visitCounted = true;
    write(VISITS_KEY, String(previous + 1));
  }
  return previous;
}

export function FeedbackSurveyPopup() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [claimed, setClaimed] = React.useState(false);
  const [limitReached, setLimitReached] = React.useState(false);
  const claimedRef = React.useRef(false);
  const panelRef = React.useRef<HTMLDivElement>(null);

  useDialogFocus({ active: isOpen, onClose: () => setIsOpen(false), panelRef });

  React.useEffect(() => {
    if (read(DONE_KEY) === "true") return;
    // A first visit only counts itself; the popup waits for the next reload.
    if (countVisit() < 1) return;
    if (read(LAST_SHOWN_KEY) === dayKey()) return;
    const timer = window.setTimeout(() => {
      // Mark the day when the popup opens, not when it closes, so a reload
      // after a close does not bring it straight back.
      write(LAST_SHOWN_KEY, dayKey());
      setIsOpen(true);
    }, SHOW_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, []);

  // Typeform posts its events to this page from its own origin. Only the
  // submit event claims the hour, and only one message can claim it.
  React.useEffect(() => {
    if (!isOpen || claimed) return;
    const onMessage = (event: MessageEvent) => {
      if (!event.origin.endsWith(TYPEFORM_ORIGIN_SUFFIX)) return;
      const data = event.data as unknown;
      const type =
        typeof data === "string"
          ? data
          : data && typeof data === "object"
            ? (data as { type?: unknown }).type
            : null;
      if (type !== "form-submit" || claimedRef.current) return;
      claimedRef.current = true;
      // Same form as the ad-free popup: one free hour per browser, ever.
      const alreadySent = adFreeFormUsed();
      markAdFreeFormUsed();
      const until = alreadySent ? null : startAdFreeHour();
      setLimitReached(until === null);
      setClaimed(true);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [isOpen, claimed]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[97] flex items-start justify-center overflow-y-auto overscroll-contain bg-black/75 p-2 pt-10 animate-enter sm:items-center sm:p-6"
      onClick={(event) => {
        if (event.target === event.currentTarget) setIsOpen(false);
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="survey-title"
        tabIndex={-1}
        className="relative my-auto w-full max-w-lg rounded-2xl border border-white/[0.09] bg-[#1c1c1c] p-3 text-zinc-100 shadow-[0_32px_64px_-32px_rgba(0,0,0,0.9)] outline-none animate-enter sm:p-5"
      >
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <h2 id="survey-title" className="text-base font-semibold leading-snug sm:text-lg">
              Take this quick survey and get 1 hour ad-free
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-zinc-400">
              {claimed
                ? limitReached
                  ? "Thank you. Today's free hours are used, so the next one starts at midnight."
                  : "Thank you. Your ad-free hour has started."
                : "A few questions about the games you play here. Send the form and the hour starts by itself."}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Close the survey"
            className="-mr-1 -mt-1 inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/[0.06] text-zinc-300 transition-colors hover:bg-white/[0.12] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>

        {claimed ? (
          <div className="mt-4 flex flex-col gap-3">
            <p className="flex items-center gap-2 rounded-xl border border-emerald-400/25 bg-emerald-400/[0.07] px-3 py-3 text-sm font-semibold text-emerald-200">
              <BadgeCheck aria-hidden="true" className="h-4 w-4 shrink-0" />
              {limitReached ? "Survey sent" : "You are ad free for 1 hour"}
            </p>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="h-10 w-full cursor-pointer rounded-xl bg-white text-sm font-semibold text-zinc-900 transition-colors hover:bg-zinc-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Back to the games
            </button>
          </div>
        ) : (
          <div className="mt-3">
            <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-white">
              <iframe
                src={SURVEY_URL}
                title="Feedback survey for 1 hour ad free"
                className="h-[min(62vh,30rem)] min-h-[20rem] w-full border-0"
                allow="camera; microphone; autoplay; encrypted-media;"
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
            <p className="mt-2 text-center text-[10px] leading-relaxed text-zinc-500">
              Your hour starts by itself when you send the form.
            </p>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
