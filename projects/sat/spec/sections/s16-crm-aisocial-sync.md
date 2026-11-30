# CRM ↔ Aisocial Sync

- Mục: SECTION 16 · V2.35
- Nguồn: https://ai-social.iriscs.xyz/docs?doc=s16

How Aisocial and the CRM keep each other up to date, so nobody types the same thing twice. The CRM keeps the official record; Aisocial is where the work gets done.

#### Two systems, two jobs

| System | Job |
| --- | --- |
| CRM | Official record: tickets and history. |
| Aisocial | Where the daily work happens. |
| This link | Runs across the whole system. It is not a module of its own. |

#### Goals

- AE keeps working with the CRM tickets they know.
- Social Team never retypes CRM tickets.
- AE never runs two workflows side by side.
- AE can open Aisocial to follow up in more depth.
- When AE must act, they get a notice with a link straight to the right item.
- Notify only when action is needed. No spam.

#### Example

- CRM ticket #5821 becomes Aisocial request #5821.
- AI sorts the request into a type.
- It goes to the Work Queue (Module 8) and Social does the work.
- Only important status changes go back to the CRM.

#### What goes back to the CRM

- Sent on: Request Created, Work Started, Waiting AE, Waiting Customer, Approved, Scheduled, Published, Failed, Resolved.
- Each update carries: salon ID, request ID, CRM ticket ID, status, time, who did it and a short summary.
- Never send every click.
