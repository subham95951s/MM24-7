import { createHmac, timingSafeEqual } from "node:crypto";
import type {
  CheckoutIntent,
  Currency,
  PaidTier,
  PaymentProvider,
  VerifiedWebhook,
  WebhookFailure,
} from "./types";

/**
 * UPI provider — the Track A rail.
 *
 * No KYC, no approval, no settlement delay. We generate a standard UPI deep
 * link that every Indian payment app understands, and reconcile manually or via
 * a UPI-collect webhook if you later get one from your bank/PSP.
 *
 * This is intentionally "manual": the buyer pays, pastes the UTR into the
 * onboarding form, and the order sits in `awaiting_confirmation` until you
 * verify it in your bank app. That is the honest model for a 48-hour launch.
 */

const UPI_SCHEME = "upi://pay";

export function buildUpiUri(input: {
  vpa: string;
  payeeName: string;
  amount: number;
  currency?: Currency;
  note?: string;
  transactionRef?: string;
}): string {
  if (!input.vpa.includes("@")) {
    throw new Error("UPI VPA must look like name@bank");
  }

  const params = new URLSearchParams({
    pa: input.vpa,
    pn: input.payeeName,
    am: input.amount.toFixed(2),
    cu: input.currency ?? "INR",
  });

  if (input.note) params.set("tn", input.note.slice(0, 50));
  if (input.transactionRef) params.set("tr", input.transactionRef.slice(0, 35));

  return `${UPI_SCHEME}?${params.toString()}`;
}

export class UpiProvider implements PaymentProvider {
  readonly name = "upi";
  readonly supports: Currency[] = ["INR"];

  private readonly vpa: string;
  private readonly payeeName: string;
  private readonly webhookSecret: string;

  constructor(config: { vpa: string; payeeName: string; webhookSecret?: string }) {
    this.vpa = config.vpa;
    this.payeeName = config.payeeName;
    this.webhookSecret = config.webhookSecret ?? "";
  }

  async createCheckout(input: {
    tier: PaidTier;
    amount: number;
    currency: Currency;
    orderId: string;
    email: string;
  }): Promise<CheckoutIntent> {
    if (input.currency !== "INR") {
      throw new Error("UPI supports INR only. Route USD to another provider.");
    }

    const uri = buildUpiUri({
      vpa: this.vpa,
      payeeName: this.payeeName,
      amount: input.amount,
      note: `ShipReady ${input.tier} ${input.orderId}`,
      transactionRef: input.orderId,
    });

    return {
      provider: this.name,
      orderId: input.orderId,
      tier: input.tier,
      amount: input.amount,
      currency: "INR",
      redirectUrl: uri,
      instructions: [
        "Open the UPI link on your phone, or scan the QR on the next screen.",
        `Pay exactly ₹${input.amount.toLocaleString("en-IN")}. Do not round the amount — it identifies your order.`,
        "Copy the 12-digit UTR / reference number from your payment app.",
        "Paste it in the form so the slot is held while the transfer clears.",
      ],
      automated: false,
    };
  }

  async verifyWebhook(input: {
    rawBody: string;
    headers: Headers;
  }): Promise<VerifiedWebhook | WebhookFailure> {
    if (!this.webhookSecret) {
      return {
        ok: false,
        status: 500,
        reason: "UPI_WEBHOOK_SECRET is not configured",
      };
    }

    const signature = input.headers.get("x-upi-signature") ?? "";
    const expected = createHmac("sha256", this.webhookSecret)
      .update(input.rawBody)
      .digest("hex");

    if (!safeEqualHex(signature, expected)) {
      return { ok: false, status: 401, reason: "Invalid signature" };
    }

    let payload: unknown;
    try {
      payload = JSON.parse(input.rawBody);
    } catch {
      return { ok: false, status: 400, reason: "Body is not valid JSON" };
    }

    const p = payload as Record<string, unknown>;
    const status = String(p.status ?? "").toLowerCase();
    const orderId = typeof p.orderId === "string" ? p.orderId : null;

    const event: VerifiedWebhook["event"] =
      status === "success" || status === "paid"
        ? "payment.succeeded"
        : status === "failed" || status === "expired"
          ? "payment.failed"
          : "ignored";

    return {
      ok: true,
      event,
      orderId,
      provider: this.name,
      amount: typeof p.amount === "number" ? p.amount : null,
      currency: "INR",
      reference: typeof p.utr === "string" ? p.utr : null,
      payload,
    };
  }
}

/** Constant-time hex compare that does not leak length. */
export function safeEqualHex(a: string, b: string): boolean {
  const ba = Buffer.from(a, "hex");
  const bb = Buffer.from(b, "hex");
  if (ba.length === 0 || ba.length !== bb.length) return false;
  return timingSafeEqual(ba, bb);
}
