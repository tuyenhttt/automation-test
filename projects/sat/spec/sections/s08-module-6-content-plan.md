# Module 6 — Content Plan

- Mục: SECTION 8 · V2.35 · Phiên bản mục: DETAILED V1.11
- Nguồn: https://ai-social.iriscs.xyz/docs?doc=s08

### 1. Goal

Each salon’s posting calendar for the month. The system picks the days and the kind of post, and moves things when something urgent comes in. The team only steps in when a person has to decide.

### 2. Roles

| Role | Does |
| --- | --- |
| Code | Skeleton, slots, priority, auto-moves (more than 24h ahead), freeze (24h or less), catch-up, counts, photo lock, schedule, logs. |
| AI | Content per type · captions · local words · photo match inside the allowed pool · AI QC · text fixes from the profile · options for frozen posts. Never quota · price or date rules. Never publishes a moved post without a person |
| Customer | Sees Upcoming and My plan. Plan post: Post it (default) · Don’t post (reason) · Change date. Request post: Change something (Module 4). Staff: view only · changes wait for the owner |
| Social | Adjusts the skeleton (day 20–24) · reviews Check / Must fix one by one (Module 9) · approves frozen-post options · swaps photos · replaces Don’t post posts · edits captions (versioned) |
| AE | Approves frozen-post options like Social, moves on behalf (logged), logs calls, follows up with the customer. |
| Manager | Frozen post not decided in 1 business day, pause over 14 days, overrides. |
| Admin | Turns Auto make on or off per vertical and picks the make day. |

### 3. Data and states

| When | What |
| --- | --- |
| Day 20 (month before) | Code builds next month’s skeleton: slots, dates, types, format. |
| Day 20–24 | Social adjusts: move a day, swap a type. |
| Day 25 | The skeleton locks by itself. Later moves are logged. |
| Make day (25–28) | Auto make: AI + code make all of next month’s posts (caption, photo, render). |
| Every Monday | Catch-up: days not made yet, and No photo days tried again. |
| Rolling | AI QC. Passed → auto-approved. Check / Must fix → Social (Module 9). |
| Post time | The scheduler posts on all plan channels (Module 10) and counts it. |

| Source (priority) | Quota · on the same day |
| --- | --- |
| 1 Urgent notice (Closed / Hours), also after hours | No quota (Free extra) · Never moves. The plan post gives way. |
| 2 Paid extra / add-on | No quota · Added. The plan post moves. |
| 3 Included request (clean from Module 4) | Uses quota · Replaces the nearest flexible plan post, one not made yet first. |
| 4 Plan · fixed date (US / state holiday) | Uses quota · Moves ±1 day only if needed. |
| 5 Plan · flexible | Uses quota · Moves first, to the next free day. |

| Profile or place | Used for |
| --- | --- |
| Services, main service, Vertical Config | Content types and mix. |
| Capability | Only styles the salon can do. |
| Style board, Don’t post | Look, colors, what to avoid. |
| Age target | Caption tone. |
| Zipcode / city (CRM address) | City in the caption, local hashtags, season by region, US + state holidays. Local events in phase 2. |
| Timezone | “Today / this weekend” wording, holiday dates. |
| Zipcode + vertical + age target | Peak post time. |

| Content type | Nails mix |
| --- | --- |
| Real Work | 25% |
| Inspiration (seasonal, local, holiday trend) | 30% |
| Services | 15% |
| Tips | 10% |
| Reviews | 10% |
| Brand / Team | 10% |
| Promotion | Never planned. Only from requests. |

| Don’t post reason | What happens |
| --- | --- |
| Wrong info (price, hours…) | Text fixed. No limit (our side). |
| Don’t like the photo / video | Team picks another from the pool (CLIENT SENT → AI MADE → STOCK). No new AI image. The customer doesn’t pick. Counts. |
| Not right for my salon | Another content type. Counts. |
| Other (note) | Team decides. Counts. |

| State | Meaning |
| --- | --- |
| Planned | A slot in the skeleton. |
| Drafted | Made: photo and caption. |
| In QC | Being checked (Module 9). |
| Scheduled | Waiting for post time. |
| Posting | Being sent. |
| Posted | Live. |
| Side states | Moved · Replaced (by request) · Frozen (decide) · Held (approval, profile change, no photo) · Don’t post (replacing or dropped) · Failed · Paused. |

