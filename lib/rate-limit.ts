/**
 * Minimal fixed-window rate limiter.
 *
 * Enough to stop a bored script from spamming the checkout endpoint or
 * enumerating order IDs on a free tier. Not a substitute for a WAF, but it
 * costs nothing and has no dependencies.
 *
 * For multi-instance deploys, swap the Map for Upstash Redis — same interface.
 */

type Bucket = { count: number; resetAt: number };

const globalForLimiter = globalThis as unknown as { __rl?: Map<string, Bucket> };
const buckets: Map<string, Bucket> = globalForLimiter.__rl ?? new Map();
if (process.env.NODE_ENV !== "production") globalForLimiter.__rl = buckets;

export type LimitResult = {
  ok: boolean;
  remaining: number;
  retryAfter: number;
};

export function rateLimit(
  key: string,
  opts: { limit: number; windowMs: number },
): LimitResult {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + opts.windowMs });
    return { ok: true, remaining: opts.limit - 1, retryAfter: 0 };
  }

  if (bucket.count >= opts.limit) {
    return {
      ok: false,
      remaining: 0,
      retryAfter: Math.ceil((bucket.resetAt - now) / 1000),
    };
  }

  bucket.count += 1;
  return { ok: true, remaining: opts.limit - bucket.count, retryAfter: 0 };
}

/** Best-effort client identity on Vercel/Cloudflare/local. */
export function clientKey(headers: Headers, prefix: string): string {
  const ip =
    headers.get("x-real-ip") ??
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "local";
  return `${prefix}:${ip}`;
}

/** Opportunistic cleanup so the map doesn't grow unbounded. */
export function sweep(): void {
  const now = Date.now();
  for (const [k, v] of buckets) if (v.resetAt <= now) buckets.delete(k);
}
