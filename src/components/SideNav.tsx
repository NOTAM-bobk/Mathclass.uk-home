import * as React from "react";
import { createPortal } from "react-dom";
import { PanelLeft, X } from "lucide-react";

export interface SideNavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  active?: boolean;
  onSelect: () => void;
}

export interface SideNavSection {
  items: SideNavItem[];
}

const PANEL_STYLE: React.CSSProperties = {
  background: "#1d1d1d",
  borderRadius: 16,
  border: "1px solid rgba(255, 255, 255, 0.07)",
};

/** A small label bubble shown while a rail button is held down. */
function HoldTooltip({ label, button }: { label: string; button: React.RefObject<HTMLButtonElement | null> }) {
  const [pos, setPos] = React.useState<{ x: number; y: number } | null>(null);
  const timer = React.useRef<number | null>(null);

  const clear = React.useCallback(() => {
    if (timer.current !== null) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
  }, []);

  React.useEffect(() => clear, [clear]);

  const start = () => {
    clear();
    timer.current = window.setTimeout(() => {
      const rect = button.current?.getBoundingClientRect();
      if (rect) setPos({ x: rect.right + 10, y: rect.top + rect.height / 2 });
    }, 380);
  };

  const stop = () => {
    clear();
    setPos(null);
  };

  return {
    tooltip: pos
      ? createPortal(
          <span
            role="tooltip"
            style={{ left: pos.x, top: pos.y }}
            className="pointer-events-none fixed z-[120] -translate-y-1/2 whitespace-nowrap rounded-md border border-white/10 bg-[#1d1d1d] px-2 py-1 text-[11px] font-medium text-zinc-100 animate-enter"
          >
            {label}
          </span>,
          document.body
        )
      : null,
    handlers: {
      onPointerDown: start,
      onPointerUp: stop,
      onPointerLeave: stop,
      onPointerCancel: stop,
    },
  };
}

function NavButton({
  item,
  expanded,
  withHoldTooltip,
}: {
  item: SideNavItem;
  expanded: boolean;
  withHoldTooltip: boolean;
}) {
  const Icon = item.icon;
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  const hold = HoldTooltip({ label: item.label, button: buttonRef });
  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={item.onSelect}
        aria-current={item.active ? "page" : undefined}
        aria-label={item.label}
        {...(withHoldTooltip ? hold.handlers : {})}
        className={`group flex h-9 w-full shrink-0 select-none items-center gap-2.5 rounded-xl text-left text-xs transition-colors [-webkit-touch-callout:none] ${
          expanded ? "px-2.5" : "justify-center px-0"
        } ${
          item.active
            ? "bg-white font-semibold text-zinc-950"
            : "font-medium text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-100"
        }`}
      >
        <Icon
          className={`h-4 w-4 shrink-0 ${
            item.active ? "text-zinc-900" : "text-zinc-400 group-hover:text-zinc-200"
          }`}
        />
        {expanded && <span className="min-w-0 truncate">{item.label}</span>}
      </button>
      {hold.tooltip}
    </>
  );
}

