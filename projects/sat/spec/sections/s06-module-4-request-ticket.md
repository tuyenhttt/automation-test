# Module 4 — Request / Ticket

- Mục: SECTION 6 · V2.35 · Phiên bản mục: DETAILED V1.5
- Nguồn: https://ai-social.iriscs.xyz/docs?doc=s06

### 1. Goal

When a salon needs something extra (a promo, holiday hours, a poster…), they send a request. The system asks for anything missing and shows the price first, then passes it to the team to make.

### 2. Roles

| Role | Does |
| --- | --- |
| Code | Chips and required facts, class and price (Module 3), statuses, SLA timers, merge by ID, CRM sync, refunds to credit, logs. |
| AI | Reads free text in any language into facts and exact dates. Splits asks into items, guesses duplicates, gives check hints and an English summary. Never sets class or price. |
| Customer | Owner: sends, answers the check, pays extras, approves, cancels, cancels the plan. Staff: sends only; paid extras wait for the owner. |
| AE | Creates requests on behalf · edits facts (versioned) · follows up missing info · confirms cancels after work started · cancel plan · complaints · CRM sync fixes · refunds to credit when it was our fault |
| Social | Does the work. Views, adds internal notes, marks work status. Never classifies or prices. |
| Manager | Cases no rule fits, discounts, goodwill refunds, disputes, overrides. |

### 3. Data and states

| Source | How it comes in |
| --- | --- |
| Customer app | Send a request (T1). The check result shows on screen (T2). |
| AE form | New request on behalf (T7). The check result shows on the form, before Submit. |
| CRM ticket | An API event becomes a request. Not clean → AE task with a link. |
| Chat with Support | Later (for now: Send a request and Call). The chat will become a request; the check result goes to the AE. |
| Phone call | AE logs it in T7 (first choice) or in CRM. |
| ChatGPT / MCP | Later. Same pipeline. |

| Chip | Required facts · usually |
| --- | --- |
| Promo / Sale | Offer, from, to (optional: services, photo, only these days, e.g. Tue & Thu) · Quota, needs approval. |
| Poster / Flyer | Purpose, text, needed by (optional: online or print, photo) · Quota, needs approval. |
| Closed / Hours change | Date, closed all day or new hours (optional: reopen, reason) · Free extra (unforeseen), offer pause. |
| Holiday hours | Holiday, date, hours · Quota. Under 48h → Free extra. |
| Event | Name, date and time (optional: details, photo) · Quota. |
| Hiring | Position, how to apply (optional: pay, notes) · Quota. |
| New service / price | Service, price, starts on · Quota. Asks “update profile?”. |
| Change upcoming post | Pick post, what to change · Free. Under 24h → Support. |
| Fix a posted post | Pick post, what is wrong · Free extra (fix). |
| Take down a post | Pick post, channels (optional: reason) · Removal (Module 10). Still delivered. |
| Post my photos | Photos (optional: what to highlight) · Quota. Consent first (E4). |
| Logo / Cover | Logo or cover, what to change (optional: file) · Cover in the package. New logo: Growth / Ultra once when none; Starter = lifted from the sign, or Upgrade. A designer job. |
| Something else | Free text · AI reads it and asks what is missing. |

| Type (code) | Usually · made by · approved by |
| --- | --- |
| Post my photos (post_photos) | Included · AI, like a plan post · Social. |
| Promo / Sale (promo) | Included, poster cap · AI · Social + customer (48h → Manager). |
| Poster / Flyer (poster) | Included, poster cap · Designer (Design job, item 37) · customer. |
| Event (event) | Included · AI, the day before it starts · Social. |
| Hiring (hiring) | Included · AI · Social. |
| New service / price (new_service_price) | Included · AI, asks “update profile?” · Social. |
| Closed / Hours change (closed_hours) | Free extra · Social fast lane (4 business hours); after hours the fixed template · Social or customer. |
| Holiday hours (holiday_hours) | Included (under 48h Free extra) · AI, 3 days before · Social. |
| Change upcoming post (change_upcoming) | Free (under 24h → Support) · Social · Social. |
| Fix a posted post (fix_posted) | Free extra · Social · Social. |
| Take down a post (take_down) | Removal (Module 10) · Social · none. |
| Logo / Cover (logo_cover) | By package · Designer (Design job, item 37) · customer. |
| Something else (other) | AI reads it into one of the above. Unsure → Check AI read (AE). |

