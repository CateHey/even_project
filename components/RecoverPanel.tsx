"use client";

import { useMemo, useState } from "react";
import { Sparkles, TrendingUp } from "lucide-react";
import {
  GapInputs,
  Assumptions,
  computeRecovery,
  DEFAULT_ASSUMPTIONS,
} from "@/lib/superModel";
import { aud, pct } from "@/lib/format";

export function RecoverPanel({
  inputs,
  assumptions = DEFAULT_ASSUMPTIONS,
}: {
  inputs: GapInputs;
  assumptions?: Assumptions;
}) {
  const [weekly, setWeekly] = useState(25);
  const highFee = inputs.feeRate > assumptions.lowFee + 0.002;
  const [lowFee, setLowFee] = useState(highFee);

  const rec = useMemo(
    () => computeRecovery(inputs, weekly, lowFee, assumptions),
    [inputs, weekly, lowFee, assumptions]
  );

  return (
    <div className="rounded-2xl border-2 border-terra/30 bg-terra-wash/40 p-6">
      <div className="flex items-center gap-2 text-terra-dark">
        <Sparkles className="h-5 w-5" />
        <h3 className="text-lg font-semibold">Your one recoverable step</h3>
      </div>
      <p className="mt-1 text-sm text-muted">
        You can&apos;t undo the pay gap or a past break — but here&apos;s what you{" "}
        <em>can</em> control. Move the levers and watch your future balance grow.
      </p>

      {/* Headline impact */}
      <div className="mt-5 rounded-2xl bg-white/80 p-5">
        <div className="flex items-center gap-2 text-sm text-muted">
          <TrendingUp className="h-4 w-4 text-terra" />
          Extra super by age {assumptions.retirementAge}
        </div>
        <div className="mt-1 font-serif text-4xl font-semibold text-terra">
          +{aud(rec.recovered)}
        </div>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-cream">
          <div
            className="h-2.5 rounded-full bg-terra transition-all duration-500"
            style={{ width: `${Math.max(2, rec.pctClosed * 100)}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-muted">
          Closes about{" "}
          <span className="font-semibold text-terra-dark">
            {pct(rec.pctClosed)}
          </span>{" "}
          of your gap — your balance goes from {aud(rec.baselineFinal)} to{" "}
          {aud(rec.newFinal)}.
        </p>
      </div>

      {/* Lever 1 — extra contributions */}
      <div className="mt-5">
        <div className="flex items-baseline justify-between">
          <label className="text-sm font-semibold">
            Add extra contributions
          </label>
          <span className="font-serif text-xl font-semibold text-terra">
            ${weekly}/wk
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={150}
          step={5}
          value={weekly}
          onChange={(e) => setWeekly(Number(e.target.value))}
          className="mt-3"
          style={{
            background: `linear-gradient(to right, #C2563B ${
              (weekly / 150) * 100
            }%, #fff ${(weekly / 150) * 100}%)`,
          }}
          aria-label="Extra weekly contribution"
        />
        <p className="mt-2 text-xs text-muted">
          About {aud((weekly * 52) / 12)}/month. Salary sacrifice may also lower
          your income tax — even can explain how.
        </p>
      </div>

      {/* Lever 2 — switch fund */}
      <button
        onClick={() => setLowFee((v) => !v)}
        className="mt-5 flex w-full items-center justify-between rounded-xl border border-line bg-white/70 px-4 py-3 text-left"
      >
        <div>
          <div className="text-sm font-semibold">Switch to a low-cost fund</div>
          <div className="text-xs text-muted">
            {pct(inputs.feeRate, 2)} → 0.45% a year
            {!highFee && " · your fund is already competitive"}
          </div>
        </div>
        <span
          className={`relative h-6 w-11 rounded-full transition-colors ${
            lowFee ? "bg-terra" : "bg-line"
          }`}
        >
          <span
            className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
              lowFee ? "left-[1.375rem]" : "left-0.5"
            }`}
          />
        </span>
      </button>

      <p className="mt-4 text-xs leading-relaxed text-muted">
        Guidance and education only — not personal financial advice. Check
        insurance and investment options before changing funds. even can refer
        you to a licensed adviser.
      </p>
    </div>
  );
}
