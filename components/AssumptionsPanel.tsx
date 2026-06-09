"use client";

import { useState } from "react";
import { SlidersHorizontal, RotateCcw, ChevronDown } from "lucide-react";
import { Assumptions, DEFAULT_ASSUMPTIONS } from "@/lib/superModel";
import { pct } from "@/lib/format";

interface Row {
  key: keyof Assumptions;
  label: string;
  min: number;
  max: number;
  step: number;
  fmt: (v: number) => string;
  note: string;
}

const ROWS: Row[] = [
  {
    key: "returnRate",
    label: "Investment return (p.a.)",
    min: 0.04,
    max: 0.1,
    step: 0.001,
    fmt: (v) => pct(v, 1),
    note: "Long-run nominal return for a balanced super option.",
  },
  {
    key: "retirementAge",
    label: "Retirement age",
    min: 60,
    max: 70,
    step: 1,
    fmt: (v) => `${v}`,
    note: "When the projection stops and drawdown begins.",
  },
  {
    key: "payGap",
    label: "Gender pay gap",
    min: 0,
    max: 0.25,
    step: 0.005,
    fmt: (v) => pct(v, 1),
    note: "How much less than the male-equivalent wage flows through the 12% SG.",
  },
  {
    key: "lowFee",
    label: "Low-cost fund fee",
    min: 0.002,
    max: 0.01,
    step: 0.0005,
    fmt: (v) => pct(v, 2),
    note: "The competitive benchmark fee the fees driver compares against.",
  },
  {
    key: "drawdownRate",
    label: "Retirement drawdown",
    min: 0.03,
    max: 0.06,
    step: 0.005,
    fmt: (v) => pct(v, 1),
    note: "Safe-withdrawal guide used for the yearly retirement income figure.",
  },
];

export function AssumptionsPanel({
  assumptions,
  onChange,
}: {
  assumptions: Assumptions;
  onChange: (a: Assumptions) => void;
}) {
  const [open, setOpen] = useState(false);
  const dirty = ROWS.some(
    (r) => assumptions[r.key] !== DEFAULT_ASSUMPTIONS[r.key]
  );

  return (
    <div className="rounded-2xl border border-line bg-white/70">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-3 px-6 py-4 text-left"
        aria-expanded={open}
      >
        <span className="flex items-center gap-2">
          <SlidersHorizontal className="h-5 w-5 text-terra" />
          <span className="font-semibold">See &amp; correct the assumptions</span>
          {dirty && (
            <span className="rounded-full bg-terra-wash px-2 py-0.5 text-xs font-medium text-terra-dark">
              edited
            </span>
          )}
        </span>
        <ChevronDown
          className={`h-4 w-4 text-muted transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="animate-fade-up border-t border-line px-6 py-5">
          <p className="mb-4 text-sm leading-relaxed text-muted">
            Nothing here is hidden. These are the levers behind your number —
            change any of them and your whole result recalculates. This is what
            &ldquo;transparent and correctable&rdquo; means in practice.
          </p>
          <div className="space-y-5">
            {ROWS.map((r) => {
              const v = assumptions[r.key] as number;
              const p = ((v - r.min) / (r.max - r.min)) * 100;
              return (
                <div key={r.key}>
                  <div className="flex items-baseline justify-between">
                    <label className="text-sm font-medium text-ink">
                      {r.label}
                    </label>
                    <span className="font-serif text-lg font-semibold tabular-nums text-terra">
                      {r.fmt(v)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={r.min}
                    max={r.max}
                    step={r.step}
                    value={v}
                    onChange={(e) =>
                      onChange({ ...assumptions, [r.key]: Number(e.target.value) })
                    }
                    className="mt-2"
                    style={{
                      background: `linear-gradient(to right, #C2563B ${p}%, #F4ECE1 ${p}%)`,
                    }}
                    aria-label={r.label}
                  />
                  <p className="mt-1 text-xs text-muted">{r.note}</p>
                </div>
              );
            })}
          </div>
          {dirty && (
            <button
              onClick={() => onChange({ ...DEFAULT_ASSUMPTIONS })}
              className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2 text-sm font-medium text-muted hover:border-terra hover:text-terra-dark"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset to defaults
            </button>
          )}
        </div>
      )}
    </div>
  );
}
