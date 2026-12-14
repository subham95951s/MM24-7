import type { Metadata } from "next";
import { CheckoutForm } from "./checkout-form";
import { tiers } from "@/lib/tiers";
import { site } from "@/lib/site";
import { supportedCurrencies } from "@/lib/payments/availability";

export const metadata: Metadata = {
  title: "Start a fix",
  description:
    "Four-minute intake. Pick a tier, describe the bug, pay by UPI, and the 48-hour clock starts.",
};

export const dynamic = "force-dynamic";

export default async function StartPage({
  searchParams,
}: {
  searchParams: Promise<{ tier?: string }>;
}) {
  const { tier } = await searchParams;
  const currencies = supportedCurrencies();
  return (
    <div className="mx-auto grid max-w-6xl gap-12 px-5 py-14 md:grid-cols-[1.35fr_0.65fr] md:gap-16 md:py-20">
      <div>
        <p className="eyebrow">Intake</p>
        <h1 className="mt-4 max-w-xl text-3xl font-medium tracking-[-0.025em] md:text-[2.6rem] md:leading-[1.06]">
          Book the slot. Describe the bug. That's it.
        </h1>
        <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted">
          Four minutes of typing. I read every intake myself and reply with a yes
          or a no within 12 hours — before you've lost a day.
        </p>

        <div className="mt-10">
          <CheckoutForm
            tiers={tiers}
            initialTier={tier ?? "sprint"}
            currencies={currencies}
          />
        </div>
      </div>

      <aside className="md:sticky md:top-24 md:h-fit">
        <div className="border border-line bg-ink-2/50 p-6">
          <p className="eyebrow">What happens next</p>
          <ol className="mt-5 space-y-5">
            {[
              ["Payment lands", "UPI clears, usually in seconds. The slot is held while it verifies."],
              ["Repo access", "I request access to the repo you pasted, or open the staging URL."],
              ["Fix or refund", "Within 12 hours: a yes with a plan, or a no with a full refund."],
              ["Ship", "PR, build output, deploy, smoke test. Clock stops at deploy."],
            ].map(([t, d], i) => (
              <li key={t} className="flex gap-4">
                <span className="font-mono text-[10px] text-signal tabular">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <p className="text-[13px] text-paper">{t}</p>
                  <p className="mt-1 text-[12px] leading-relaxed text-muted">{d}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-7 border-t border-line pt-5">
            <p className="text-[12px] leading-relaxed text-muted">
              Stuck on the form?{" "}
              <a
                href={`mailto:${site.email || "you@example.com"}`}
                className="text-paper underline decoration-line-strong underline-offset-4 hover:decoration-signal"
              >
                Email me
              </a>{" "}
              and I'll set it up manually.
            </p>
          </div>
        </div>

        <p className="mt-4 font-mono text-[10.5px] leading-relaxed text-muted">
          Prices include GST where applicable. Invoices on request.
        </p>
      </aside>
    </div>
  );
}
