# Module 3 — Package / Service Rules

- Mục: SECTION 5 · V2.35 · Phiên bản mục: DETAILED V1.6
- Nguồn: https://ai-social.iriscs.xyz/docs?doc=s05

### 1. Goal

What each package (Starter, Growth, Ultra) includes each month, what is free and what costs extra. The system works it out, so nobody has to remember, and the customer always knows the price before saying yes.

### 2. Roles

| Role | Does |
| --- | --- |
| Code | Quotas, counts, request class, price, credit ledger, publish gate, logs. |
| AI | Reads a messy request into facts (type, date needed, offer, rush) and says if it is sure. Never sets the class or price. |
| Customer | Sees My plan. Says yes or no to an extra. Pays with credit or card once. Adds credit. |
| AE | Only exceptions: fixes facts the AI wasn’t sure of · gives the reason for a 3rd+ free extra · calls about unpaid extras and upgrade leads · adds credit with the customer’s OK · gifts up to 2 posts a month |
| Social | Reads quotas in the plan, Create and QC. Never sets a class or price. |
| Manager | Needs Manager, free extras that aren’t force majeure, pauses over 14 days, package changes (until CRM sends them), gifts with no cap, gifting credit. |
| Admin | Edits the package config with the Manager. Can change packages and gift posts. |

### 3. Data and states

| Package | What it gets each month |
| --- | --- |
| Starter $49 | GBP · FB · IG · Web. 8 unique posts = 32 publications. No package video (a customer-edited video is OK). No AI photo edits. Custom logo add-on $150. Basic reporting |
| Growth $199 | Same 4 channels. 12 unique posts = 48 publications + 8 video publications (4 videos × FB/IG) = 56. 20 AI photo edits. Custom logo add-on $150. Advanced reporting. |
| Ultra $399 | + YouTube Shorts and TikTok for video. 12 unique posts = 48 publications + 32 video publications (8 videos × 4 channels) = 80. 30 AI photo edits. 1 custom logo included. Full reporting. |

| Add-on | Price |
| --- | --- |
| Rush (<48h) | +$15 on top of the class. Free when the delay is ours. |
| Extra photo edit | $30 (unit not final). |
| Extra video | $30 normal · $50 hybrid. |
| Custom logo | $150 for Starter and Growth. Ultra: 1 included per account. |
| Setup | $499. Free with 12 months prepaid. |

| Class (first match wins) | When · what the customer sees |
| --- | --- |
| 1 Not supported | A service we don’t offer (ads, DM replies…). “We don’t offer this yet”. |
| 2 Included | In the package and quota left. “Included in your plan”. |
| 3 Free extra | An unforeseen information notice or a fix to a posted post. Free, not counted. Shown as “Included”. |
| 4 Add-on | Has a price in config. Paid from credit (or card once) after the customer says yes. |
| 5 Upgrade | Only in a higher package. “Available on [package] · Ask Support”. Lead to AE. |
| 6 Needs Manager | No rule fits. “We’re checking this for you · Support will reply within 1 business day”. |

| Limit | Value |
| --- | --- |
| Posts a day | Max 1 per channel. Urgent notices and an approved frozen-post re-place: max 2. |
| Free extra | No hard cap. From the 3rd in a month, the AE records a reason. |
| Don’t post replacements | Up to 2 free a month. Over 2: not made up. |
| Gifted posts | AE: up to 2 a month per salon (all givers counted, removed ones not). Manager / Admin: no cap. |
| Pause | Up to 14 days without a Manager. |
| Renewal reminders | 30 and 7 days before the term ends. |
| Credit | Packs $50 / $100 / $150. Alert under $30. Auto top-up $50 (opt-in, off). Auto-use up to $15 (opt-in). Never expires. |

