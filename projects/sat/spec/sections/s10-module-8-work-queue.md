# Module 8 — Work Queue

- Mục: SECTION 10 · V2.35 · Phiên bản mục: DETAILED V1.4
- Nguồn: https://ai-social.iriscs.xyz/docs?doc=s10

### 1. Goal

Each team member’s to-do list, with only the things that need a person. Tasks appear on their own, are sorted by how urgent they are, and close when done.

### 2. Roles

| Role | Does |
| --- | --- |
| Code | Creates, merges, counts, sorts and assigns items. Runs SLA timers, marks overdue, escalates, auto-closes, logs. |
| AI | Inside an item only: the “why” line and a suggested fix or option. Never assigns, never closes a decision item. |
| AE | Account, money and customer contact items for the salons they own or back up, plus shared items. |
| Social | Post and photo items for the whole team. Can view money, cancel and complaint items, not act on them. |
| Designer | A Social member with the designer flag. Gets Design job items. |
| Manager | No own queue. Sees escalations on the Dashboard (Module 13), opens any queue, reassigns, sets backup AEs. |
| Admin | Adds team accounts, resets passwords. With Manager, sets who looks after each salon. |
| Customer | Never sees the Work queue, item types or “AE”. Only plain labels in the app. |

### 3. Data and states

| Item | Who · priority (U/H/N/L) · due · closes when |
| --- | --- |
| 1 Check AI read | AE · N · 4 business hours · AE confirms facts (one or bulk) |
| 2 Free extra reason (3rd+ in month) | AE · H · 4 business hours · reason saved |
| 3 Extra unpaid >24h | AE · N · 1 business day, auto-close day 7 · paid / no rush / cancel |
| 4 Upgrade lead | AE · L · none · call logged / dismissed |
| 5 Contact customer · info missing | AE · H · contact day 0, auto-close day 3 · customer answers / ADD FACTS / CLOSE CASE |
| 6 Cancel request · work started | AE · H · 1 business day · refund / no refund / Manager |
| 7 Cancel plan | AE · H · call within 1 business day · call logged + outcome |
| 8 Complaint | AE · H · 1 business day · resolved + note |
| 9 CRM sync failed | AE · N · 1 business day · synced |
| 10 Many requests (20+/day) | AE · N · same day · reviewed / merged |
| 11 Payment failed (card declined) | AE · N · 1 business day · paid / no rush / closed |
| 12 Plan ends soon / expired | AE · N · reminders at 30 + 7 days · renewed / hold confirmed |
| 13 Needs Manager | Manager · H · 1 business day · decision saved (on the Dashboard, not a queue) |
| 14 After-hours notice · check failed | AE + Social · U · top of list at 9:00 next business day · fixed + posted (Social), facts confirmed (AE) |
| 15 Urgent notice · fast lane | Social · U · posted within 4 business hours · posted |
| 16 Frozen post · decide | Social + AE · U · before the new slot, Manager after 1 business day · AI option approved (approver logged) |
| 17 Request work · make it | Social · H (rush) / N · by needed-by · sent to QC / handed to designer |
| 18 Post review · N problems | Social · H (U if MUST FIX ≤4 business hours away) · post time − 24h · all MUST FIX fixed + approved / deleted |
| 20 Spot check · 5 posts | Social · N · daily by 18:00 · 5 × Looks good / Hold |
| 21 Promo / poster · waiting approval | AE · H · 48h, then Manager · customer OK / AE by phone / cancel |
| 22 Change request · promo / poster | Social · H · post time − 24h · revised + sent back |
| 23 Profile change · N posts | Social · H · earliest post − 24h (then frozen) · all posts decided |
| 24 Don’t post · replace | Social · H · before the slot · replaced / dropped |
| 25 No photo | Social · H · post time − 24h · photo picked / type changed / dropped |
| 26 Missing timezone | AE + Social · H · before next post · timezone set (from zipcode, AE confirms) |
| 27 Publish failed · channel | AE (login) / Social (content) · H (U if notice) · late window 2h · posted / moved / dropped |
| 28 Flagged photo · Check | Social · N · before use · accepted / rejected |
| 29 Replace photos (off / rejected) | Social · H · earliest post − 24h · all replaced |
| 30 Business info change · call | AE · N · 1 business day · CALL DONE + approve / reject |
| 31 Style follow-up / setup call | AE (+ Social) · N · 3 business days · call logged / style confirmed |
| 32 Channel login expiring / disconnected | AE · N → H · before next post · reconnected |
| 33 Expired during pause | AE · N · 2 business days · new dates to QC / cancelled |
| 34 Removed by platform | Social · H · 1 business day · repost / take down / accept |
| 35 Re-check after pause · N posts | Social · H · earliest post − 24h · each post kept / swapped / dropped |
| 36 Reconcile mismatch | Social · N · 1 business day · explained / fixed |
| 37 Design job | Designer · H / N · needed-by − 1 business day · file uploaded + checked |
| 38 AI video · check | Social · N · post time − 48h · used / remade / slideshow |

