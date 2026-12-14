# 48-Hour Outbound — Track A

50 messages, ready to send. India first, global second.

**The rule that makes this work:** every message below has a `{{HOOK}}` line.
Replace it with the *actual thing they posted, shipped, or broke* — a tweet,
a Reddit thread, an Upwork job title, a Product Hunt comment. If you can't fill
the hook with a specific fact, skip the prospect. Generic beats specific the
way a paper cut beats a sword: it doesn't.

Send from a real mailbox with your name in the from-field. 30/day, split 20
email + 10 Upwork/DM. Reply rate on a filled hook runs 15–30%; on an empty one,
under 2%.

---

## Segment A — Founders whose product is visibly broken (12)

Target: recently launched Indian SaaS/D2C sites where you can *see* a bug —
broken checkout, console errors, failed signup, slow LCP. Find them on
Product Hunt India launches, r/IndianStartups, IndieHackers, X.

### A1 — the direct observation

> Subject: the checkout on {{product}} fails on retry
>
> Hi {{first_name}},
>
> {{HOOK — e.g. "Saw your launch on Product Hunt Tuesday."}} I clicked through
> to buy the {{plan}} plan and hit a real bug: after the payment sheet closes,
> the order shows as failed but the card was authorised. Happens on the second
> attempt, not the first.
>
> I fix exactly this — one broken flow, deployed, in 48 hours, fixed fee
> ₹9,999. If it's not fixed and the build doesn't pass, you don't pay.
>
> Want me to send a 3-line diagnosis first? Free, no call.
>
> — {{your_name}}
> {{your_site}}

### A2 — the lost-revenue angle

> Subject: quick math on {{product}}'s signup
>
> {{first_name}} — {{HOOK}}.
>
> Your signup form throws a 500 on the "continue with Google" path. I checked
> {{date}} at {{time}}. If that's been live since launch, it's the highest-intent
> traffic you have bouncing at the door.
>
> I do one-fix, 48-hour repair sprints. ₹9,999 fixed, or full refund if the build
> doesn't pass. No retainer, no call required — you paste the repo, I send a PR.
>
> Worth 10 minutes of your time to look at?

### A3 — the "you're mid-migration" angle

> Subject: caught a hydration error on {{product}}
>
> {{HOOK}}.
>
> There's a React hydration mismatch on your {{page}} route — the client markup
> doesn't match the server render, so anything below the fold flashes on load.
> Classic App Router migration leftover.
>
> If you're mid-migration and it's blocking a launch, I turn these around in 48
> hours for a fixed ₹9,999. Diagnosis is free if you just want to know the cause.
>
> — {{your_name}}

### A4 — the founder-to-founder short one

> {{first_name}} — {{HOOK}}.
>
> Noticed {{specific_bug}} on {{product}}. I fix one Next.js bug per slot, 48h,
> fixed fee. If it's not fixed, you don't pay.
>
> Want the diagnosis? Free either way.

### A5 — the "your dev is busy" angle

> Subject: your dev is going to be busy for 3 weeks
>
> {{first_name}}, {{HOOK}}.
>
> {{specific_bug}} is the kind of thing that sits in the backlog because the
> person who knows the codebase is shipping something else. It's also the thing
> costing you signups every day it sits there.
>
> I take one fix at a time, 48-hour turnaround, ₹9,999 fixed. You get a PR with
> typecheck and build output attached, not a status update.
>
> Want me to take it off their plate?

### A6 — the D2C checkout angle

> Subject: {{product}} checkout — 3DS retry is broken
>
> {{HOOK}}.
>
> Bought something on {{product}} to test it. First payment attempt: 3DS sheet,
> then a spinner that never resolves. Second attempt: works. That's a webhook
> idempotency bug, and it's silently failing a slice of real orders.
>
> Fixed fee, 48 hours, deployed and smoke-tested. ₹9,999. Refund if the build
> doesn't pass.
>
> Reply "diagnose" and I'll send the root cause free.

### A7 — the "I already fixed one thing" credibility angle

> {{first_name}} — {{HOOK}}.
>
> I spend an hour a week clicking through newly launched Indian SaaS and writing
> up what breaks. {{product}} made the list: {{specific_bug}}.
>
> I fix one of these per slot in 48 hours, fixed fee. Want the write-up? No
> charge, no pitch attached.

### A8 — Upwork version (dev/automation jobs)