| Ticket part | What it is |
| --- | --- |
| Assignee | The AE in charge until done. Default: the salon’s AE. A CRM ticket that names a person → that person. The salon’s AE, a Manager or an Admin can hand it over (logged). |
| Priority | Urgent / High / Normal / Low. Code sets it first: closure → Urgent, rush or under 48h → High, else Normal. A change moves the open Work queue items too. |
| Customer needs it | The day the customer asked for. Code uses it for rush, priority and the post’s day. The team doesn’t change it. |
| Team due | The team’s own deadline, never shown to the customer. Default = the customer’s day; Reset puts it back. Moves the design job and open Request work. |
| Comments | Team only. Edit or delete your own. @name rings that person’s bell. Replaces the internal note. |
| Sub-tasks | One per item: design job (designer) · post (the salon’s Social, how far it got) · other work (who holds it). Each lists its open steps and who has them. |
| Stuck | In work 30+ min with no post, design job or open item → “Stuck · nobody has it”. ROUTE AGAIN while the customer’s day has not passed. |
| Following | Under the AE’s Work queue: their open requests and who holds each step (Module 8). |

| Check on Send | If it fails |
| --- | --- |
| Type is clear | Ask the customer, or AE. |
| Required facts complete | Asked on screen. |
| Dates valid, relative dates made exact | Confirmed before send. |
| Timing | Under 48h → rush +$15. Under 2h → the real time is shown. |
| Class + price (Module 3 code) | Result and price shown. |
| Duplicate of a recent request | Offer to merge. |
| Don’t post conflict | “Just this once, or remove from list?” |
| Sounds permanent | “Remember this?” (P3). |
| Photos | Result per photo: consent, quality, child, internet photo (Module 5). |
| Promo price vs GoBooking / POS price | Warning. |
| Risky content (health claims, other brands, sensitive) | Social review. |
| Slot taken, salon paused, plan expired, not a social request | Shown and routed. |

| Result | Goes to |
| --- | --- |
| Included | Social queue. |
| Free extra, 1st–2nd in the month | Social. An urgent notice takes the fast lane. |
| Free extra, 3rd+ | AE adds a reason (R11). |
| Add-on | Customer pays once with credit or card (R5, R8), or “AE · by phone”. Then Social. |
| Upgrade | Message + AE lead. |
| Not supported | Message. |
| No rule fits | Manager (R12). |
| Included, no plan post left to give up | Social item 17 “Choose a day” (Module 6). |
| Pause, Take down | Module 10. |
| Name, address, phone · “Never …” | E2 · P3 (Module 2). |
| Booking / POS issue | CRM ticket to that team. |
| Cancel plan, Complaint | AE Work queue. |

| State | Meaning |
| --- | --- |
| New | Just received. |
| Checking | Being read and checked. |
| Waiting customer | Waiting for info, payment or approval. |
| In work | Social is making it. |
| In QC | Being checked (Module 9). |
| Scheduled | Waiting for post time. |
| Done | All items done or cancelled. |
| Side exits | Cancel asked → Cancelled · Declined · Closed (no answer) · Routed. |

| Cancel stage | How · money |
| --- | --- |
| Not started | Customer, 1 tap, no quota used · Credit back 100%, automatically. |
| Work started | Reason + note or call, work paused, AE confirms (T10) · No refund by default. Our fault → refund. Goodwill → Manager. |
| Waiting approval | Don’t post = cancelled, not counted · No refund. |
| Scheduled | Until 24h before the post. After → Support · No refund. |
| Posted | Not a cancel → Take down · Still delivered. |

| Missing info | Customer · AE |
| --- | --- |
| Day 0 | “We need 1 more thing” + a field in the app (T12) · Item “Contact customer · info missing”: call or text. |
| Day 1 (24h) | Reminder push · Reminder. OVERDUE if no contact logged. |
| Day 2 (48h) | “Closes tomorrow if we don’t hear from you” · Alert “closes in 24h”. |
| Day 3 (72h) | Auto-closed, nothing charged, SEND AGAIN prefilled · Told it closed. CRM event Closed. |

