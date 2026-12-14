import Link from "next/link";
import { site } from "@/lib/site";
import { tiers } from "@/lib/tiers";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-24 border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-go" />
            <span className="font-mono text-[13px] font-medium">{site.name}</span>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
            {site.description}
          </p>
          <p className="mt-5 font-mono text-[11px] text-muted">
            © {year} {site.name}. Built in public.
          </p>
        </div>

        <div>
          <p className="eyebrow">Pages</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {[
              ["The offer", "/#offer"],
              ["How it works", "/#process"],
              ["Free triage tool", "/tools/nextjs-bug-triage"],
              ["Start a fix", "/start"],
            ].map(([label, href]) => (
              <li key={href}>
                <Link href={href} className="text-muted transition-colors hover:text-paper">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="eyebrow">Tiers</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {tiers.map((t) => (
              <li key={t.id}>
                <Link
                  href={`/start?tier=${t.id}`}
                  className="text-muted transition-colors hover:text-paper"
                >
                  {t.name}{" "}
                  <span className="font-mono text-[12px] text-muted tabular">
                    ₹{t.inr.toLocaleString("en-IN")}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