| Record | What it keeps |
| --- | --- |
| PackageConfig | Per package: price, channels, posts, publications, videos, edit cap, review/inspiration post, logo, reporting, max posts a day. Version + effective from. |
| SalonEntitlement | Snapshot per salon per month: package, add-ons, config version, quotas, catch-up items. |
| UsageLedger | Append-only: date, post, type, channel, how it counted (unique / publication / edit / free extra / gift / early start / 0), reason. |
| CreditLedger | Append-only: date, item or post, amount (+/−), balance, method (credit / card once / top-up), who. |
| PackageChange | From → to, up or down, date, month it applies, status (applied / scheduled / cancelled), posts added, posts with no free day, reason, who. |
| GiftedPost | Salon, plan slot, month, given by + role, reason. Removed: when, by whom, why. |

Reads: CRM (salon, package, add-ons, join date, official start, paid term + end, bonus months, setup free), billing (credit, card, top-ups), config, usage from Module 9 and Module 10, pause days (Module 10), setup status (Module 1, Module 2), request facts (Module 4).

Gives: quotas → Module 6 · entitlements → Module 5, Module 7, Module 9 · class and price → Module 4 and AE · publish gate → Module 10 · upgrade leads and usage → CRM and reports.

### 4. What the AI does

Clear rules belong in code. The AI only reads a request into facts and says what it is not sure about. Class, price, quota, days and pro-rated numbers always come from code.

| Mã / mục | Nội dung |
| --- | --- |
| AI-01 | A request comes in (read_request v1, Module 4) |
| Reads | What the customer said (any language), salon package, hours, menu, today’s date, the chips and their fields. |
| Gives back | One item per ask (max 5) with facts, exact dates, the words a date came from, a short English summary, and a question when unsure. |
| Then | Sure → code sets class and price and routes it, no AE step. Not sure → AE tab Check AI read (R3); the AE fixes facts and code works it out again. |

### 5. Business rules

**Config**

| Mã / mục | Nội dung |
| --- | --- |
| BR-01 | Package rules live only in versioned config. No hard-coded numbers in screens. |
| BR-02 | A config change is a new version from next month. The running month keeps its snapshot. |
| BR-03 | Only Admin and Manager edit config (R1). |

**Dates and term**

| Mã / mục | Nội dung |
| --- | --- |
| BR-04 | Join (paid) date and official start date come from CRM. The start is usually the 1st. |
| BR-05 | Current practice: joined on or before the 15th → 1st of next month. After the 15th → 1st of the month after next (to confirm with Sales/Billing). |
| BR-06 | A cycle is a calendar month, from the official start. |
| BR-07 | Paid term is at least 3 months. 12 months prepaid = free setup + bonus months, each with a normal quota. |
| BR-08 | Reminders 30 and 7 days before the term ends, to the customer and AE. |
| BR-09 | Term ended, not renewed → Hold all (Module 10 pause, reason Renewal) + AE task. Resumes on renewal. |

**Early start**

| Mã / mục | Nội dung |
| --- | --- |
| BR-10 | Setup ready (channels, logo + cover, info confirmed) before the official start → the plan may start early. |
| BR-11 | Image posts only, no video, at the weekly pace (monthly posts ÷ 4) for the weeks left. Not counted in quota. |
| BR-12 | Customer photos are edited into these posts. Extra photos are saved: “We’ll use the rest from [start date]”. |
| BR-13 | Urgent or closure posts during setup = Free extra. |

**Counting**

| Mã / mục | Nội dung |
| --- | --- |
| BR-14 | A unique post counts once when published on at least 1 channel. Each channel published = 1 publication. |
| BR-15 | Scheduled, held, failed or cancelled = not delivered. |
| BR-16 | Promo, poster, customer photo and customer-edited video are unique posts in quota. |
| BR-17 | Removed after posting at the customer’s request = still delivered. A repost caused by our error is not counted again. |
| BR-18 | AI photo edits count toward the cap. Auto crop and resize for platforms are free. |
| BR-19 | Free extras and early-start posts are logged but not counted. |
| BR-20 | The usage ledger is append-only. A correction is a new line, never an edit. |

**Catch-up**

| Mã / mục | Nội dung |
| --- | --- |
| BR-21 | A delayed post (failure, pause up to 14 days) goes to the next open slot in the same month, keeping max 1 a day per channel. |
| BR-22 | No slot left → first days of next month, counted to the old month. |
| BR-23 | Customer Don’t post on a plan post with a reason → up to 2 free replacements a month (Module 6). Over 2 → not made up. |
| BR-24 | An Included request cancelled after it entered the plan → quota back; catch-up adds 1 plan post. |
| BR-25 | Pause over 14 days → the Manager decides. |