| Case | Target time |
| --- | --- |
| Business hours | Mon–Fri 9:00–18:00 Houston time (CT). To confirm. |
| Urgent notice in business hours | Social fast lane. Posted within 4 business hours. |
| Other requests after hours | “Received · our team starts next business day”. |
| Rush under 48h | By the date needed. |
| Normal | By plan. |
| Needs Manager · cancel plan call | 1 business day. |
| Extra unpaid | AE tab after 24h. Auto-closed after 7 days, customer told. |

**A request keeps:**

**Request ID**

**Salon ID**

**CRM Ticket ID**

**Source**

**Created by**

**name, role**

**On behalf of**

**Contact method**

**Original text**

**any language**

**English summary**

**Attachments**

**Asset IDs**

**Items**

**Status**

**Customer label**

**Assignee**

**AE**

**Priority**

**Customer needs it**

**Team due**

**SLA due**

**Comments**

**Version and log**

**An item (1 request → 1 or more items) keeps:**

**Item ID**

**Chip**

**Facts**

**Class + price**

**Module 3**

**Payment ref**

**Post IDs**

**Status**

**Cancel info**

**stage, reason, refund**

Every chip also has an “Anything else?” note and Add photos. Cancel plan is not a chip: it is in My plan (T6).

Customer labels: Action needed · In progress · Checking · Upgrade · Not available · Posted · Cancelled. A request shows the label of its worst open item.

### 4. What the AI does

AI reads and hints. Code sets the class, the price and where it goes. Nothing is guessed: what is missing is asked. Chips cost no AI; AI runs once per Send.

| Mã / mục | Nội dung |
| --- | --- |
| AI-01 | The customer or AE sends a request (read_request v1) |
| Reads | What was said (any language) · the chip if one was picked · each chip’s fields · the salon’s name · city · package · hours and menu · today in salon time |
| Gives back | An English summary and up to 5 items: chip · only the facts given · exact dates (YYYY-MM-DD) with the words they came from · one question when unsure. A holiday closure counts as Holiday hours · not Closed |
| Then | Code keeps only the chip’s fields and valid choices, then sets class and price (Module 3). Missing facts are asked on screen. Unsure or “Send as is” → AE item “Check AI read”. |

| Mã / mục | Nội dung |
| --- | --- |
| AI-02 | On Send, after the read (check hints) |
| Reads | The items, recent requests, the Don’t post list, the menu and GoBooking / POS prices. |
| Gives back | Hints: duplicate, Don’t post conflict, sounds permanent, promo price differs, risky content. |
| Then | The customer answers on the same screen. Risky → Social review. Not built yet. |

| Mã / mục | Nội dung |
| --- | --- |
| AI-03 | Photos are attached (tag_asset, Module 5) |
| Reads | Each photo. |
| Gives back | Consent, quality, child, internet or other salon photo. |
| Then | A result per photo with a tip (Module 5). Internet photos are reference only. |

| Mã / mục | Nội dung |
| --- | --- |
| AI-04 | An urgent notice is sent after hours |
| Reads | The template post with date, hours and reopen day. |
| Gives back | Pass or fail on dates, hours, spelling, reopen after closed. |
| Then | Passed → the customer previews and taps POST NOW. Failed → not posted, URGENT item. Not built yet. |

### 5. Business rules

**Intake**

| Mã / mục | Nội dung |
| --- | --- |
| BR-01 | App, AE form, CRM and chat use one pipeline and one request object. |
| BR-02 | Source, “on behalf of” and contact method are always logged. |
| BR-03 | Chip fields are checked by code only, with no AI cost. |
| BR-04 | Work Social starts itself (replace a photo, a fix) is a Work queue task (Module 8), not a request. |
| BR-05 | Many asks in one message → separate items, each routed alone. The customer sees one card. |

**The check before sending**

| Mã / mục | Nội dung |
| --- | --- |
| BR-06 | Runs once on Send and takes a few seconds. The customer answers on the same screen, no second round trip. |
| BR-07 | A missing required fact blocks sending. Nothing is guessed. |
| BR-08 | Customer taps “Send as is” → AE item “Check AI read” (Module 3 R3). |
| BR-09 | The AE form cannot Submit with a ✕. Save draft is allowed. |
| BR-10 | AE form: “AI isn’t sure” has GOT IT (the AE read it, fixed the facts or asked). The line turns checked and is logged. |
| BR-11 | Rush under 48h: on the AE form RUSH FEE $15 is a switch, on by default. Off → why: Customer doesn’t need it fast (no fee, normal day) or Our delay (no fee, still on time, reason required). Code still sets the price. |

