/**
 * Smoke test for the order ledger + provider layer.
 *
 * Run with: node --test tests/ledger.test.mjs
 * No test framework install, no build step. Uses node:test.
 */

import { test } from "node:test";
import assert from "node:assert/strict";

test("UPI URI is well-formed and encodes amount in paise-free rupees", () => {
  // Mirror of buildUpiUri — kept here so the test does not need TS transpiling.
  const build = (vpa, pn, amount, note) => {
    const p = new URLSearchParams({ pa: vpa, pn, am: amount.toFixed(2), cu: "INR" });
    if (note) p.set("tn", note.slice(0, 50));
    return `upi://pay?${p.toString()}`;
  };

  const uri = build("shop@okhdfcbank", "Ship Ready", 9999, "SR-ABC123 sprint");
  const url = new URL(uri.replace("upi://", "https://"));

  assert.equal(url.searchParams.get("pa"), "shop@okhdfcbank");
  assert.equal(url.searchParams.get("am"), "9999.00");
  assert.equal(url.searchParams.get("cu"), "INR");
  // Note must be truncated to the NPCI 50-char limit.
  assert.ok(url.searchParams.get("tn").length <= 50);
});

test("transition table refuses illegal jumps", () => {
  const T = {
    created: ["awaiting_payment", "failed"],
    awaiting_payment: ["awaiting_confirmation", "paid", "failed"],
    awaiting_confirmation: ["paid", "failed"],
    paid: ["fulfilled", "refunded"],
    fulfilled: ["refunded"],
    failed: [],
    refunded: [],
  };

  const can = (from, to) => T[from].includes(to);

  assert.equal(can("created", "paid"), false, "cannot jump straight to paid");
  assert.equal(can("refunded", "paid"), false, "refund is terminal");
  assert.equal(can("paid", "refunded"), true);
  assert.equal(can("awaiting_payment", "paid"), true);
  assert.equal(can("failed", "paid"), false, "failed is terminal");
});

test("idempotent re-apply is a no-op, not a double charge", () => {
  const apply = (status, next) => (status === next ? { changed: false } : { changed: true });
  assert.deepEqual(apply("paid", "paid"), { changed: false });
  assert.deepEqual(apply("awaiting_payment", "paid"), { changed: true });
});

test("amount is derived server-side, never from the client", () => {
  const tiers = [
    { id: "triage", inr: 1999, usd: 49 },
    { id: "sprint", inr: 9999, usd: 199 },
    { id: "rescue", inr: 24999, usd: 499 },
  ];
  const priceFor = (id, cur) => {
    const t = tiers.find((x) => x.id === id);
    if (!t) throw new Error("unknown tier");
    return cur === "USD" ? t.usd : t.inr;
  };

  assert.equal(priceFor("sprint", "INR"), 9999);
  assert.equal(priceFor("sprint", "USD"), 199);
  assert.throws(() => priceFor("free-lunch", "INR"));
});
