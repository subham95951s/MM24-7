import { randomUUID } from "node:crypto";
import { getSql } from "@/lib/db";

/**
 * Order ledger, persisted in Postgres (Neon).
 *
 * This used to be an in-memory Map. That was wrong for serverless: each
 * invocation can land on a different instance, so an order created by
 * /api/checkout was invisible to /orders/[id] on the very next request. Orders
 * now live in Postgres, which is the only place they can live and still be
 * readable by a different function instance.
 *
 * Idempotency: `id` is the primary key, and transitions are guarded by an
 * atomic `UPDATE ... WHERE status = ANY(legal_predecessors)`, so a replayed
 * webhook cannot double-apply or resurrect a refunded order — even if two
 * instances process the same event at the same time.
 */

export type OrderStatus =
  | "created"
  | "awaiting_payment"
  | "awaiting_confirmation"
  | "paid"
  | "fulfilled"
  | "failed"
  | "refunded";

export type Order = {
  id: string;
  tier: string;
  amount: number;
  currency: "INR" | "USD";
  email: string;
  name: string;
  repoUrl: string;
  symptom: string;
  provider: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
  /** Set when a webhook or manual review confirms money arrived. */
  reference: string | null;
  /** UTR the buyer pasted in, for manual reconciliation. */
  claimedUtr: string | null;
  notes: string[];
};

/** Legal forward transitions. Anything else is refused, not silently applied. */
const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  // A manual rail (UPI) goes straight to awaiting_confirmation after checkout,
  // so `created` must be able to reach both.
  created: ["awaiting_payment", "awaiting_confirmation", "failed"],
  awaiting_payment: ["awaiting_confirmation", "paid", "failed"],
  awaiting_confirmation: ["paid", "failed"],
  paid: ["fulfilled", "refunded"],
  fulfilled: ["refunded"],
  failed: [],
  refunded: [],
};

/** Statuses that may legally move to `next`. */
function predecessorsOf(next: OrderStatus): OrderStatus[] {
  return (Object.keys(TRANSITIONS) as OrderStatus[]).filter((from) =>
    TRANSITIONS[from].includes(next),
  );
}

type Row = {
  id: string;
  tier: string;
  amount: number;
  currency: "INR" | "USD";
  email: string;
  name: string;
  repo_url: string;
  symptom: string;
  provider: string;
  status: OrderStatus;
  reference: string | null;
  claimed_utr: string | null;
  notes: string[] | null;
  created_at: string | Date;
  updated_at: string | Date;
};

function toOrder(row: Row): Order {
  return {
    id: row.id,
    tier: row.tier,
    amount: Number(row.amount),
    currency: row.currency,
    email: row.email,
    name: row.name,
    repoUrl: row.repo_url,
    symptom: row.symptom,
    provider: row.provider,
    status: row.status,
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
    reference: row.reference,
    claimedUtr: row.claimed_utr,
    notes: row.notes ?? [],
  };
}

export async function createOrder(input: {
  tier: string;
  amount: number;
  currency: "INR" | "USD";
  email: string;
  name: string;
  repoUrl: string;
  symptom: string;
  provider: string;
  status?: OrderStatus;
  claimedUtr?: string | null;
}): Promise<Order> {
  const sql = getSql();
  const id = `SR-${randomUUID().slice(0, 8).toUpperCase()}`;

  const rows = (await sql`
    INSERT INTO orders (
      id, tier, amount, currency, email, name, repo_url, symptom,
      provider, status, claimed_utr
    ) VALUES (
      ${id}, ${input.tier}, ${input.amount}, ${input.currency}, ${input.email},
      ${input.name}, ${input.repoUrl}, ${input.symptom}, ${input.provider},
      ${input.status ?? "created"}, ${input.claimedUtr ?? null}
    )
    RETURNING *
  `) as unknown as Row[];

  return toOrder(rows[0] as Row);
}

export async function getOrder(id: string): Promise<Order | undefined> {
  const sql = getSql();
  const rows = (await sql`SELECT * FROM orders WHERE id = ${id} LIMIT 1`) as unknown as Row[];
  if (!rows.length) return undefined;
  return toOrder(rows[0] as Row);
}

export async function listOrders(): Promise<Order[]> {
  const sql = getSql();
  const rows = (await sql`SELECT * FROM orders ORDER BY created_at DESC LIMIT 200`) as unknown as Row[];
  return rows.map((r) => toOrder(r as Row));
}

export type TransitionResult =
  | { ok: true; order: Order; changed: boolean }
  | { ok: false; reason: string };

/**
 * Idempotent transition. Re-applying the current status is a no-op success,
 * which is exactly what a retried webhook needs.
 *
 * The actual state change is one atomic UPDATE guarded on the current status,
 * so two instances racing the same webhook cannot both apply it.
 */
export async function transition(
  id: string,
  next: OrderStatus,
  patch: Partial<Pick<Order, "reference" | "claimedUtr">> = {},
  note?: string,
): Promise<TransitionResult> {
  const sql = getSql();

  const existing = await getOrder(id);
  if (!existing) return { ok: false, reason: "Order not found" };

  if (existing.status === next) {
    // Idempotent re-apply. Still merge the patch: a retried confirm must not
    // drop the UTR just because the status was already correct.
    const reference = patch.reference ?? existing.reference;
    const claimedUtr = patch.claimedUtr ?? existing.claimedUtr;
    const patched =
      reference !== existing.reference || claimedUtr !== existing.claimedUtr;

    if (!patched) {
      return { ok: true, order: existing, changed: false };
    }

    const rows = (await sql`
      UPDATE orders
      SET reference = ${reference},
          claimed_utr = ${claimedUtr},
          updated_at = now(),
          notes = ${note ? sql`notes || to_jsonb(${`${new Date().toISOString()} ${note}`}::text)` : sql`notes`}
      WHERE id = ${id}
      RETURNING *
    `) as unknown as Row[];

    return { ok: true, order: toOrder(rows[0] as Row), changed: false };
  }

  if (!TRANSITIONS[existing.status].includes(next)) {
    return {
      ok: false,
      reason: `Illegal transition ${existing.status} -> ${next}`,
    };
  }

  const allowed = predecessorsOf(next);

  const rows = (await sql`
    UPDATE orders
    SET status = ${next},
        updated_at = now(),
        reference = COALESCE(${patch.reference ?? null}, reference),
        claimed_utr = COALESCE(${patch.claimedUtr ?? null}, claimed_utr),
        notes = ${note ? sql`notes || to_jsonb(${`${new Date().toISOString()} ${note}`}::text)` : sql`notes`}
    WHERE id = ${id}
      AND status IN (
        SELECT jsonb_array_elements_text(${JSON.stringify(allowed)}::jsonb)
      )
    RETURNING *
  `) as unknown as Row[];

  if (!rows.length) {
    // Someone else moved it between our read and our write. Re-read to report
    // the truth rather than guessing.
    const current = await getOrder(id);
    if (!current) return { ok: false, reason: "Order not found" };
    if (current.status === next) {
      return { ok: true, order: current, changed: false };
    }
    return {
      ok: false,
      reason: `Illegal transition ${current.status} -> ${next}`,
    };
  }

  return { ok: true, order: toOrder(rows[0] as Row), changed: true };
}