| Customer label | Shown when |
| --- | --- |
| Coming up | Scheduled. Nothing to do. |
| Moved | The date the customer sees changed. |
| Updating | Frozen or being fixed. No action needed. |
| Needs you | Waiting for the customer’s approval. |
| Not posting | Don’t post, or dropped. |
| Posted | Live. |

**A plan keeps:**

**Plan ID**

**Salon ID**

**Location ID**

**Month**

**Package**

**Quotas**

**unique images, videos, publications**

**Channels**

**Zipcode**

**City**

**Timezone**

**Style mode**

**default-light / approved**

**Status**

**Draft · Locked · Active · Frozen · Closed**

**Counts**

**Catch-up in / out**

**Don’t post replacements used**

**x of 2**

**Version**

**Log**

**A slot keeps:**

**Slot ID**

**Plan ID**

**Date**

**Time**

**salon timezone**

**Channels**

**Format**

**image / video**

**Content type**

**Source**

**Plan, Request item ID, Urgent notice, Catch-up from month X**

**Priority**

**Counts quota**

**Y/N**

**Counted to month**

**Asset IDs**

**locked**

**Caption**

**Post IDs**

**Status**

**Freeze reason**

**AI options**

**Approved by**

**name, role, time, option, reason**

**Move log**

**from → to, reason, actor**

Every change is a new version (actor, time, source, before → after).

### 4. What the AI does

Code owns dates, slots, quota and counts. AI writes, matches photos, checks and suggests. A person approves any move within 24h and any photo swap. AI never posts a moved post by itself.

| Mã / mục | Nội dung |
| --- | --- |
| AI-01 | Make day and Monday catch-up (Auto make, Module 7) |
| Reads | Each slot: content type, angle, day, the salon’s profile and place, its usable photos. |
| Gives back | A photo from the allowed pool (pick_photo v3) and a caption with local words (caption v7). |
| Then | Code checks the caption and renders. Then AI QC. A post is made only while its post time is ahead. |

| Mã / mục | Nội dung |
| --- | --- |
| AI-02 | Every made post (AI QC, Module 9) |
| Reads | The post, photo, caption, profile and style board. |
| Gives back | Passed, Check or Must fix, with findings. |
| Then | Passed → auto-approved when the vertical’s switch is on. Check / Must fix → Social, one by one. |

| Mã / mục | Nội dung |
| --- | --- |
| AI-03 | A profile change touches content or image |
| Reads | Every held unposted post it affects, and the new profile. |
| Gives back | QC again. Text fixed from the profile (price, hours, phone, service name, hashtags). A suggested photo when the image must change (Module 5 order). |
| Then | Passed → back on schedule, logged “auto-fixed”, no alert. Else CP3; photo in CP4. Not built yet. |

| Mã / mục | Nội dung |
| --- | --- |
| AI-04 | A post freezes (must move or change within 24h) |
| Reads | Why it froze, the salon’s hours that day, free days, whether the content is dated. |
| Gives back | 1 best option + 1 backup: later the same day, next day as a 2nd post, or next free day. |
| Then | Social or AE approves in CP5. No approval → stays frozen. Not built yet. |

| Mã / mục | Nội dung |
| --- | --- |
| AI-05 | A post was held over 7 days or moved to next month (Module 10) |
| Reads | The post and its new date. |
| Gives back | Timing check: dated words and promo dates still right. |
| Then | Expired promos are not posted. Not built yet. |

### 5. Business rules

**The month**

| Mã / mục | Nội dung |
| --- | --- |
| BR-01 | A plan always starts on the 1st (official start date from CRM). |
| BR-02 | Code builds it on the 20th. Social edits it days 20–24. It locks by itself on the 25th; later moves are logged. |
| BR-03 | Auto make: one Admin switch per vertical in Settings › Automation, off by default, logged. |
| BR-04 | Admin picks the make day: 25, 26, 27 or 28 (default 25). At 08:00 Vietnam time the worker makes all next month’s posts for every salon in that vertical. |
| BR-05 | No plan yet → code builds it first (no AI). Paused or cancelled salons are skipped. |
| BR-06 | Every Monday 08:00 it makes days not made yet and tries No photo days again. Switch off → Social presses Make now. |
| BR-07 | A post is made only while its post time is ahead. |

