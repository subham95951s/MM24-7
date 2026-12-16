import { neon } from "@neondatabase/serverless";

/**
 * Database client.
 *
 * Lazily constructed so that a missing DATABASE_URL fails at call time with a
 * readable message instead of crashing the build. Neon's HTTP driver is
 * stateless, so it is safe to reuse across serverless invocations.
 */

type Sql = ReturnType<typeof neon>;

let client: Sql | null = null;

export function getSql(): Sql {
  if (client) return client;

  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is not set. Orders are stored in Postgres so they survive " +
        "serverless invocations. Add DATABASE_URL to .env.local and to your " +
        "Vercel project (Production and Preview), then redeploy.",
    );
  }

  client = neon(url);
  return client;
}

/** True when a database is configured. Used for honest degradation. */
export function hasDatabase(): boolean {
  return Boolean(process.env.DATABASE_URL);
}
