import { randomUUID } from "node:crypto";

/**
 * Order ledger.
 *
 * In-memory by design for the first 48 hours: Track A needs a join between a
 * payment and a human, not a database migration. Swap `store` for Postgres /
 * Neon in ~20 lines when volume justifies it — the interface stays the same.
 *
 * Idempotency: `orderId` is the primary key, and every state transition is
 * guarded, so a replayed webhook cannot double-apply or resurrect a refunded
 * order.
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

type Store = Map<string, Order>;

// Survives hot reloads in dev without leaking across processes in prod.
const globalForOrders = globalThis as unknown as { __orders?: Store };
const store: Store = globalForOrders.__orders ?? new Map<string, Order>();
if (process.env.NODE_ENV !== "production") globalForOrders.__orders = store;

export function createOrder(input: {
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
}): Order {
  const now = new Date().toISOString();
  const order: Order = {
    id: `SR-${randomUUID().slice(0, 8).toUpperCase()}`,
    tier: input.tier,
    amount: input.amount,
    currency: input.currency,
    email: input.email,
    name: input.name,
    repoUrl: input.repoUrl,
    symptom: input.symptom,
    provider: input.provider,
    status: input.status ?? "created",
    createdAt: now,
    updatedAt: now,
    reference: null,
    claimedUtr: input.claimedUtr ?? null,
    notes: [],
  };
  store.set(order.id, order);
  return order;
}

export function getOrder(id: string): Order | undefined {
  return store.get(id);
}

export function listOrders(): Order[] {
  return [...store.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export type TransitionResult =
  | { ok: true; order: Order; changed: boolean }
  | { ok: false; reason: string };

/**
 * Idempotent transition. Re-applying the current status is a no-op success,
 * which is exactly what a retried webhook needs.
 */
export function transition(
  id: string,
  next: OrderStatus,
  patch: Partial<Pick<Order, "reference" | "claimedUtr">> = {},
  note?: string,
): TransitionResult {
  const order = store.get(id);
  if (!order) return { ok: false, reason: "Order not found" };

  if (order.status === next) {
    // Idempotent re-apply. Still merge the patch: a retried confirm must not
    // drop the UTR just because the status was already correct.
    let patched = false;
    if (patch.reference && order.reference !== patch.reference) {
      order.reference = patch.reference;
      patched = true;
    }
    if (patch.claimedUtr && order.claimedUtr !== patch.claimedUtr) {
      order.claimedUtr = patch.claimedUtr;
      patched = true;
    }
    if (patched && note) order.notes.push(`${new Date().toISOString()} ${note}`);
    return { ok: true, order, changed: false };
  }

  if (!TRANSITIONS[order.status].includes(next)) {
    return {
      ok: false,
      reason: `Illegal transition ${order.status} -> ${next}`,
    };
  }

  order.status = next;
  order.updatedAt = new Date().toISOString();
  if (patch.reference) order.reference = patch.reference;
  if (patch.claimedUtr) order.claimedUtr = patch.claimedUtr;
  if (note) order.notes.push(`${new Date().toISOString()} ${note}`);

  return { ok: true, order, changed: true };
}

/** Test hook: reset the ledger between runs. Not exported to routes. */
export function __resetOrders(): void {
  store.clear();
}
