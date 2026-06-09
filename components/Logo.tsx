import Link from "next/link";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/"
      className={`group inline-flex items-baseline gap-1.5 ${className}`}
      aria-label="even — home"
    >
      <span className="text-2xl font-bold tracking-tight text-ink">even</span>
      <span className="h-1.5 w-1.5 rounded-full bg-terra transition-transform group-hover:scale-125" />
    </Link>
  );
}