> Hi — {{HOOK}}, e.g. "you posted about the Stripe webhook returning 400."
>
> I've shipped this exact fix before: the issue is almost always the raw body
> being parsed before signature verification, or a missing idempotency key on
> the retry path. I can have it deployed inside 48 hours with a passing build
> and a short walkthrough of the root cause.
>
> Fixed price ₹9,999 / $199. I work against a staging branch, never your prod DB.
> Happy to start with a free 3-line diagnosis if you'd rather see the thinking
> first.
>
> — {{your_name}} · {{your_site}}

### A9 — the "founder posted a bug" angle

> {{first_name}} — saw your post about {{bug}}. That's a classic
> {{known_cause}} — usually a race between the optimistic update and the
> revalidation, or a stale closure in the retry handler.
>
> I fix one of these per slot, 48h, fixed fee. Want me to look?

### A10 — the "launch week" angle

> Subject: launching next week with {{specific_bug}} live?
>
> {{first_name}} — {{HOOK}}.
>
> If {{product}} ships next week, this bug ships with it. Every person who hits
> it at launch is a first impression you don't get back.
>
> 48-hour repair sprint, ₹9,999 fixed, refund if the build doesn't pass. I can
> start today if the repo access is ready.
>
> — {{your_name}}

### A11 — the referral ask

> {{first_name}} — {{HOOK}}.
>
> Different ask: do you know a founder whose app is stuck on one annoying bug?
> I do fixed-fee, 48-hour Next.js repairs — ₹9,999, refund if the build doesn't
> pass. One intro is worth more to me than any ad I could run.
>
> Happy to send a free diagnosis to whoever you point me at.

### A12 — the second-touch (send 3 days after A1–A5)

> Subject: re: the {{product}} checkout bug
>
> {{first_name}} — following up once.
>
> The offer stands: I'll send the root cause free, and if it's worth fixing, it's
> ₹9,999 and 48 hours. If the timing's wrong, just say so and I'll stop.
>
> (No sequence, no drip. This is the only follow-up.)

---

## Segment B — Agencies and freelancers drowning in small fixes (10)

Target: small dev shops (2–10 people), design agencies with dev overflow,
Upwork agencies posting "small bug fix" jobs. They have money and no bandwidth.
This segment converts best — they understand the value of a fixed fee because
they bill hourly.

### B1 — the overflow angle

> Subject: your small-fix queue
>
> Hi {{first_name}},
>
> {{HOOK — e.g. "Saw your post about turning away small jobs."}} Small Next.js
> fixes are the worst part of agency work: too small to staff, too annoying to
> ignore, and they eat a senior's afternoon.
>
> I take them off your plate. One fix, 48 hours, ₹9,999 fixed, white-label — the
> PR comes from you, not me. You keep the client, I keep the deadline.
>
> Want to test me on one? Pick the bug you've been avoiding.

### B2 — the white-label pitch

> {{first_name}} — {{HOOK}}.
>
> I'm the person you call when a client needs a Next.js bug fixed by Friday and
> nobody senior is free. Fixed fee ₹9,999 per fix, 48-hour turnaround, your brand
> on the delivery. I never contact your client.
>
> First one at cost if you want to see the quality.

### B3 — the "your junior will take 3 days" angle

> Subject: the fix your junior is stuck on
>
> {{first_name}} — {{HOOK}}.
>
> The bug your junior has been on for two days is probably a 40-minute fix for
> someone who's seen it before. That's the whole pitch: I've seen most of them.
>
> ₹9,999 fixed, 48 hours, PR with build output. Want to hand one over?

### B4 — the retainer-free angle

> {{first_name}} — {{HOOK}}.
>
> No retainer, no minimum, no onboarding call. You send a repo and a symptom, I
> send back a passing build. ₹9,999 per fix, 48 hours.
>
> Built for agencies that don't want another vendor relationship. Want the one-pager?

### B5 — the Upwork agency version

> Hi — {{HOOK}}.
>
> I subcontract small Next.js/TypeScript fixes for agencies: fixed ₹9,999 per
> fix, 48-hour turnaround, delivered as a clean PR with typecheck and build
> output. No client contact, no scope creep — I fix exactly the ticket you send.
>
> I can take the first one this week. Send the repo and I'll confirm scope in
> writing before starting.

### B6 — the "you're booked through launch" angle

> Subject: booked through {{month}}?
>
> {{first_name}} — {{HOOK}}.
>
> If you're booked solid, the small stuff is what's rotting. I clear small
> Next.js fixes at ₹9,999 each, 48 hours, white-label. You look responsive, your
> senior stays on the big project.
>
> Want to park this for the next one that comes in?

### B7 — the design agency angle

