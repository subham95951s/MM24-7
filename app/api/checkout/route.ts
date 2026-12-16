import { NextResponse } from "next/server";
import { createOrder, transition } from "@/lib/orders";
import {
  getProvider,
  priceFor,
  ProviderNotConfiguredError,
} from "@/lib/payments";
import { clientKey, rateLimit, sweep } from "@/lib/rate-limit";
import { checkoutSchema, fieldErrors } from "@/lib/validation";

export const dynamic = "force-dynamic";

/**
 * POST /api/checkout
 *
 * Creates an order, then asks the active provider for a checkout intent.
 * The price is derived server-side from the tier id — the client never sends
 * an amount, so it can't be tampered with.
 */
export async function POST(req: Request) {
  sweep();

  const limit = rateLimit(clientKey(req.headers, "checkout"), {
    limit: 8,
    windowMs: 60_000,
  });
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many attempts. Wait a minute and retry." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Expected JSON body" }, { status: 400 });
  }

  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Check the highlighted fields", fields: fieldErrors(parsed.error) },
      { status: 422 },
    );
  }

  const input = parsed.data;

  let provider;
  try {
    provider = getProvider();
  } catch (err) {
    if (err instanceof ProviderNotConfiguredError) {
      // Honest failure: don't pretend a payment page exists.
      return NextResponse.json(
        {
          error:
            "Payments are not switched on yet. Email me directly and I'll send a payment link within the hour.",
          code: "PROVIDER_NOT_CONFIGURED",
          envVar: err.envVar,
        },
        { status: 503 },
      );
    }
    throw err;
  }

  const amount = priceFor(input.tier, input.currency);

  if (!provider.supports.includes(input.currency)) {
    return NextResponse.json(
      { error: `This checkout doesn't accept ${input.currency} yet.` },
      { status: 422 },
    );
  }

  const order = await createOrder({
    tier: input.tier,
    amount,
    currency: input.currency,
    email: input.email,
    name: input.name,
    repoUrl: input.repoUrl,
    symptom: input.symptom,
    provider: provider.name,
  });

  try {
    const intent = await provider.createCheckout({
      tier: input.tier,
      amount,
      currency: input.currency,
      orderId: order.id,
      email: input.email,
    });

    await transition(
      order.id,
      intent.automated ? "awaiting_payment" : "awaiting_confirmation",
      {},
      `Checkout created via ${provider.name}`,
    );

    return NextResponse.json(
      {
        orderId: order.id,
        amount,
        currency: input.currency,
        redirectUrl: intent.redirectUrl,
        instructions: intent.instructions,
        automated: intent.automated,
      },
      { status: 201 },
    );
  } catch (err) {
    await transition(order.id, "failed", {}, `Provider error: ${String(err)}`);
    return NextResponse.json(
      { error: "Could not start checkout. Try again, or email me." },
      { status: 502 },
    );
  }
}
