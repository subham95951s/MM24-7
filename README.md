# ShipReady — Track A offer site + Track B scaffold

Built from the *48-Hour Cashflow & Zero-to-1,000 Paid Users Playbook*, adapted to
your answers: **India first, full-stack dev, UPI for the first sale, Vercel +
GitHub, provider-agnostic billing.**

This is not a template with your name dropped in. The payment flow, the order
state machine, and the webhook verification are real and tested — because the
first thing a buyer does is try to break them.

---

## What actually works right now

| Piece | State |
|---|---|
| Offer page (`/`) | Live, 3 tiers, honest guarantees |
| Intake + checkout (`/start`) | Working, server-validated |
| UPI payment link generation | Working, standard NPCI deep link |
| UTR submission | Working |
| Order ledger + state machine | Working, idempotent, tested |
| Webhook signature verification | Working, HMAC-SHA256, tested |
| Free tool magnet (`/tools/nextjs-bug-triage`) | Live, 8 clusters / 24 causes |
| Build + typecheck | Passing |
| Deploy config | Not yet — see step 4 |

**Not built, on purpose:** auth, database, email sending, analytics, referral
loop. Those are Track B. Adding them before you have one paying customer is the
most common way this playbook fails. Build them when a customer forces you to.

---

## Run it

```bash
npm install
cp .env.example .env.local   # then fill in UPI_ID + UPI_PAYEE_NAME
npm run dev                  # http://localhost:3000
```

**Start here →** `docs/LAUNCH_TODAY.md` — the three steps only you can do,
with the exact commands.

Then open `/`, click **Book the 48-hour sprint**, and walk the flow yourself.
Send yourself a real ₹1 UPI payment to test the UTR step if you want to be sure.

### Verify it

```bash
npm run typecheck     # zero errors
npm run build         # zero errors
node --test tests/ledger.test.mjs
```

---

## The three things only you can do

Everything else is done.

### 1. Put your UPI ID in `.env.local`

```env
UPI_ID=yourname@okhdfcbank
UPI_PAYEE_NAME=Your Name
```

Restart `npm run dev`. The checkout now generates a real, scannable UPI deep
link for the exact amount of the tier. Test it with a ₹1 payment to yourself
before you send a single DM.

### 2. Push to GitHub, deploy to Vercel

```bash
git init && git add -A && git commit -m "feat: ShipReady offer site"
gh repo create shipready --private --source=. --push
npx vercel --prod
```

Add the same env vars in the Vercel dashboard (**Production and Preview**), plus:

```env
NEXT_PUBLIC_SITE_URL=https://your-domain.com
PAYMENT_WEBHOOK_SECRET=<openssl rand -hex 32>
UPI_WEBHOOK_SECRET=<openssl rand -hex 32>
```

### 3. Send the first 20 messages

`docs/48H_OUTBOUND.md` has 50 written and segmented. **The one thing that
decides whether this works is filling in the `{{HOOK}}` line** with a real fact
about the prospect. Empty hooks get a 0% reply rate and will convince you the
offer is broken when it isn't.

Send 20 today. Not 50. Twenty with real hooks beats fifty with placeholders.

---

## Why the payment code is shaped this way

Three decisions that will matter the first time something goes wrong:

**The client never sends a price.** `POST /api/checkout` takes a tier *id* and
derives the amount from `lib/tiers.ts`. A tampered request can't buy the
₹24,999 tier for ₹1,999.

**Webhooks verify the raw body before parsing.** `await req.text()` once, HMAC
it, *then* JSON.parse. Parsing first is the #1 cause of "signature invalid"
in App Router.

**State transitions are a whitelist.** `lib/orders.ts` refuses illegal jumps and
treats a repeat as a no-op success. Provider retries are safe by construction,
and a refunded order can never be resurrected by a late webhook.

Add a gateway later by writing one class that implements `PaymentProvider` and
adding a `case` to `getProvider()`. Nothing else in the app changes.

---

## Track B — when you have 3 paying customers

Do not build this yet. When you do, in this order:

1. **Swap the in-memory ledger for Neon.** `lib/orders.ts` is ~30 lines of
   interface; the store is the only thing that changes.
2. **Pick the real gateway.** Razorpay for INR subscriptions, Lemon Squeezy for
   global. The adapter pattern means it's one file.
3. **Send email.** Order confirmations are the first thing buyers ask about.
   Resend has a free tier.
4. **Then** the growth assets: `[Competitor] vs ShipReady` pages, the referral
   loop, the launch checklist.

Each of these should be triggered by a customer complaint or a specific deal you
lost. If you can't name the customer who needs it, don't build it.

---

## File map

```
app/
  page.tsx                     the offer (hero, pricing, process, guarantee, FAQ)
  start/                       intake + checkout, UPI panel, UTR step
  orders/[id]/                 private order status page
  tools/nextjs-bug-triage/     free tool magnet
  api/checkout/                order creation, server-side pricing
  api/confirm/                 UTR submission
  api/webhooks/payment/        the only path to `paid`
lib/
  tiers.ts                     the price list — only place a price is written
  orders.ts                    ledger + state machine
  payments/                    provider interface, UPI, manual link, availability
  triage.ts                    symptom → cause knowledge base
  validation.ts                zod schemas
  rate-limit.ts                fixed-window limiter
docs/
  48H_OUTBOUND.md              50 messages, 4 segments, send order
  LAUNCH_TODAY.md              the 3 manual steps + what to do on a reply
tests/
  ledger.test.mjs              state machine + pricing invariants
```

---

## The honest caveat

This site will not make you money. **Sending the messages will.** The site exists
so that when someone replies "yes, tell me more", you have somewhere to send
them that doesn't look like a Gumroad page built in 2019. It takes 4 minutes to
book and it takes payment without a KYC wait — that's the entire job it has to do.

Build took a few hours. The next 48 are outbound.