> {{first_name}} — {{HOOK}}.
>
> Design agencies keep sending dev work to whoever's available, and it shows.
> I do the dev handoff properly: pixel-faithful implementation, typecheck and
> build passing, deployed. Fixed ₹9,999 per fix.
>
> Want to see one delivered before you commit?

### B8 — the "referral partner" angle

> Subject: 15% for fixes you don't want
>
> {{first_name}} — {{HOOK}}.
>
> You get small Next.js jobs you'd rather not staff. Send them to me: ₹9,999
> fixed, 48 hours, and 15% back to you for the intro. Your client never knows I
> exist.
>
> One intro is all I'm asking for.

### B9 — the second-touch

> {{first_name}} — one follow-up, then I'll stop.
>
> The offer: fixed-fee Next.js fixes, 48 hours, white-label, ₹9,999. If it's not
> useful now, say so and I'll close the loop.

### B10 — the "I'll do the first one free" close

> {{first_name}} — {{HOOK}}.
>
> Offer: send me the smallest bug on your list. I'll fix it and you decide what
> it was worth. If it's good, the next one is ₹9,999 and 48 hours.
>
> Worst case you get a free fix. Best case you stop losing afternoons to this.

---

## Segment C — Global founders, USD (12)

Target: X/LinkedIn indie hackers, r/SaaS, r/nextjs, Product Hunt global. Price
$199. Same hooks, English, slightly more direct.

### C1 — the observation

> Subject: your checkout throws on retry
>
> {{first_name}} — {{HOOK}}.
>
> Tried to buy {{product}} today. First attempt: payment sheet closes, order
> shows failed, card authorised. Second attempt works. That's a webhook
> idempotency bug and it's quietly losing you paid signups.
>
> I do fixed-fee Next.js repair sprints: one bug, 48 hours, $199, deployed and
> smoke-tested. Refund if the build doesn't pass.
>
> Want the root cause? Free, no call.

### C2 — the short one

> {{first_name}} — {{HOOK}}.
>
> Noticed {{specific_bug}} on {{product}}. I fix one Next.js bug per slot, 48h,
> $199 flat. Not fixed = not paid.
>
> Want the diagnosis?

### C3 — the "shipping solo" angle

> Subject: you're shipping alone, aren't you
>
> {{first_name}} — {{HOOK}}.
>
> Solo shipping means the bug that's blocking launch is also the bug nobody has
> time to fix. I'm the 48-hour version of a second pair of hands: one fix, $199
> flat, PR with build output attached.
>
> If it's not fixed, you don't pay. That's the whole deal.

### C4 — the r/nextjs version (post as value, not an ad)

> Post title: "The 3 Next.js App Router bugs I see every week (and the fix for each)"
>
> Body: write the actual teardown — hydration mismatches from `Date.now()` in
> render, server actions returning non-serialisable values, and `revalidatePath`
> firing before the mutation commits. Include real code. Do not link your offer
> in the post. Put it in a comment only if someone asks what you do. This is the
> single highest-ROI thing you can post this week.

### C5 — the Product Hunt launch support angle

> {{first_name}} — congrats on the {{product}} launch. {{HOOK}}.
>
> Saw {{specific_bug}} in the comments — someone hit it during the launch rush.
> Happy to tell you the cause for free; I've fixed this exact thing a dozen times.
>
> If you want it done rather than explained: $199, 48 hours, deployed.

### C6 — the "I'll trade a fix for a testimonial"

> {{first_name}} — {{HOOK}}.
>
> Offer for the first three people who reply: I'll fix one Next.js bug for $99
> instead of $199, in exchange for an honest testimonial if it's good. 48 hours,
> build passing, deployed.
>
> If it's bad you say so publicly and I've learned something. Fair?

### C7 — the agency version (global)

> Subject: overflow fixes for {{agency}}
>
> {{first_name}} — {{HOOK}}.
>
> I subcontract small Next.js fixes for agencies: $199 per fix, 48-hour
> turnaround, clean PR with typecheck and build output. White-label, no client
> contact.
>
> Want to test me on the bug you keep pushing to next week?

### C8 — the cold DM (X/LinkedIn, under 400 chars)

> {{HOOK}}. Saw {{specific_bug}} on {{product}} — that's usually a stale closure
> in the retry handler or a missing idempotency key.
>
> I fix one Next.js bug per slot, 48h, $199 flat. Not fixed = not paid. Want the
> root cause free?

### C9 — the "your landing page converts but checkout doesn't" angle

