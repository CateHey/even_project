"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  RefreshCw,
  Bell,
  CalendarCheck,
  ArrowLeft,
  TrendingDown,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { Wizard } from "@/components/Wizard";
import { GapReveal } from "@/components/GapReveal";
import { DriverBreakdown } from "@/components/DriverBreakdown";
import { ProjectionChart } from "@/components/ProjectionChart";
import { RecoverPanel } from "@/components/RecoverPanel";
import { Copilot } from "@/components/Copilot";
import { AssumptionsPanel } from "@/components/AssumptionsPanel";
import {
  GapInputs,
  Assumptions,
  DEFAULT_ASSUMPTIONS,
  computeGap,
} from "@/lib/superModel";
import { aud } from "@/lib/format";

type Phase = "wizard" | "results";

export default function FindYourGap() {
  const [phase, setPhase] = useState<Phase>("wizard");
  const [inputs, setInputs] = useState<GapInputs | null>(null);
  const [assumptions, setAssumptions] = useState<Assumptions>(
    DEFAULT_ASSUMPTIONS
  );

  const result = useMemo(
    () => (inputs ? computeGap(inputs, assumptions) : null),
    [inputs, assumptions]
  );

  return (
    <div className="min-h-screen">
      {/* slim top bar */}
      <header className="border-b border-line/70 bg-paper/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Logo />
          {phase === "results" ? (
            <button
              onClick={() => setPhase("wizard")}
              className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2 text-sm font-medium text-muted hover:border-terra hover:text-terra-dark"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Adjust my inputs
            </button>
          ) : (
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Home
            </Link>
          )}
        </div>
      </header>

      {phase === "wizard" && (
        <main className="mx-auto max-w-6xl px-5 py-16 sm:py-24">
          <Wizard
            onComplete={(i) => {
              setInputs(i);
              setPhase("results");
            }}
          />
        </main>
      )}

      {phase === "results" && result && inputs && (
        <main className="mx-auto max-w-6xl px-5 py-10">
          {/* The "aha" reveal */}
          <div className="animate-fade-up">
            <GapReveal result={result} />
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            {/* Left: analysis */}
            <div className="space-y-6 lg:col-span-7">
              <DriverBreakdown drivers={result.drivers} />

              <div className="rounded-2xl border border-line bg-white/70 p-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">
                    Your path vs an even path
                  </h3>
                  <span className="text-xs text-muted">
                    projected balance to 67
                  </span>
                </div>
                <div className="mt-4">
                  <ProjectionChart
                    yourSeries={result.yourSeries}
                    evenSeries={result.evenSeries}
                  />
                </div>
              </div>

              {/* Retirement income comparison */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-line bg-white/70 p-6">
                  <span className="text-sm text-muted">
                    Your yearly retirement income*
                  </span>
                  <div className="mt-1 font-serif text-3xl font-semibold text-ink">
                    {aud(result.yourRetirementIncome)}
                  </div>
                </div>
                <div className="rounded-2xl border border-line bg-cream/50 p-6">
                  <span className="flex items-center gap-1.5 text-sm text-terra-dark">
                    <TrendingDown className="h-4 w-4" /> What the gap costs you
                  </span>
                  <div className="mt-1 font-serif text-3xl font-semibold text-terra">
                    {aud(
                      result.evenRetirementIncome -
                        result.yourRetirementIncome
                    )}
                    /yr
                  </div>
                </div>
                <p className="text-xs text-muted sm:col-span-2">
                  *Illustrative, using a{" "}
                  {(assumptions.drawdownRate * 100).toFixed(0)}% annual drawdown
                  guide. Not a guarantee of future income.
                </p>
              </div>

              {/* Transparency: see & correct the assumptions */}
              <AssumptionsPanel
                assumptions={assumptions}
                onChange={setAssumptions}
              />
            </div>

            {/* Right: recover + copilot */}
            <div className="space-y-6 lg:col-span-5">
              <RecoverPanel inputs={inputs} assumptions={assumptions} />
              <Copilot result={result} />
            </div>
          </div>

          {/* Reason to return — monitoring */}
          <section className="mt-10 overflow-hidden rounded-3xl border border-line bg-sage text-paper">
            <div className="grid gap-6 p-8 sm:grid-cols-3 sm:items-center sm:p-10">
              <div className="sm:col-span-2">
                <div className="flex items-center gap-2 text-terra-light">
                  <Bell className="h-5 w-5" />
                  <span className="text-sm font-medium uppercase tracking-wide">
                    Turn this into momentum
                  </span>
                </div>
                <h3 className="mt-2 text-2xl font-bold">
                  Set ongoing check-ins and watch your gap shrink
                </h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-paper/75">
                  even monitors your real situation, recalculates after every
                  pay rise, contribution or fund switch, and nudges you toward
                  the next recoverable step. A one-off check becomes daily
                  infrastructure for your independence.
                </p>
              </div>
              <div className="flex flex-col gap-3">
                <button className="inline-flex items-center justify-center gap-2 rounded-full bg-terra px-5 py-3 font-semibold text-paper transition-colors hover:bg-terra-dark">
                  <CalendarCheck className="h-4 w-4" /> Set monthly check-ins
                </button>
                <p className="text-center text-xs text-paper/50">
                  Prototype · no account created
                </p>
              </div>
            </div>
          </section>

          {/* disclaimer */}
          <p className="mx-auto mt-10 max-w-2xl text-center text-xs leading-relaxed text-muted">
            even provides general financial education and guidance only, and does
            not provide personal financial product advice. All figures are
            illustrative projections based on the assumptions shown, not a
            guarantee of future outcomes. For advice tailored to your
            circumstances, even can refer you to a licensed adviser.
          </p>

          <div className="mt-6 flex justify-center">
            <button
              onClick={() => setPhase("wizard")}
              className="inline-flex items-center gap-1.5 rounded-full border border-line px-5 py-2.5 text-sm font-medium text-muted hover:border-terra hover:text-terra-dark"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Run it again with different
              numbers
            </button>
          </div>
        </main>
      )}
    </div>
  );
}
