# Optional ChatGPT / MCP Interface

- Mục: SECTION 21 · V2.35
- Nguồn: https://ai-social.iriscs.xyz/docs?doc=s21

A possible later add-on: customers could manage their posts by chatting in ChatGPT, Claude or Meta Muse. It comes only after the app is stable; the Business App stays the main way in.

#### What a customer could say

- “Next Monday the salon is closed.”
- “Show me next week’s posts.”
- “I don’t like long nails like the last post.”
- “Change this month’s promotion.”

#### How it would connect

- Today: Customer → Business App → Aisocial.
- Later: Customer → chat app → Aisocial connector (MCP) → the same Aisocial.
- One connector serves Claude, ChatGPT and Meta Muse. Meta has its own review, which is new; dev to confirm.
- It uses the same salon, request and post IDs and the same permissions.
- Login is the salon owner or staff account. Staff changes wait for the owner’s OK.

#### Actions it would offer

| When | Actions |
| --- | --- |
| First (read or simple) | get_upcoming_posts · get_request_status · create_request (urgent notice) · dont_post (reason) |
| Later | change_date · change_upcoming_post · answer_missing_info · cancel_request |

#### Rules

- Everything must still work without chat apps.
- The connector never keeps its own separate copy of the data.
- The chat AI only collects facts. Code in Module 3, Module 4 and Module 6 decides the type, the price and the day.
- Don’t assume it removes all of Aisocial’s own AI cost.

#### Always send the customer to the app for

- Paying for extras or adding credit.
- Media consent.
- Cancelling the plan.
- Approving a promo or poster, unless the chat can show the preview.

#### Before building

- It is a truly new capability (type 5), so it needs an architecture review first.
- Build only after the app is stable.
- Keep what a general chat assistant can’t do: human QC, the full monthly posts, the salon’s own photo library and AE support.
