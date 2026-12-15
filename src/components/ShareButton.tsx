import * as React from "react";
import { Check, Copy, QrCode, Share2, X } from "lucide-react";
import { useDialogFocus } from "@/lib/dialogFocus";

type ShareState = "idle" | "copied" | "error";

/** The phone header hides the share button behind More; that item fires this. */
export const SHARE_EVENT = "polytrack:share";

function pageUrl() {
  const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  return (canonical?.href || window.location.href).split("#")[0];
}

async function copyText(text: string) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.position = "fixed";
  field.style.opacity = "0";
  document.body.appendChild(field);
  field.select();
  const copied = document.execCommand("copy");
  field.remove();
  if (!copied) throw new Error("Copy failed");
}

const ICON_BUTTON_STYLE: React.CSSProperties = {
  borderRadius: 999,
  background: "rgba(255, 255, 255, 0.06)",
  boxShadow: "inset 0 0 0 1px rgba(255, 255, 255, 0.05), inset 0 1px 0 0 rgba(255, 255, 255, 0.06)",
};

type QrModules = { path: string; size: number };

// qrcode-generator is only needed once the QR panel is opened, so it is
// imported at that point instead of shipping in the main bundle.
async function buildQrModules(url: string): Promise<QrModules> {
  const { default: qrcode } = await import("qrcode-generator");
  const qr = qrcode(0, "M");
  qr.addData(url);
  qr.make();
  const count = qr.getModuleCount();
  const margin = 2;
  let path = "";
  for (let row = 0; row < count; row += 1) {
    for (let column = 0; column < count; column += 1) {
      if (qr.isDark(row, column)) path += `M${column + margin} ${row + margin}h1v1h-1z`;
    }
  }
  return { path, size: count + margin * 2 };
}

// Drawn from the QR modules instead of an image request, so the code works
// offline and stays crisp at any size.
function QrGraphic({ url }: { url: string }) {
  const [code, setCode] = React.useState<QrModules | null>(null);

  React.useEffect(() => {
    let active = true;
    buildQrModules(url)
      .then((modules) => {
        if (active) setCode(modules);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [url]);

  // The placeholder holds the panel's size so nothing jumps when the code lands.
  if (!code) return <div aria-hidden="true" className="h-40 w-40 sm:h-44 sm:w-44" />;

  return (
    <svg
      viewBox={`0 0 ${code.size} ${code.size}`}
      role="img"
      aria-label={`QR code that opens ${url}`}
      shapeRendering="crispEdges"
      className="h-40 w-40 sm:h-44 sm:w-44"
    >
      <rect width={code.size} height={code.size} fill="#ffffff" />
      <path d={code.path} fill="#111111" />
    </svg>
  );
}

export function ShareButton({ showButton = true }: { showButton?: boolean } = {}) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [state, setState] = React.useState<ShareState>("idle");
  const [qrOpen, setQrOpen] = React.useState(false);
  const copyButtonRef = React.useRef<HTMLButtonElement>(null);
  const panelRef = React.useRef<HTMLElement>(null);
  const canUseNativeShare = typeof navigator !== "undefined" && typeof navigator.share === "function";
  const url = pageUrl();

  useDialogFocus({
    active: isOpen,
    onClose: () => setIsOpen(false),
    panelRef,
    initialFocusRef: copyButtonRef,
  });

  const openDialog = React.useCallback(() => {
    setState("idle");
    setQrOpen(false);
    setIsOpen(true);
  }, []);

  // The Settings menu in the header opens this from its Share row.
  React.useEffect(() => {
    window.addEventListener(SHARE_EVENT, openDialog);
    return () => window.removeEventListener(SHARE_EVENT, openDialog);
  }, [openDialog]);

  const handleCopy = async () => {
    try {
      await copyText(url);
      setState("copied");
    } catch {
      setState("error");
    }
  };

  const handleNativeShare = async () => {
    if (!canUseNativeShare) return;
    try {
      await navigator.share({ title: document.title, text: "Free math class courses, lessons and study help for students", url });
      setIsOpen(false);
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) setState("error");
    }
  };

  return (
    <>
      {showButton && (
        <button
          type="button"
          onClick={openDialog}
          title="Share this page"
          aria-label="Share this page"
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          style={ICON_BUTTON_STYLE}
          className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full p-0 text-zinc-300 transition-colors hover:bg-white/[0.12] hover:text-white active:scale-[0.98] sm:h-9 sm:w-9"
        >
          <Share2 aria-hidden="true" className="h-4 w-4" />
        </button>
      )}

      {isOpen && (
        <div
          className="fixed inset-0 z-[98] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsOpen(false);
          }}
        >
          <section
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="share-dialog-title"
            className="max-h-[calc(100dvh-2rem)] w-full max-w-sm overflow-y-auto rounded-2xl border border-white/10 bg-[#1d1d1d] p-5 shadow-2xl"
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <h2 id="share-dialog-title" className="text-base font-semibold text-zinc-100">Share this page</h2>
                <p className="mt-1 text-sm text-zinc-400">Share responsibly and follow your school’s rules.</p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close share dialog"
                className="rounded-full p-1.5 text-zinc-400 hover:bg-white/[0.08] hover:text-white"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2">
              {canUseNativeShare && (
                <button
                  type="button"
                  onClick={handleNativeShare}
                  className="flex min-h-11 w-full items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 text-sm text-zinc-200 hover:bg-white/[0.08]"
                >
                  <Share2 aria-hidden="true" className="h-4 w-4 text-zinc-400" />
                  Share using your device
                </button>
              )}
              <button
                ref={copyButtonRef}
                type="button"
                onClick={handleCopy}
                className="flex min-h-11 w-full items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 text-sm text-zinc-200 hover:bg-white/[0.08]"
              >
                {state === "copied" ? <Check aria-hidden="true" className="h-4 w-4 text-amber-300" /> : <Copy aria-hidden="true" className="h-4 w-4 text-zinc-400" />}
                {state === "copied" ? "Link copied" : "Copy link"}
              </button>
              <button
                type="button"
                onClick={() => setQrOpen((open) => !open)}
                aria-expanded={qrOpen}
                aria-controls="share-qr-panel"
                className="flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 text-sm text-zinc-200 hover:bg-white/[0.08]"
              >
                <span className="flex items-center gap-3">
                  <QrCode aria-hidden="true" className="h-4 w-4 text-zinc-400" />
                  Share by QR code
                </span>
                <span aria-hidden="true" className="text-[11px] text-zinc-500">{qrOpen ? "Hide" : "Show"}</span>
              </button>

              {qrOpen && (
                <div
                  id="share-qr-panel"
                  className="flex flex-col items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.02] p-3"
                >
                  <div className="rounded-lg bg-white p-2">
                    <QrGraphic url={url} />
                  </div>
                  <p className="text-center text-[11px] text-zinc-400">
                    Scan with a phone camera to open this page there.
                  </p>
                </div>
              )}
            </div>

            <p className="sr-only" role="status" aria-live="polite">
              {state === "copied" ? "Link copied to clipboard." : state === "error" ? "Could not copy the link." : ""}
            </p>
          </section>
        </div>
      )}
    </>
  );
}
