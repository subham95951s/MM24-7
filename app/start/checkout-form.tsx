"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { Tier } from "@/lib/tiers";

type Currency = "INR" | "USD";

type CheckoutResponse = {
  orderId: string;
  amount: number;
  currency: Currency;
  redirectUrl: string;
  instructions: string[];
  automated: boolean;
};

export function CheckoutForm({
  tiers,
  initialTier = "sprint",
  currencies,
}: {
  tiers: Tier[];
  initialTier?: string;
  currencies: Currency[];
}) {
  const router = useRouter();

  const [tierId, setTierId] = useState(
    tiers.some((t) => t.id === initialTier) ? initialTier : "sprint",
  );
  const [currency, setCurrency] = useState<Currency>(currencies[0] ?? "INR");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [repoUrl, setRepoUrl] = useState("");
  const [symptom, setSymptom] = useState("");
  const [consent, setConsent] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [intent, setIntent] = useState<CheckoutResponse | null>(null);

  const tier = useMemo(
    () => tiers.find((t) => t.id === tierId) ?? tiers[1],
    [tierId, tiers],
  );

  const price = currency === "USD" ? tier.usd : tier.inr;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setFormError(null);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tier: tierId,
          currency,
          name,
          email,
          repoUrl,
          symptom,
          consent,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.fields) setErrors(data.fields);
        setFormError(data.error ?? "Something went wrong.");
        return;
      }

      setIntent(data as CheckoutResponse);
    } catch {
      setFormError("Network error. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  if (intent) {
    return <PaymentPanel intent={intent} onDone={() => router.push(`/orders/${intent.orderId}`)} />;
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-8">
      {/* Tier picker */}
      <fieldset>
        <legend className="eyebrow">1 · Pick a tier</legend>
        <div className="mt-3 grid gap-px bg-line sm:grid-cols-3">
          {tiers.map((t) => {
            const selected = t.id === tierId;
            return (
              <label
                key={t.id}
                className={`cursor-pointer bg-ink p-4 transition-colors ${
                  selected ? "outline outline-1 -outline-offset-1 outline-signal" : "hover:bg-ink-2"
                }`}
              >
                <input
                  type="radio"
                  name="tier"
                  value={t.id}
                  checked={selected}
                  onChange={() => setTierId(t.id)}
                  className="sr-only"
                />
                <span className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.1em]">
                  {t.name}
                  {selected && <span className="h-1.5 w-1.5 rounded-full bg-signal" />}
                </span>
                <span className="mt-2 block text-[15px] tabular">
                  ₹{t.inr.toLocaleString("en-IN")}
                </span>
                <span className="mt-1 block font-mono text-[10px] text-muted">
                  {t.turnaround} · {t.slots ?? 0} left
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* Currency */}
      <fieldset>
        <legend className="eyebrow">2 · Currency</legend>
        {currencies.length === 0 ? (
          <div className="mt-3 border border-red-500/30 bg-red-500/5 p-4 text-[12.5px] leading-relaxed text-red-300">
            Checkout isn't switched on yet — no payment rail is configured.
            Email me and I'll send a payment link within the hour.
          </div>
        ) : (
          <div className="mt-3 inline-flex border border-line">
            {currencies.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCurrency(c)}
                className={`px-4 py-2 font-mono text-[11px] tracking-[0.1em] transition-colors ${
                  currency === c ? "bg-signal text-ink" : "text-muted hover:text-paper"
                }`}
              >
                {c === "INR" ? "₹ INR · UPI" : "$ USD · card"}
              </button>
            ))}
          </div>
        )}
        {currency === "USD" && currencies.includes("USD") && (
          <p className="mt-2 font-mono text-[11px] text-muted">
            Global checkout opens a secure card page. {`$${tier.usd}`} today.
          </p>
        )}
      </fieldset>

      {/* Details */}
      <fieldset className="space-y-5">
        <legend className="eyebrow">3 · The details</legend>

        <Field label="Your name" error={errors.name} htmlFor="name">
          <input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            className="input"
            placeholder="Priya Sharma"
          />
        </Field>

        <Field label="Email" error={errors.email} htmlFor="email">
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            className="input"
            placeholder="you@company.com"
          />
        </Field>

        <Field
          label="Repo or staging link"
          hint="Private repo? Paste the GitHub URL and I'll request access."
          error={errors.repoUrl}
          htmlFor="repo"
        >
          <input
            id="repo"
            value={repoUrl}
            onChange={(e) => setRepoUrl(e.target.value)}
            className="input"
            placeholder="https://github.com/you/app"
          />
        </Field>

        <Field
          label="What's broken?"
          hint="One paragraph. What you clicked, what happened, what should have happened."
          error={errors.symptom}
          htmlFor="symptom"
        >
          <textarea
            id="symptom"
            value={symptom}
            onChange={(e) => setSymptom(e.target.value)}
            rows={5}
            className="input resize-y"
            placeholder="Checkout fails on retry after a 3DS challenge. Stripe webhook returns 400..."
          />
        </Field>
      </fieldset>

      {/* Consent + submit */}
      <div className="border-t border-line pt-6">
        <label className="flex cursor-pointer items-start gap-3 text-[12.5px] leading-relaxed text-muted">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-signal"
          />
          <span>
            I understand this is a fixed scope of one fix, the fee is only refunded
            if the build doesn't pass, and no work starts until payment is verified.
          </span>
        </label>
        {errors.consent && (
          <p className="mt-2 font-mono text-[11px] text-red-400">{errors.consent}</p>
        )}

        {formError && (
          <div className="mt-5 border border-red-500/30 bg-red-500/5 p-3.5 text-[13px] text-red-300">
            {formError}
          </div>
        )}

        <button
          type="submit"
          disabled={busy || currencies.length === 0}
          className="mt-6 flex w-full items-center justify-between bg-signal px-5 py-4 font-mono text-[12px] uppercase tracking-[0.1em] text-ink transition-colors hover:bg-[#ffc247] disabled:opacity-50"
        >
          <span>{busy ? "Creating order…" : "Continue to payment"}</span>
          <span className="tabular">
            {currencies.length === 0
              ? "Offline"
              : currency === "INR"
                ? `₹${price.toLocaleString("en-IN")}`
                : `$${price}`}
          </span>
        </button>

        <p className="mt-3 text-center font-mono text-[10.5px] text-muted">
          No card stored. No subscription. One payment, one fix.
        </p>
      </div>

      <style jsx>{`
        .input {
          width: 100%;
          background: var(--color-ink-2);
          border: 1px solid var(--color-line);
          padding: 0.7rem 0.85rem;
          font-size: 14px;
          color: var(--color-paper);
          font-family: var(--font-sans);
        }
        .input::placeholder {
          color: #5f656e;
        }
        .input:focus {
          outline: 2px solid var(--color-signal);
          outline-offset: -1px;
          border-color: transparent;
        }
      `}</style>
    </form>
  );
}

