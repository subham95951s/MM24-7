import { notFound } from "next/navigation";
import { getOrder } from "@/lib/orders";
import { STATUS_COPY } from "@/lib/status";
import { getTier } from "@/lib/tiers";

export const dynamic = "force-dynamic";

/** Human labels for the state machine. Never show a raw enum to a buyer. */
const STATUS_LABEL: Record<string, string> = {
  created: "Created",
  awaiting_payment: "Awaiting payment",
  awaiting_confirmation: "Verifying payment",
  paid: "Confirmed",
  fulfilled: "Delivered",
  failed: "Failed",
  refunded: "Refunded",
};

export default async function OrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await getOrder(id);

  if (!order) notFound();

  const status = STATUS_COPY[order.status];
  const tier = getTier(order.tier);
  const currencySymbol = order.currency === "INR" ? "₹" : "$";

  const rows: Array<[string, string]> = [
    ["Tier", tier?.name ?? order.tier],
    [
      "Amount",
      `${currencySymbol}${order.amount.toLocaleString(
        order.currency === "INR" ? "en-IN" : "en-US",
      )}`,
    ],
    ["Status", STATUS_LABEL[order.status] ?? order.status],
    ["Email", order.email],
    ["Repo", order.repoUrl],
    ["Turnaround", tier?.turnaround ?? "—"],
    ["UTR submitted", order.claimedUtr ?? "Not yet"],
  ];

  return (
    <div className="mx-auto max-w-2xl px-5 py-20">
      <p className="eyebrow">Order {order.id}</p>
      <h1 className="mt-4 text-3xl font-medium tracking-[-0.02em]">{status.title}</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">{status.body}</p>

      <dl className="mt-10 divide-y divide-line border-y border-line text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-baseline justify-between gap-6 py-3">
            <dt className="shrink-0 text-muted">{k}</dt>
            <dd className="truncate text-right font-mono text-[12px] text-paper">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 border border-line bg-ink-2/50 p-5">
        <p className="eyebrow">What you told me</p>
        <p className="mt-2.5 whitespace-pre-wrap text-[13px] leading-relaxed text-muted">
          {order.symptom}
        </p>
      </div>

      <p className="mt-8 text-[13px] leading-relaxed text-muted">
        Keep this URL — it's your private order status page. Reply to the
        confirmation email if anything changes on your side.
      </p>
    </div>
  );
}
