/**
 * Symptom → likely cause knowledge base.
 *
 * This is the free tool magnet. Every entry is a bug pattern that actually
 * shows up in Next.js App Router projects, with the check that confirms it.
 * It earns its keep by being genuinely correct, not by being long.
 *
 * Add entries as you see new patterns in real client work. The tool gets more
 * valuable every time you do.
 */

export type Symptom = {
  id: string;
  label: string;
  group: "render" | "data" | "payments" | "deploy" | "build";
  likelyCauses: LikelyCause[];
};

export type LikelyCause = {
  cause: string;
  probability: "most likely" | "common" | "possible";
  confirm: string;
  fix: string;
};

export const symptoms: Symptom[] = [
  {
    id: "hydration",
    label: "Page flashes, or the console says 'hydration failed'",
    group: "render",
    likelyCauses: [
      {
        cause: "Non-deterministic value rendered on the server",
        probability: "most likely",
        confirm:
          "Search the component for Date.now(), new Date(), Math.random(), or typeof window. If any run during render, the server and client disagree.",
        fix: "Move the value into useEffect and render a stable placeholder until it mounts, or pass it down as a prop from the server.",
      },
      {
        cause: "Browser extension injecting DOM before hydration",
        probability: "common",
        confirm:
          "Open the page in a private window with extensions off. If the error disappears, it was never your code.",
        fix: "Nothing to fix. Add suppressHydrationWarning to <html> only if you're certain, and move on.",
      },
      {
        cause: "Invalid HTML nesting from a third-party component",
        probability: "possible",
        confirm:
          "Look for <div> inside <p>, or <a> inside <a>. Invalid nesting gets corrected by the parser, so the two trees differ.",
        fix: "Fix the nesting. React cannot recover from a parser that rewrote your markup.",
      },
    ],
  },
  {
    id: "checkout-retry",
    label: "Checkout works once, then fails on retry or refresh",
    group: "payments",
    likelyCauses: [
      {
        cause: "Webhook handler is not idempotent",
        probability: "most likely",
        confirm:
          "The provider retries webhooks on any non-2xx. If your handler inserts a row or increments a counter without a uniqueness guard, the retry double-applies.",
        fix: "Store the provider event ID as a unique key and return 200 immediately on a duplicate. Never do side effects before that check.",
      },
      {
        cause: "Raw body parsed before signature verification",
        probability: "common",
        confirm:
          "In App Router, await req.json() consumes the stream. Calling it before verification makes the signature check fail every time.",
        fix: "await req.text() once, verify the HMAC against that exact string, and only then JSON.parse it.",
      },
      {
        cause: "Order state machine allows an illegal transition",
        probability: "possible",
        confirm:
          "Log every status write. If a second webhook tries to move a paid order back to pending, that's your bug.",
        fix: "Make transitions a whitelist. A repeat of the current state is a no-op success, not an error.",
      },
    ],
  },
  {
    id: "server-action",
    label: "A server action returns an error, or the form silently does nothing",
    group: "data",
    likelyCauses: [
      {
        cause: "Non-serialisable return value",
        probability: "most likely",
        confirm:
          "Server actions can only return plain data. Returning a class instance, a Date through an odd serializer, or a Prisma record with relations will fail quietly in some clients.",
        fix: "Return a plain object. Map your entity to a DTO at the action boundary.",
      },
      {
        cause: "Action thrown before the form submits",
        probability: "common",
        confirm:
          "Check the network tab for a POST to the page URL. If nothing is sent, the action was never invoked.",
        fix: "Confirm the <form action={serverAction}> is in a Server Component, or that a 'use server' file exports it.",
      },
      {
        cause: "Zod validation rejecting a coerced value",
        probability: "possible",
        confirm:
          "Log the parsed result, not the raw FormData. Coercion failures look like missing fields.",
        fix: "Use z.coerce for numbers and booleans from FormData — everything arrives as a string.",
      },
    ],
  },
  {
    id: "build-fail",
    label: "`npm run build` fails but `npm run dev` works",
    group: "build",
    likelyCauses: [
      {
        cause: "Using a client-only API in a Server Component",
        probability: "most likely",
        confirm:
          "Build errors name the file and the symbol. Look for window, document, localStorage, or a package with no SSR guard.",
        fix: "Move the code into a 'use client' component, or dynamic import with ssr: false.",
      },
      {
        cause: "Async params not awaited (Next 15)",
        probability: "common",
        confirm:
          "params and searchParams are Promises now. Using them without await type-checks in some configs and fails at build.",
        fix: "const { id } = await params; — and make the page function async.",
      },
      {
        cause: "Environment variable read at module scope on the client",
        probability: "possible",
        confirm:
          "A server-only env var referenced in a file imported by a client component gets inlined as undefined and can throw during prerender.",
        fix: "Only reference NEXT_PUBLIC_* on the client. Read the rest inside the server function that needs it.",
      },
    ],
  },
  {
    id: "stale-data",
    label: "Data doesn't update after a mutation",
    group: "data",
    likelyCauses: [
      {
        cause: "revalidatePath called before the write commits",
        probability: "most likely",
        confirm:
          "If the cache is revalidated before the transaction commits, the next read re-caches the old row.",
        fix: "Await the write, then call revalidatePath/revalidateTag as the last statement.",
      },
      {
        cause: "Route is statically cached at build time",
        probability: "common",
        confirm:
          "Check the build output. A route marked ○ won't reflect new data until revalidated.",
        fix: "Add export const dynamic = 'force-dynamic', or make the data fetch explicitly no-store.",
      },
      {
        cause: "Client component holding its own copy of server state",
        probability: "possible",
        confirm:
          "If the value lives in useState initialised from props, it never updates after a server refresh.",
        fix: "Key the component on the server value, or read it from the server on each render instead of mirroring it.",
      },
    ],
  },
  {
    id: "lcp",
    label: "Lighthouse says LCP is over 2.5s",
    group: "render",
    likelyCauses: [
      {
        cause: "Hero image not prioritised",
        probability: "most likely",
        confirm:
          "The LCP element is usually the hero. If it's an <img> without priority, it loads late in the waterfall.",
        fix: "Use next/image with priority on the LCP element, and give it explicit width/height.",
      },
      {
        cause: "Web font blocking first paint",
        probability: "common",
        confirm:
          "Fonts loaded without display: swap hold text invisible until the file arrives.",
        fix: "Use next/font with display: 'swap', which self-hosts and preloads.",
      },
      {
        cause: "Client-side data fetch on the critical path",
        probability: "possible",
        confirm:
          "If the above-the-fold content waits on a useEffect fetch, LCP waits too.",
        fix: "Fetch on the server in the page component, or stream it with Suspense so the shell paints first.",
      },
    ],
  },
  {
    id: "deploy-env",
    label: "Works locally, breaks on Vercel after deploy",
    group: "deploy",
    likelyCauses: [
      {
        cause: "Environment variable missing in the deploy target",
        probability: "most likely",
        confirm:
          "Compare .env.local against the Vercel project settings for every environment, including Preview.",
        fix: "Add the variable to Production and Preview, then redeploy — env changes don't apply retroactively.",
      },
      {
        cause: "Build-time vs runtime variable confusion",
        probability: "common",
        confirm:
          "NEXT_PUBLIC_* is inlined at build. Changing it requires a new build, not a restart.",
        fix: "Treat public vars as build inputs. Read secrets server-side at request time.",
      },
      {
        cause: "Case-sensitive filesystem",
        probability: "possible",
        confirm:
          "Windows and macOS are case-insensitive. Linux isn't. A wrong-case import builds locally and fails in CI.",
        fix: "Match the import casing to the actual filename exactly.",
      },
    ],
  },
  {
    id: "auth-loop",
    label: "Users get logged out, or redirect loops on protected pages",
    group: "data",
    likelyCauses: [
      {
        cause: "Session read in a component that runs before the cookie is set",
        probability: "most likely",
        confirm:
          "Log the session at each boundary: middleware, layout, page. The first one that returns null tells you where it drops.",
        fix: "Read the session in the same runtime that set it. Don't mix edge middleware and node session stores without a shared adapter.",
      },
      {
        cause: "Middleware matcher catching the auth callback",
        probability: "common",
        confirm:
          "If /api/auth/* is matched and redirected, the provider callback never completes.",
        fix: "Exclude the callback path from the matcher, or return early for it.",
      },
      {
        cause: "Cookie set with wrong SameSite or domain",
        probability: "possible",
        confirm:
          "Inspect Set-Cookie in the network tab. A cookie scoped to a different subdomain is invisible to the app.",
        fix: "Set domain and SameSite explicitly for your deployment topology. SameSite=Lax breaks cross-site POST callbacks.",
      },
    ],
  },
];

export const groups = [
  { id: "render", label: "Rendering & performance", short: "Rendering" },
  { id: "data", label: "Data, actions & auth", short: "Data" },
  { id: "payments", label: "Payments", short: "Payments" },
  { id: "build", label: "Build & tooling", short: "Build" },
  { id: "deploy", label: "Deploys & environments", short: "Deploys" },
] as const;
