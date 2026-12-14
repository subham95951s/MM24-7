/**
 * Provider-agnostic billing layer.
 *
 * The app never talks to a gateway directly. It talks to this interface.
 * To switch gateways, change PAYMENT_PROVIDER in .env.local — nothing else.
 * That is deliberate: you should not be locked in while the KYC is pending.
 */

export type PaidTier = "triage" | "sprint" | "rescue";

export type Currency = "INR" | "USD";

export type CheckoutIntent = {
  provider: string;
  orderId: string;
  tier: PaidTier;
  amount: number;
  currency: Currency;
  /** Where to send the buyer. UPI URI, hosted checkout URL, or mailto fallback. */
  redirectUrl: string;
  /** Human instructions shown on the confirmation screen. */
  instructions: string[];
  /** False for manual rails (UPI), where settlement is confirmed by webhook/manual review. */
  automated: boolean;
};

export type VerifiedWebhook = {
  ok: true;
  event:
    | "payment.succeeded"
    | "payment.failed"
    | "subscription.cancelled"
    | "ignored";
  orderId: string | null;
  provider: string;
  amount: number | null;
  currency: Currency | null;
  /** Raw provider reference, stored for reconciliation. */
  reference: string | null;
  payload: unknown;
};

export type WebhookFailure = {
  ok: false;
  status: 400 | 401 | 500;
  reason: string;
};

export interface PaymentProvider {
  readonly name: string;
  readonly supports: Currency[];
  /** Create a payment intent / hosted checkout for a tier. */
  createCheckout(input: {
    tier: PaidTier;
    amount: number;
    currency: Currency;
    orderId: string;
    email: string;
  }): Promise<CheckoutIntent>;
  /** Verify signature + normalise the event. Never trust the body alone. */
  verifyWebhook(input: {
    rawBody: string;
    headers: Headers;
  }): Promise<VerifiedWebhook | WebhookFailure>;
}
