# Demo 1 Scope (V2.15)

- Mục: SECTION 26 · V2.35
- Nguồn: https://ai-social.iriscs.xyz/docs?doc=s26

What the first demo includes: close to a real build, testable end to end in 1–2 weeks, with QC first. It lists what each module does in the demo, what is cut or faked, and the script the demo must pass.

#### Setup

- Posts use the team’s existing human-made images until Module 7 (AI create) is ready.
- Test data: 5 salons (Starter, Growth, Ultra) in 2 time zones (CT and ET), each with a 1-month plan.
- Placeholder salon names. No real customer data.

#### In the demo

| Module | What it does in Demo 1 |
| --- | --- |
| Module 9 · full | AI QC labels (fixed rules + seeded findings), Q1–Q6, auto-post on / off, promo approval within 48h, log of the final approver. |
| Module 9 · added | Passed posts auto-approve, plus Spot check (Q7). Q2 review per post: all problems, 1-click fixes, instant re-check. Override tiers. Pick photo (Salon / Fastboy pool). Auto-crop. 18 demo salons and the 86-case QC test suite (the prototype runs live AI QC v17). |
| Module 6 · full | Month grid CP1, rules for post days, priority, auto-move when more than 24h ahead, frozen at 24h or less + CP5, profile change CP3 (price only), CC1–CC6. |
| Module 8 · full | W1 for AE, W2 for Social, W3, Q2 “No photo” state, counts, sections, assign by salon, auto-close, filters. |
| Module 5 · reduced | Team pool = STOCK + CLIENT SENT only. Pick order, lock to a post, A2 checklist read-only, A9 replace. |
| Module 2 · reduced | P1 read-only, Don’t post list, price / service edit → triggers a Module 6 re-check. |
| Module 3 · reduced | Package table and quota counters (unique / publications), plus catch-up. |
| Module 4 · stub | Ready-made requests: 1 promo, 1 urgent notice, 1 after-hours failed notice, 1 missing info. |
| Module 10 · stub | A fake scheduler marks posts Posted at post time (per channel); 1h lock. |

#### Cut or faked

| Module | Left out or faked |
| --- | --- |
| Module 9 | Real AI vision (ready-made labels are fine). |
| Module 6 | CP2 is only a read-only outline. No local events, no learning the best time to post. |
| Module 8 | Backup AE. Copying tasks into the CRM. |
| Module 5 | The upload flow, AI MADE, face / child AI (ready-made flags). |
| Module 2 | Business change call, history P5, style board edits. |
| Module 3 | Credit, payments, add-ons, R5–R10 (no money in the demo). |
| Module 4 | Intake T1–T2, AI pre-check, CRM. |
| Module 10 | Real connections to the channels (APIs). |

#### Demo script (must pass)

- 1. Passed posts auto-approve (no bulk approve) and 5 go to Spot check.
- 2. Social fixes a Must fix.
- 3. An after-hours notice freezes a plan post → approve option in CP5.
- 4. A price change → 5 posts fixed automatically, 1 photo swap in CP3.
- 5. Customer marks Don’t post → the post is replaced (1 of 2).
- 6. A promo is waiting → AE approves it by phone (Q6).
- 7. Work queue counts update live for AE and Social.
