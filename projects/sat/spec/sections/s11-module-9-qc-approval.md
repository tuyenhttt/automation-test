# Module 9 — QC + Approval

- Mục: SECTION 11 · V2.35 · Phiên bản mục: DETAILED V2.10 (Posts on: each channel on or off per post · auto-approve Passed · switch per vertical, on = waiting Passed posts approved too, per-post review, override tiers, profile groups, auto-crop · labels = Module 6 · Work queue = Module 8)
- Nguồn: https://ai-social.iriscs.xyz/docs?doc=s11

### 1. Goal

Every post is checked before it goes out, so nothing wrong reaches the salon’s pages. Good posts move on; posts with a problem go to the team to fix. Approved does not mean posted yet.

### 2. Roles

| Role | Does |
| --- | --- |
| Code | Runs the caption checks, sets each finding’s tier, routes the post, checks the AI’s own caption fix, crops per channel, logs. |
| AI | Checks the photo and caption against the salon profile and style board. Suggests a fixed caption and a better photo. Never approves. |
| Social | Fixes posts with CHECK or MUST FIX in Post review, does the daily Spot check, approves PASSED posts while auto-approve is off. |
| AE | Chases promo / poster approvals, approves by phone after talking to the customer, confirms overrides by phone, explains Auto-post on the setup call. |
| Customer | Approves promos and posters, asks for changes until 24h before, turns Auto-post on or off. The owner confirms overrides in the app. |
| Manager | Decides with AE and customer when a promo / poster has no answer after 48h. |
| Admin | Turns auto-approve on or off for each type of business (Settings). |

### 3. Data and states

| QC label | Meaning |
| --- | --- |
| PASSED | No issue. Auto-approved and scheduled when the switch is on for the vertical; else Social approves it in Posts. |
| CHECK | Looks OK but the AI is unsure. A person takes a glance; it can go. |
| MUST FIX | Blocked. Fix, replace or override (if allowed) before Approve. |

| Override tier | Problems → what is allowed |
| --- | --- |
| Salon preference | Don’t post list · style board · capability · photo quality · photo ≠ caption · season → “Post anyway · just this once” or “Remove from Don’t post”. Owner in app or AE by phone confirms. Logged OVERRIDE |
| Google only | Phone in caption or on image, text on image >20% → “Skip Google”. Other channels post as planned. |
| Law / platform | Faces or children without consent · other brands or salons · skin exposure · health or result claims · banned claims · price · services · hours / phone → 🔒 locked. Fix or replace only |

| Auto-approve switch | Rule |
| --- | --- |
| Where | One Admin switch per type of business (vertical, e.g. Nails) in Settings. Not per profile group (G1–G7). |
| Default | OFF. Every change is logged. |
| Off | A PASSED post waits in Posts for Social to approve. No Work queue item. |
| On | A PASSED post is auto-approved and scheduled. Spot check samples 5 a day. |
| Gate | Turn on only after the test suite: ≥95% right · 0 missed faces / children · ≤5% false alarms. On before the gate → warning · logged “before gate” |
| Never for | Request posts and urgent notices. A PASSED one still goes to Social (item 18). |

| Post type | Route |
| --- | --- |
| Plan post · AI library image | AI QC → PASSED = auto-approved (Spot check) · CHECK / MUST FIX → Social → Auto-post → Ready. |
| Plan post · customer photo | AI QC (faces, consent, quality by profile group) → PASSED = auto-approved · else Social → Auto-post → Ready. |
| Promo / price / date / holiday hours | AI QC → Social → customer or AE approval, else HOLD. |
| Poster / flyer request | AI QC → Social → customer or AE approval, else HOLD. |
| Urgent request | AI QC → Social fast lane → quick customer OK. |
| Urgent notice after hours (Closed / Hours change, Holiday hours) | Fixed template → AI QC → customer POST NOW (final approver) → posted. Social checks it next business day. QC failed → not posted, URGENT item for AE + Social. |
| Video (Growth / Ultra) | AI QC → Social review → Auto-post → Ready. |