function NavList({
  sections,
  expanded,
  withHoldTooltips,
}: {
  sections: SideNavSection[];
  expanded: boolean;
  withHoldTooltips: boolean;
}) {
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const [edges, setEdges] = React.useState({ top: false, bottom: false });

  const updateEdges = React.useCallback(() => {
    const element = scrollRef.current;
    if (!element) return;
    const remaining = element.scrollHeight - element.clientHeight - element.scrollTop;
    const top = element.scrollTop > 2;
    const bottom = remaining > 2;
    setEdges((previous) =>
      previous.top === top && previous.bottom === bottom ? previous : { top, bottom }
    );
  }, []);

  React.useEffect(() => {
    updateEdges();
    const element = scrollRef.current;
    if (!element) return;
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(updateEdges) : null;
    observer?.observe(element);
    return () => observer?.disconnect();
  }, [updateEdges, sections, expanded]);

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div
        ref={scrollRef}
        onScroll={updateEdges}
        className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto p-2 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
      >
        {sections.map((section, index) => (
          <div key={section.items[0]?.id ?? index} className="flex flex-col gap-1">
            {index > 0 && <div aria-hidden="true" className="mx-1 my-0.5 h-px shrink-0 bg-white/[0.08]" />}
            {section.items.map((item) => (
              <NavButton
                key={item.id}
                item={item}
                expanded={expanded}
                withHoldTooltip={withHoldTooltips}
              />
            ))}
          </div>
        ))}
      </div>
      {/* Soft blur over the clipped edges, shown only while there is more to scroll. */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 z-10 h-6 bg-gradient-to-b from-[#1d1d1d] via-[#1d1d1d]/70 to-transparent backdrop-blur-[2px] transition-opacity duration-200 [mask-image:linear-gradient(to_bottom,black,transparent)] [-webkit-mask-image:linear-gradient(to_bottom,black,transparent)] ${
          edges.top ? "opacity-100" : "opacity-0"
        }`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 bottom-0 z-10 h-6 bg-gradient-to-t from-[#1d1d1d] via-[#1d1d1d]/70 to-transparent backdrop-blur-[2px] transition-opacity duration-200 [mask-image:linear-gradient(to_top,black,transparent)] [-webkit-mask-image:linear-gradient(to_top,black,transparent)] ${
          edges.bottom ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
}

const HOVER_QUERY = "(hover: hover) and (pointer: fine)";

/**
 * Whether this device has a real pointer. Touch screens have no room for an
 * open rail, so the header shows a drawer there instead.
 */
export function canHoverPointer() {
  if (typeof window === "undefined" || !window.matchMedia) return true;
  return window.matchMedia(HOVER_QUERY).matches;
}

/**
 * The desktop rail. Collapsed it is a strip of icons; the toggle at the bottom
 * expands it in place so every icon is shown with its name.
 */
export function SideNav({
  sections,
  expanded,
  onToggleExpanded,
}: {
  sections: SideNavSection[];
  expanded: boolean;
  onToggleExpanded: () => void;
}) {
  return (
    <nav
      aria-label="Game navigation"
      className={`hidden shrink-0 flex-col overflow-hidden transition-[width] duration-200 ease-out md:flex ${
        expanded ? "w-[13rem]" : "w-14"
      }`}
      style={PANEL_STYLE}
    >
      <NavList sections={sections} expanded={expanded} withHoldTooltips />
      <div className="shrink-0 border-t border-white/[0.07] p-2">
        <button
          type="button"
          onClick={onToggleExpanded}
          aria-expanded={expanded}
          aria-label={expanded ? "Collapse navigation" : "Expand navigation"}
          title={expanded ? "Collapse navigation" : "Expand navigation"}
          className={`flex h-9 w-full items-center gap-2.5 rounded-xl text-xs font-medium text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-zinc-100 ${
            expanded ? "px-2.5" : "justify-center px-0"
          }`}
        >
          <PanelLeft aria-hidden="true" className="h-4 w-4 shrink-0" />
          {expanded && <span>Collapse</span>}
        </button>
      </div>
    </nav>
  );
}

/** The same navigation on a phone, where the rail would take the whole width. */
export function SideNavDrawer({
  open,
  sections,
  onClose,
  top,
}: {
  open: boolean;
  sections: SideNavSection[];
  onClose: () => void;
  /** Header actions and site links, shown above the game list on a phone. */
  top?: React.ReactNode;
}) {
  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    // The desktop rail takes over at 768px, so close the drawer when the
    // window becomes that wide instead of leaving it over the rail.
    const wide = window.matchMedia?.("(min-width: 768px)");
    if (wide?.matches) {
      onClose();
      return;
    }
    const onWideChange = () => {
      if (wide?.matches) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    wide?.addEventListener("change", onWideChange);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      wide?.removeEventListener("change", onWideChange);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70]">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm animate-enter"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Game navigation"
        className="absolute inset-y-0 left-0 flex w-[19rem] max-w-[88vw] flex-col overflow-hidden shadow-[24px_0_60px_-12px_rgba(0,0,0,0.9)] animate-enter"
        style={{ background: "#1d1d1d", borderTopRightRadius: 16, borderBottomRightRadius: 16 }}
      >
        <div className="flex shrink-0 items-center justify-between px-3 pb-1 pt-3">
          <span className="font-mono text-[11px] font-semibold tracking-tight text-zinc-300">math_games</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="rounded-full p-1 text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>
        {top ? <div className="shrink-0">{top}</div> : null}
        <div className="mx-2 border-t border-white/[0.07]" />
        <NavList sections={sections} expanded withHoldTooltips={false} />
      </div>
    </div>
  );
}