**Slots**

| Mã / mục | Nội dung |
| --- | --- |
| BR-08 | Max 1 post a day per channel (Module 3). |
| BR-09 | Exceptions: urgent notices (max 2 a day) and a re-placed frozen post (max 2 a day, approved). |
| BR-10 | Only clean Module 4 items enter the plan: facts complete, class set, extra paid. |
| BR-11 | A request with an exact time keeps it if the slot is free. |
| BR-12 | A closed day (from a notice) gets no plan post. |
| BR-13 | No plan post on sensitive days: Memorial Day, Veterans Day, Patriot Day (9/11), Pearl Harbor Remembrance Day, Election Day. |
| BR-14 | Captions avoid remembrance · war or military · tragedies · weapons · politics · religion · drugs (Module 9: MUST FIX, locked). A salon that wants such a post sends a request · Social writes it by hand |

**Moving posts**

| Mã / mục | Nội dung |
| --- | --- |
| BR-15 | More than 24h before post time → code moves it to the next free day (logged). |
| BR-16 | 24h or less → FROZEN: never posts as is, never moved by itself. |
| BR-17 | Included request with no plan post to give up (all scheduled or within 24h) → never added on top silently. Work queue item 17 “Choose a day”. |
| BR-18 | Choose a day: replace a scheduled plan post more than 24h ahead (the request takes its day and time, quota kept), or a free extra on an open day (not counted, reason needed). Checked again on save. |
| BR-19 | Move by hand (Social, Manager, Admin): only In QC · Waiting approval or Scheduled · before the 1h lock · at least 15 min ahead · inside the month · max 1 a day per channel · reason needed |
| BR-20 | A moved post takes its photo along. The customer sees Moved. |
| BR-21 | Posts wait in Aisocial’s scheduler until post time. The 1h lock = no edits in the last hour. A frozen post is simply not sent; nothing is posted and then deleted. |

**Urgent notices (Module 4)**

| Mã / mục | Nội dung |
| --- | --- |
| BR-22 | Business hours: Social fast lane. The plan post that day moves or freezes as above. |
| BR-23 | After hours: the day is reserved as soon as the customer sends, pass or fail. The plan post that day freezes at once, so nothing goes out on a closed day. |
| BR-24 | A plan post already live before a same-day notice stays live and counts. The customer may Take down (Module 4). |

**Frozen posts**

| Mã / mục | Nội dung |
| --- | --- |
| BR-25 | It freezes when · within 24h of post time · there is an urgent notice · a profile change · a request conflict · QC not done · or a customer Don’t post |
| BR-26 | Frozen → not sent. URGENT Work queue item “Frozen post · decide” for Social + AE. |
| BR-27 | Options: later the same day (salon open), next day as a 2nd post (for dated content: promo, event), or next free day. |
| BR-28 | Social or AE: APPROVE, pick the other option, or edit then approve. The first approval closes it for both. |
| BR-29 | No approval → stays frozen, never auto-posted. Not solved in 1 business day → Manager warned (Dashboard). Month ends → catch-up. |
| BR-30 | Log: option shown, option chosen, approver (name, role), time, reason. The customer sees “Updating”. |
| BR-31 | Publish failures are not frozen posts: Module 10 rules apply (retry, missed window → next slot). |

**Catch-up and counting**

| Mã / mục | Nội dung |
| --- | --- |
| BR-32 | Late, failed or moved post → next free slot in the same month. None left → first days of next month, counted to the old month. |
| BR-33 | A request never clean (closed day 3 for missing info, day 7 unpaid) never entered the plan and kept no slot. Send again = a new request. |
| BR-34 | Request cancelled after it entered the plan: Included → slot and quota back · catch-up adds 1 plan post (normal QC). Extra → slot removed · plan unchanged. Already posted → Take down · still delivered · no catch-up |
| BR-35 | Pause up to 14 days → caught up. Over 14 days → Manager decides. |
| BR-36 | Early start (setup ready before the official start): images only, weekly pace (monthly unique ÷ 4), not counted. |
| BR-37 | 1 unique post = live on 1+ channel. Publications count per channel: FB, IG, Web OK + Google rejected = 1 unique + 3 publications. |
| BR-38 | Video: Growth 4 videos × FB / IG = 8 publications. Ultra 8 videos × 4 channels = 32. Starter: no package video. |
| BR-39 | Image and video on different days first. Same day (1 image + 1 video per channel) only when days run out. |

