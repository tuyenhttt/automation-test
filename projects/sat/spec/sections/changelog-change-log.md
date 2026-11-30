# Change Log

- Mục: SPEC · V2.35
- Nguồn: https://ai-social.iriscs.xyz/docs?doc=changelog

V2.35 · CHANNELS PER POST AND PER BRAND PART · 2026-11-25 · M7 V1.9 · M9 V2.10

- Owner 2026-11-25 ("mỗi post đc tắt bật trên những channel nào"): Post review has a Posts on card, one switch per channel for this post, with a reason; until the 1 h lock; one channel at least stays on.
- Owner 2026-11-25 ("gộp như vậy mới hợp lý"): Skip Google is the Posts on switch for Google, not a separate "Allowed"; a problem only about a channel turned off stays shown and doesn't hold the post.
- Owner 2026-11-25 ("Cài đặt frame/logo/qr code cho phép tắt bật trên những channel nào"): in Brand setup each part (frame, logo, QR) has its channels; off on a channel = drawn without it there.

V2.34 · SHORTER ASSET ACTIONS · CALENDAR LABELS · 2026-11-25 · M5 V1.8 · M6 V1.11

- Owner 2026-11-25 ("thay vì AI wrong thì cho accept", "Hide với Reject gộp đc ko"): on Asset detail the Mark OK button reads Accept, with one-tap reasons; Hide and Reject are one Don't use button whose reason decides (a photo reason tells the customer, Other stays in the team); the Actions card lists only what can be pressed now. The asset state tag reads NOT USED YET (was AVAILABLE) and IN A POST (was PICKED).
- Owner 2026-11-25 ("bài ko post mà hiện Passed", "nhiều status quá"): the calendar's label follows the post's own state with a short list (QC labels only while in QC; Held, Post failed, Needs approval; Moved as a mark); publications count only channels a post went out on.

V2.33 · BRANDKIT · 2026-11-23 · new Section 27

- Owner 2026-11-23: Masternail's BrandKit AI Studio in the desk (Tools → Brand kits), same 3 steps and 15 slides, for any

salon (also one not with us yet); everyone on the team can use it; Perplexity + Gemini kept for now, through packages/ai;

every export a version; a list of every kit made; a kit can later be linked to a salon (logo + colors). Posts untouched.

V2.32 · SHORT BELL LINES · POSTER WORDS AND LOOKS · 2026-11-13 · M7 V1.6 · M8 V1.6

- Owner 2026-11-13: bell lines are short but keep what matters (what, which, the main words, the day, the salon).
- Owner 2026-11-13 ("poster còn xấu quá", "Hand to Designer là đơn giản Assign cho Designer thôi"): a hard poster is just assigned to a designer; the AI writes the poster's words in English (code checks the numbers); louder poster looks (new Flyer, Big offer, Price list).

V2.31 · THE BELL FOR NEW WORK · POSTER AS A DESIGN JOB · 2026-11-13 · M4 V1.7 · M7 V1.5 · M8 V1.5