function Field({
  label,
  hint,
  error,
  htmlFor,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="block text-[12.5px] text-paper">
        {label}
      </label>
      {hint && <p className="mt-1 text-[11.5px] leading-relaxed text-muted">{hint}</p>}
      <div className="mt-2">{children}</div>
      {error && <p className="mt-1.5 font-mono text-[11px] text-red-400">{error}</p>}
    </div>
  );
}

/* --------------------------------------------------------- payment step --- */

function PaymentPanel({
  intent,
  onDone,
}: {
  intent: CheckoutResponse;
  onDone: () => void;
}) {
  const [utr, setUtr] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  async function copyUpi() {
    try {
      await navigator.clipboard.writeText(intent.redirectUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Copy failed. Select the link manually.");
    }
  }

  async function confirm(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setMessage(null);

    try {
      const res = await fetch("/api/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: intent.orderId, utr }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.fields?.utr ?? data.error ?? "Could not verify that.");
        return;
      }
      setMessage(data.message);
    } catch {
      setError("Network error. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-7">
      <div className="border border-signal/40 bg-signal/5 p-5">
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-signal">
          Order {intent.orderId} created
        </p>
        <p className="mt-2 text-[15px]">
          Pay{" "}
          <strong className="tabular">
            {intent.currency === "INR"
              ? `₹${intent.amount.toLocaleString("en-IN")}`
              : `$${intent.amount}`}
          </strong>{" "}
          to hold the slot.
        </p>
      </div>

      <div>
        <p className="eyebrow">Pay with UPI</p>
        <a
          href={intent.redirectUrl}
          className="mt-3 flex items-center justify-between border border-line bg-ink-2 px-4 py-3.5 text-[13px] transition-colors hover:border-line-strong"
        >
          <span className="truncate font-mono text-[11.5px] text-muted">
            {intent.redirectUrl}
          </span>
          <span className="ml-3 shrink-0 font-mono text-[10px] uppercase tracking-[0.1em] text-signal">
            Open
          </span>
        </a>
        <button
          type="button"
          onClick={copyUpi}
          className="mt-2 font-mono text-[10.5px] text-muted underline underline-offset-4 hover:text-paper"
        >
          {copied ? "Copied" : "Copy payment link"}
        </button>

        <ol className="mt-5 space-y-2">
          {intent.instructions.map((line, i) => (
            <li key={i} className="flex gap-3 text-[12.5px] leading-relaxed text-muted">
              <span className="font-mono text-[10px] text-faint">{String(i + 1).padStart(2, "0")}</span>
              <span>{line}</span>
            </li>
          ))}
        </ol>
      </div>

      <form onSubmit={confirm} className="border-t border-line pt-6">
        <label htmlFor="utr" className="block text-[12.5px]">
          Paste the UTR / reference number
        </label>
        <p className="mt-1 text-[11.5px] text-muted">
          12-digit number in your payment app's receipt. It's how I match your money to your order.
        </p>
        <div className="mt-2 flex gap-2">
          <input
            id="utr"
            value={utr}
            onChange={(e) => setUtr(e.target.value.toUpperCase())}
            className="w-full border border-line bg-ink-2 px-3 py-2.5 font-mono text-[13px] tracking-wide placeholder:text-[#5f656e] focus:border-transparent focus:outline-2 focus:outline-signal"
            placeholder="4029XXXXXXXX"
            maxLength={24}
          />
          <button
            type="submit"
            disabled={busy || utr.length < 8}
            className="shrink-0 bg-paper px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.1em] text-ink transition-colors hover:bg-white disabled:opacity-40"
          >
            {busy ? "…" : "Submit"}
          </button>
        </div>

        {error && <p className="mt-2 font-mono text-[11px] text-red-400">{error}</p>}
        {message && (
          <p className="mt-3 border border-go/30 bg-go/5 p-3 text-[12.5px] leading-relaxed text-go">
            {message}
          </p>
        )}
      </form>

      <button
        type="button"
        onClick={onDone}
        className="w-full border border-line py-3 font-mono text-[11px] uppercase tracking-[0.1em] text-muted transition-colors hover:border-line-strong hover:text-paper"
      >
        View order status →
      </button>
    </div>
  );
}