> {{first_name}} — {{HOOK}}.
>
> Your landing page is doing its job. Checkout isn't: {{specific_bug}}. That's
> the most expensive place in the funnel to have a bug.
>
> $199, 48 hours, deployed and smoke-tested. Refund if it doesn't pass.

### C10 — the second-touch (global)

> {{first_name}} — following up once on the {{product}} bug.
>
> Offer stands: free diagnosis, $199 if you want it fixed and deployed in 48
> hours. If the timing's wrong, tell me and I'll stop.

### C11 — the "I wrote about your bug" angle

> Subject: wrote up the {{product}} bug
>
> {{first_name}} — {{HOOK}}.
>
> I wrote a short teardown of {{specific_bug}} — what causes it, why it only
> shows up in production, and the two-line fix. No charge, no strings.
>
> If you'd rather I just do it: $199, 48 hours, deployed. Either way the write-up
> is yours.

### C12 — the honest close

> {{first_name}} — {{HOOK}}.
>
> I'm not going to pretend this is a personalised sequence. I fix Next.js bugs
> for $199 in 48 hours, and I noticed yours. If that's useful, reply. If not,
> ignore this and I won't follow up again.

---

## Segment D — Warm-ish: people already complaining (16)

Target: search X and Reddit for the phrases below, sorted by *today*. These are
the highest-intent prospects alive because the pain is public and current. Reply
in-thread first (public, helpful), then DM.

**Search strings to run every morning, sorted by Latest:**

- `"next.js" bug` site:x.com
- `"hydration error"` site:x.com
- `"stripe webhook" 400` site:x.com
- r/nextjs "help" (new)
- r/webdev "freelance" "next.js" (new)
- Upwork: "Next.js bug fix" posted < 24h
- `"my checkout is broken"` 
- `"500 error" nextjs` 

### D1–D8 — public reply template (use in-thread, not DM)

> This is almost certainly {{likely_cause}}. Two things to check:
>
> 1. {{check_one}} — if it's that, the fix is {{fix_one}}.
> 2. {{check_two}}.
>
> If you want, paste the error and I'll tell you which one it is. (I fix these
> for a living — fixed fee, 48h — but the diagnosis is free either way.)

The parenthetical is the only selling you do in public. It works because the
help came first.

### D9–D12 — DM after they reply

> Glad that worked. If you'd rather hand the rest off: I do one-fix, 48-hour
> sprints, ₹9,999 / $199 flat, refund if the build doesn't pass. No call needed.

### D13–D14 — Upwork proposal for "small bug fix" jobs

> The error you're describing is {{likely_cause}} — it happens when
> {{explanation}}. I can fix it and deploy inside 48 hours for a fixed ₹9,999,
> with typecheck and build output attached so you can verify before merging.
>
> I work on a staging branch, never your production database. If you'd like, I'll
> send a 3-line diagnosis before you hire anyone — no charge.

### D15 — the Reddit value post (weekly, this is the engine)

> **Title:** "I fixed 12 Next.js apps last month. Here are the 4 bugs that showed
> up in 9 of them."
>
> Write the real teardown. 800 words. Code blocks. No offer in the body. Answer
> every comment for 3 hours. One comment, if asked, mentions you do this
> commercially. This single post will outperform all 50 cold messages combined,
> and it takes 90 minutes.

### D16 — the "someone asked for a recommendation" reply

> When someone posts "anyone know a good Next.js dev?" — reply with what you
> actually do, in one line, no pitch: "I do fixed-fee 48-hour Next.js bug fixes,
> happy to take a look." Then be useful in the thread regardless of whether they
> pick you.

---

## Send order for today

| Hour | Action | Count |
|---|---|---|
| 0–1 | Fill hooks for Segment A + B. Pick only prospects you can name a fact about. | 20 |
| 1–2 | Send A1–A12, B1–B8 | 20 |
| 2–3 | Post the r/nextjs value post (D15). Answer comments. | 1 |
| 3–4 | Send C1–C8 | 8 |
| 4–5 | Public replies D1–D8, Upwork D13–D14 | 10 |
| +3 days | Second-touch A12, B9, C10 only | 3 |

**Track in a sheet:** name, segment, hook used, sent date, replied (y/n), outcome.
After 20 sends, look at which segment replied. That's your Track B product.

---

## The one thing that decides whether this works

Not the copy. The **hook**. 80% of your reply rate lives in the first line after
"Subject". If you send 50 messages with `{{HOOK}}` unfilled, you will get zero
replies and conclude the offer is bad. The offer is fine. The hook was empty.