**Request class**

| Mã / mục | Nội dung |
| --- | --- |
| BR-26 | Classes are checked in order; the first match wins. |
| BR-27 | Free extra = emergency closure, urgent hour change, reopening after an incident, or a fix to a posted post (typo, wrong hours or price). |
| BR-28 | Not free extra: promo, discount or event posters, known holiday hours, hiring or regular notices. These use quota. |
| BR-29 | Holiday hours sent late (<48h) = Free extra, but they count toward the “more than 2” check. |
| BR-30 | A fix caused by the customer’s wrong info is free. Repeated → AE review. |
| BR-31 | 3rd+ free extra in a month → the AE records a reason. Force majeure = still free. Otherwise → Add-on or Needs Manager. Same for every package. |
| BR-32 | Rush (<48h) adds $15 on top of the class, unless the delay is ours. |
| BR-33 | The customer never sees class names. |

**Routing**

| Mã / mục | Nội dung |
| --- | --- |
| BR-34 | AI sure → code routes it · no AE step: Included → Social · Free extra (1st–2nd in month) → Social · Add-on → the customer pays in the app (R5) · Upgrade → “Available on [package]” + AE lead · Not supported → message · no rule fits → Manager (R12) |
| BR-35 | AI not sure → AE tab Check AI read. The AE fixes facts only, then CONFIRM (one or many). Code works out class and price again. |
| BR-36 | The AE sees only 4 tabs: Check AI read · Free extra reason · Extra unpaid over 24h · Upgrade leads. |
| BR-37 | Nothing is charged from R3. |
| BR-38 | Rollout option: the AE confirms every request at first, then auto-routing is turned on once the AI is proven (to confirm). |

**Credit and payment**

| Mã / mục | Nội dung |
| --- | --- |
| BR-39 | Customers prepay 3–12 months, so an extra is paid when used, never added to a later bill. |
| BR-40 | No charge without the customer’s yes in the app (R5) or “AE · by phone”, logged. |
| BR-41 | Credit first: 1 tap shows the balance before → after. Optional: “Use credit automatically for extras up to $15”. |
| BR-42 | Not enough credit → Add credit, Pay with card once, or No rush. Nothing starts until paid. |
| BR-43 | Under $30 → alert to the customer and AE. Auto top-up ($50 when under $30) is opt-in, off by default. |
| BR-44 | Credit never expires. Refund of unused credit on leaving follows policy (finance/legal check by state). |
| BR-45 | Sales may bundle a credit pack with the annual deal. |
| BR-46 | The AE may add credit for the customer with their OK logged. Gifting credit needs a Manager. |
| BR-47 | Money moves only in billing. This module reads the balance and writes a credit ledger line. |

**Package change**

| Mã / mục | Nội dung |
| --- | --- |
| BR-48 | Until CRM sends package changes, a Manager or Admin changes it on R2 with a reason. Logged. Nothing is charged here. |
| BR-49 | Upgrade: now. This month gets round(difference × days left ÷ days in month) more posts, today counted. E.g. Starter → Growth on Nov 16: 4 × 15/30 = 2. |
| BR-50 | Upgrade: months already planned get the full difference. Months not planned are built on the new package. Price difference goes through billing. |
| BR-51 | Growth → Ultra adds no image posts (both 12). Ultra adds video. |
| BR-52 | Added posts go on open days with no post · from today + 2 · spread over the month · using the types the month is shortest of · at peak time |
| BR-53 | No free day left → shown as “no free day”, not moved to next month (for now). |
| BR-54 | Downgrade: from the month after the paid term ends (no term end → next month). |
| BR-55 | Choosing the current package while a downgrade waits cancels it. |

**Gifted posts**