- Owner 2026-11-13 ("làm noti thì phải làm đủ"): every new Work queue item rings the bell of the people who hold it (picked by hand, else the salon's Social or AE, Managers, the designer), once per item, not the person who made it; an item given by hand rings too; the bell's top line is the queue summary (items · urgent · overdue).
- Owner 2026-11-13: a Poster / Flyer request is a design job: the salon's Social makes it from a poster template (or uploads one), or hands it to a designer; the AE shows the customer; their OK makes it the salon's poster and a post in the plan on its day. Every sub-task opens something.

V2.30 · CONNECT AND POST ON INSTAGRAM, YOUTUBE, TIKTOK · 2026-11-13 · M10 V1.4

- Owner 2026-11-13: every channel that can be connected now is built. Instagram posts (photo 4:5, video as a Reel) with the Facebook sign-in. YouTube (Google sign-in) and TikTok sign in on their own and post package videos (YouTube Short, TikTok private until TikTok's audit). Google Business waits for Google's API access.
- Owner 2026-11-13, choice (a): each channel's Connect button offers "Sign in here" or "Copy link for the owner" (one link for the salon, 7 days).

V2.29 · EACH CHANNEL'S OWN RULES · QC IN VIETNAMESE · 2026-11-13 · M7 V1.4 · M9 V2.8 · M10 V1.3

- Owner 2026-11-13: every channel follows its own rules (researched on the platforms' own pages, ADR 0017 in aisocial-app). One caption is still written; each channel gets its copy: Instagram, TikTok, YouTube keep the first 5 hashtags (Instagram's limit since Dec 2025), a link they can't open reads "link in bio" (YouTube "link on our channel"); Facebook and Google keep everything.
- QC: new Channel rules check (caption or video too long for a channel, a file type it doesn't take → MUST FIX for that channel) and Giveaway check (CHECK). The passed list shows one Rules line per channel.
- Owner 2026-11-13, choice (a): what QC found and how to fix it ("Thấy gì / Cách sửa") is in plain Vietnamese for the Social team; captions and everything the customer sees stay English.
- The video preview looks like each app (TikTok, IG Reels, FB Reels, Shorts) with a switch that shades what the app covers.

##### V2.28 · PACKAGE VIDEOS · 2026-11-12 · M6 V1.10 · M7 V1.3

- Owner 2026-11-12: package videos as in M3 (Growth 4 on FB + IG Reels, Ultra 8 + YouTube Shorts + TikTok). Made from the salon's photos (slideshow, no AI video for now); publishing to Instagram, YouTube and TikTok later (held "not built yet").

##### V2.27 · DRAG AND DROP ON THE PLAN · 2026-11-12 · M6 V1.9

- Owner 2026-11-12: drag and drop on the Content plan calendar (Move, Swap, Save for later, Put on a day), each drop asked first. Moving a day not made yet is for later.

V2.26 · STOCK NEVER GOES OUT · SAVED POSTS CHECKED FIRST · 2026-11-12 · M5 V1.7 · M6 V1.8

- Owner 2026-11-12 (from testing): a saved post with a STOCK photo was offered, the worker refused it and the page waited for ever. Now its photo is checked before it is offered and Use here / Put on a day refuse at once.
- Owner 2026-11-12, choice A: STOCK is off everywhere — also posts made with a STOCK photo before the pool was turned off (4 on dev: P-19064, P-19068, P-19088, P-19108): Approve refuses, the 1h lock holds them. Change photo works on an approved post (approval withdrawn).
- A saved post opens to be seen; Take out asks first. Plan's Post time shows the salon's time and the age group in words.

##### V2.25 · SAVE FOR LATER, USE A SAVED POST, SWAP · 2026-11-12 · M6 V1.7

- Owner 2026-11-12: Save for later leaves the day empty for a person (suggested saved posts, else Make now; never made by itself) · Put a saved post on a day (on a free day when the month is full: on top, not counted, reason required) · Swap two posts' days in Move (only flexible plan posts) · Social, Manager, Admin · no customer approval while there is no owner app. Drag and drop later.

##### V2.24 · SAVED POSTS · 2026-11-12 · M6 V1.6

- Owner 2026-11-12: a made post a request gives up (nothing to swap with) is not thrown away. It is kept 60 days and code uses it before the AI makes a new post of the same type (caption names no day or season, an image for every channel, photo still usable); QC still runs. Content plan → Saved posts panel; Social, Manager or Admin can take one out.

V2.23 · REQUESTS: POST ON, SWAP, THE SAME THING TWICE · 2026-11-12 · M4 V1.6 · M6 V1.5

- From the owner's testing of the app (2026-11-12): “post it tomorrow” on Post my photos went to next week; a request took a made post's day and the made post was lost; nothing warned about a request that repeats a planned post.
- M4§5: Post on (optional day) for Post my photos and Hiring = Customer needs it, the post goes that day · Add photos sits with what the customer said and every new-post item uses them · AE form wording: Sub-request 1, 2 …, “A post we made” behind one line.
- M4§6 check 6 (was “duplicate → offer merge”): photo already in a post not out yet → takes its place · photo posted in 60 days → shown · another request's post of the same type → Use that post (default) / Make a new one · open request of the same type (14 days) → shown with a link · under 24h only shown.
- M6§5: swap, don't lose made work — a made plan post on the request's day moves to the nearest plan post not made yet, which is given up · the request's day per type written out · the same post already planned is the one given up.
- Next (owner 2026-11-12, not built yet): a store of saved posts — a made post given up is kept 60 days and code uses it before asking the AI for a new one.

V2.22 · ANSWERS TO THE DEV TEAM + SYNC WITH THE APP · 2026-11-12 · M1 V1.7 · M4 V1.5 · M8 V1.4 · M10 V1.2

- From the owner's answers to the dev team's questions (“Các điểm cần làm rõ về tool”, 2026-11-12) and from the app (aisocial-app main, worklog T43–T45).
- M1: onboarding is not reopened (changes via E12, E2 or a request) · E2 confirmed by the salon's AE (item 30), every change in History · capability photos and the style deck are fixed per vertical, not AI-made, same deck size for every salon, used by QC · Screen 6: what the AI reads and gives back, ✕ swaps a look (not a round) · 6b: where REF / YOURS / closest photos come from · Contact my Support: Send a request + Call (number and hours); chat later · 7a: buttons by app set-up (GO Business linked / inside GO Business / none), no 3-second auto-advance · one shared upload popup, simple (choose → tiles → Upload → Done), no consent box or tips inside.
- M4: a request is a ticket — Assignee (AE; CRM ticket person first), Priority set by code, Customer needs it vs Team due, comments with @mention, sub-tasks per item, Stuck → Route again, Following · requests list opens on My salons · open · rush fee switch (customer doesn't need it fast / our delay) · promo “only these days” · AI isn't sure → Got it · types table (who makes it, who approves) · logo / cover per the 2026 sheet (no $150) · request updated → bell for the Assignee and the salon's Social.
- M8: groups All · Do now · Today · This week · Later · Done today · AI QC line (Passed / Need a person) for Social, Manager, Admin only; the AE has none (old Routed / Check AI read / Info missing bar removed) · opens on Mine (Manager / Admin on All) · row titles say what to do, one MUST FIX / CHECK tag · no designer → the salon's Social · Following for the AE.
- M10: missed posts as built — regular moves to the next free day (up to the end of next month, counted to its own month), dated → AE item 27 “Missed its day”, the AE may move or delete, bell for the AE when code moved a post.

V2.21 · PACKAGES 2026 · 2026-11-10 · M3 V1.6 · M1 V1.6 · M4 V1.4 · M6 V1.4 · M7 V1.2 · Section 19

- From the Fastboy “AI Social Media 2026 · 3 Packages” price sheet and package table (owner 2026-11-10). Unchanged: prices, channels, 8 / 12 / 12 unique static posts, 32 / 56 / 80 publications, 0 / 4 / 8 videos, 0 / 20 / 30 AI photo edits, Basic / Advanced / Full reports, rush <48h $15, extra video $30 / $50, setup $499.
- New in package config (M3 matrix V4): CRM product codes SMMR-AIM-STAP / GROP / ULTP-2608 · 8 photo posts a month · Starter photos get auto light only · posters a month 1 (template) / up to 2 / up to 3 (new design for the brand) · Ultra gets the 1 review + 1 inspiration posts too · logo: Growth / Ultra get 1 new logo when they have none, Starter uses its own or one lifted from the sign or card · caption level (Starter basic; Growth / Ultra brand voice, trends, local keywords) · ads are a separate company service, Ultra $49 off each run.
- Videos: no source → AI video; more source than the month's videos → next month.
- Terms: no required contract, cancel any time, unused months refunded (was: minimum 3 months); renew 12-month prepaid = 3 free months; prepaid website stays active to the end; not offered in US territories.
- Add-ons: extra photo edit is $30 for 30 photos (unit confirmed); the custom logo $150 add-on is not on the sheet [default: not offered].
- Open (defaults taken, to confirm): 8 photo posts + posters + special posts can exceed the unique count (Starter 8 + 1, Ultra 8 + 3 + 2) → the unique count is the ceiling · Ultra video overflow “more than 4” read as 8 · poster over the cap → Upgrade / Needs Manager (no price) · Starter new logo → Upgrade.

V2.20 · SYNC WITH THE APP · 2026-11-10 · M4 V1.3 · M5 V1.6 · M6 V1.3 · M7 V1.1 · M8 V1.3 · M9 V2.7 · M10 V1.1

- Written in from what the app does (aisocial-app main after PR #20, checked in code):
- M6/ M7 Auto make replaces “made at post date − 7 days”: one Admin switch per vertical (off by default), make day 25–28 (default 25), 08:00 Vietnam time for all of next month, Monday catch-up; off → Make now. Post angles per content type picked by code (caption v6+).
- M6/ M4 / M9 Included request with no plan post left → item 17 Choose a day (replace a scheduled post, or free extra with a reason). Request posts and urgent notices are always approved by a person (item 18), even with auto-approve on. Move a post: rules written in.
- M5Upload for salon has AI made (no consent, month cap or their-work check). The STOCK pool is off for now.
- M8Who looks after a salon (Team card, Settings › Team), salon access for AEs, team accounts by Admin (temporary password, Invited, reset).
- M10Today one worker with a heartbeat and a red “worker stopped” bar after 5 min; second worker and on-call alerts later.
- M3A gift from an AE: the salon's own or backup AE. Module versions aligned in the hub (M3 V1.5, M9).
- Still to build (spec ahead of the app): every request as a CRM ticket (M4); 2 workers + on-call (M10).

##### V2.19 · UPDATE 2026-11-05 · MODULE 9 V2.6

- Pick photo (Q2-P), Salon photos tab: all the salon’s photos are shown (owner 2026-11-05), usable first, then the rest with why. Not advised = can be picked once someone says who OK’d it for this post (owner in app / AE by phone, logged); Can’t post = shown, can’t be picked. The Fastboy pool still shows usable photos only. Upload design of a file already in the library uses that photo, or says why it can’t go on. Acceptance 12 updated.

##### V2.18 · UPDATE 2026-11-05 · MODULE 3 V1.5

- Package change on the desk (Plan & usage, Manager / Admin, until the CRM sends it): upgrade in force now, this month gets the difference pro-rated by days left (rounded, today counted), planned months the full difference; downgrade from the month after the paid term; choosing the current package cancels a waiting downgrade. Added posts on open free days from today + 2; no free day → shown, not moved [for now].
- Gifted posts (owner 2026-11-04: gift first, not sold yet): the salon’s AE (up to 2 a month per salon), a Manager or an Admin (no cap) gives 1–2 posts with a reason; not Free extra, not counted in quota; days picked by code or on the calendar; removable after a confirm until posting. Data PackageChange + GiftedPost, edge cases M3-37…41, acceptance 14.

##### V2.18 · CONSISTENCY PASS · 2026-11-03

- Aligned module versions in headers, Status and Change log (M1 V1.5 — spec V1.6–V1.8 never changed Module 1 · M8 V1.2 · M9 V2.5); removed the last Take it / claim / return-to-pool and bulk-approve wording (M6, M8, M9 edge case 13, Demo 1 script); phone in caption = MUST FIX on the Google only tier (Skip Google) in M7 as in M9; content plan: adjust day 20–24, locks by itself on the 25th; Growth review / inspiration posts are a minimum inside the 12; edge-case headings match their lists (M7 22, M9 30); auto-approve = one Admin switch per vertical, off by default (owner 2026-11-02); owner decisions written in: Manager and Admin see every look-up (2026-10-18), no plan post on sensitive days (2026-10-19), QC problems as plain yes / no questions (2026-10-21), M5 What is it? / Mark OK / Delete (2026-11-03), “Their work?” ✕, No photo days with Choose photo / Try again; the .txt sections are the spec source (docs/source = archive).

##### V2.17 · UPDATE 2026-10-21 · MODULE 9 V2.5

- Use AI fix (caption) is checked by code only: the AI does not check its own fix again (it cost about $0.02 a time and kept finding new things in its own text). The AI fix is offered only if it drops every word the problem pointed at. An edited caption, Undo or a new photo is still checked by the AI.
- A photo the salon sent (CLIENT SENT) is not checked against the style board or the salon’s capability: it is their own work.

##### V2.17 · UPDATE 2026-10-19 · MODULE 8 V1.2

- Work queue items are assigned by salon (owner decision 2026-10-06, as in the prototype): new items go to the salon’s AE / Social; anyone can change who an item is assigned to (logged). No Take it / Release, no “Taken” state. Filters All · Mine · Unassigned.

##### V2.17 · RELEASE 2026-10-15 · MODULE 7 V1.0

- Create detailed (Module 7 V1.0): what gets made per post kind, who makes it, from which template; prices / offers / dates only from request or profile.
- Plan posts made by code + AI with no person (post date − 7 days); caption rules (one caption, ≤100-character main line, 5–10 hashtags, no phone) and render rules (crop / fit, logo off the key area, text ≤20%).
- Request work opens Make post (C1) with a finished AI draft; hard work goes to a designer in the Social team (Design job, item 37).
- Plan video = AI video from the salon’s own photos, design must not change, Social checks each one (item 38), slideshow fallback.
- Review posts from real Google reviews (4–5 stars, first name + initial). Customer approves one poster version, 2 free changes.
- Templates: one library ready before launch (not tied to onboarding). New templates: asked → designer → dev → checked and published in Templates (C4); code never picks a draft.

##### V2.16 · MODULE 10

- Schedule + Publish detailed (Module 10 V1.0): one job per post × channel, each channel with its own state; overall status derived (“Posted 3 of 4”).
- Publish gate at the 1h lock (not approved / not paid / paused / consent off → Held, not Failed) + technical preflight at T−60 and T−30 with safe auto-fixes.
- Late window 2h for regular posts, then next open slot. Dated promos never post late; notices keep trying until their date ends.
- Customer sees Delayed only after 1h. Posted push = one daily digest; promos and notices push when posted.
- Google special hours set from approved Closed / Hours change notices.
- Stop · Publish now · Retry · Take down · Edit after posting. Verify at +1h / +24h, daily reconcile. Work queue items 32–36 (Module 8).

##### V2.15 · MODULES 8 + 9

- Work queue: one list per role (AE, Social). One row per post: first problem + “N more”, thumbnail, due. Sections Urgent · Overdue · Due today · Later · Waiting; tiles filter the list. Module 8 V1.1.
- AI QC: PASSED posts auto-approve. Each day 5 random auto-approved posts go to a Spot check. Module 9 V2.4.
- Post review: every problem of a post on one page (Q2), each with 1-click fixes. AI checks again after every fix (replaced by Module 9 V2.5: Use AI fix is checked by code only). Approve unlocks when no MUST FIX is left. Delete post added; no Hold button.
- Override tiers: salon preference (owner may post once or remove from Don’t post) · Google only (Skip Google) · law / platform (locked).
- Photos: Pick photo shows salon photos first, then the Fastboy pool (AI made / Stock). Auto-crop per channel around the AI key area; fit with padding when a crop would cut.
- Salon profile: style board + photo style guide are the yardstick for AI. Profile groups G1–G7 with their own face / skin / claims rules.
- Post preview: one shared preview on every review / approve screen; one caption for all channels with a live check.
- Internal UI: English with a Vietnamese “i” on key terms; optional per-user “Tiếng Việt” help layer.
- Auto-approve gate: goes live per group only after the test suite passes · ≥95% right · 0 missed faces / children · ≤5% false alarms. (Replaced by V2.18: one Admin switch per vertical, off by default.)