**Routing**

| Mã / mục | Nội dung |
| --- | --- |
| BR-12 | Social only gets items with complete facts, a class and payment done. |
| BR-13 | A request post is always approved by a person. QC Passed still goes to Social as item 18, even with auto-approve on (Module 9). |
| BR-14 | Choose a day: Replace this post · or Add as free extra (with a reason). Social · Designer · Manager · Admin or the salon’s AE or backup AE can choose |
| BR-15 | Clean requests never create AE tasks. |

**A request is a ticket**

| Mã / mục | Nội dung |
| --- | --- |
| BR-16 | The request is the parent ticket; each item is a sub-task. One AE (the Assignee) follows it until done. |
| BR-17 | Two dates: Customer needs it (the customer’s day) and Team due (the team’s deadline). Changing Team due never moves a post’s day or the wait on the customer. |
| BR-18 | A stuck item is worked out when the page is read (no sweep job). Route again only while the customer’s day has not passed; after that only Cancel. |
| BR-19 | The Requests list opens on My salons · open for an AE or Social. All is one tap away. Manager and Admin see All. |

**Facts and versions**

| Mã / mục | Nội dung |
| --- | --- |
| BR-20 | Facts only change by a new version (who, when, source, before → after). |
| BR-21 | Code recalculates class and price whenever facts change, with a visible “Why this result?”. |

**Urgent notice after hours**

| Mã / mục | Nội dung |
| --- | --- |
| BR-22 | Only Closed / Hours change and Holiday hours. Never a promo or poster. |
| BR-23 | Code builds it from a fixed template: logo, brand frame, set wording. No customer photos, no free text on the image. |
| BR-24 | AI checks dates, hours, spelling and the reopen day. |
| BR-25 | Passed → preview (T11) → POST NOW on all plan channels. The customer is the final approver (logged). |
| BR-26 | Social double-checks the next business day. Wrong → fixed free, customer told. |
| BR-27 | Failed → not posted, no time promised. URGENT item for AE + Social, top of the list when the day starts. |
| BR-28 | Max 2 auto notices per salon per day. Each counts as a Free extra. |

**Cancel**

| Mã / mục | Nội dung |
| --- | --- |
| BR-29 | A request is cancelled by its stage (cancel table). Refunds go back to credit and are logged. |
| BR-30 | Cancel my plan (T6): reason + note or call. AE always calls within 1 business day. Pause is offered. |
| BR-31 | On plan cancel: Hold all, assets hidden as the terms say (Module 5). Refund or credit follows the finance policy (open). |

**CRM sync**

| Mã / mục | Nội dung |
| --- | --- |
| BR-32 | Every request has a CRM ticket. A CRM ticket keeps its ID on the request; app or AE requests create a ticket. |
| BR-33 | Only meaningful events sync: created · items split · waiting customer · paid · work started · waiting approval · scheduled · posted · cancel asked · cancelled (refund) · closed · needs Manager · cancel plan asked |
| BR-34 | Each event carries Salon ID, Request ID, CRM Ticket ID, Item ID, status, time, actor and summary. |

**Who can do what**

| Mã / mục | Nội dung |
| --- | --- |
| BR-35 | Owner: send, pay, approve, cancel, cancel plan. Staff: send; paid extras wait for the owner’s OK; name logged. |
| BR-36 | AE: create on behalf, edit facts (versioned), confirm cancel, refund to credit (our fault), log calls. |
| BR-37 | Social: view · internal notes · work status. Cannot change class or price. Requests is not in Social’s sidebar: Social opens the request from the post it is making (Q2 › From request) · view only |
| BR-38 | Manager: everything, plus goodwill refunds and overrides. |

**Notifications**

| Mã / mục | Nội dung |
| --- | --- |
| BR-39 | Customer push only: Received, Action needed (answer, pay, approve), Posted, Cancelled. No internal steps. |
| BR-40 | AE: only exceptions (4 Module 3 tabs) and T10 follow-ups. |
| BR-41 | Social: new work in the Work queue; urgent notices as urgent. Manager: Needs Manager, goodwill refund. |
| BR-42 | A request is updated → bell for the Assignee (AE) and the salon’s Social, not for the person who changed it. @mention in a comment → that person’s bell. |

