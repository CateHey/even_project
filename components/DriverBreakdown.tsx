"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Driver } from "@/lib/superModel";
import { aud, pct } from "@/lib/format";

const COLORS: Record<Driver["key"], string> = {
  payGap: "#C2563B",
  careerBreak: "#A8472F",
  unpaidSuper: "#E4A18E",
  fees: "#2E3A31",
};

function DriverRow({ d }: { d: Driver }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-line last:border-0">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-4 py-4 text-left"
        aria-expanded={open}
      >
        <span
          className="h-9 w-1.5 shrink-0 rounded-full"
          style={{ background: COLORS[d.key] }}
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-3">
            <span className="font-semibold text-ink">{d.label}</span>
            <span className="shrink-0 font-serif text-lg font-semibold tabular-nums text-ink">
              {aud(d.amount)}
            </span>
          </div>
          <div className="mt-2 flex items-center gap-3">
            <div className="h-1.5 flex-1 rounded-full bg-cream">
              <div
                className="h-1.5 rounded-full"
                style={{
                  width: `${Math.max(3, d.share * 100)}%`,
                  background: COLORS[d.key],
                }}
              />
            </div>
            <span className="w-10 shrink-0 text-right text-xs text-muted">
              {pct(d.share)}
            </span>
          </div>
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-muted transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>
      {open && (
        <div className="animate-fade-up pb-5 pl-[1.875rem] pr-2">
          <p className="text-sm leading-relaxed text-muted">{d.reason}</p>
          <p className="mt-2 text-xs italic text-terra-dark">{d.citation}</p>
        </div>
      )}
    </div>
  );
}

export function DriverBreakdown({ drivers }: { drivers: Driver[] }) {
  return (
    <div className="rounded-2xl border border-line bg-white/70 p-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">What&apos;s driving your gap</h3>
        <span className="text-xs text-muted">tap a row for the reasoning</span>
      </div>
      <div className="mt-2">
        {drivers.map((d) => (
          <DriverRow key={d.key} d={d} />
        ))}
      </div>
    </div>
  );
}
