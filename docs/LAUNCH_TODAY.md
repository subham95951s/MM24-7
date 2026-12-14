# Run these three things. That's the whole launch.

Everything code-side is done. What's left needs your login.

---

## 1. Put your UPI ID in `.env.local` (2 minutes)

Open `.env.local` and fill in two lines:

```env
UPI_ID=yourname@okhdfcbank
UPI_PAYEE_NAME=Your Name
```

Use the VPA your UPI app shows under "My UPI ID" — for example
`9876543210@ybl`, `yourname@okaxis`, `yourname@okhdfcbank`. The part after
the `@` must match your bank's handle exactly or the link won't open.

Then:

```bash
npm run dev
```

Open `http://localhost:3000/start?tier=sprint`, fill the form with your own
details, and click through. You'll get a real `upi://pay?...` link for
₹9,999. **Test with a ₹1 payment to yourself first** — edit the amount in
the link temporarily or just trust the format and send ₹9,999 to yourself.
Confirm the money lands before you send a single outbound message.

Why this matters: your UPI rail is the only thing standing between you and
cash inside 48 hours. No KYC, no approval, no waiting.

---

## 2. Deploy to Vercel (10 minutes)

```bash
git init
git add -A
git commit -m "feat: ShipReady offer site and checkout"
```

Create the repo (pick one):

```bash
# With GitHub CLI
gh repo create shipready --private --source=. --push

# Or manually: create an empty private repo on github.com, then
git remote add origin https://github.com/YOUR_USERNAME/shipready.git
git branch -M main
git push -u origin main
```

Then:

```bash
npx vercel --prod
```

In the Vercel dashboard → Settings → Environment Variables, add for
**Production and Preview**:

| Key | Value |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://your-app.vercel.app` |
| `PAYMENT_PROVIDER` | `upi` |
| `UPI_ID` | your VPA |
| `UPI_PAYEE_NAME` | your display name |
| `PAYMENT_WEBHOOK_SECRET` | run `openssl rand -hex 32` |
| `UPI_WEBHOOK_SECRET` | run `openssl rand -hex 32` |

Redeploy after adding them — env changes don't apply retroactively.

> **Important:** the in-memory order ledger resets on every deploy and does
> not survive a serverless cold start. That's fine for the first 48 hours
> because you're reconciling UPI transfers by hand anyway. Before you take
> more than ~10 orders, swap it for Neon — see "Track B" below.

---

## 3. Send 20 messages today (2 hours)

`docs/48H_OUTBOUND.md` has 50 written, segmented by who you're talking to.

**Read this before you send anything:**

Every message has a `{{HOOK}}` placeholder. Replace it with a specific,
verifiable fact about that person — what they posted, what broke on their
site, what they said in a thread. If you can't fill the hook with a real
fact, **skip that prospect**. It is not a copywriting problem, it is a
qualification problem.

Send **20 messages**, not 50. Twenty with real hooks will beat fifty with
`{{HOOK}}` still in them, every single time.

### The exact sequence for today

| Time | What | Count |
|---|---|---|
| Hour 1 | Open X and Reddit. Search the strings in Segment D. Fill hooks for 20 prospects you can name a fact about. | 20 |
| Hour 2 | Send Segment A (founders with visibly broken products) + Segment B (agencies) | 20 |
| Hour 3 | Post the r/nextjs value teardown (D15). Answer every comment for 90 minutes. Do not pitch in the post. | 1 |
| Hour 4 | Send 8 from Segment C (global, $199) | 8 |
| Day 4 | Second-touch only to non-responders (A12, B9, C10) | 3 |

**Track in a spreadsheet:** name, segment, hook used, date sent, replied y/n,
outcome. After 20 sends, look at which segment replied. That tells you what
Track B should be. Don't guess.

---

## What to do when someone replies

The reply is not the sale. Reply within 2 hours with this:

> Great — send me the repo link and the one broken flow. I'll confirm scope in
> writing and, if it's a fit, you'll have the fix deployed in 48 hours.
>
> If you'd rather start with the free diagnosis first, I'll send that instead.

Then **write the scope down in one line** before taking payment. "One fix:
checkout retry after 3DS." If they want more, it's a second slot or the
Rescue tier. This single habit is what stops a ₹9,999 job becoming a ₹9,999
week.

---

## Track B — do not start this yet

Come back when you have **3 paying customers**. Not 3 replies. 3 payments.

At that point, in this order:

1. **Neon Postgres** — replace the in-memory store in `lib/orders.ts`. The
   interface is ~10 functions; only the storage changes.
2. **Real gateway** — write one class implementing `PaymentProvider` for
   Razorpay (INR subscriptions) or Lemon Squeezy (global). Add one `case` in
   `lib/payments/index.ts`. Nothing else in the app changes.
3. **Transactional email** — Resend free tier. Order confirmation + delivery.
4. **Then** growth: `[Competitor] vs ShipReady` pages, referral loop, launch
   checklist.

Each of these should be triggered by a customer asking for it. If you can't
name the customer who needs it, don't build it. This is the single most
common way the playbook fails.

---

## Where to look when something breaks

| Symptom | Where to look |
|---|---|
| "Payments are not switched on yet" | `UPI_ID` missing from `.env.local` or Vercel env |
| UPI link opens but "invalid VPA" | The `@handle` doesn't match your bank. Copy it from your UPI app. |
| Order page says 404 after deploy | In-memory ledger reset. Expected. Reconcile from your bank app. |
| "Illegal transition" in logs | A webhook tried a state jump. Check `TRANSITIONS` in `lib/orders.ts`. |
| Build fails | `npm run typecheck` names the file and line. |
| Lighthouse drops | Re-run `npx lighthouse` — don't guess at regressions. |

---

## The one honest thing

This site took a few hours to build and it will not earn you a rupee on its
own. The 20 messages will. The site exists so that when someone says "tell me
more", you have somewhere to send them that takes payment in four minutes
without a KYC wait.

Build: done. Next 48 hours: outbound.