| Mã / mục | Nội dung |
| --- | --- |
| BR-56 | The salon’s AE (own or backup), a Manager or an Admin can gift 1–2 posts in a month that has a plan, with a reason. Who gave it is logged. |
| BR-57 | A gift is not a Free extra and does not count in quota or the type mix. It is made, checked and posted like a plan post. |
| BR-58 | Days: code picks free days (same rules as an upgrade), or the giver picks an open day from today + 2. Type: the giver’s, or the one the month is shortest of. |
| BR-59 | Gifted posts keep their days when the plan is rebuilt. |
| BR-60 | The salon’s AE, a Manager or an Admin can remove a gift after a confirm, until it starts posting. |
| BR-61 | On remove: a made post is dropped · its photo is free again · its Work queue items close · the day is free. The gift stays listed as removed. An AE gets the gift back |
| BR-62 | Selling extra posts comes later. |

**CRM sync**

| Mã / mục | Nội dung |
| --- | --- |
| BR-63 | Reads: package, add-ons, join date, official start, paid term + end, bonus months, credit balance. |
| BR-64 | Sends: extra paid, credit added, low balance, renewal due, upgrade lead, Needs Manager decision, monthly usage. Real events only. |

### 6. Screens

| Screen | Who · what for |
| --- | --- |
| R0a | Customer · Home banners: credit low (Add ›), plan renews (Details ›). |
| R4 | Customer · My plan: package, paid through, this month’s progress, credit, upgrade hint, NEED MORE? SEND A REQUEST. |
| R7 | Customer · Requests: a plain result per request (Action needed, In progress, Upgrade, Checking, Not available). |
| R5 | Customer · Extra · pay with credit: included vs extra, credit before → after, no-rush option. |
| R8 | Customer · Not enough credit: Add credit, Pay with card once, No rush. |
| R6 | Customer · Add credit: packs, card on file, auto top-up (off). |
| R9 | Customer · Payment done: receipt. |
| R10 | Customer · Payment failed: nothing charged, Try another card or No rush. Support told. |
| R0b | Customer · Home · plan ended: posting paused, N posts on hold, RENEW WITH SUPPORT. |
| R3 | AE · Work queue › Requests: 4 exception tabs, CONFIRM / FIX, bulk confirm, “Why this result?”. |
| R11 | AE · Free extra reason: MARK FREE EXTRA, CHARGE AS ADD-ON, or SEND TO MANAGER. |
| R2 | AE · Social · Manager · Plan & usage tab in the salon profile: dates, usage bars, ledgers, credit, Needs action, CHANGE, KEEP, GIFT A POST. |
| R12 | Manager · Needs Manager: FREE (reason), CHARGE (config price) or DECLINE, with the customer message. |
| R1 | Admin · Manager · Package config: matrix, add-ons, timing and limits, credit, versions. |

### 7. Exceptions

