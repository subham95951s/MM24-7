import Link from "next/link";
import { Triage } from "./triage";
import { symptoms } from "@/lib/triage";
import { ButtonLink, SectionLabel } from "@/components/ui";

export const metadata = {
  title: "Next.js bug triage — free diagnostic tool",
  description: `Search ${symptoms.length} symptom clusters and ${symptoms.reduce(
    (n, s) => n + s.likelyCauses.length,
    0,
  )} known Next.js App Router causes. Free, no signup.`,
};

export default function TriagePage() {
  const totalCauses = symptoms.reduce((n, s) => n + s.likelyCauses.length, 0);

  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <div className="grid-veil pointer-events-none absolute inset-0" aria-hidden />
        <div className="relative mx-auto max-w-4xl px-5 pb-14 pt-16 md:pb-16 md:pt-20">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="border border-line-strong px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.13em] text-muted">
              Free tool
            </span>
            <span className="font-mono text-[10.5px] text-faint">
              No signup · No email · No catch
            </span>
          </div>

          <h1 className="mt-6 max-w-2xl text-3xl font-medium tracking-[-0.025em] md:text-[2.7rem] md:leading-[1.06]">
            Find the cause before you hire anyone.
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">
            {symptoms.length} symptom clusters, {totalCauses} known causes. Each
            one has the check that confirms it and the fix. If it saves you a
            dev-hour, it did its job.
          </p>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-4xl px-5 py-12">
          <h2 className="sr-only">Symptom search</h2>
          <Triage />
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-6 px-5 py-12">
          <div>
            <p className="text-[15px]">Found the cause and don't want to fix it?</p>
            <p className="mt-1.5 max-w-sm text-[13px] leading-relaxed text-muted">
              That's the whole service. One fix, deployed in 48 hours, fixed fee,
              refunded if the build doesn't pass.
            </p>
          </div>
          <div className="flex gap-3">
            <ButtonLink href="/start?tier=sprint">Book the sprint</ButtonLink>
            <ButtonLink href="/" variant="line">
              See the offer
            </ButtonLink>
          </div>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto max-w-4xl px-5 py-12">
          <SectionLabel>More</SectionLabel>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {[
              ["The 48-hour guarantee, in plain terms", "/#proof"],
              ["How the sprint runs", "/#process"],
              ["Pricing", "/#offer"],
              ["Start an intake", "/start"],
            ].map(([label, href]) => (
              <li key={href}>
                <Link
                  href={href}
                  className="text-[13px] text-muted underline decoration-line-strong underline-offset-4 transition-colors hover:text-paper hover:decoration-signal"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
