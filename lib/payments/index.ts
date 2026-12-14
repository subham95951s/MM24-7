import { getTier } from "@/lib/tiers";
import { ManualLinkProvider } from "./link";
import { UpiProvider } from "./upi";
import type { PaymentProvider } from "./types";

export * from "./types";
export { buildUpiUri, UpiProvider, safeEqualHex } from "./upi";
export { ManualLinkProvider } from "./link";

/**
 * Resolve the active provider from env. Swap gateways by editing one var.
 *
 *   PAYMENT_PROVIDER=upi      -> UPI deep link (Track A, India)
 *   PAYMENT_PROVIDER=link     -> hosted payment link (Track A, Global)
 *
 * Add Razorpay / Lemon Squeezy / Dodo here later as new classes that implement
 * PaymentProvider. Nothing outside this folder changes.
 */
export function getProvider(): PaymentProvider {
  const provider = (process.env.PAYMENT_PROVIDER ?? "upi").toLowerCase();

  switch (provider) {
    case "upi": {
      const vpa = process.env.UPI_ID ?? "";
      const payeeName = process.env.UPI_PAYEE_NAME ?? "ShipReady";
      if (!vpa) {
        throw new ProviderNotConfiguredError("UPI_ID");
      }
      return new UpiProvider({
        vpa,
        payeeName,
        webhookSecret: process.env.UPI_WEBHOOK_SECRET,
      });
    }

    case "link": {
      const url = process.env.PAYMENT_LINK_URL ?? "";
      if (!url) {
        throw new ProviderNotConfiguredError("PAYMENT_LINK_URL");
      }
      return new ManualLinkProvider({ url });
    }

    default:
      throw new ProviderNotConfiguredError("PAYMENT_PROVIDER (unknown value)");
  }
}

export class ProviderNotConfiguredError extends Error {
  constructor(public readonly envVar: string) {
    super(
      `${envVar} is not set. Copy .env.example to .env.local and fill it in before taking payments.`,
    );
    this.name = "ProviderNotConfiguredError";
  }
}

/** The price to charge, derived from the tier catalogue — never from the client. */
export function priceFor(tierId: string, currency: "INR" | "USD"): number {
  const tier = getTier(tierId);
  if (!tier) throw new Error(`Unknown tier: ${tierId}`);
  return currency === "USD" ? tier.usd : tier.inr;
}
