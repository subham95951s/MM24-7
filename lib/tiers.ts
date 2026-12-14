/**
 * The price list. This is the only place a price is written down.
 *
 * The server derives what to charge from here (see lib/payments), so a client
 * cannot tamper with the amount. Server components and the API both read it.
 */

export type Tier = {
  id: string;
  name: string;
  inr: number;
  usd: number;
  turnaround: string;
  blurb: string;
  includes: string[];
  featured?: boolean;
  slots?: number;
};

export const tiers: Tier[] = [
  {
    id: "triage",
    name: "Triage",
    inr: 1999,
    usd: 49,
    turnaround: "24 hours",
    blurb: "You get a written diagnosis before you spend a rupee on fixing.",
    includes: [
      "Loom + written teardown of the failing flow",
      "Ranked root-cause list with file/line references",
      "Reproduction steps your dev can act on",
      "One follow-up Q&A thread (48h)",
    ],
    slots: 5,
  },
  {
    id: "sprint",
    name: "48-Hour Sprint",
    inr: 9999,
    usd: 199,
    turnaround: "48 hours",
    blurb:
      "The full repair: I fix the bug, verify the build, and deploy it to your Vercel project.",
    includes: [
      "Everything in Triage",
      "Fix shipped as a reviewed pull request",
      "npm run typecheck && npm run build passing",
      "Deployed to your Vercel/host with a smoke-test checklist",
      "7-day bug-back guarantee on the fixed surface",
    ],
    featured: true,
    slots: 3,
  },
  {
    id: "rescue",
    name: "Rescue",
    inr: 24999,
    usd: 499,
    turnaround: "5 days",
    blurb:
      "The app is half-built and the last dev vanished. I take it to launch.",
    includes: [
      "Everything in 48-Hour Sprint",
      "Dependency + security upgrade pass",
      "Performance budget pass (LCP < 2.5s on the main flow)",
      "Deploy pipeline + env var audit",
      "Recorded handover walkthrough",
    ],
    slots: 1,
  },
];

export function getTier(id: string): Tier | undefined {
  return tiers.find((t) => t.id === id);
}

export function isTierId(id: string): boolean {
  return tiers.some((t) => t.id === id);
}

/** Total slots currently advertised as open. Used by the nav counter. */
export function openSlots(): number {
  return tiers.reduce((sum, t) => sum + (t.slots ?? 0), 0);
}

/**
 * Slots on the featured tier only.
 *
 * The site's headline scarcity claim is about the 48-hour sprint, because that's
 * the tier being sold. The nav must quote the same number the hero does, or the
 * page contradicts itself on the first screen.
 */
export function featuredSlots(): number {
  return tiers.find((t) => t.featured)?.slots ?? 0;
}
