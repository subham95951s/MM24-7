import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-start px-5 py-28">
      <p className="eyebrow">404</p>
      <h1 className="mt-4 text-3xl font-medium tracking-[-0.02em]">
        This page isn't in the repo.
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
        The order may have expired from the in-memory ledger, or the link is wrong.
        Start a new fix, or email me the order ID.
      </p>
      <Link
        href="/"
        className="mt-8 border border-line-strong px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.1em] transition-colors hover:border-signal hover:text-signal"
      >
        Back to the offer
      </Link>
    </div>
  );
}