| Check | Who → result if failed |
| --- | --- |
| Right salon and channel · package / quota · photo permission and consent · platform specs | Code → MUST FIX |
| Price vs menu · banned claims (best in, #1, guaranteed, cure, 100% safe) · hashtags 5–10 · booking call to action · main line ≤100 characters | Code → MUST FIX |
| Phone number in caption | Code → MUST FIX, Google only (use the Call button) |
| Crop per channel | Code → auto, never a problem |
| Services · phone, address, hours · health claims · faces and children · other brands or salons · Don’t post · sensitive topics | AI → MUST FIX with clear evidence, else CHECK |
| Season and holiday (timezone, Arizona no DST) · photo matches caption · photo quality · skin exposure · before / after | AI → CHECK or MUST FIX |
| Style board match · style and capability | AI → CHECK only |
| Text on image | AI measures, code → Google only if >20% |

| Profile group | Rules |
| --- | --- |
| G1 Nails | Face not the subject; client face needs consent. Hands and feet normal (feet unless in Don’t post). |
| G2 Lash & Brow | Face is the subject; client-sent face needs consent. |
| G3 PMU · Lips · Facial | Face is the subject, consent. Before / after = CHECK. No result promises. |
| G4 Hair · Barber | Faces normal, head and shoulders OK. Children → MUST FIX unless guardian consent. |
| G5 Spa · Massage · Wax | Consent. Skin beyond hands, feet, face = CHECK. Underwear / suggestive = MUST FIX. Google strictest. |
| G6 Med spa | Consent + patient privacy. Before / after = CHECK. No guarantees. Regulated products. Needles per Don’t post. |
| G7 Tattoo (phase 2) | Faces normal, bare back normal. Minors and hate symbols = MUST FIX. Blood = CHECK. |

| Internal status | Customer label |
| --- | --- |
| Scheduled (Ready) | Coming up |
| In QC · Frozen · Held (profile change) | Updating |
| Waiting approval (promo / poster, or week batch with Auto-post off) | Needs you |
| Date changed by code or by the customer | Moved |
| Don’t post · dropped | Not posting |
| Posted | Posted (a publish failure shows Delayed, Module 10) |

Internal post statuses: Planned · Drafted · In QC · Waiting approval · Scheduled (Ready) · Posting · Posted · Held · Frozen · Don’t post · Failed.

A salon can have 2 groups (e.g. Nails + Lash). Photo source changes the face rule: AI made or Stock = no consent needed, Client sent = consent from the profile.

Frames per channel: Facebook 4:5 · Instagram 4:5 · Google 4:3 · Website 16:9 · YouTube / TikTok 9:16.

Final approver is always recorded: customer (owner or staff name) · AE by phone · Auto-post setting (regular posts only).

QC test suite for dev: 18 demo salons (G1–G6), 86 cases + 10 tattoo later. First run matched 80 of 86. Dev runs it through the API with photos and reports accuracy per group.

### 4. What the AI does

The AI looks first, then judges. MUST FIX only with clear evidence; unsure → CHECK. Code sets the tier and the route. A person fixes or overrides. The AI never checks its own caption fix.

| Mã / mục | Nội dung |
| --- | --- |
| AI-01 | A post is ready for QC (ai_qc v4, one call per post) |
| Reads | The photo · the style board photos · the salon profile (group, services, hours, style words, capability, photo guide, Don’t post) · post type · date and timezone · photo source and face consent · the photo’s library tags · the caption |
| Gives back | What it sees (content, nails, faces, text %, logos, quality, vs style board) · findings on 14 checks with CHECK or MUST FIX · evidence · a fix · the caption words at fault · a fixed caption · a key-area box for crop |
| Then | Code adds its caption checks and sets each tier. No problem → PASSED. Else → item 18 Post review (Q2). |

| Mã / mục | Nội dung |
| --- | --- |
| AI-02 | Social clicks Use AI fix |
| Reads | The fixed caption from the same run. |
| Gives back | A caption with only the problem changed; booking link, hashtags and prices kept. |
| Then | Offered only if it drops every word the problem pointed at. Checked by code only, not by the AI again. |

| Mã / mục | Nội dung |
| --- | --- |
| AI-03 | Social clicks Use AI best photo (pick_photo v3) |
| Reads | The salon, the post, Don’t post, capability, and the text tags of a shortlist code made (usable, not used on this post). |
| Gives back | Photos that match Don’t post, the photo it picks and why. |
| Then | Code drops the Don’t post matches. The photo swaps and AI QC runs again at once. |

| Mã / mục | Nội dung |
| --- | --- |
| AI-04 | Social edits the caption, Undoes a fix, or picks a photo |
| Reads | The changed post. |
| Gives back | A new QC result. |
| Then | Problems turn FIXED or stay. One fix can clear other problems. |

| Mã / mục | Nội dung |
| --- | --- |
| AI-05 | The “Tiếng Việt” switch is on |
| Reads | An AI finding. |
| Gives back | One extra short Vietnamese reason line. |
| Then | Shown to the team only. Not built yet. |

### 5. Business rules

**Route**

| Mã / mục | Nội dung |
| --- | --- |
| BR-01 | Every post gets an AI label before any person sees it. |
| BR-02 | The route is set by rules (post type, package), not by people. |
| BR-03 | PASSED → auto-approved when the switch is on. CHECK / MUST FIX → one Work queue item per post for Social. Promo / poster → customer. |
| BR-04 | Approve moves the post to Ready. Publishing is Module 10. |
| BR-05 | Every decision logs who, when, label and reason. |

**Auto-approve and Spot check**

| Mã / mục | Nội dung |
| --- | --- |
| BR-06 | Auto-approve is off by default for every vertical. Only Admin turns it on. |
| BR-07 | There is no bulk approve. Each PASSED post approves on its own, or waits in Posts. |
| BR-08 | With the switch on, every day 5 random auto-approved posts (different salons) form one Spot check item. |
| BR-09 | Hold in Spot check stops the post and logs “AI missed” for tuning. |

**Who approves**

| Mã / mục | Nội dung |
| --- | --- |
| BR-10 | Regular posts (plan, library, customer photo, video): Auto-post is ON by default. The customer can view, comment and ask for changes until 24h before. |
| BR-11 | Customer turns Auto-post off in My salon → regular posts come as a weekly Approve all batch. Not approved → not posted. |
| BR-12 | Auto-post is explained at onboarding (All Set screen, My salon Posting card) and by the AE on the setup call. |
| BR-13 | Promo / poster: the customer · or the AE after talking to the customer · must approve. No approval = HOLD · never auto-posted. Once approved it takes the next open slot |
| BR-14 | When Social sends a finished promo / poster, customer and AE get urgent alerts. No decision in 48h → Manager. Manager, AE and customer decide: schedule (approver recorded) or cancel. |
| BR-15 | A staff login’s approval or change waits for the owner’s OK. |

**Changes and lock**

| Mã / mục | Nội dung |
| --- | --- |
| BR-16 | Change requests are taken until 24h before post time. Later → Support decides. |
| BR-17 | Inside 24h · a plan post that must change (notice, profile change, request conflict) is Frozen · not sent · until Social or AE approves an AI option (Module 6) |
| BR-18 | Nothing is pushed to Meta early. Our scheduler posts at post time. Edits lock 1h before. |
| BR-19 | Why: Instagram’s API can’t schedule, and editing a scheduled Facebook post means cancel + recreate, which risks the old version going out. |

**How QC checks**

| Mã / mục | Nội dung |
| --- | --- |
| BR-20 | Code checks run first, at once, with no AI cost. The AI does one call per post. |
| BR-21 | The salon’s profile group rules, style board (3–12 photos) and photo style guide go into every AI call. |
| BR-22 | The style board is not used for a CLIENT SENT photo: it is the salon’s own work. Only pool photos (AI made, Stock) and designs are compared. |
| BR-23 | A nail length that differs from the photo’s library tag is CHECK at most. |
| BR-24 | No photo reached the AI → photo checks = NOT CHECKED. Never CHECK or MUST FIX because a photo is missing. The run is not saved as a result. |

**Post review (Q2)**

| Mã / mục | Nội dung |
| --- | --- |
| BR-25 | One screen per post. All problems shown, fixed in any order. The bar counts down: “2 of 2 left” → READY → SOLVED. |
| BR-26 | Each problem is a short yes / no question, with an “AI saw” line and a “To fix” line. |
| BR-27 | Caption problem → Use AI fix (shows the caption first) · Edit caption → Check caption. Photo problem → Use AI best photo · Pick photo. |
| BR-28 | Salon preference adds Post anyway once · Remove from Don’t post. Google only adds Skip Google. CHECK adds Looks fine · keep. Locked shows “🔒 Can’t post anyway · law / platform rule” |
| BR-29 | After any fix QC runs again at once; there is no Re-check button. A fixed problem collapses to ✓ FIXED + what was done + Undo. |
| BR-30 | Approve unlocks when no MUST FIX is left. CHECK may stay. |
| BR-31 | Delete post asks to confirm. A deleted plan post is replaced by catch-up (Module 6). No Hold button: doing nothing = not posted. |
| BR-32 | Below: ✓ N other checks passed (incl. crop) and History (AI run, source, what AI saw, fixes, overrides, approver). Next post ›. |
| BR-33 | A missing photo is solved in Q2 (state “No photo”). There is no separate screen for it. |

**Overrides**

| Mã / mục | Nội dung |
| --- | --- |
| BR-34 | Overrides follow the 3 tiers. Law / platform problems can never be overridden. |
| BR-35 | Only the owner (in the app) or the AE by phone can confirm an override. Not the salon’s staff. |
| BR-36 | Every override logs scope (this once / list changed) and who confirmed. |
| BR-37 | Med spa posts with treatments or devices skip Google by default (still open). |

**Pick photo**

| Mã / mục | Nội dung |
| --- | --- |
| BR-38 | Opens straight from Pick photo. Tabs: SALON PHOTOS (default) · FASTBOY POOL. |
| BR-39 | Salon photos shows all the salon’s photos, posters and designs, plus Upload design. Usable ones first, then the rest with why (Module 5). |
| BR-40 | NOT ADVISED (used lately, in another post, Don’t post…) can be picked once someone says who OK’d it (owner in app / AE by phone, logged). CAN’T POST (consent, child, another salon’s work…) is shown but can’t be picked. |
| BR-41 | Fastboy pool: AI made and Stock for the salon’s service group, usable photos only. |
| BR-42 | Each photo has a label: Style board / Client sent / AI made · name / Stock · name. |
| BR-43 | Uploading a design that is already in the library = that photo. It is used if it can go on, else it says why. |
| BR-44 | Pick = photo swaps and AI checks again at once. No AI re-generation here. |

**Auto-crop**

| Mã / mục | Nội dung |
| --- | --- |
| BR-45 | Code crops each channel around the AI key-area box. Never a blocking problem. |
| BR-46 | Key area ≥85% visible (posters with text ≥99%) → AUTO-CROP. Else → FIT WITH PADDING (whole photo + blurred background). |
| BR-47 | Social can switch per channel (Crop instead / Fit). Shown as a badge on the preview. The choice is logged. |

**Preview and caption**

| Mã / mục | Nội dung |
| --- | --- |
| BR-48 | Every screen where a post is reviewed · approved or sent shows it as it will look on each channel: real crop · caption cut like the platform · hashtags · CTA button |
| BR-49 | One caption fits all channels, with the key info in the first 100 characters. |
| BR-50 | Caption check for AI-written or edited text: price / service vs profile · Don’t post · spelling · 5–10 hashtags · banned claims · booking link. An error → red underline + reason + one-tap fix. Send / Approve blocked until fixed |
| BR-51 | Team view adds red AI boxes, blue safe area and channel labels. Desktop shows all channels side by side; mobile uses tabs. |
| BR-52 | Customer view is the same preview, clean: “This is how it looks on [channel]”. |

**Team UI language**

| Mã / mục | Nội dung |
| --- | --- |
| BR-53 | Default is plain English with icons and colors. Key terms have an “i” with a short Vietnamese note. |
| BR-54 | A per-user “Tiếng Việt” switch (Settings) is a help layer, not a full translation: buttons, problem names and reasons, options, hints, status, toasts, tiles, filters. |
| BR-55 | Never translated: captions and all customer text, salon data, PASSED / CHECK / MUST FIX, channel names, IDs, logs. |
| BR-56 | A fixed list of about 150 strings in code. No live machine translation. Switching never changes the flow or layout. |

**What the customer sees**

| Mã / mục | Nội dung |
| --- | --- |
| BR-57 | Only Coming up · Needs you · Moved · Updating · Not posting · Posted (Delayed from Module 10). |
| BR-58 | Never QC labels, content type names, STOCK or “AE”. |
| BR-59 | Poster change: “Change 1 of 2 free”, the 3rd → Support. A change goes back to Social QC, then to Q4 again. |

### 6. Screens

| Screen | Who · what for |
| --- | --- |
| Q2 | Social · Post review: one screen per post, every problem with its own fixes, channel previews, Approve or Delete. Pick photo opens from here. |
| Q7 | Social · Spot check: 5 random auto-approved posts, Looks good / Hold each, Done when all 5 are decided. |
| Q1 | Social · Posts look-up: tabs Needs QC · Waiting approval · Scheduled · Frozen / Held · Posted · Failed, filters, PASSED rows view only + Hold. |
| Q6 | AE · Waiting approval: time left of 48h, facts to confirm, contact log, APPROVE BY PHONE · CUSTOMER WANTS A CHANGE · CANCEL POST. |
| Q3 | Customer · Upcoming: Auto-post line, posts with plain labels, Needs you on top. Under 24h → Talk to Support. |
| Q3b | Customer · Approve this week (Auto-post off): APPROVE ALL, or Don’t post / Change date per post. |
| Q4 | Customer · Approve promo / poster: preview, “Please check” facts, LOOKS GOOD / REQUEST A CHANGE (Q5 sheet). |

### 7. Exceptions

|  | When | Then |
| --- | --- | --- |
| EC-01 | AI and a person disagree | → The person wins. Logged for AI tuning. |
| EC-02 | MUST FIX less than 2h before post time | → Fast lane. Not fixed → Frozen (Module 6): not sent, Social or AE approves a new slot. |
| EC-03 | One channel fails | → Approve per channel. The failed channel is blocked with the exact issue. |
| EC-04 | Promo / poster not approved | → Urgent reminders to customer + AE. HOLD. No decision in 48h → Manager, who decides with AE and customer. Never auto-posted. |
| EC-05 | Change request inside 24h | → “Too close · contact Support”. Frozen until Support confirms and Social or AE approves (Module 6). |
| EC-06 | The customer changes the request after approval | → Back to Social QC. A promo / poster needs approval again. |
| EC-07 | Face or minor without consent | → Crop or replace. Never posted. |
| EC-08 | A photo from another salon | → Code blocks it. |
| EC-09 | Don’t post conflict | → MUST FIX. |
| EC-10 | Copy of a recent post | → CHECK. Another photo is suggested. |
| EC-11 | Promo info missing | → Ask the AE or customer. Never guess. |
| EC-12 | The customer can’t be reached | → The AE must reach them. The AE may approve after a call, logged “AE · by phone”. |
| EC-13 | Many PASSED posts at once | → Each is auto-approved on its own (switch on) or waits in Posts (switch off). No bulk approve. CHECK / MUST FIX open one by one. |
| EC-14 | Approved, but the salon paused service | → The package rule blocks publishing. Back to Waiting. The customer is told. |
| EC-15 | Staff approves, the owner disagrees | → The approver is logged with the staff name. The owner can ask for a change (>24h) or removal. |
| EC-16 | Promo on HOLD | → Covered by the 48h Manager escalation. Seen on the Manager Dashboard. |
| EC-17 | Edit after approval near post time | → Nothing was pushed early. Edits until the 1h lock. After the lock → next slot or Support. |
| EC-18 | Channel login expired | → That channel fails → Exception Center + AE task. Other channels post. |
| EC-19 | A post has 2+ problems | → One Work queue row, one review page. Fix in any order. Approve when no MUST FIX is left. |
| EC-20 | A caption fix also clears another caption problem | → Both turn FIXED (one check; by code for Use AI fix). |
| EC-21 | Photo replaced with a pool photo | → AI made / Stock face rule (no consent needed). AI checks again at once. |
| EC-22 | No usable salon photo and the pool is empty for the group (e.g. barber) | → Only Pick photo or Delete post. The AE is asked for photos. |
| EC-23 | The owner wants a Don’t post photo anyway | → “Just this once” or “Remove from Don’t post”, confirmed by owner in app or AE by phone. OVERRIDE logged. |
| EC-24 | Face, child, other brand or claim | → Override locked. Fix, replace or delete. |
| EC-25 | Problem only on Google | → Skip Google. Other channels post. GOOGLE SKIPPED logged. |
| EC-26 | Portrait photo on Google 4:3 or Website 16:9 | → Auto-crop around the key area. Would cut >15% → fit with padding. Posters → always fit. |
| EC-27 | Spot check finds a problem the AI passed | → Hold: post stopped, counted as AI MISSED, prompt and rules reviewed. |
| EC-28 | The photo could not be sent to the AI | → No result saved, error shown. Never CHECK / MUST FIX “because no photo”. |
| EC-29 | Salon staff tries to confirm an override | → Not allowed. Only the owner in the app or the AE by phone. |
| EC-30 | A post deleted by mistake | → Undo until the 1h lock before post time. Logged. |

### 8. Acceptance criteria

| Mã / mục | Nội dung |
| --- | --- |
| AC-01 | Every post gets an AI label before any person sees it. |
| AC-02 | The route is set by rules (post type, package), not by people. |
| AC-03 | MUST FIX blocks approval. CHECK needs a glance. PASSED auto-approves when the switch is on (Spot check 5 a day). |
| AC-04 | Issues show per channel and on the image (boxes, safe area). |
| AC-05 | Regular posts auto-post by default (explained to the customer, AE talk track). Promo / poster always need customer or AE approval, else HOLD. |
| AC-06 | The customer can ask for changes until 24h before. Plan posts offer Post it / Don’t post (reason, 2 free replacements a month) / Change date. |
| AC-07 | Approve moves the post to Ready. Publishing is Module 10. |
| AC-08 | Every decision logs who, when, label and reason. The final approver is always recorded. |
| AC-09 | Our scheduler posts at post time. Nothing is pushed to Meta early. Edits lock 1h before. |
| AC-10 | One review page per post shows every problem with its own fixes. Every change is checked again at once: by code only for Use AI fix, by the AI for the rest. |
| AC-11 | Overrides follow the 3 tiers. Law / platform problems can never be overridden. Every override logs scope and who confirmed. |
| AC-12 | Pick photo offers Salon photos first, then the Fastboy pool. Every salon photo shows why it isn’t usable. Not advised = pick with who OK’d it. Can’t post = can’t pick. The pool shows usable photos only. |
| AC-13 | Every channel gets an auto-crop or a fit. Nothing important is cut. The choice is logged. |
| AC-14 | Profile group rules, the style board and the photo style guide are part of every AI QC call. |
| AC-15 | Auto-approve is one Admin switch per vertical, off by default, on only after the test gate (≥95% right, 0 missed faces / children, ≤5% false alarms). On before the gate = warning + logged. |