| State | Meaning |
| --- | --- |
| Open | Needs someone. Counted if it has an SLA. |
| Waiting | Waits on the customer, the Manager or another role, with a “check again” time. Not counted. |
| Done | Closed by a person with an outcome. |
| Auto-closed | The source was solved (paid, answered, approved, posted, timezone set). Logged “closed by system”. |
| Cancelled | The source is gone (request cancelled, post dropped). Not counted. |

| Group on screen | What goes in |
| --- | --- |
| All | Every open item the filter shows. |
| Do now | URGENT (urgent items, posts with a MUST FIX due in ≤4 business hours) + OVERDUE (past the SLA). Due chip red. |
| Today | Due before the end of today (CT). Due chip amber. |
| This week | Due within the next 7 days. |
| Later | Due after that. Low items sit here, not counted. |
| Done today | Closed since 0:00 CT, by a person or by code. |
| Waiting | Collapsed. Not counted. |

| Filter | Options |
| --- | --- |
| Owner | Mine (default for AE, Social, designer) · Unassigned · All (default for Manager, Admin) |
| Problem / kind | A small menu under the dark card |
| Type · Salon · Package | Type picks many. Salon and package pick one. |
| Salon | Search a salon: finish one salon in one go |
| Post chips | All · Caption · Photo · Spot check (count inside the chip), plus search by salon, ID, city, problem |
| Saved views | “Requests · need you” = items 1–4 (old R3 tabs) · “Request follow-ups” = items 5–10 and 14 (old T10) |

Priority: U = URGENT · H = High · N = Normal · L = Low (not counted). Business hours and days: Mon–Fri 9:00–18:00 CT.

Item 19 was merged into 18. Items 32–36 come from Module 10, 37–38 from Module 7.

Filters are saved per user. Module 3 R3 tabs and Module 4 T10 are now filters here. R3, R11, R2, R12, T8, T9, CP1, CP3, CP5, P6, A2, A9, Q1, Q2, Q6 stay as detail screens.

### 4. What the AI does

Code makes, sorts, assigns and closes items. The AI only explains and suggests inside an item. A person decides.

| Mã / mục | Nội dung |
| --- | --- |
| AI-01 | A customer request is read (read_request v1, Module 4) |
| Reads | What the customer said, the salon’s menu, hours and today’s date. |
| Gives back | Request items with facts, exact dates, a summary, and what it is unsure about as a question for the AE. |
| Then | Anything unsure → item 1 Check AI read for the AE. Code sets class and price, not the AI. |

| Mã / mục | Nội dung |
| --- | --- |
| AI-02 | A post is checked (ai_qc v4, Module 9) |
| Reads | Photo, style board, salon profile, caption. |
| Gives back | Findings with CHECK or MUST FIX, evidence, a suggested fix and a fixed caption. |
| Then | Code adds its own checks and sets the tier. Any problem → one item 18 per post; the row shows the first problem + “+N more” and the reason. |

