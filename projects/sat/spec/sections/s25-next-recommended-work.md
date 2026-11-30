# Next Recommended Work

- Mục: SECTION 25 · V2.35
- Nguồn: https://ai-social.iriscs.xyz/docs?doc=s25

What to work on next, what is already done, ideas for later, and the questions still open. Open questions that have a working default are kept apart from those with no answer yet.

#### Next up

- Demo 1 build (see Demo 1 scope): Module 9, Module 6 and Module 8, being built in the real app (aisocial-app).
- Module 13 (Management Dashboard): At Risk, and items escalated from Module 8.
- Module 11 (Exception Center) and Module 12 (Reporting): not detailed yet.

#### Done

- Module 7 (Create): spec and prototype screens C1–C6.
- Module 10 (Schedule + Publish): spec and prototype screens S1–S8.

#### Ideas for later (learned from Meta Muse, not in scope yet)

| Idea | How Aisocial could use it |
| --- | --- |
| A goal, not a task | Customer picks “This month’s goal” (more pedicure clients, fill slow days…) and the plan leans toward matching content, within the quota. Module 6 · R4 |
| Suggest first | From GoBooking data: “Tuesday has lots of open appointments — run a promo?” Storm coming → suggest a Closed notice. Module 4 · Module 8 · Module 12 |
| One-tap ideas on Home | “Halloween promo?” opens T1 already filled in. Module 4 T1 · do this first |
| Learn from real results | Best time to post and best content types, from the salon’s IG / FB insights. Module 6 · Module 12 |
| Ask before sensitive actions | Already in place (money, consent, cancel plan happen in the app). Keep it. Module 3 · Module 4 |
| Clear data promise | One line for customers: salon photos and data are used only for this salon, never to train shared AI. Module 2 P4 · Terms (legal review) |

#### Which ideas first

- One-tap ideas and GoBooking suggestions come first. Fastboy has booking data; general chat assistants don’t.

#### Open, but with a working default

| Question | Default for now |
| --- | --- |
| Official start date | Join after the 15th → start on the 1st of the month after next (confirm with Sales / Billing) |
| Needs Manager reply time | 1 business day |
| Frozen post escalation time (Module 6) | 1 business day |
| Work queue timing (Module 8) | Check AI read: 4 business hours · URGENT second alert: 30 min |
| When a post counts as urgent | MUST FIX 4 business hours or less before it is due |
| Business hours (Module 4) | Mon–Fri 9:00–18:00 CT |
| Update Google Business special hours from urgent notices (Module 10) | On |
| Reuse limits | Same salon: 60 days · near-copies: 30 days · STOCK: one salon per state, forever |
| Med spa treatment posts on Google | Skipped by default |
| Spot check 5 a day | For the whole team, not per person |
| Who confirms an override | The owner in the app, or the AE by phone |
| Auto-approve (Module 9) | One Admin switch per vertical, off by default. Turned on after dev runs the 86-case QC test suite through the API with photos |
| Extra photo edit | $30; the unit is still to confirm |

#### Open, no answer yet

- Billing system for credit and card charges (CRM / BambooPay): dev + finance.
- Credit refund when a salon leaves: finance / legal.
- Refund or credit when a plan is cancelled: finance / legal (Module 4).
- How long to keep media after a cancel.
- How long to keep cancelled requests and their attachments.
- Lawyer review of Terms v1.1 section 6 (US biometric laws).
- Content mix % for verticals other than nails (Module 6).
- Values for the best-time-to-post table (Module 6).
- Phase 2 local events: where they come from and the cost; dev (Module 6).
- Backup AE rule, and who covers a salon when its Social is off; items are assigned by salon, with an assignee picker (Module 8).
- Fastboy pool (AI made / Stock): where images come from and the licence per service group; dev / Sales.
