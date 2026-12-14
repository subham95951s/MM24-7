/**
 * Single source of truth for the site's identity and copy.
 *
 * Mail / contact / brand only. Prices live in lib/tiers.ts so the payment
 * layer can import them without pulling in UI copy.
 */

export const site = {
  name: "ShipReady",
  tagline: "Your Next.js bug, fixed and deployed in 48 hours.",
  description:
    "A one-person Next.js repair sprint. Send the repo, get back a fixed, deployed, working app in 48 hours — or you don't pay.",

  email: "", // e.g. "you@gmail.com" — mailto fallbacks
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",

  // Display values mirrored from env for the offer page.
  upiConfigured: Boolean(process.env.UPI_ID),
} as const;

export const proofPoints = [
  { value: "48h", label: "Median turnaround" },
  { value: "1 fix", label: "Scope per slot, so it actually ships" },
  { value: "0", label: "Retainers, lock-ins, or discovery calls" },
  { value: "100%", label: "Refunded if the build doesn't pass" },
];

export const faqs = [
  {
    q: "Why is this cheaper than an agency?",
    a: "Because there is no agency. No account manager, no discovery phase, no 12-page proposal. You pay for one defined fix and I ship it. The overhead you're not paying for is the overhead you don't need.",
  },
  {
    q: "What counts as 'one fix'?",
    a: "One broken user-facing flow, or one feature that needs to exist. A checkout that fails on retry is one fix. A full redesign is not. If your scope is bigger, the Rescue tier exists for exactly that.",
  },
  {
    q: "How do I pay?",
    a: "UPI for Indian buyers, instantly, no gateway KYC. You send the payment, paste the UTR/reference into the onboarding form, and I start as soon as it clears. Global buyers can pay via the USD checkout link.",
  },
  {
    q: "What if you can't fix it?",
    a: "You get the full diagnosis either way and the fee is refunded. That has not happened yet, and it is still the deal.",
  },
  {
    q: "Do you need access to my production database?",
    a: "No. I work against a staging branch or a seeded local copy. If the bug genuinely requires prod data, I'll tell you before taking the slot and we scope around it.",
  },
  {
    q: "Who actually does the work?",
    a: "One senior full-stack developer. That is the whole team. It is why the turnaround is 48 hours instead of six weeks.",
  },
];
