import * as React from "react";

// Section title used on the home page: a short white bar, the title in dark
// green, an optional count pill and a faint rule that fills the rest of the row.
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
    <div className="mb-3.5 flex items-center gap-2.5">
      <span
        aria-hidden="true"
        className="h-5 w-1.5 shrink-0 rounded-full bg-white shadow-[0_1px_0_rgba(18,53,31,0.35)]"
      />
      <h2 id={id} className="m-0 truncate text-lg font-extrabold tracking-tight text-[#12351f] sm:text-xl">
        {title}
      </h2>
      {typeof count === "number" && (
        <span className="shrink-0 rounded-full border border-[#2f6b3c]/20 bg-white/90 px-2 py-0.5 text-[11px] font-bold tabular-nums text-[#1c4a2c]">
          {count}
        </span>
      )}
      <span aria-hidden="true" className="h-0.5 min-w-2 flex-1 rounded-full bg-[#12351f]/15" />
      {trailing}
    </div>
  );
}
