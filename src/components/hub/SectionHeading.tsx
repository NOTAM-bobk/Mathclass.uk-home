import * as React from "react";

// Section title used on the home page: a short yellow bar, the title, an
// optional count pill and a faint rule that fills the rest of the row.
export function SectionHeading({
  id,
  title,
  count,
  trailing,
}: {
  id: string;
  title: string;
  count?: number;
  trailing?: React.ReactNode;
}) {
  return (
    <div className="mb-3 flex items-center gap-2.5">
      <span aria-hidden="true" className="h-5 w-1.5 shrink-0 rounded-full bg-[#ffd43b]" />
      <h2 id={id} className="m-0 truncate text-lg font-semibold tracking-tight text-white sm:text-xl">
        {title}
      </h2>
      {typeof count === "number" && (
        <span className="shrink-0 rounded-full border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 text-[11px] font-semibold tabular-nums text-zinc-400">
          {count}
        </span>
      )}
      <span
        aria-hidden="true"
        className="h-px min-w-2 flex-1 bg-gradient-to-r from-white/[0.09] to-transparent"
      />
      {trailing}
    </div>
  );
}