| Mã / mục | Nội dung |
| --- | --- |
| AI-03 | Any other item is opened |
| Reads | The item’s source (frozen post, failed channel, photo flag…). |
| Gives back | A one-line “why” and a suggested option or replacement. |
| Then | Shown in the item; a person picks the outcome. Not built yet outside items 1 and 18. |

### 5. Business rules

**What makes an item**

| Mã / mục | Nội dung |
| --- | --- |
| BR-01 | A clean flow makes no item: a full request, a PASSED post, a customer who answers or pays on their own. |
| BR-02 | PASSED posts make no item. While the auto-approve switch is off they wait in Posts for Social (Module 9). |
| BR-03 | Same source and same type → one item. It is updated, never duplicated. Example: a profile change on 6 posts = 1 item “6 posts”. |
| BR-04 | Post review = 1 item per post, holding every MUST FIX and CHECK of it. Spot check = 1 item a day. |
| BR-05 | 20+ requests in a day from one salon → one item “Many requests”. |

**The count**

| Mã / mục | Nội dung |
| --- | --- |
| BR-06 | Only the Work queue menu (AE, Social) shows a number. Never on other menus or tabs. |
| BR-07 | Count = open items that have an SLA and are not Waiting. AE: my salons + shared. Social: the team’s items. |
| BR-08 | Low items and Waiting items are listed but not counted. |
| BR-09 | The badge is red when any URGENT item is open. |

**Sort**

| Mã / mục | Nội dung |
| --- | --- |
| BR-10 | Code order: URGENT → OVERDUE → DUE TODAY → LATER → WAITING. On screen: Do now · Today · This week · Later · Done today |
| BR-11 | Inside a section: MUST FIX → CHECK → Spot check, then soonest due → higher package → oldest. |
| BR-12 | Items made after hours sit at the top at 9:00 the next business day. |
| BR-13 | Tiles on top: All · Do now · Today · This week · Later · Done today. Tap = filter. One colour per group (tile dot + heading) |
| BR-14 | Dark card: AI QC today (“N of M checked passed & scheduled”, bar Passed / Need a person) for Social, Manager and Admin only. The AE sees no QC line. The old Routed / Check AI read / Info missing bar is gone. |
| BR-15 | The queue opens on Mine for an AE · Social or designer · on All for a Manager or Admin. Headline · tiles and the menu badge count what it opens on |
| BR-16 | Row: where it comes from (Post · Design · Request · Plan) · a title that says what to do (“Fix: …”, “Check and approve”, “Add a photo · …”) · salon · code · post time (salon time first) · one tag MUST FIX / CHECK (no URGENT tag) · due · people · OPEN |

**Who gets an item**

| Mã / mục | Nội dung |
| --- | --- |
| BR-17 | Every item has at least one assignee. AE items → the salon’s AE (CRM owner). Social items → the salon’s Social. No salon → today’s rota. |
| BR-18 | Design jobs (item 37) → the designer with the fewest open jobs. No designer → the salon’s Social. |
| BR-19 | A request from a CRM ticket that names a person → that person is the request’s Assignee (Module 4). Its items still go by role. |
| BR-20 | Salon without an AE → the Manager until someone is set. |
| BR-21 | Anyone on the team can change the assignees of one item · from the row or the item screen. The salon’s people are listed first. Logged: who · when · to whom |
| BR-22 | There is no Take it or Release. Who is on an item is its assignees, not a state. |
| BR-23 | Removing everyone → Unassigned. It shows under the Unassigned filter until someone is added. |
| BR-24 | AE marked Away → the backup AE set by the Manager. No backup → the Manager reassigns. The SLA clock keeps running. |
| BR-25 | Shared item (AE + Social): both see it and act on their part. The first to finish the closing action closes it. The log shows who. |
| BR-26 | Manager or Admin sets who looks after a salon: one AE, an optional backup AE, any number of Social. On the salon’s Team card or in Settings › Team per person. Taking a salon from another AE asks first. |
| BR-27 | Open items follow the new people at once, except items whose people were changed by hand. |