|  | When | Then |
| --- | --- | --- |
| EC-01 | Request with quota left | → Included. Counted when published. |
| EC-02 | Quota used, same type asked | → Next month or upgrade. Upgrade lead to AE. |
| EC-03 | Starter asks for a video | → Extra video $30 (credit) or Growth. Add-on + lead. |
| EC-04 | Needed in under 48h | → Rush +$15 from credit. No fee if the delay is ours. |
| EC-05 | Emergency closure or urgent hours | → Free extra, not counted. |
| EC-06 | 3rd free extra in a month | → AE records a reason. Force majeure = free. Else Add-on or Needs Manager. |
| EC-07 | Known holiday hours | → In the plan, counted in quota. |
| EC-08 | Holiday hours sent late (<48h) | → Free extra. Counts toward the “more than 2” check. |
| EC-09 | Fix to a posted post | → Free. Repeated wrong info from the customer → AE review. |
| EC-10 | Starter sends its own edited video | → Included. 1 unique post. |
| EC-11 | Post fails or is held | → Catch-up: next open slot in the same month. |
| EC-12 | No slot left before month end | → First days of next month, counted to the old month. |
| EC-13 | Posted on 3 of 4 channels | → 1 unique, 3 publications. The 4th is retried. |
| EC-14 | Customer removes a posted post | → Still delivered. A repost from our error is not counted. |
| EC-15 | Upgrade mid-term | → New plan now. Quota pro-rated. Price difference via billing. |
| EC-16 | Downgrade | → At renewal. |
| EC-17 | Term ends soon | → Reminders 30 + 7 days. AE task. |
| EC-18 | Term ended, not renewed | → Hold all + AE task. Resumes on renewal. |
| EC-19 | Extra, enough credit | → 1-tap confirm (or auto up to $15). Deducted and logged. |
| EC-20 | Extra, not enough credit | → Add credit, card once, or no rush. Nothing starts until paid. |
| EC-21 | Credit under $30 | → Alert to customer and AE. Auto top-up if on. |
| EC-22 | Card declined | → Extra not started. “Payment didn’t go through”. AE task. |
| EC-23 | Customer leaves with credit | → Refund per policy (finance/legal). |
| EC-24 | AE adds credit for the customer | → Allowed with the customer’s OK logged. Gifting credit → Manager. |
| EC-25 | Pause up to 14 days / over 14 | → Caught up / Manager decides. |
| EC-26 | Config changed | → New version, from next month. |
| EC-27 | Joins after the 15th | → CRM start = 1st of the month after next. |
| EC-28 | Setup ready before the start | → Early start: images only, weekly pace, not counted. |
| EC-29 | Many customer photos before the start | → A few go into early posts. The rest are saved. |
| EC-30 | Bonus months (annual deal) | → Quota as a normal month. |
| EC-31 | Custom logo | → Starter/Growth $150 (credit or card). Ultra included (1 per account). |
| EC-32 | AI unsure of request facts | → AE confirms the facts. Code then classifies. |
| EC-33 | Customer declines an extra | → Goes on without rush (Included), or is closed. |
| EC-34 | Frozen post re-placed next day as a 2nd post | → Allowed when approved. Max 2 a day per channel. Logged. |
| EC-35 | Customer Don’t post with a reason | → 1st–2nd in a month replaced, quota kept. 3rd → not made up. |
| EC-36 | Included request cancelled after entering the plan | → Quota back. Catch-up adds 1 plan post. |
| EC-37 | Upgrade with no free day left this month | → Added posts shown as “no free day”. Not moved (for now). |
| EC-38 | Downgrade waiting, customer stays | → Manager picks the current package again → downgrade cancelled, logged. |
| EC-39 | AE gifts a 3rd post in a month | → Refused. A Manager or Admin can (no cap). |
| EC-40 | Plan rebuilt after a gift | → Gifted posts keep their days. The plan fills around them. |
| EC-41 | Gift removed after its post was made | → Post dropped, photo free again, items closed. Posting or posted → can’t remove. |

### 8. Acceptance criteria

| Mã / mục | Nội dung |
| --- | --- |
| AC-01 | Package rules live only in versioned config. No hard-coded numbers in screens. |
| AC-02 | Official start and join dates come from CRM. Cycles are calendar months. |
| AC-03 | Every request gets its class from code with a visible step trace. AI output is facts only. |
| AC-04 | Usage is counted from the append-only ledger. Only Published counts. Early-start and Free extra posts are logged, not counted. |
| AC-05 | Unique posts and per-channel publications are tracked apart. |
| AC-06 | Delayed posts are caught up in the same month within max 1 post a day per channel (exceptions: urgent notices and an approved frozen-post re-place, max 2 a day). |
| AC-07 | No extra is charged without a logged yes from the customer or “AE · by phone”. Extras are paid from credit or card once, never on a later bill. |
| AC-08 | Config changes apply from next month. The running month keeps its snapshot. |
| AC-09 | The customer sees plan progress in plain words, never class names. |
| AC-10 | Posts past an ended term or over the entitlement are blocked at the publish gate (Module 10). |
| AC-11 | CRM gets only real events (extra confirmed, upgrade lead, Needs Manager decision, monthly usage). |
| AC-12 | Credit balance and every credit move are shown to the customer (R4) and kept in an append-only credit ledger. Under $30 alerts the customer and AE. |
| AC-13 | Free extra is only for unforeseen information notices and fixes. Promos and known holiday hours always use quota. |
| AC-14 | Package changes and gifted posts are made only by the roles above, each with a reason, logged. Quota, days and pro-rated numbers come from code, never AI. Gifted posts never use quota. |