**What the customer sees**

| Mã / mục | Nội dung |
| --- | --- |
| BR-43 | Plain labels only, never internal class names. |
| BR-44 | The app says “Support”, never “AE”. |
| BR-45 | No race, ethnicity or skin tone is asked, read or stored. |

### 6. Screens

| Screen | Who · what for |
| --- | --- |
| R7 | Customer · My requests (from Module 3): each request as one card with its label. |
| T1 | Customer · Send a request: 13 chips, required fields, note, Add photos, CHECK & SEND. |
| T2 | Customer · Check before sending: “We understood …” · exact date · missing fact · price vs menu · result and price · SEND REQUEST or “Send as is · Support will check” |
| T3 | Customer · Request sent: number and next steps (Sent → We make it → You approve → Posted). |
| T4 | Customer · Request detail: items with their own label, timeline, what you sent, Talk to Support, Cancel request (T5 sheet, by stage). |
| T12 | Customer · Needs info: “We need 1 more thing” field, closing date, closed state with SEND AGAIN. |
| T11 | Customer · Urgent notice after hours: template preview, channels, POST NOW / Edit. Failed state: the team will check, no time. |
| T6 | Customer · Cancel my plan: plan, paid through, credit, reason chips, “Need a break? Pause posting”, SEND TO SUPPORT or Call. |
| T9 | AE · Requests look up: opens on My salons · open (All one tap away) · filters (status, type, source, result, salon, date) · Urgent / High next to the ID · table · + New request. No counts in the menu |
| T8 | AE · Social · Request detail: original + English summary · items (facts, result, status) · log · “Why this result?”. Details: Assignee · Priority · Team due · Customer needs it. Sub-tasks · Comments (@mention) · Needs you (Check AI read, Stuck → Route again) · Log call / Cancel |
| T7 | AE · New request on behalf: salon · on behalf · contact method · chips · live AI check (✓ / ! / ✕, Got it) · result + price · Rush fee switch · “customer agreed by phone” · SUBMIT off while ✕ · Save draft |
| T10 | AE · Work queue follow-ups: Contact customer (day x of 3), Cancel request (work started), Cancel plan, Complaint, CRM sync failed, Many requests, After-hours notice failed (URGENT). |

### 7. Exceptions

