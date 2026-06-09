import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="border-t border-line bg-cream/50">
      <div className="mx-auto max-w-6xl px-5 py-12">
        <div className="flex flex-col justify-between gap-8 sm:flex-row">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-3 text-sm leading-relaxed text-muted">
              The AI copilot for women&apos;s financial independence. Instant,
              transparent detection of your super gap — and how to win it back.
            </p>
          </div>
          <div className="text-sm text-muted">
            <p className="font-semibold text-ink">A working prototype</p>
            <p className="mt-2 max-w-xs leading-relaxed">
              Built for the Latitude 37 application. Figures are illustrative,
              paraphrased from public reporting and government/industry data.
            </p>
          </div>
        </div>
        <div className="mt-10 border-t border-line pt-6 text-xs leading-relaxed text-muted">
          <p>
            <strong className="text-ink/80">Guidance, not regulated advice.</strong>{" "}
            even provides general financial education and guidance only, and does
            not provide personal financial product advice. Projections are
            illustrative, based on stated assumptions, and are not a guarantee of
            future outcomes. Sources: Status of Women 2025; ABS / Office for
            Women; AMP 2025; Hudson Financial Planning 2026; WGEA; ATO; ASIC
            MoneySmart.
          </p>
          <p className="mt-3">© 2026 even · Confidential prototype</p>
        </div>
      </div>
    </footer>
  );
}
