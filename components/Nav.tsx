import Link from "next/link";
import { Logo } from "./Logo";

export function Nav({ cta = true }: { cta?: boolean }) {
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-paper/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Logo />
        <nav className="flex items-center gap-6 text-sm font-medium text-muted">
          <a href="/#how" className="hidden hover:text-ink sm:inline">
            How it works
          </a>
          <a href="/#why" className="hidden hover:text-ink sm:inline">
            Why now
          </a>
          {cta && (
            <Link
              href="/find-your-gap"
              className="rounded-full bg-ink px-4 py-2 text-paper transition-colors hover:bg-terra"
            >
              Find your gap
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
