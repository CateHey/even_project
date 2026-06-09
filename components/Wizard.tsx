"use client";

import { useState } from "react";
import { ArrowRight, ArrowLeft, Sparkles } from "lucide-react";
import { GapInputs, DEFAULT_INPUTS } from "@/lib/superModel";
import { aud, pct } from "@/lib/format";
import { Slider } from "./Slider";

interface Step {
  key: keyof GapInputs;
  title: string;
  subtitle: string;
  min: number;
  max: number;
  step: number;
  format: (v: number) => string;
  why: string;
}

const STEPS: Step[] = [
  {
    key: "age",
    title: "How old are you?",
    subtitle: "Your runway to retirement is the single biggest lever you have.",
    min: 22,
    max: 60,
    step: 1,
    format: (v) => `${v} yrs`,
    why: "We project to age 67. More years means more compounding — and a bigger reason to act now.",
  },
  {
    key: "income",
    title: "What do you earn a year, before tax?",
    subtitle: "Your employer pays 12% of this into super.",
    min: 40000,
    max: 250000,
    step: 1000,
    format: (v) => aud(v),
    why: "Income sets your Super Guarantee contributions. We never store or share this — it stays in your browser.",
  },
  {
    key: "currentSuper",
    title: "How much super do you have now?",
    subtitle: "A rough figure is fine — check your latest statement.",
    min: 0,
    max: 400000,
    step: 1000,
    format: (v) => aud(v),
    why: "Your starting balance compounds for decades, so it matters more than it looks.",
  },
  {
    key: "careerBreakYears",
    title: "Years out of paid work for caregiving?",
    subtitle: "Taken already, or planned. Include parental leave.",
    min: 0,
    max: 10,
    step: 0.5,
    format: (v) => (v === 0 ? "None" : `${v} yrs`),
    why: "Time out means no employer super — and historically no super on parental leave. This is the #1 structural cause of the gap.",
  },
  {
    key: "feeRate",
    title: "What does your super fund charge?",
    subtitle: "Most balanced funds sit between 0.5% and 1.5% a year.",
    min: 0.004,
    max: 0.02,
    step: 0.0005,
    format: (v) => pct(v, 2),
    why: "Fees are the most recoverable driver — a fraction of a percent compounds into tens of thousands. Not sure? 1.1% is a common default.",
  },
];

export function Wizard({ onComplete }: { onComplete: (i: GapInputs) => void }) {
  const [inputs, setInputs] = useState<GapInputs>(DEFAULT_INPUTS);
  const [stepIdx, setStepIdx] = useState(0);
  const step = STEPS[stepIdx];
  const isLast = stepIdx === STEPS.length - 1;

  const set = (v: number) =>
    setInputs((prev) => ({ ...prev, [step.key]: v }));

  return (
    <div className="mx-auto max-w-xl">
      {/* progress */}
      <div className="mb-8 flex items-center gap-2">
        {STEPS.map((s, i) => (
          <div
            key={s.key}
            className={`h-1.5 flex-1 rounded-full transition-colors ${
              i <= stepIdx ? "bg-terra" : "bg-line"
            }`}
          />
        ))}
      </div>

      <div key={step.key} className="animate-fade-up">
        <span className="text-xs font-medium uppercase tracking-wide text-terra-dark">
          Step {stepIdx + 1} of {STEPS.length}
        </span>
        <h2 className="mt-2 text-3xl font-bold tracking-tight">{step.title}</h2>
        <p className="mt-2 text-muted">{step.subtitle}</p>

        <div className="mt-6">
          <Slider
            label={step.title}
            value={inputs[step.key] as number}
            min={step.min}
            max={step.max}
            step={step.step}
            onChange={set}
            format={step.format}
            why={step.why}
          />
        </div>
      </div>

      <div className="mt-8 flex items-center justify-between">
        <button
          onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
          className={`inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink ${
            stepIdx === 0 ? "invisible" : ""
          }`}
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
        <button
          onClick={() =>
            isLast ? onComplete(inputs) : setStepIdx((i) => i + 1)
          }
          className="group inline-flex items-center gap-2 rounded-full bg-terra px-6 py-3 font-semibold text-paper shadow-lg shadow-terra/20 transition-all hover:bg-terra-dark"
        >
          {isLast ? (
            <>
              <Sparkles className="h-4 w-4" /> Reveal my gap
            </>
          ) : (
            <>
              Continue
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </>
          )}
        </button>
      </div>

      <p className="mt-6 text-center text-xs text-muted">
        Your answers never leave your browser. No account needed.
      </p>
    </div>
  );
}