**Content and place**

| Mã / mục | Nội dung |
| --- | --- |
| BR-40 | Growth gets at least 1 review + 1 inspiration a month. The nails mix of 12 gives 1 review + 4 inspiration (floor, then largest remainders). Other verticals use their own mix in Vertical Config. |
| BR-41 | AI never invents a price or promo. Prices come only from a request or the profile. |
| BR-42 | Caption: English, 5–10 hashtags, booking link. |
| BR-43 | Post time = peak time from the config table (vertical × age × channel × weekday) in salon time. After about 30 days: the salon’s own best hours (Module 12) if there is enough data. Social can override per salon (logged). |
| BR-44 | Local calendar: phase 1 = US + state holidays + season by climate zone from zipcode. Phase 2 = local events by zipcode. |
| BR-45 | No approved style → style-light: reviews, services, notices, promos; Inspiration = seasonal or nearest holiday trend. The E5 banner keeps asking for style. |
| BR-46 | Logo not ready → posts go out without logo or frame (Module 1). |
| BR-47 | Multi-location → each location has its own plan, zipcode, timezone and quota. |
| BR-48 | Zipcode is never used to guess race or ethnicity. No race or skin tone is asked, read or stored. |

**Photos (Module 5)**

| Mã / mục | Nội dung |
| --- | --- |
| BR-49 | Order: CLIENT SENT → AI MADE → STOCK. Must fit the content type and capability; not in Don’t post; no minor; face only with consent. |
| BR-50 | No reuse within 60 days for the same salon. STOCK used in a state is never used by another salon there. |
| BR-51 | A photo on a post is LOCKED to it (SCHEDULED in Module 5) and moves with it. Post cancelled or photo replaced → AVAILABLE. |
| BR-52 | PICKED 48h (Module 5) applies only when Social picks by hand and leaves it. |
| BR-53 | No photo in any pool → no post, Social task “No photo”. The day shows why on the plan sheet, with Choose photo (any salon photo with why, the usable pool, Upload photos) and Try again. |

**Profile change**

| Mã / mục | Nội dung |
| --- | --- |
| BR-54 | Triggers: Don’t post · services · price · hours / address / phone · style board · logo / brand · salon photos off. Not: website · IG handle · internal note · age target |
| BR-55 | Every unposted post it affects is HELD (any date) and AI QC runs again at once. |
| BR-56 | AI fixes text from the profile only. Code re-renders logo and frame. Image must change → AI suggests one; Social compares (CP4). |
| BR-57 | Passed → back on schedule, “auto-fixed”, no alert. Needs a decision → Work queue “Profile change · N posts” (CP3). |
| BR-58 | Within 24h and not decided → FROZEN. A photo is never swapped by itself. |
| BR-59 | Promo or poster changed → the customer approves again (Module 9). |

**QC and approval (Module 9)**

| Mã / mục | Nội dung |
| --- | --- |
| BR-60 | AI QC checks every post. Passed auto-approves when the vertical’s switch is on. Check / Must fix opened one by one; no bulk approve; customer photos reviewed. |
| BR-61 | Auto-post is ON by default for plan posts. Off → plan posts wait in the weekly “Approve all”. |
| BR-62 | Promo or poster → customer or AE approval, else HOLD (48h Manager rule). |

**Customer choices**

| Mã / mục | Nội dung |
| --- | --- |
| BR-63 | Customer edits focus on promotions, requests and their own videos. Plan AI images and videos: limited choices, no browsing, no re-generation. |
| BR-64 | Plan post: Post it (default) · Don’t post + reason (team replaces it, quota kept) · Change date (a free day this month, 24h+ ahead). |
| BR-65 | Request post: Change something → Module 4 “Change upcoming post”, prefilled. A promo or poster needs approval again. |
| BR-66 | Under 24h → Talk to Support. The last hour is locked. |
| BR-67 | 2 free replacements a month (all packages) · counted for Don’t like · Not right and Other. Over 2 → post dropped · not made up (Module 3). More content → Send a request |
| BR-68 | Same reason again (e.g. “no long nails”) → “Remember this?” (P3). |
| BR-69 | Staff changes wait for the owner’s OK. |
| BR-70 | The customer sees plain labels and “Support”. Never content type names, STOCK, QC labels or “AE”. |

