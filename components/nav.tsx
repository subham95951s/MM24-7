import Link from "next/link";
import { site } from "@/lib/site";
import { featuredSlots } from "@/lib/tiers";

export function Nav() {
  const slots = featuredSlots();

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ink/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5">
        <Link href="/" className="flex items-center gap-2.5">
          <Dot />
          <span className="font-mono text-[13px] font-medium tracking-tight text-paper">
            {site.name}
          </span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
          {[
            ["Offer", "/#offer"],
            ["Process", "/#process"],
            ["Triage tool", "/tools/nextjs-bug-triage"],
            ["FAQ", "/#faq"],
          ].map(([label, href]) => (
            <Link
              key={href}
              href={href}
              className="text-[13px] text-muted transition-colors hover:text-paper"
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <span className="hidden font-mono text-[11px] text-muted sm:inline tabular">
            {slots} slots left
          </span>
          <Link
            href="/#offer"
            className="border border-line-strong px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-paper transition-colors hover:border-signal hover:text-signal"
          >
            Book
          </Link>
        </div>
      </div>
    </header>
  );
}

function Dot() {
  return (
    <span className="relative flex h-2 w-2">
      <span className="absolute inline-flex h-full w-full rounded-full bg-go opacity-60" />
      <span className="relative inline-flex h-2 w-2 rounded-full bg-go" />
    </span>
  );
}
