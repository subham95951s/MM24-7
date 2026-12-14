import { createHmac } from "node:crypto";
import type {
  CheckoutIntent,
  Currency,
  PaidTier,
  PaymentProvider,
  VerifiedWebhook,
  WebhookFailure,
} from "./types";
import { safeEqualHex } from "./upi";

/**
 * Manual link provider — the USD rail for Track A.
 *
 * Use this when you have a Gumroad / Lemon Squeezy / PayPal payment link but no
 * API keys yet. Checkout simply forwards the buyer to your existing link with
 * the order ID pre-filled in the note, so you can match the sale in seconds.
 */
export class ManualLinkProvider implements PaymentProvider {
  readonly name = "link";
  readonly supports: Currency[] = ["USD", "INR"];

  constructor(private readonly config: { url: string; label?: string }) {}

  async createCheckout(input: {
    tier: PaidTier;
    amount: number;
    currency: Currency;
    orderId: string;
  }): Promise<CheckoutIntent> {
    let url: string;
    try {
      const u = new URL(this.config.url);
      u.searchParams.set("ref", input.orderId);
      url = u.toString();
    } catch {
      throw new Error("PAYMENT_LINK_URL is not a valid URL");
    }

    return {
      provider: this.name,
      orderId: input.orderId,
      tier: input.tier,
      amount: input.amount,
      currency: input.currency,
      redirectUrl: url,
      instructions: [
        "Complete the payment on the checkout page.",
        "Use your order ID as the payment note if the gateway asks for one.",
        "Come back to this tab — your slot is held for 60 minutes.",
      ],
      automated: true,
    };
  }

  async verifyWebhook(input: {
    rawBody: string;
    headers: Headers;
  }): Promise<VerifiedWebhook | WebhookFailure> {
    const secret = process.env.PAYMENT_WEBHOOK_SECRET ?? "";
    if (!secret) {
      return { ok: false, status: 500, reason: "PAYMENT_WEBHOOK_SECRET missing" };
    }

    const sig = input.headers.get("x-signature") ?? "";
    const expected = createHmac("sha256", secret).update(input.rawBody).digest("hex");
    if (!safeEqualHex(sig, expected)) {
      return { ok: false, status: 401, reason: "Invalid signature" };
    }

    let payload: Record<string, unknown>;
    try {
      payload = JSON.parse(input.rawBody) as Record<string, unknown>;
    } catch {
      return { ok: false, status: 400, reason: "Body is not valid JSON" };
    }

    const event = String(payload.event ?? payload.type ?? "").toLowerCase();
    return {
      ok: true,
      event: event.includes("success") || event.includes("paid")
        ? "payment.succeeded"
        : event.includes("fail")
          ? "payment.failed"
          : "ignored",
      orderId: typeof payload.ref === "string" ? payload.ref : null,
      provider: this.name,
      amount: typeof payload.amount === "number" ? payload.amount : null,
      currency: (payload.currency === "USD" ? "USD" : "INR") as Currency,
      reference: typeof payload.id === "string" ? payload.id : null,
      payload,
    };
  }
}
