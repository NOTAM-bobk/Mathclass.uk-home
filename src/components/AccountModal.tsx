import * as React from "react";
import { createPortal } from "react-dom";
import { Cloud, Eye, EyeOff, Loader2, LogIn, ShieldCheck, UserPlus, X } from "lucide-react";
import { useDialogFocus } from "@/lib/dialogFocus";
import { ACCOUNT_SAVE_GAME_NAMES } from "@/lib/cloudSaves";
import {
  AccountError,
  signInAccount,
  signUpAccount,
  validatePassword,
  validateUsername,
} from "@/lib/account";

// The sign-in popup opened from the account menu. One form handles both
// signing in and creating an account, in the same white and green look as the
// Sites and Settings dialogs. A signed-in player's progress follows them to
// any device in the popular games that save to an account, listed in the note.

type AccountMode = "signin" | "signup";

export interface AccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: AccountMode;
}

const INPUT =
  "h-11 w-full rounded-xl border-2 border-[#2f6b3c]/20 bg-[#f7fcf7] px-3 text-sm font-semibold text-[#12351f] placeholder:font-medium placeholder:text-[#7a9b86] transition-[border-color,background-color,box-shadow] hover:border-[#2f6b3c]/35 focus:border-[#2f8b53] focus:bg-white focus:shadow-[0_0_0_4px_rgba(47,139,83,0.18)] focus:outline-none";

