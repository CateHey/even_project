"use client";

import { useEffect, useRef, useState } from "react";
import { GapResult } from "@/lib/superModel";
import { aud } from "@/lib/format";

function useCountUp(target: number, run: boolean, duration = 1400) {
  const [val, setVal] = useState(0);
  const raf = useRef<number>();
  useEffect(() => {
    if (!run) return;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - t, 3);
      setVal(target * eased);
      if (t < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [target, run, duration]);
  return val;
}

export function GapReveal({ result }: { result: GapResult }) {
  const [run, setRun] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setRun(true), 250);
    return () => window.clearTimeout(id);
  }, []);
  const gap = useCountUp(result.gap, run);

  return (
    <div className="overflow-hidden rounded-3xl bg-sage px-6 py-10 text-center text-paper sm:px-12 sm:py-14">
      <p className="text-sm font-medium uppercase tracking-wide text-terra-light">
        Your projected lifetime super gap
      </p>
      <div className="mt-3 font-serif text-6xl font-semibold tabular-nums text-paper sm:text-7xl">
        {aud(gap)}
      </div>
      <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-paper/70">
        By age 67, your current path reaches{" "}
        <span className="font-semibold text-paper">{aud(result.yourFinal)}</span>{" "}
        — about {aud(result.gap)} short of an even playing field (
        {aud(result.evenFinal)}). That&apos;s roughly{" "}
        <span className="font-semibold text-paper">
          {aud(result.evenRetirementIncome - result.yourRetirementIncome)}/year
        </span>{" "}
        less to live on in retirement.
      </p>
      <div className="mx-auto mt-7 grid max-w-lg grid-cols-3 gap-px overflow-hidden rounded-2xl border border-paper/15 bg-paper/10 text-center">
        <div className="bg-sage px-3 py-4">
          <div className="text-xs text-paper/50">Typical woman, {result.inputs.age}</div>
          <div className="mt-1 font-serif text-lg font-semibold text-paper/80">
            {aud(result.typicalForAge, { compact: true })}
          </div>
          <div className="text-[10px] text-paper/40">now</div>
        </div>
        <div className="bg-sage px-3 py-4">
          <div className="text-xs text-paper/50">Your path</div>
          <div className="mt-1 font-serif text-lg font-semibold text-paper">
            {aud(result.yourFinal, { compact: true })}
          </div>
          <div className="text-[10px] text-paper/40">at 67</div>
        </div>
        <div className="bg-sage px-3 py-4">
          <div className="text-xs text-terra-light/80">Even path</div>
          <div className="mt-1 font-serif text-lg font-semibold text-terra-light">
            {aud(result.evenFinal, { compact: true })}
          </div>
          <div className="text-[10px] text-paper/40">at 67</div>
        </div>
      </div>

      <p className="mt-5 text-xs text-paper/40">
        Built from your inputs · {result.yearsToRetirement} years of compounding ·
        every driver explained below
      </p>
    </div>
  );
}