**Posting and pause (Module 10)**

| Mã / mục | Nội dung |
| --- | --- |
| BR-71 | The scheduler posts at post time in salon time. 1h edit lock. Nothing is pushed to channels early. |
| BR-72 | No timezone → not scheduled. Social + AE item. |
| BR-73 | Publish failure: retry at 1, 5 and 15 min; missed window → next slot. Channel login expired → other channels post; AE item. |
| BR-74 | Pause (Hold all, or Hold promos & posters) holds that scope. Urgent notices still post. Resume spreads posts out again, no flood. |
| BR-75 | Held over 7 days or moved to next month → AI timing re-check. Expired promos are not posted. Plan expired → held, AE task. |

**Notifications**

| Mã / mục | Nội dung |
| --- | --- |
| BR-76 | Customer push: Needs you, Moved, Replaced. No internal steps. |
| BR-77 | Social + AE: Frozen post (URGENT), Profile change, No photo, Missing timezone. |
| BR-78 | Manager: frozen over 1 business day, pause over 14 days. |

### 6. Screens

| Screen | Who · what for |
| --- | --- |
| CP1 | Social · Salon › Content plan tab: month grid (source, type, photo source, status, catch-up, frozen) · unique / publications / video counts · location and peak time · move log |
| CP2 | Social · Next month skeleton: inputs, type mix, slots, checks, Rebuild (day 20–24). Locks by itself on the 25th. |
| CP5 | Social · AE · Frozen post · decide (URGENT): why frozen, AI best option + backup, APPROVE / other option / edit, approver logged. |
| CP3 | Social · Profile change re-check: what changed; per post what AI changed or suggests, and status; ACCEPT ALL SUGGESTIONS. |
| CP4 | Social · Compare photo: current vs suggested, reason, caption diff, USE SUGGESTED / KEEP CURRENT (reason) / pick another. |
| CC1 | Customer · Upcoming (on Q3): Auto-post line, x of y, plain labels. |
| CC2 | Customer · Post detail: preview, caption, channels, time, POST IT, Don’t post, Change date; under 24h → Support. Inside: CC4 Change date, CC5 Don’t post, CC6 done. |
| CC3 | Customer · My plan this month (on R4): x of y new posts, channels, videos, made up from last month, replacements used, style card. |

### 7. Exceptions

