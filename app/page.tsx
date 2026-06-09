import Link from "next/link";
import {
  ArrowRight,
  Sparkles,
  Eye,
  Wrench,
  LineChart,
  ShieldCheck,
  Quote,
} from "lucide-react";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";

const STATS = [
  {
    value: "$50,000",
    label: "less super, on average, when Australian women retire vs men",
    source: "Hudson Financial Planning 2026; SMC",
  },
  {
    value: "43.6%",
    label: "of total superannuation assets are held by women",
    source: "Hudson Financial Planning 2026",
  },
  {
    value: "34% vs 61%",
    label: "of women vs men understand compound returns before 40",
    source: "AMP 2025",
  },
];

const STEPS = [
  {
    icon: Eye,
    title: "Connect",
    body: "Set your age, income, super and a care break with simple sliders — under 3 minutes, jargon-free, every data request explained.",
  },
  {
    icon: Sparkles,
    title: "Reveal",
    body: "even computes your personal lifetime super gap and shows you, transparently, exactly which drivers cause it — with cited reasoning.",
  },
  {
    icon: Wrench,
    title: "Recover",
    body: "You get one concrete, recoverable step. Adjust it live and watch your gap shrink. Then set ongoing check-ins.",
  },
];

const DRIVERS = [
  {
    title: "The pay gap",
    body: "Super is 12% of what you earn. Earn less, contribute less — and it compounds for decades.",
  },
  {
    title: "Career breaks",
    body: "Time out for caregiving means years of zero employer super in your highest-compounding decade.",
  },
  {
    title: "Unpaid super on leave",
    body: "Paid Parental Leave carried no super before July 2025 — contributions you simply never got.",
  },
  {
    title: "Fund fees",
    body: "A fraction of a percent each year quietly becomes tens of thousands over a working life.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen">
      <Nav />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-40 -top-40 h-[420px] w-[420px] rounded-full bg-terra-wash blur-3xl" />
        <div className="mx-auto max-w-6xl px-5 pb-16 pt-14 sm:pt-20">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-line bg-cream/60 px-3 py-1 text-xs font-medium uppercase tracking-wide text-terra-dark">
                <Sparkles className="h-3.5 w-3.5" /> The AI copilot for women&apos;s financial independence
              </span>
              <h1 className="mt-5 text-balance text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
                See your{" "}
                <span className="relative whitespace-nowrap text-terra">
                  super gap
                  <svg
                    className="absolute -bottom-2 left-0 w-full"
                    viewBox="0 0 200 12"
                    fill="none"
                    aria-hidden
                  >
                    <path
                      d="M2 9C50 3 150 3 198 9"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      className="text-terra-light"
                    />
                  </svg>
                </span>
                .<br />
                Then win it back.
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
                Australian women retire with about $50,000 less super than men —
                not because of choices they made, but because of a gap built into
                the system. even shows you your exact gap, why it&apos;s there,
                and one concrete step to close it.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href="/find-your-gap"
                  className="group inline-flex items-center gap-2 rounded-full bg-terra px-6 py-3.5 text-base font-semibold text-paper shadow-lg shadow-terra/20 transition-all hover:bg-terra-dark"
                >
                  Find your gap — free
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <span className="text-sm text-muted">
                  No sign-up · ~3 minutes · Guidance, not advice
                </span>
              </div>
            </div>

            {/* Hero card preview */}
            <div className="lg:col-span-5">
              <div className="animate-fade-up rounded-3xl border border-line bg-white/70 p-6 shadow-xl shadow-ink/5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-muted">
                    Your projected gap
                  </span>
                  <span className="rounded-full bg-terra-wash px-2.5 py-0.5 text-xs font-medium text-terra-dark">
                    by age 67
                  </span>
                </div>
                <div className="mt-2 font-serif text-5xl font-semibold text-terra">
                  $214,800
                </div>
                <div className="mt-5 space-y-3">
                  {[
                    ["The pay gap", 38],
                    ["Career breaks", 31],
                    ["Fund fees", 19],
                    ["Unpaid super on leave", 12],
                  ].map(([label, w]) => (
                    <div key={label as string}>
                      <div className="flex justify-between text-xs text-muted">
                        <span>{label}</span>
                        <span>{w}%</span>
                      </div>
                      <div className="mt-1 h-2 rounded-full bg-cream">
                        <div
                          className="h-2 rounded-full bg-terra"
                          style={{ width: `${w}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <p className="mt-5 text-xs leading-relaxed text-muted">
                  Illustrative example. Your number is computed from your own
                  inputs, with every driver explained.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats band */}
      <section id="why" className="border-y border-line bg-sage text-paper">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:grid-cols-3">
          {STATS.map((s) => (
            <div key={s.value}>
              <div className="font-serif text-4xl font-semibold text-terra-light">
                {s.value}
              </div>
              <p className="mt-2 text-sm leading-relaxed text-paper/80">
                {s.label}
              </p>
              <p className="mt-1 text-xs text-paper/40">{s.source}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-6xl px-5 py-20">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Clarity replaces anxiety — in one session
          </h2>
          <p className="mt-4 text-lg text-muted">
            Most tools tell you to &quot;manage your money.&quot; even owns the
            one moment that matters: the instant you see your personal gap, and
            exactly why it&apos;s there.
          </p>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <div
              key={step.title}
              className="relative rounded-2xl border border-line bg-white/60 p-7"
            >
              <span className="absolute right-6 top-6 font-serif text-4xl font-semibold text-cream">
                0{i + 1}
              </span>
              <step.icon className="h-8 w-8 text-terra" strokeWidth={1.6} />
              <h3 className="mt-4 text-xl font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {step.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Drivers — the gap is structural */}
      <section className="bg-cream/40">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                The gap isn&apos;t your fault. It&apos;s structural.
              </h2>
              <p className="mt-4 text-lg text-muted">
                The gap is driven by forces women didn&apos;t choose. even names
                each one, in dollars, for you — and turns every correction you
                make into a smarter model.
              </p>
              <Link
                href="/find-your-gap"
                className="mt-6 inline-flex items-center gap-2 font-semibold text-terra hover:text-terra-dark"
              >
                See your breakdown <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {DRIVERS.map((d) => (
                <div
                  key={d.title}
                  className="rounded-2xl border border-line bg-white/70 p-6"
                >
                  <h3 className="font-semibold text-ink">{d.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">
                    {d.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Pull quote */}
      <section className="mx-auto max-w-4xl px-5 py-20">
        <div className="rounded-3xl border-l-4 border-terra bg-cream/50 p-8 sm:p-12">
          <Quote className="h-8 w-8 text-terra-light" />
          <p className="mt-4 font-serif text-2xl leading-snug text-ink sm:text-3xl">
            &ldquo;Australian women retire with about $50,000 less super than men
            — not because of choices they made, but because of a gap built into
            the system. even is the AI copilot that shows each woman her exact
            gap, why it&apos;s there, and how to win it back.&rdquo;
          </p>
        </div>
      </section>

      {/* Trust / positioning */}
      <section className="bg-sage text-paper">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:grid-cols-2">
          <div className="flex gap-4">
            <ShieldCheck className="h-10 w-10 shrink-0 text-terra-light" strokeWidth={1.5} />
            <div>
              <h3 className="text-lg font-semibold">Empower, don&apos;t replace</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-paper/75">
                even gives guidance and education, and refers you to licensed
                advisers for personal advice — turning the regulatory line into a
                trust advantage.
              </p>
            </div>
          </div>
          <div className="flex gap-4">
            <LineChart className="h-10 w-10 shrink-0 text-terra-light" strokeWidth={1.5} />
            <div>
              <h3 className="text-lg font-semibold">Transparent &amp; correctable</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-paper/75">
                Every figure shows its reasoning and source — and you can open
                the assumptions and change them yourself. When you correct your
                situation, even learns. Deep in the Australian super system, not a
                generic chatbot.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-3xl px-5 py-24 text-center">
        <h2 className="text-balance text-4xl font-bold tracking-tight sm:text-5xl">
          Your gap is knowable. Let&apos;s find it.
        </h2>
        <p className="mx-auto mt-4 max-w-lg text-lg text-muted">
          It takes about three minutes and costs nothing. You&apos;ll leave with
          a number, a reason, and a next step.
        </p>
        <Link
          href="/find-your-gap"
          className="group mt-8 inline-flex items-center gap-2 rounded-full bg-terra px-8 py-4 text-lg font-semibold text-paper shadow-lg shadow-terra/20 transition-all hover:bg-terra-dark"
        >
          Find your gap
          <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
        </Link>
      </section>

      <Footer />
    </div>
  );
}