|  | When | Then |
| --- | --- | --- |
| EC-01 | Photo with no text | → Ask “What is this for?” with chips. |
| EC-02 | Many asks in one message | → Split into items. One card. |
| EC-03 | Same request twice in 24h | → Merged. Log kept. |
| EC-04 | Sent to AE by Messenger, SMS or email | → AE logs it in T7 or CRM. Source kept. |
| EC-05 | Staff sends | → Name logged. A paid extra waits for the owner’s OK. |
| EC-06 | Typos, slang, mixed language | → AI reads it. Unsure → “Check AI read”. |
| EC-07 | Not social (booking, POS) | → CRM ticket to that team. |
| EC-08 | “Like last month” | → Past posts shown to pick. None → AE. |
| EC-09 | Relative date | → Made exact, confirmed before send. |
| EC-10 | Date in the past or invalid | → Blocked. Asked again. |
| EC-11 | AI read it wrong | → Customer edits before In work. After → Support. |
| EC-12 | Promo price differs from POS price | → Warning. QC checks it. |
| EC-13 | Conflicts with Don’t post | → “Just this once, or remove from list?” |
| EC-14 | Sounds permanent | → “Remember this?” (P3). |
| EC-15 | Risky content | → Social review. May be declined. |
| EC-16 | Another brand’s logo or art | → Not used by default. |
| EC-17 | Quota used up | → Next month, pay extra, or upgrade. |
| EC-18 | Needed in under 48h | → +$15 rush (a switch on the AE form). Off: customer doesn’t need it fast, or our delay (with a reason). |
| EC-19 | Item in work with nobody on it | → “Stuck · nobody has it” on the request; first in the AE’s Following. Route again, or Cancel once the day has passed. |
| EC-20 | Enough credit | → Pay in 1 tap. |
| EC-21 | Not enough credit | → Goes to R8. |
| EC-22 | Extra unpaid over 24h | → AE tab. |
| EC-23 | Extra unpaid 7 days | → Auto-closed. Customer told. |
| EC-24 | Card declined | → R10 and an AE task. |
| EC-25 | 3rd+ Free extra in the month | → AE adds a reason (R11). |
| EC-26 | Only a higher package has it | → Upgrade lead. |
| EC-27 | No rule fits | → Manager (R12). |
| EC-28 | Customer asks for a discount or free work | → Manager. |
| EC-29 | Plan expired | → Received and held. AE task. |
| EC-30 | Salon paused | → Received. Posts after resume. Notices still post. |
| EC-31 | Today’s slot already used | → Urgent goes first. The plan post moves. |
| EC-32 | Needed in under 2h | → Real time shown. Support. |
| EC-33 | Exact time asked | → Kept if the slot is free. |
| EC-34 | Change under 24h before the post | → Support (Module 9). |
| EC-35 | After the 1h lock | → Next slot or Support. |
| EC-36 | Edit during work | → New version. Re-priced if the class changes. |
| EC-37 | Poster not approved in 48h | → Manager (Module 9). |
| EC-38 | Poster revisions | → 2 free. 3rd+ → AE. |
| EC-39 | Customer declines the extra | → No rush, or closed. |
| EC-40 | Customer cancels a request | → By stage (cancel table). |
| EC-41 | Customer cancels the plan | → T6, then an AE call. |
| EC-42 | Complaint | → Always AE. |
| EC-43 | No consent | → Consent first (E4). |
| EC-44 | Blurry, child, not their work | → Module 5 result + tip. |
| EC-45 | Internet or other salon’s photo | → Reference only. |
| EC-46 | PDF menu, Canva or Drive link | → Accepted. Private link → ask for access. |
| EC-47 | Video too long or wrong format | → Converted by itself. Social trims. |
| EC-48 | CRM ticket duplicates an app request | → Matched and merged. |
| EC-49 | CRM ticket without Salon ID | → No request made. AE sets the salon. |
| EC-50 | CRM down | → Queued and retried. |
| EC-51 | AE closes the CRM ticket early | → Warning. |
| EC-52 | Multi-location | → Pick a location or all. Each one counted. |
| EC-53 | Salon sold | → Module 2 rule (M2-10). |
| EC-54 | 20+ requests in a day | → Sure duplicates merged. AE reviews. |
| EC-55 | Just a question | → Auto answer + link to Upcoming. |
| EC-56 | Info missing, no answer | → Asked in app, AE contacts directly. Alerts day 0–2 to both. Auto-closed day 3. Send again prefilled. |
| EC-57 | Urgent notice after hours or at the weekend | → No one on call. Template + AI check → the customer posts it now. |
| EC-58 | After-hours notice fails the AI check | → Waits for the team. No time promised. AE + Social check it first thing. |
| EC-59 | Error found in an auto-posted notice | → Social fixes it free. Customer told. |
| EC-60 | Other chips after hours | → Received. The team starts next business day. |

### 8. Acceptance criteria

| Mã / mục | Nội dung |
| --- | --- |
| AC-01 | Customer app, AE form, CRM and chat use one pipeline and one request object. |
| AC-02 | Chip fields are code only. AI runs once per Send for the check. |
| AC-03 | Missing or unclear facts are asked before submit (customer on screen, AE on the form). Nothing is guessed. |
| AC-04 | Social only gets requests with complete facts, a class and payment done (if any). |
| AC-05 | Class and price always come from Module 3 code with a visible trace. |
| AC-06 | One message with several asks becomes separate items. Duplicates are merged with a log. |
| AC-07 | Customers see plain labels only, never class names. The app says “Support”, never “AE”. |
| AC-08 | Cancel follows the stage table. Refunds go back to credit and are logged. |
| AC-09 | Cancel plan always goes to an AE call. Pause is offered. |
| AC-10 | AE is told only about exceptions and follow-ups. Clean requests never create AE tasks. |
| AC-11 | Every request has a CRM ticket. Only meaningful events sync. |
| AC-12 | All changes are versioned with actor, time, source, before → after. |
| AC-13 | No race, ethnicity or skin tone is asked, read or stored. |
| AC-14 | Every request has one Assignee (AE), a Priority set by code first, and a Team due apart from the customer’s day. |
| AC-15 | Each item shows as a sub-task with who has it. A stuck item shows Route again. |
| AC-16 | Request updates reach the Assignee and the salon’s Social. Comments are team only. |
