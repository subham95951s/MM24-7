import type { OrderStatus } from "./orders";

/**
 * Buyer-facing copy for each order state. One file so the tone stays consistent
 * between the confirmation screen and the order page.
 */
export const STATUS_COPY: Record<OrderStatus, { title: string; body: string }> = {
  created: {
    title: "Order created",
    body: "Nothing is charged yet. Finish the payment step to hold your slot.",
  },
  awaiting_payment: {
    title: "Waiting for your payment",
    body: "The slot is held while your payment clears. You'll get an email the moment it does.",
  },
  awaiting_confirmation: {
    title: "Payment submitted — verifying",
    body: "I check transfers twice a day. As soon as the UTR matches, you get a confirmation email and the 48-hour clock starts.",
  },
  paid: {
    title: "Slot confirmed",
    body: "Payment received. Send the repo access if you haven't already — the clock is running and you'll get a PR link within 48 hours.",
  },
  fulfilled: {
    title: "Delivered",
    body: "The fix is merged and deployed. The 7-day bug-back window is open — reply to the delivery email if anything resurfaces.",
  },
  failed: {
    title: "Payment didn't complete",
    body: "No money moved. You can start again from the offer page, or email me and I'll send a fresh link.",
  },
  refunded: {
    title: "Refunded",
    body: "The fee has been returned to your original payment method. It usually lands within 3–5 working days.",
  },
};
