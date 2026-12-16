import { NextResponse } from "next/server";
import { getProvider } from "@/lib/payments";
import { transition, getOrder } from "@/lib/orders";

export const dynamic = "force-dynamic";

/**
 * POST /api/webhooks/payment
 *
 * The only path that can mark an order paid. Signature is verified against the
 * raw body before parsing, and every state change is idempotent, so provider
 * retries are safe.
 */
export async function POST(req: Request) {
  const rawBody = await req.text();

  let provider;
  try {
    provider = getProvider();
  } catch {
    return NextResponse.json({ error: "Provider not configured" }, { status: 500 });
  }

  const verified = await provider.verifyWebhook({
    rawBody,
    headers: req.headers,
  });

  if (!verified.ok) {
    // Always 4xx/5xx so the provider retries a real failure instead of dropping it.
    return NextResponse.json(
      { error: verified.reason },
      { status: verified.status },
    );
  }

  if (verified.event === "ignored" || !verified.orderId) {
    // Acknowledge so the provider stops retrying an event we don't handle.
    return NextResponse.json({ received: true, applied: false });
  }

  const order = await getOrder(verified.orderId);
  if (!order) {
    return NextResponse.json({ received: true, applied: false, reason: "unknown order" });
  }

  // Amount check: never trust a webhook that under-pays.
  if (verified.amount !== null && verified.amount < order.amount) {
    return NextResponse.json(
      { error: "Amount mismatch — manual review required" },
      { status: 409 },
    );
  }

  if (verified.event === "payment.succeeded") {
    const res = await transition(
      verified.orderId,
      "paid",
      { reference: verified.reference },
      `Webhook: payment.succeeded (${verified.reference ?? "no ref"})`,
    );
    if (!res.ok) {
      return NextResponse.json({ error: res.reason }, { status: 409 });
    }
    return NextResponse.json({ received: true, applied: res.changed });
  }

  if (verified.event === "payment.failed") {
    const res = await transition(
      verified.orderId,
      "failed",
      {},
      "Webhook: payment.failed",
    );
    return NextResponse.json({ received: true, applied: res.ok && res.changed });
  }

  return NextResponse.json({ received: true, applied: false });
}