export function AccountModal({ isOpen, onClose, initialMode = "signin" }: AccountModalProps) {
  const [mode, setMode] = React.useState<AccountMode>(initialMode);
  const [username, setUsername] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState("");

  const panelRef = React.useRef<HTMLDivElement>(null);
  const usernameRef = React.useRef<HTMLInputElement>(null);

  // Each open starts a fresh form in the requested mode.
  React.useEffect(() => {
    if (!isOpen) return;
    setMode(initialMode);
    setUsername("");
    setPassword("");
    setShowPassword(false);
    setSubmitting(false);
    setError("");
  }, [isOpen, initialMode]);

  useDialogFocus({ active: isOpen, onClose, panelRef, initialFocusRef: usernameRef });

  if (!isOpen) return null;

  const signingUp = mode === "signup";

  const switchMode = (next: AccountMode) => {
    if (submitting || next === mode) return;
    setMode(next);
    setError("");
    setShowPassword(false);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submitting) return;
    setError("");
    const name = username.trim();
    let problem = validateUsername(name);
    if (!problem) {
      problem = signingUp
        ? validatePassword(password, name)
        : password
          ? ""
          : "Enter your password.";
    }
    if (problem) {
      setError(problem);
      return;
    }
    setSubmitting(true);
    try {
      if (signingUp) await signUpAccount(name, password);
      else await signInAccount(name, password);
      setPassword("");
      onClose();
    } catch (caught) {
      setError(
        caught instanceof AccountError
          ? caught.message
          : "Something went wrong. Check your connection and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-[#07160d]/60 p-4 backdrop-blur-sm animate-enter"
      onClick={(event) => {
        if (event.target === event.currentTarget && !submitting) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-dialog-title"
        aria-describedby="account-dialog-note"
        tabIndex={-1}
        className="relative max-h-[calc(100dvh-2rem)] w-full max-w-sm overflow-x-hidden overflow-y-auto rounded-3xl border-2 border-[#2f6b3c]/30 bg-white text-[#12351f] shadow-[0_28px_70px_-20px_rgba(9,46,22,0.65)] outline-none"
      >
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1.5 bg-[linear-gradient(90deg,#2f8b53,#ffd43b_60%,#2f8b53)]"
        />

        <button
          type="button"
          onClick={() => {
            if (!submitting) onClose();
          }}
          aria-label="Close sign-in dialog"
          className="absolute right-3 top-3 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#2f6b3c]/15 bg-white/85 text-[#3f6b4d] transition-colors hover:bg-white hover:text-[#12351f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6b3a]"
        >
          <X aria-hidden="true" className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-3 bg-[#eef8ee] px-4 py-4 pr-14 sm:px-5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#ffd43b] text-[#1a1404] shadow-[0_2px_0_rgba(18,53,31,0.22)]">
            <Cloud aria-hidden="true" className="h-5 w-5" strokeWidth={2.4} />
          </span>
          <div className="min-w-0">
            <h2
              id="account-dialog-title"
              className="m-0 text-lg font-extrabold leading-tight tracking-tight text-[#12351f]"
            >
              {signingUp ? "Create account" : "Sign in"}
            </h2>
            <p className="m-0 mt-0.5 text-xs font-medium leading-snug text-[#4a7357]">
              Save your progress in supported popular games on any device.
            </p>
          </div>
        </div>

        <div className="px-4 pb-5 pt-4 sm:px-5">
          <div
            role="group"
            aria-label="Sign in or create an account"
            className="grid grid-cols-2 gap-1 rounded-xl border border-[#2f6b3c]/12 bg-[#eef8ee] p-1"
          >
            <button
              type="button"
              onClick={() => switchMode("signin")}
              aria-pressed={!signingUp}
              className={`inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg text-xs font-extrabold transition-[background-color,color,box-shadow] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6b3a] ${
                !signingUp
                  ? "bg-white text-[#12351f] shadow-[0_2px_0_rgba(18,53,31,0.12)]"
                  : "text-[#4a7357] hover:bg-white/60 hover:text-[#12351f]"
              }`}
            >
              <LogIn aria-hidden="true" className="h-3.5 w-3.5" />
              Sign in
            </button>
            <button
              type="button"
              onClick={() => switchMode("signup")}
              aria-pressed={signingUp}
              className={`inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg text-xs font-extrabold transition-[background-color,color,box-shadow] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6b3a] ${
                signingUp
                  ? "bg-white text-[#12351f] shadow-[0_2px_0_rgba(18,53,31,0.12)]"
                  : "text-[#4a7357] hover:bg-white/60 hover:text-[#12351f]"
              }`}
            >
              <UserPlus aria-hidden="true" className="h-3.5 w-3.5" />
              Create account
            </button>
          </div>

          <form className="mt-4 flex flex-col gap-3" onSubmit={handleSubmit} noValidate>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="account-username" className="text-xs font-extrabold text-[#12351f]">
                Username
              </label>
              <input
                ref={usernameRef}
                id="account-username"
                name="username"
                type="text"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="e.g. pixelplayer_7"
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                maxLength={20}
                disabled={submitting}
                aria-invalid={Boolean(error)}
                className={INPUT}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="account-password" className="text-xs font-extrabold text-[#12351f]">
                Password
              </label>
              <div className="relative">
                <input
                  id="account-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder={signingUp ? "At least 8 characters" : "Your password"}
                  autoComplete={signingUp ? "new-password" : "current-password"}
                  maxLength={128}
                  disabled={submitting}
                  aria-invalid={Boolean(error)}
                  aria-describedby={signingUp ? "account-password-hint" : undefined}
                  className={`${INPUT} pr-11`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  title={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-[#4f735a] transition-colors hover:bg-[#e2f4e4] hover:text-[#12351f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1f6b3a]"
                >
                  {showPassword ? (
                    <EyeOff aria-hidden="true" className="h-4 w-4" />
                  ) : (
                    <Eye aria-hidden="true" className="h-4 w-4" />
                  )}
                </button>
              </div>
              {signingUp && (
                <p id="account-password-hint" className="m-0 text-[11px] font-medium leading-snug text-[#5a7d66]">
                  3 to 20 letters, numbers or underscores for the name. At least 8 characters for the
                  password.
                </p>
              )}
            </div>

            {error && (
              <p
                role="alert"
                className="m-0 rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs font-semibold leading-snug text-red-700"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-0.5 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#1f5a33] bg-[#ffd43b] text-sm font-extrabold text-[#1a1404] shadow-[0_3px_0_0_rgba(20,74,38,0.35)] transition-[background-color,transform,box-shadow] hover:bg-[#ffe066] active:translate-y-0.5 active:shadow-none disabled:cursor-wait disabled:opacity-75 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#12351f]"
            >
              {submitting ? (
                <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
              ) : signingUp ? (
                <UserPlus aria-hidden="true" className="h-4 w-4" />
              ) : (
                <LogIn aria-hidden="true" className="h-4 w-4" />
              )}
              {submitting ? (signingUp ? "Creating account…" : "Signing in…") : signingUp ? "Create account" : "Sign in"}
            </button>
          </form>

          <div
            id="account-dialog-note"
            className="mt-4 flex items-start gap-2 rounded-xl bg-[#f2faf2] px-3 py-2.5 text-[11px] font-medium leading-relaxed text-[#3f6049]"
          >
            <ShieldCheck aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2f8b53]" />
            <span>
              <span className="block text-[11px] font-extrabold text-[#12351f]">
                Games that save to your account
              </span>
              <span className="mt-0.5 block">{ACCOUNT_SAVE_GAME_NAMES}.</span>
              <span className="mt-1 block">
                Other games do not save to your account. Their progress stays in this browser.
              </span>
              <span className="mt-1 block">
                Signing in is optional. Use a username and password you do not use anywhere else.
                Accounts that are inactive for 35 days are deleted with their saved progress.{" "}
                <a
                  href="/privacy"
                  className="font-bold text-[#1f6b3a] underline decoration-[#1f6b3a]/30 underline-offset-2 hover:decoration-[#1f6b3a]"
                >
                  Privacy
                </a>
              </span>
            </span>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