|  | When | Then |
| --- | --- | --- |
| EC-01 | Joins Oct 12, setup ready Oct 20 | → Early start: images weekly, not counted. Plan from Nov 1. |
| EC-02 | Upgrade mid-month | → Quota pro-rated (Module 3). Extra slots on free days. |
| EC-03 | Skeleton edited after the 25th lock | → Move logged. |
| EC-04 | Held after a pause over 7 days | → AI timing re-check (Module 10). |
| EC-05 | Business-hours notice for a day 5 days away | → The plan post moves to the next free day by itself. |
| EC-06 | Notice at 10:30 for today, plan post at 11:00 (in the 1h lock) | → Plan post frozen, not sent. AI options. Social or AE approves. |
| EC-07 | After-hours notice passes the AI check | → Posted. The plan post that day freezes at once. |
| EC-08 | After-hours notice fails the AI check | → Day still reserved. Plan post frozen. Next morning the team fixes the notice and approves a plan option. |
| EC-09 | Plan post already live at 9:00, notice at 10:30 | → Plan post stays live, counted. Take down if the customer asks. |
| EC-10 | Two notices the same day | → Both post (max 2). Plan post frozen or moved. |
| EC-11 | Included promo request | → Replaces the nearest flexible post. None left → item 17 Choose a day (Module 4). |
| EC-12 | No free day left in the month | → First days of next month, counted to the old month. |
| EC-13 | Frozen post, nobody approves | → Stays frozen, never auto-posted. Manager warned after 1 business day. |
| EC-14 | Promo frozen, dated Friday | → AI suggests next day as a 2nd post. Approved → 2 posts that day, logged. |
| EC-15 | Missing info auto-closed day 3 | → Never in the plan, no slot. Send again = new request. |
| EC-16 | Extra unpaid auto-closed day 7 | → Never in the plan. |
| EC-17 | Included request cancelled (not started, waiting approval, or scheduled 24h+ ahead) | → Quota back. Catch-up adds 1 plan post. |
| EC-18 | Extra cancelled | → Slot removed. Plan unchanged. |
| EC-19 | Request post already live | → Can’t cancel. Take down, still delivered. |
| EC-20 | Request with an exact time | → Kept if free. |
| EC-21 | AI caption has a price not in the profile | → AI QC: Must fix. |
| EC-22 | Holiday is on Don’t post | → Skipped. A flexible type is used. |
| EC-23 | No services in the profile | → Services type skipped. AE item “profile incomplete”. |
| EC-24 | Houston vs Chicago in October | → Different season words. |
| EC-25 | Missing timezone | → Not scheduled. Social + AE item. |
| EC-26 | Multi-location | → Own plan, zipcode, timezone and quota each. |
| EC-27 | No client photos | → AI MADE → STOCK. None → “No photo” task. |
| EC-28 | Photo locked to a moved post | → Moves with it. |
| EC-29 | Price changed | → Caption auto-fixed, Passed, back on schedule. |
| EC-30 | Service removed | → Text fixed. Photo swap suggested. Social decides. |
| EC-31 | Profile change not decided within 24h of the post | → Frozen. |
| EC-32 | Customer turns photos off | → Affected posts held. Replacement suggested. |
| EC-33 | Don’t post “Wrong info” | → Text fixed. No limit. |
| EC-34 | Don’t post “Don’t like the photo” (1st this month) | → Team replaces from the pool. Quota kept. 1 of 2 used. |
| EC-35 | 3rd Don’t post this month | → Post dropped, not made up. Customer told before confirming. |
| EC-36 | Same reason twice (“no long nails”) | → “Remember this?” (P3). |
| EC-37 | Don’t post under 24h before | → Talk to Support. |
| EC-38 | Staff taps Don’t post | → Waits for the owner’s OK. |
| EC-39 | Posted on 3 of 4 channels | → 1 unique + 3 publications. The 4th is retried. |
| EC-40 | Auto-post OFF | → Plan posts wait in the weekly “Approve all”. |

### 8. Acceptance criteria

| Mã / mục | Nội dung |
| --- | --- |
| AC-01 | Code builds each salon’s month. Max 1 post a day per channel, except approved exceptions (notices, re-placed frozen post; max 2). |
| AC-02 | Priority is always: urgent > paid extra > included request > fixed plan > flexible plan. |
| AC-03 | Only clean Module 4 items enter the plan. Closed or unpaid requests never hold a slot. |
| AC-04 | After-hours notices reserve the day at once. No plan post ever goes out on a closed day. |
| AC-05 | Moves more than 24h ahead are automatic. Within 24h the post freezes and needs Social or AE to approve an AI option; approver logged; never auto-posted. |
| AC-06 | Cancelled Included request → quota back + catch-up. Extra → slot removed. |
| AC-07 | Unique posts and publications are counted apart. Catch-up spilling into next month counts to the old month. |
| AC-08 | Photos follow CLIENT SENT → AI MADE → STOCK with reuse windows. Attached photos are locked to their post. No photo = no post. |
| AC-09 | Content types, mix and post time come from the profile, Vertical Config and location (zipcode, timezone). |
| AC-10 | AI never invents a price or promo and never sets quota or date rules. |
| AC-11 | A profile change holds the affected unposted posts. AI fixes text. Photo swaps need Social. |
| AC-12 | Customer plan-post choices: Post it, Don’t post (reason), Change date. 2 free replacements a month. No AI re-generation for customers. |
| AC-13 | Customers see plain labels and “Support”, never “AE”. |
| AC-14 | All changes are versioned with actor, time, source, before → after. |
| AC-15 | No race, ethnicity or skin tone is asked, read, stored, or guessed from zipcode. |