**Salon access and team accounts**

| Mã / mục | Nội dung |
| --- | --- |
| BR-28 | An AE changes things (notes, uploads, channel logins, who has an item) only for salons they own or back up. Social, Designer, Manager and Admin act on any salon. |
| BR-29 | Everyone can look any salon up. Not allowed → the action is greyed out. |
| BR-30 | Admin only: Add member (name, role, designer flag, username, email). A temporary password is shown once to copy. |
| BR-31 | The member is Invited and must set their own password (8+ characters) at first sign-in before the desk opens. |
| BR-32 | Reset password → signed out everywhere and invited again. Sign in with email or username. |

**Closing and Waiting**

| Mã / mục | Nội dung |
| --- | --- |
| BR-33 | Code auto-closes an item when its source is solved, logged “closed by system”. |
| BR-34 | An item with an outcome can’t be closed with a bare Done. The person picks the outcome (e.g. REFUND / NO REFUND). |
| BR-35 | URGENT items can’t be set to Waiting. |
| BR-36 | A Waiting item comes back to DUE TODAY at its “check again” time and is counted again. |
| BR-37 | Every action logs who, when, outcome and reason. |

**SLA and escalation**

| Mã / mục | Nội dung |
| --- | --- |
| BR-38 | SLA clocks run in business hours only (Mon–Fri 9:00–18:00 CT). |
| BR-39 | Past the SLA → OVERDUE tag. Overdue more than 1 business day → “At risk” on the Manager Dashboard. |
| BR-40 | Escalations from other modules stay: frozen post >1 business day → Manager (Module 6), promo / poster 48h → Manager, Needs Manager 1 business day (Module 3). |
| BR-41 | URGENT still open 30 minutes after it appears in business hours → a second alert to the whole Social team or the backup AE. |

**Rows and bulk**

| Mã / mục | Nội dung |
| --- | --- |
| BR-42 | Every row: priority tag · salon (package) · item type · one line “what + why” · due / age · assignees · ONE main button |
| BR-43 | Post rows: photo thumb · tag · first problem + “+N more” · short reason · Due in… · salon · ID · city · package · “N issues” |
| BR-44 | The main button opens the detail screen, or does a safe quick action (R3 CONFIRM, upgrade DISMISS). |
| BR-45 | Bulk only for CONFIRM on Check AI read and DISMISS on upgrade leads. No bulk approve for posts. |

**Review pattern (every internal item screen)**

| Mã / mục | Nội dung |
| --- | --- |
| BR-46 | Problem bar: MUST FIX (red) · WAITING (amber) · SOLVED (green), what is wrong and the deadline. |
| BR-47 | Steps Problem → Fix → Done · a channel preview · a checks list with a fix on each line · one main button. The item closes by itself |
| BR-48 | Used by Q2, Q6, W3, and later CP3 and CP5. |

**CRM and alerts**

| Mã / mục | Nội dung |
| --- | --- |
| BR-49 | Items live in Aisocial. CRM gets only the source modules’ events (Module 3, Module 4), never one sync per item. |
| BR-50 | CRM tasks named in Module 1 and Module 2 (style follow-up, setup call, business change call) are Work queue items. CRM gets one task with a deep link; closing it here closes it there. |
| BR-51 | URGENT → desktop push to the assignees at once in business hours, or at 9:00 the next business day. |
| BR-52 | High → in the list, no push. Normal and Low → no push. |
| BR-53 | Daily 9:00 summary per person: “N items · X urgent · Y overdue”. No other alerts. |

### 6. Screens

| Screen | Who · what for |
| --- | --- |
| W2 | Social · Work queue · Social: the team’s items · assignee picker on each row · All / Mine / Unassigned · one row per post · Spot check row · frozen and notice items on top |
| W1 | AE · Work queue · AE: tiles · Mine · salon menu · one action per row. FOLLOWING under the queue: the AE’s open requests with the steps other people hold (who, due) · stuck ones first. Read only · not counted |
| W3 | AE · Request review · info missing: what is missing and day x of 3 · the draft with the gap marked · ADD FACTS / No answer · log / Close case |
| ST | Manager · Admin · Settings: Team & roles (accounts, who looks after which salon) and the Auto-approve switch (Module 9). |

