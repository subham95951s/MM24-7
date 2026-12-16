import { NextResponse } from "next/server";
import { getOrder, transition } from "@/lib/orders";
import { confirmSchema, fieldErrors } from "@/lib/validation";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

/**
 * POST /api/confirm
 *
 * The buyer pastes their UTR after paying by UPI. This does NOT mark the order
 * paid — only a verified webhook or a manual check in the bank app may do that.
 * It moves the order into `awaiting_confirmation` and surfaces the UTR for you.
 */
export async function POST(req: Request) {
  const limit = rateLimit(clientKey(req.headers, "confirm"), {
    limit: 10,
    windowMs: 60_000,
  });
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many attempts. Wait a minute." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Expected JSON body" }, { status: 400 });
  }

  const parsed = confirmSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Check the fields", fields: fieldErrors(parsed.error) },
      { status: 422 },
    );
  }

  const order = await getOrder(parsed.data.orderId);
  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  if (order.status === "paid" || order.status === "fulfilled") {
    return NextResponse.json({ ok: true, status: order.status });
  }

  if (order.status !== "awaiting_confirmation" && order.status !== "awaiting_payment") {
    return NextResponse.json({ error: "Order is not awaiting payment" }, { status: 409 });
  }

  const result = await transition(
    order.id,
    "awaiting_confirmation",
    { claimedUtr: parsed.data.utr.toUpperCase() },
    `Buyer submitted UTR ${parsed.data.utr.toUpperCase()}`,
  );

  if (!result.ok) {
    return NextResponse.json({ error: result.reason }, { status: 409 });
  }

  return NextResponse.json({
    ok: true,
    orderId: order.id,
    status: result.order.status,
    message:
      "UTR received. I verify transfers twice a day and you'll get an email the moment the slot is confirmed.",
  });
}
