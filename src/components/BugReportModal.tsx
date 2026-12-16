import * as React from "react";
import { createPortal } from "react-dom";
import { X, Bug, Lightbulb, AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";
import { useDialogFocus } from "@/lib/dialogFocus";
import { describeReportDevice } from "@/lib/siteMeta";
import { submitBugReport } from "@/lib/hubApi";

interface BugReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  // The hub page the reporter came from; the report keeps this once the address
  // bar switches to /bug.
  sourcePath?: string;
  // Set when the report was opened from a running game, so its name is filled in.
  initialGame?: string;
  // A bug report is the default; a game suggestion uses the same form with
  // its own words, so both land in one place for the team to read.
  mode?: "bug" | "suggestion";
}

const CHIP_STYLE: React.CSSProperties = {
  borderRadius: 999,
  background: "rgba(255, 255, 255, 0.04)",
  boxShadow: "inset 0 0 0 1px rgba(255, 255, 255, 0.02), inset 0 1px 0 0 rgba(255, 255, 255, 0.04)",
};

export function BugReportModal({ isOpen, onClose, sourcePath, initialGame, mode = "bug" }: BugReportModalProps) {
  const copy =
    mode === "suggestion"
      ? {
          title: "Suggest a Game",
          intro: "Know a game the hub should add? Tell us its name and why it belongs here.",
          gameLabel: "Game name or link (Optional)",
          gamePlaceholder: "e.g. Slither.io, Shell Shockers…",
          summaryLabel: "Suggestion Summary",
          summaryPlaceholder: "e.g. Add Slope to the arcade shelf",
          detailLabel: "Why should we add it?",
          detailPlaceholder: "Say what the game is, how it plays and where you found it…",
          send: "Send Suggestion",
          success: "Suggestion Sent!",
          successBody: "Thanks for the idea. We read every game suggestion and add the ones that fit.",
          again: "Suggest another game",
          mailSubject: "math_games%20game%20suggestion",
        }
      : {
          title: "Report a Bug",
          intro: "Found a broken game, emulator error, or blocked asset on your network? Let us know so we can proxy or fix it.",
          gameLabel: "Affected Game or Section (Optional)",
          gamePlaceholder: "e.g. BitLife, Run 3, Live Chat, Fullscreen…",
          summaryLabel: "Issue Summary",
          summaryPlaceholder: "e.g. Flash emulator says network blocked…",
          detailLabel: "What happened?",
          detailPlaceholder: "Describe what went wrong, any error text shown, or what you were doing when it occurred…",
          send: "Send Bug Report",
          success: "Bug Report Submitted!",
          successBody: "Thanks for reporting this issue. Your report has been saved and will be reviewed to keep games running smoothly.",
          again: "Report another issue",
          mailSubject: "math_games%20bug%20report",
        };
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [gameUrl, setGameUrl] = React.useState(initialGame?.trim() || "");
  const [submitting, setSubmitting] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState("");
  const [success, setSuccess] = React.useState(false);
  const [rateLimitSeconds, setRateLimitSeconds] = React.useState<number | null>(null);

  const panelRef = React.useRef<HTMLDivElement>(null);

  // Auto-detect browser/OS summary
  const browserInfo = React.useMemo(() => describeReportDevice(), []);

  // Countdown timer for rate limiting
  React.useEffect(() => {
    if (!rateLimitSeconds || rateLimitSeconds <= 0) return;
    const interval = setInterval(() => {
      setRateLimitSeconds((prev) => (prev && prev > 1 ? prev - 1 : null));
    }, 1000);
    return () => clearInterval(interval);
  }, [rateLimitSeconds]);

  // Each open starts the affected field with the game that opened it, if any.
  React.useEffect(() => {
    if (!isOpen) return;
    setGameUrl(initialGame?.trim() || "");
  }, [isOpen, initialGame]);

  useDialogFocus({ active: isOpen, onClose, panelRef });

  // Submitting replaces the form with a confirmation, so move focus there
  // instead of leaving it on the button that just disappeared.
  const successRef = React.useRef<HTMLHeadingElement>(null);
  React.useEffect(() => {
    if (success) successRef.current?.focus();
  }, [success]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const cleanDesc = description.trim();
    if (cleanDesc.length < 3) {
      setErrorMessage(
        mode === "suggestion"
          ? "Please say why we should add it (at least 3 characters)."
          : "Please describe the issue (at least 3 characters)."
      );
      return;
    }

    setSubmitting(true);
    setErrorMessage("");

    try {
      const res = await submitBugReport({
        title: `${mode === "suggestion" ? "[Game idea] " : ""}${title.trim() || cleanDesc.slice(0, 60)}`,
        description: cleanDesc,
        gameUrl: gameUrl.trim(),
        pageUrl: sourcePath || window.location.pathname || "/",
        browserInfo,
      });

      const data = await res.json().catch(() => ({}));

      if (res.status === 429) {
        const resetSec = data.resetIn || 600;
        setRateLimitSeconds(resetSec);
        setErrorMessage(
          data.error || `Rate limit reached. Please wait ${Math.ceil(resetSec / 60)} minute(s) before submitting again.`
        );
        return;
      }

      if (!res.ok) {
        setErrorMessage(data.error || "Failed to submit bug report. Please try again.");
        return;
      }

      setSuccess(true);
      setTitle("");
      setDescription("");
      setGameUrl("");
    } catch {
      setErrorMessage("Network error. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setSuccess(false);
    setErrorMessage("");
    setTitle("");
    setDescription("");
    setGameUrl("");
  };

  // Portalled to <body> so the form sits above the in-page game launcher,
  // which is itself a body-level overlay.
  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto overscroll-contain bg-black/80 p-3 backdrop-blur-sm sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="bug-modal-title"
        tabIndex={-1}
        className="relative my-auto flex w-full max-w-lg flex-col gap-4 p-5 text-zinc-100 focus:outline-none sm:p-6"
        style={{
          background: "#1d1d1d",
          borderRadius: 16,
          border: "none",
          boxShadow:
            "0 24px 60px -12px rgba(0, 0, 0, 0.9), 0 6px 16px rgba(0, 0, 0, 0.6)",
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
          <div className="flex items-center gap-2">
            <div
              style={{
                borderRadius: 999,
                background: "rgba(245, 158, 11, 0.12)",
                boxShadow: "inset 0 0 0 1px rgba(245, 158, 11, 0.2)",
              }}
              className="p-1.5 text-amber-400"
            >
              {mode === "suggestion" ? (
                <Lightbulb aria-hidden="true" className="w-4 h-4" />
              ) : (
                <Bug aria-hidden="true" className="w-4 h-4" />
              )}
            </div>
            <div>
              <h2 id="bug-modal-title" className="text-base font-semibold tracking-tight text-zinc-100">
                {copy.title}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1 text-zinc-400 transition-colors hover:bg-white/[0.08] hover:text-white"
            aria-label="Close bug report modal"
          >
            <X aria-hidden="true" className="w-4 h-4" />
          </button>
        </div>

        {success ? (
          <div className="flex flex-col items-center py-6 text-center">
            <div className="mb-3 rounded-full bg-emerald-500/10 p-3 text-emerald-400">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h3 ref={successRef} tabIndex={-1} className="text-base font-semibold text-zinc-100 focus:outline-none">{copy.success}</h3>
            <p className="mt-1.5 text-xs text-zinc-400 max-w-sm">{copy.successBody}</p>
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={handleReset}
                style={CHIP_STYLE}
                className="px-4 py-2 text-xs font-medium text-zinc-300 transition-colors hover:bg-white/[0.08] hover:text-white cursor-pointer"
              >
                {copy.again}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg bg-white px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-zinc-100 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
            <p className="text-xs text-zinc-400 leading-relaxed">{copy.intro}</p>

            {/* Affected Game or URL */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="bug-game-url" className="text-[11px] font-medium text-zinc-400">
                {copy.gameLabel}
              </label>
              <input
                id="bug-game-url"
                name="gameUrl"
                type="text"
                value={gameUrl}
                onChange={(e) => setGameUrl(e.target.value)}
                placeholder={copy.gamePlaceholder}
                maxLength={200}
                style={{
                  borderRadius: 8,
                  background: "rgba(255, 255, 255, 0.04)",
                  boxShadow: "inset 0 0 0 1px rgba(255, 255, 255, 0.06)",
                }}
                className="w-full px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
              />
              {initialGame?.trim() && gameUrl.trim() === initialGame.trim() && (
                <p className="text-[11px] text-emerald-400/90">Added from the game you were playing.</p>
              )}
            </div>

            {/* Bug Title */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="bug-title" className="text-[11px] font-medium text-zinc-400">
                {copy.summaryLabel}
              </label>
              <input
                id="bug-title"
                name="title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={copy.summaryPlaceholder}
                maxLength={120}
                style={{
                  borderRadius: 8,
                  background: "rgba(255, 255, 255, 0.04)",
                  boxShadow: "inset 0 0 0 1px rgba(255, 255, 255, 0.06)",
                }}
                className="w-full px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
              />
            </div>

            {/* Description */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center">
                <label htmlFor="bug-description" className="text-[11px] font-medium text-zinc-400">
                  {copy.detailLabel} <span className="text-amber-400">*</span>
                </label>
                <span className="text-[11px] text-zinc-500">{description.length}/3000</span>
              </div>
              <textarea
                id="bug-description"
                name="description"
                rows={3}
                required
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  if (errorMessage) setErrorMessage("");
                }}
                placeholder={copy.detailPlaceholder}
                maxLength={3000}
                style={{
                  borderRadius: 8,
                  background: "rgba(255, 255, 255, 0.04)",
                  boxShadow: "inset 0 0 0 1px rgba(255, 255, 255, 0.06)",
                }}
                className="w-full px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none resize-none leading-relaxed"
              />
            </div>

            {/* Browser info hint */}
            <div className="flex items-center justify-between text-[11px] text-zinc-500 px-1">
              <span>Environment: <span className="text-zinc-400">{browserInfo}</span></span>
              <span>Rate limited: 5 / 10min</span>
            </div>

            {/* Error Message */}
            {errorMessage && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 p-2.5 text-xs text-red-400"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span className="flex-1">{errorMessage}</span>
                {rateLimitSeconds && (
                  <span className="font-mono text-[11px] font-semibold text-red-300">
                    {Math.floor(rateLimitSeconds / 60)}:
                    {(rateLimitSeconds % 60).toString().padStart(2, "0")}
                  </span>
                )}
              </div>
            )}

            <p className="text-[11px] text-zinc-500">
              Prefer email? Write to{" "}
              <a
                href={`mailto:games@mathclass.uk?subject=${copy.mailSubject}`}
                className="text-zinc-300 underline decoration-white/20 underline-offset-2 transition-colors hover:text-white"
              >
                games@mathclass.uk
              </a>
            </p>

            {/* Submit Button */}
            <div className="flex items-center justify-end gap-2 border-t border-white/[0.08] pt-3">
              <button
                type="button"
                onClick={onClose}
                style={CHIP_STYLE}
                className="px-3.5 py-2 text-xs font-medium text-zinc-400 transition-colors hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting || (rateLimitSeconds !== null && rateLimitSeconds > 0)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-zinc-100 active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Submitting…</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>{copy.send}</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>,
    document.body
  );
}