### 7. Exceptions

|  | When | Then |
| --- | --- | --- |
| EC-01 | The same source makes the item twice (e.g. 2 profile changes) | → One item. Count and “what” updated. Log kept. |
| EC-02 | The customer solves it first (answers, pays, approves) | → Auto-closed “by system”. The row history tells the assignee. |
| EC-03 | The AE is on vacation | → The backup AE gets the items. No backup → the Manager reassigns. SLA clocks keep running. |
| EC-04 | The salon has no AE in CRM | → Items go to the Manager until someone is assigned. |
| EC-05 | Two Social open the same item | → Both may act. The first to finish the closing action closes it. The log shows who. |
| EC-06 | The assigned Social is off | → The item stays assigned and visible to the team. A teammate or the Manager changes the assignee (logged). |
| EC-07 | URGENT still open | → After 30 minutes → second alert. After 1 business day → Manager At risk. |
| EC-08 | An after-hours notice fails Sunday 9 PM | → The item and the frozen post are both at the top Monday 9:00, grouped on one salon card. |
| EC-09 | Frozen post and profile change on the same post | → One item (Frozen post) with the reason “profile change”. CP5 shows both. |
| EC-10 | The source is cancelled (request cancelled, post dropped) | → Item Cancelled, not counted. |
| EC-11 | Shared item: Social fixed the notice, AE still has to confirm facts | → Stays open for the AE part. The row shows “Social done”. |
| EC-12 | Closing a money or cancel item with a bare Done | → Blocked. An outcome is needed. |
| EC-13 | Setting an URGENT item to Waiting | → Not allowed. |
| EC-14 | A Waiting item reaches its “check again” time | → Back to DUE TODAY, counted again. |
| EC-15 | 400 PASSED posts | → No rows. 5 of them form one Spot check row. |
| EC-16 | A post with 3 problems | → One row “… + 2 more”. |
| EC-17 | The Manager reassigns | → Both people see it in the history. The SLA clock doesn’t change. |
| EC-18 | Item for a paused salon | → Still shown. Post items held by Module 10 are Waiting (not counted), unless it is an URGENT notice. |
| EC-19 | The salon cancelled its plan | → Open post and photo items Cancelled. Money and cancel-plan items stay for the AE. |
| EC-20 | A message or push to the customer from an item | → Always says “Support”, never “AE”. |

### 8. Acceptance criteria

| Mã / mục | Nội dung |
| --- | --- |
| AC-01 | One Work queue per role (AE, Social) holds all item types from Modules 1–7, 9 and 10. R3 tabs and T10 are filters inside it. |
| AC-02 | Only one count in the menu. One item per post, Spot check = 1. PASSED, Low and Waiting are not counted. |
| AC-03 | Clean flows make no item. Code creates and closes items from their source. |
| AC-04 | Code sections URGENT → OVERDUE → DUE TODAY → LATER → WAITING, shown as Do now · Today · This week · Later · Done today, sorted by due time, package, age. |
| AC-05 | The queue opens on Mine (AE, Social, designer). The AE sees no AI QC line and has Following under the queue. |
| AC-06 | Every item has an assignee at all times. Shared items close once. |
| AC-07 | Decision items need an outcome. Every action logs who, when, outcome and reason. |
| AC-08 | Escalations follow the source modules (frozen 1 business day, promo 48h, Needs Manager 1 business day), plus overdue >1 business day → Manager. |
| AC-09 | The customer never sees items, item types or “AE”. |
| AC-10 | A clean Included request makes no AE item, only “Request work” for Social. |
| AC-11 | Example count: 350 PASSED + 4 posts with MUST FIX + 9 with CHECK → Social badge 14 (13 posts + 1 Spot check). |
