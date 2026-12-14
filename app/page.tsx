import Link from "next/link";
import { ButtonLink, Card, SectionLabel } from "@/components/ui";
import { faqs, proofPoints, site } from "@/lib/site";
import { featuredSlots, tiers } from "@/lib/tiers";

export default function Home() {
  return (
    <>
      <Hero />
      <Marquee />
      <Offer />
      <Process />
      <Proof />
      <Faq />
      <FinalCta />
    </>
  );
}

/* ---------------------------------------------------------------- hero --- */

function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-line">
      <div className="grid-veil pointer-events-none absolute inset-0" aria-hidden />

      <div className="relative mx-auto max-w-6xl px-5 pb-20 pt-16 md:pb-28 md:pt-24">
        <div className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-go" />
          Accepting work this week
          <span className="text-line-strong">/</span>
          <span className="text-paper">{featuredSlots()} slots</span>
          <span className="caret text-signal">_</span>
        </div>

        <h1 className="mt-7 max-w-3xl text-[2.6rem] font-medium leading-[1.03] tracking-[-0.03em] sm:text-6xl md:text-[4.4rem]">
          Your Next.js bug,
          <br />
          <span className="text-muted">fixed and deployed</span>
          <br />
          in 48 hours.
        </h1>

        <p className="mt-7 max-w-xl text-[15px] leading-relaxed text-muted md:text-base">
          Send the repo and the broken flow. Get back a passing build, a reviewed
          pull request, and a deployed fix — or the fee is refunded. No discovery
          calls, no retainer, no agency overhead.
        </p>

        <div className="mt-9 flex flex-wrap items-center gap-3">
          <ButtonLink href="/start?tier=sprint" size="lg">
            Book the 48-hour sprint
            <Arrow />
          </ButtonLink>
          <ButtonLink href="/#offer" variant="line" size="lg">
            See pricing
          </ButtonLink>
        </div>

        <dl className="mt-16 grid grid-cols-2 gap-px border-t border-line pt-8 sm:grid-cols-4 sm:gap-0">
          {[
            ["Fee", "₹9,999 / $199"],
            ["Turnaround", "48 hours"],
            ["Slots this week", String(featuredSlots())],
            ["If it can't be fixed", "Full refund"],
          ].map(([k, v]) => (
            <div key={k} className="sm:px-0 sm:first:pl-0 sm:[&:not(:first-child)]:pl-6">
              <dt className="font-mono text-[10px] uppercase tracking-[0.13em] text-muted">
                {k}
              </dt>
              <dd className="mt-1.5 text-[15px] text-paper tabular">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function Arrow() {
  return (
    <svg width="13" height="13" viewBox="0 0 13 13" fill="none" aria-hidden>
      <path
        d="M2 11L11 2M11 2H4.5M11 2V8.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="square"
      />
    </svg>
  );
}

/* ------------------------------------------------------------- marquee --- */

function Marquee() {
  const items = [
    "Next.js App Router",
    "TypeScript",
    "Tailwind",
    "Supabase",
    "Stripe",
    "Drizzle",
    "Vercel deploys",
    "Prisma",
    "Auth.js",
    "React Server Components",
  ];

  return (
    <div className="overflow-hidden border-b border-line py-3.5">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-5">
        <span className="eyebrow shrink-0">Stack covered</span>
        {items.map((i) => (
          <span
            key={i}
            className="font-mono text-[11px] whitespace-nowrap text-muted"
          >
            {i}
          </span>
        ))}
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- offer --- */

function Offer() {
  return (
    <section id="offer" className="scroll-mt-16 border-b border-line">
      <div className="mx-auto max-w-6xl px-5 py-20 md:py-24">
        <SectionLabel>Pricing</SectionLabel>

        <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
          <h2 className="max-w-lg text-3xl font-medium tracking-[-0.02em] md:text-[2.4rem] md:leading-[1.1]">
            Pick the smallest thing that unblocks you.
          </h2>
          <p className="max-w-sm text-sm leading-relaxed text-muted">
            Every tier is a fixed fee for a fixed outcome. You are never billed by
            the hour, and nothing here renews.
          </p>
        </div>

        <div className="mt-12 grid gap-px bg-line md:grid-cols-3">
          {tiers.map((t) => (
            <div
              key={t.id}
              className={`relative flex flex-col bg-ink p-7 md:p-8 ${
                t.featured ? "md:-my-3 md:border md:border-signal/40 md:bg-ink-2 md:py-11" : ""
              }`}
            >
              {t.featured && (
                <span className="mb-4 inline-flex w-fit items-center gap-2 border border-signal/40 bg-signal/10 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-signal">
                  Most booked
                </span>
              )}

              <div className="flex items-baseline justify-between">
                <h3 className="font-mono text-[13px] uppercase tracking-[0.1em] text-paper">
                  {t.name}
                </h3>
                <span className="font-mono text-[10px] text-muted">{t.turnaround}</span>
              </div>

              <div className="mt-5 flex items-baseline gap-2">
                <span className="text-[2rem] font-medium tracking-tight tabular">
                  ₹{t.inr.toLocaleString("en-IN")}
                </span>
                <span className="font-mono text-[11px] text-muted tabular">/ ${t.usd}</span>
              </div>

              <p className="mt-4 min-h-[3.5rem] text-sm leading-relaxed text-muted">
                {t.blurb}
              </p>

              <ul className="mt-6 space-y-2.5 border-t border-line pt-6">
                {t.includes.map((line) => (
                  <li key={line} className="flex gap-2.5 text-[13px] leading-relaxed text-paper/85">
                    <Check />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 pt-1">
                <ButtonLink
                  href={`/start?tier=${t.id}`}
                  variant={t.featured ? "primary" : "line"}
                  size="md"
                  className="w-full"
                >
                  {t.slots ? `Book — ${t.slots} left` : "Book"}
                </ButtonLink>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-8 font-mono text-[11px] leading-relaxed text-muted">
          UPI accepted for INR. Global card checkout available for USD. Invoices
          with GSTIN on request. No refunds once the fix ships — but it ships
          passing, or you pay nothing.
        </p>
      </div>
    </section>
  );
}

function Check() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      className="mt-0.5 shrink-0 text-go"
      aria-hidden
    >
      <path d="M2.5 7.5L5.5 10.5L11.5 3.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="square" />
    </svg>
  );
}

/* ------------------------------------------------------------- process --- */

const steps = [
  {
    n: "01",
    t: "You send the repo and the symptom",
    d: "A private repo link, a staging URL, and one paragraph on what's broken. That's the whole intake — the form takes four minutes.",
  },
  {
    n: "02",
    t: "I confirm or refund the slot",
    d: "Within 12 hours you get a yes or a no. No maybes. If it's not a 48-hour fix, you're told what it actually is, for free.",
  },
  {
    n: "03",
    t: "The fix ships as a pull request",
    d: "Scoped commits, typecheck and build output attached, and a short Loom walking through the root cause. Nothing merges without your say.",
  },
  {
    n: "04",
    t: "It's deployed and smoke-tested",
    d: "Pushed to your Vercel project with a checklist of what I clicked and what happened. The 7-day guarantee starts at deploy.",
  },
];

function Process() {
  return (
    <section id="process" className="scroll-mt-16 border-b border-line">
      <div className="mx-auto max-w-6xl px-5 py-20 md:py-24">
        <SectionLabel>Process</SectionLabel>

        <h2 className="mt-6 max-w-xl text-3xl font-medium tracking-[-0.02em] md:text-[2.4rem] md:leading-[1.1]">
          Four steps. No kickoff meeting.
        </h2>

        <ol className="mt-12 grid gap-px bg-line sm:grid-cols-2">
          {steps.map((s) => (
            <li key={s.n} className="bg-ink p-7 md:p-8">
              <div className="flex items-center gap-3">
                <span className="font-mono text-[11px] text-signal tabular">{s.n}</span>
                <span className="h-px flex-1 bg-line" aria-hidden />
              </div>
              <h3 className="mt-5 text-[17px] font-medium tracking-[-0.01em]">{s.t}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">{s.d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- proof --- */

function Proof() {
  return (
    <section id="proof" className="scroll-mt-16 border-b border-line">
      <div className="mx-auto max-w-6xl px-5 py-20 md:py-24">
        <SectionLabel>The deal</SectionLabel>

        <div className="mt-6 grid gap-12 md:grid-cols-[1fr_1.1fr] md:gap-16">
          <div>
            <h2 className="max-w-md text-3xl font-medium tracking-[-0.02em] md:text-[2.4rem] md:leading-[1.1]">
              A guarantee with teeth.
            </h2>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted">
              Most "guarantees" are a support email. This one is a line in the
              contract: if <code className="font-mono text-[12px] text-paper">npm run build</code>{" "}
              doesn't pass on the surface I touched, you don't pay.
            </p>

            <div className="mt-8 space-y-px bg-line">
              {proofPoints.map((p) => (
                <div key={p.label} className="flex items-baseline gap-5 bg-ink py-3.5">
                  <span className="w-20 shrink-0 font-mono text-[13px] text-signal tabular">
                    {p.value}
                  </span>
                  <span className="text-[13px] text-muted">{p.label}</span>
                </div>
              ))}
            </div>
          </div>

          <Card className="p-7 md:p-9">
            <p className="eyebrow">What you get back</p>
            <pre className="mt-5 overflow-x-auto font-mono text-[11.5px] leading-[1.85] text-muted">
{`PR #214  fix(checkout): retry loop on 3DS drop
├── 4 commits, 118 lines changed
├── typecheck ....... passed
├── build ........... passed  (42.1s)
├── preview ......... your-app-git-fix.vercel.app
└── notes.md ........ root cause + verification steps`}
            </pre>

            <div className="mt-7 border-t border-line pt-5">
              <p className="text-[13px] leading-relaxed text-paper/85">
                "Sent a broken Stripe webhook and got a fixed, deployed app back in
                under two days. The Loom explaining the race condition was worth
                the fee alone."
              </p>
              <p className="mt-3 font-mono text-[11px] text-muted">
                — placeholder testimonial, replace with a real one after your
                first client
              </p>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ faq --- */

function Faq() {
  return (
    <section id="faq" className="scroll-mt-16 border-b border-line">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 md:grid-cols-[0.8fr_1.2fr] md:gap-16 md:py-24">
        <div>
          <SectionLabel>Questions</SectionLabel>
          <h2 className="mt-6 text-3xl font-medium tracking-[-0.02em] md:text-[2.4rem] md:leading-[1.1]">
            The ones people actually ask.
          </h2>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted">
            Something not covered?{" "}
            <Link href="/start" className="text-paper underline decoration-line-strong underline-offset-4 hover:decoration-signal">
              Ask it in the intake form
            </Link>
            .
          </p>
        </div>

        <div className="divide-y divide-line border-y border-line">
          {faqs.map((f, i) => (
            <details key={f.q} className="group" open={i === 0}>
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 text-[15px] text-paper">
                <span className="pr-2">{f.q}</span>
                <span className="mt-1 shrink-0 font-mono text-[15px] text-muted transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="max-w-lg pb-5 pr-8 text-[13.5px] leading-relaxed text-muted">
                {f.a}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ final cta --- */

function FinalCta() {
  return (
    <section className="relative overflow-hidden">
      <div className="grid-veil pointer-events-none absolute inset-0 opacity-60" aria-hidden />
      <div className="relative mx-auto max-w-6xl px-5 py-20 text-center md:py-28">
        <p className="eyebrow">One slot opens Monday</p>
        <h2 className="mx-auto mt-5 max-w-2xl text-3xl font-medium tracking-[-0.025em] md:text-[2.8rem] md:leading-[1.08]">
          Send the bug. Get it shipped.
        </h2>
        <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-muted">
          Four-minute intake, a yes or no inside 12 hours, and a deployed fix
          inside 48.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/start" size="lg">
            Start a fix
            <Arrow />
          </ButtonLink>
          <ButtonLink
            href={`mailto:${site.email || "you@example.com"}`}
            variant="line"
            size="lg"
          >
            Or just email me
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
