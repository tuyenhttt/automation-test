# Module 1 — Onboarding

- Mục: SECTION 3 · V2.35 · Phiên bản mục: LOCKED V1.7
- Nguồn: https://ai-social.iriscs.xyz/docs?doc=s03

### 1. Goal

The salon owner answers a few simple questions in about 5 minutes. From that we know what services they offer, the look they like, whether we may use their photos, and whether they have a logo. Nobody asks them again later.

### 2. Roles

| Role | Does |
| --- | --- |
| Code | Prefills from CRM, GoBooking and GoPOS. Saves each step, gates uploads on consent, counts style rounds, sets states. |
| AI | Reads the menu, builds the style, makes logo directions, checks photos. Suggests only. Never guesses race or skin tone. |
| Customer | Answers 7 steps (all can be skipped), agrees to the media terms, confirms the style, adds or picks a logo. |
| AE · Support | Confirms business info changes by phone, follows up on style, runs the setup call with Social Setup. Customer screens say “Support”. |
| Social | Connects channels on the setup call. Has the logo and Facebook cover ready before it. |
| Designer | Drafts a custom logo in 3–5 business days. |

### 3. Data and states

| Step | What it asks |
| --- | --- |
| 01 Business info | Is this your salon info? A read-only account card and 6 channels. |
| 02 Services | Services, nail services, main service, age of most clients. |
| 03 Capability | Which styles the salon does well (about 15–20 fixed photos per vertical). |
| 04 Social style | About 24 fixed samples to Like or Dislike, including avoid samples. Same deck for every salon of a vertical. |
| 05 Media & consent | AI content (always on) and the salon’s own photos (with consent). 5b = full terms. |
| 06 Your style | Style tags, 6 looks, Add your work. Up to 3 rounds (06b, 06c). |
| 07 Logo & brand | Add my logo, Create a logo, or a custom logo by a designer. |
| 07a → 08 | All set (buttons by app set-up), then Salon home. |

| Profile part | What it holds |
| --- | --- |
| Business | Name, address, booking URL, package, start date. |
| Services | Categories, nail services, custom “Other” services, main service, vertical config. |
| Target customer | Age range only. |
| Capability | What the salon does well, e.g. Short Strong · Long Some · Complex Art Limited. |
| Visual direction | Style words, plus liked and disliked sample IDs. |
| Avoid | From 04 dislikes, confirmed by the customer. |
| Media source | AI content always on. Salon photos on or off. Consent version and time. |
| Brand | Own logo, AI direction or custom designer. Colors, frame, QR to booking. |
| Style status | Auto (enough info) · Default (needs follow-up) · Confirmed. |

| State | Meaning |
| --- | --- |
| Not Started | The customer has not opened onboarding. |
| In Progress | The customer is in the 7 steps. Answers are saved each step. |
| Needs Info | Something is missing, e.g. CRM data or a connection. |
| Customer Confirmed | The customer finished the steps. |
| Ready for Setup | The team can start setup. |
| Setup In Progress | The team connects channels and prepares logo and cover. |
| Ready | Setup is done. |

| Vertical | Faces in photos · watch out |
| --- | --- |
| Hands & Feet | Nails. Faces optional, crop suggested. |
| Face | Lash, Brow, Facial, Makeup, PMU. Faces allowed, main subject. Before/after is limited in ads. |
| Hair | Hair, Barber. Faces allowed. |
| Body & Space | Spa, Massage, Waxing, Wellness. Faces limited, prefer room or product. Keep body shots modest. |
| Med spa | Botox, Laser, Injectables. Careful. Health claims and patient privacy need legal review. |

Exception flags: Missing CRM data (01) · Missing social connection (E8) · Logo needs action (E6) · Customer media consent required (E4) · Custom designer request pending (E7) · Customer requested profile correction (E2).

Each vertical config sets the sample deck (04), capability options (03), avoid samples, the face and crop rule (E3) and the default content mix.

Channel dots on 01: green = connected · orange = needs connect or info · grey = not in package.

Later modules read the clean profile, never the raw answers.

### 4. What the AI does

The AI reads and suggests. Permanent profile facts need the customer’s yes. The AI never asks for, guesses or stores race, ethnicity or skin tone. None of the onboarding AI is built in the app yet.

| Mã / mục | Nội dung |
| --- | --- |
| AI-01 | The customer adds a menu on 02 (photo or link) |
| Reads | The menu. |
| Gives back | A list of services. |
| Then | The customer checks it. Saved only after they confirm. Not built yet. |

| Mã / mục | Nội dung |
| --- | --- |
| AI-02 | Screen 06 opens |
| Reads | Confirmed services, 04 likes and dislikes, capability, uploaded photos, vertical config. |
| Gives back | 3 style words (from the tags of liked samples) and 6 looks from the vertical pool: inside capability, never a disliked one. |
| Then | Enough info → auto style, one tap LOOKS GOOD. Not enough → code uses a Default style. Not built yet. |

| Mã / mục | Nội dung |
| --- | --- |
| AI-03 | NOT MY STYLE, Add your work, or 06b |
| Reads | Looks marked ✕, new photos, 1–3 picked looks, a short note. |
| Gives back | A new round. Never repeats looks marked ✕. |
| Then | Code stops at 3 rounds. ✕ on one look only swaps it: not a round, no AI run. Not built yet. |

| Mã / mục | Nội dung |
| --- | --- |
| AI-04 | Photos are added in Add your work |
| Reads | Each photo. |
| Gives back | Blurry, duplicate, face, failed. |
| Then | Ready photos are used. Faces follow the vertical config (E3). Not built yet in onboarding. |

| Mã / mục | Nội dung |
| --- | --- |
| AI-05 | A logo file is added on 07 |
| Reads | The file. |
| Gives back | Background, colors, avatar and cover preview. |
| Then | The original is kept. Low quality → E6. Not built yet. |

| Mã / mục | Nội dung |
| --- | --- |
| AI-06 | Create a logo on 07 |
| Reads | Salon name, style, colors. |
| Gives back | 2 logo directions. One regenerate. |
| Then | The customer selects one. It is the temporary logo until a custom one is approved. Not built yet. |

### 5. Business rules

**Ask less**

| Mã / mục | Nội dung |
| --- | --- |
| BR-01 | Onboarding runs once and is not reopened. Later changes: Home → Style (E12), business info (E2), anything else = a request or Support. |
| BR-02 | Never ask again for data CRM, Sales, GoBooking or GoPOS already has. |
| BR-03 | Prefill order: GoBooking/GoPOS menu → CRM business type → Google Business Profile → website or menu (AI) → customer. |
| BR-04 | Visual choices over long forms. Every question can be skipped. |
| BR-05 | One flow for every vertical. The vertical config changes the samples, options and face rule. |

**Business info (01)**

| Mã / mục | Nội dung |
| --- | --- |
| BR-06 | Package, Start Date and Booking URL are locked for the customer. |
| BR-07 | Name, address or phone change = a change request. The salon’s AE confirms it by phone (Work queue item 30), then CRM updates. Every change is kept in History (before → after, who, when). |
| BR-08 | Website and Instagram save at once. They only prepare the setup call and are never required. |
| BR-09 | Tapping a channel opens a panel inside 01. It never leaves the screen. |

**Services and style (02–04)**

| Mã / mục | Nội dung |
| --- | --- |
| BR-10 | Nail services show only when Nails is picked. Main service shows only with 2+ categories. |
| BR-11 | Main service sets the deck weighting and content mix. Custom “Other” services never show in it. |
| BR-12 | What the salon can do (03) and the look it wants (04) are saved apart. |
| BR-13 | Capability photos and the style deck are fixed per vertical, not made by AI: the team picks and tags them. Same deck size for every salon. QC uses both later. |
| BR-14 | Dislikes on avoid samples (long nails, bling, feet, faces, dark backgrounds, AI-looking) become the Avoid list. |
| BR-15 | A new service in GoBooking or POS later → ask “Add [service] to your content?”. Never added by itself. |

**No race or skin tone**

| Mã / mục | Nội dung |
| --- | --- |
| BR-16 | No race, ethnicity or skin-tone question, field or guess. |
| BR-17 | Samples show a natural mix of hands and people. Only liked and disliked sample IDs are stored. |

**Media consent (05)**

| Mã / mục | Nội dung |
| --- | --- |
| BR-18 | Fastboy AI content is always on. My Salon Photos & Videos is on by default and can be turned off. |
| BR-19 | The consent box is never pre-ticked. The terms link is inside the box text. |
| BR-20 | Buttons: photos off → CONTINUE. On, not ticked → AGREE TO CONTINUE (disabled) + Continue without salon media. On, ticked → CONTINUE. |
| BR-21 | Consent comes before any upload. Saved: user, time, IP or device, terms version. |
| BR-22 | A new terms version must be agreed before new uploads are used under it. |

**Style (06)**

| Mã / mục | Nội dung |
| --- | --- |
| BR-23 | Enough info = services confirmed AND (5+ likes on 04 OR 3+ photos). Then the AI makes the style and the customer confirms with one tap. No team review. |
| BR-24 | Not enough info → Default style from main service and vertical. The customer goes on. AE gets a CRM task; Home shows E5. |
| BR-25 | Max 3 rounds. Add your work counts as a round. Round 2 still wrong → 06b. |
| BR-26 | 06c offers only LOOKS GOOD or USE CLOSEST MATCH. Closest match = “needs follow-up” + AE task. |
| BR-27 | ✕ on a look swaps it for another sample. It is not a round. |
| BR-28 | 06b photos: Screenshot (REF) from the phone · never posted · My own photo (YOURS) from the phone · can be posted · saved to the library · “closest” = a new mixed set from the same sample pool |

**Upload (all screens)**

| Mã / mục | Nội dung |
| --- | --- |
| BR-29 | One shared popup: choose photos → tiles (✕, Add more) → UPLOAD → each tile shows its check → DONE. |
| BR-30 | Nothing else inside: no consent box (asked on 05 or E4 first), no tips, no extra screens. |

**Logo (07)**

| Mã / mục | Nội dung |
| --- | --- |
| BR-31 | Add: PNG, JPG, SVG or PDF. The original is kept. |
| BR-32 | Create: 2 AI directions, one regenerate. |
| BR-33 | New logo by our designer (2026 sheet): Growth / Ultra get 1 new logo when they have none. Starter uses its own or one lifted from the sign or card; a new one = Upgrade (Ask Support). No price, no quote step. |
| BR-34 | CONTACT MY SUPPORT: SEND A REQUEST (tracked, a Module 4 request) or Call Support (number and hours shown). Calls are logged as a request. Chat comes later. |

**Never blocked**

| Mã / mục | Nội dung |
| --- | --- |
| BR-35 | The customer never waits on a screen. Follow-ups happen inside the team and on Home. |
| BR-36 | Nothing blocks onboarding except a file type we can’t take. |
| BR-37 | Customer screens say “Support”, never “AE”. Owner labels and internal states stay internal. |

**Posting during setup**

| Mã / mục | Nội dung |
| --- | --- |
| BR-38 | Auto or Confirmed style → the plan runs as normal. |
| BR-39 | Default or Closest match → the plan still runs. It starts with light-style posts (reviews, promos, services, notices). Social QC as normal. |
| BR-40 | Valid urgent requests and the customer’s own photos (with consent) can post anytime. |
| BR-41 | Logo not ready → posts go out without logo or frame. The logo is never a blocker. |
| BR-42 | Social has the logo and Facebook cover ready before the setup call (the picked AI direction for now). |

**Permanent or one-time**

| Mã / mục | Nội dung |
| --- | --- |
| BR-43 | Onboarding answers are permanent preferences. |
| BR-44 | After onboarding, a one-time ask (“no red nails this week”) never changes the profile. |
| BR-45 | A lasting ask (“never extra-long nails”) asks “Save this preference for future posts?” first (Module 2 P3). |

**Home (08)**

| Mã / mục | Nội dung |
| --- | --- |
| BR-46 | Main actions: SEND PHOTOS and SEND REQUEST. Shortcuts: My photos (Module 5 A3), My plan (Module 3 R4). |
| BR-47 | The Setup card lists Salon Profile, Brand Direction, Logo, Cover, Social Accounts, Frame/QR, First Content Plan. |
| BR-48 | Onboarding questions never show again unless a field must be confirmed again. |

### 6. Screens

| Screen | Who · what for |
| --- | --- |
| 01 | Customer · Business info: account card, 6 channels, Confirm or Edit. |
| 02 | Customer · Services & customers: services, nail services, main service, age. |
| 03 | Customer · Salon capability: styles the salon does well. |
| 04 | Customer · Desired social style: Like or Dislike samples. |
| 05 | Customer · Media source & consent, with the 5b terms. |
| 06 | Customer · Your salon style: tags, 6 looks, Add your work, summary. |
| 06b | Customer · Help us get it right: screenshot, own photo, pick 1–3, note. |
| 06c | Customer · Final try: LOOKS GOOD or USE CLOSEST MATCH. |
| 07 | Customer · Logo & brand: add, create, custom logo, Contact my Support. |
| 07a | Customer · All set: summary (Style · Logo · Media · Posting). Buttons by app set-up: GO Business linked → Open / Get GO Business + Go to Aisocial · inside GO Business → Back to GO Business · not linked → Go to Aisocial only. |
| 07a2 | Customer · All set when GO Business isn’t on the phone yet. |
| 08 | Customer · Salon home: Send photos, Send request, Setup card, shortcuts. |
| E1 | Customer · Resume onboarding at the last step. |
| E2 | Customer · Edit business info: change request, AE call, History. |
| E3 | Customer · Upload issues: a tag per photo. |
| E4 | Customer · Consent sheet before a later upload. |
| E5 | Customer · Home banner: help us perfect your style. |
| E6 | Customer · Logo file issues: low quality, background, wrong type. |
| E7 | Customer · A new logo by our designer: REQUEST A NEW LOGO (Growth / Ultra) or Ask Support (Starter, or a salon with a logo). |
| E7b | Customer · Custom logo requested: 3–5 business days. |
| E8 | Customer · Home: setup call, channel status, Connect myself. |
| E9 | Customer · Own website: URL saved, decided on the call. |
| E12 | Customer · Owner edits the style from Home (Module 2 P2). |
| O1 | Customer · CRM data missing: add it or leave it for the call. |
| O2 | Customer · Regenerate used up: designer or Support. |
| O3 | Customer · Package changed: entitlements worked out again. |

### 7. Exceptions

|  | When | Then |
| --- | --- | --- |
| EC-01 | The customer leaves mid-way (E1) | → Back at the last step. Answers were saved each step. |
| EC-02 | Business info is wrong (E2) | → Name, address, phone → change request, a call at a time that suits them, then CRM. The salon’s AE confirms (not Social). Kept in History. Website and IG save now. Booking URL, package, start date stay locked. |
| EC-03 | A CRM field is missing (O1) | → Never blocks. Add it or leave it for the call. |
| EC-04 | Photo issues in Add your work (E3) | → A tag per photo (blurry, duplicate, face, failed). Ready ones are used. Faces follow the vertical config. |
| EC-05 | Photos were off, later taps Send photos (E4) | → Consent sheet first, then upload. |
| EC-06 | The customer doesn’t tick consent | → Continue without salon media. AI and licensed content only. Setup goes on. |
| EC-07 | Round 2 still not right | → Goes to 06b. Then 06c is the last round. |
| EC-08 | Default style or closest match (E5) | → Home banner “Help us perfect your style” → 04 or 06. AE gets a CRM task. |
| EC-09 | The customer skips almost everything (E11) | → Default style, E5 banner, AE follow-up. |
| EC-10 | Logo file issues (E6) | → Low quality → warning, Use anyway = “Logo needs action”. Background fixed by itself. Wrong file type blocked. |
| EC-11 | Regenerate used up (O2) | → Custom logo or Support. Never a dead end. |
| EC-12 | New logo (E7) | → Growth / Ultra with no logo: REQUEST A NEW LOGO, included once. Starter: own or lifted logo; a new one = Upgrade, Ask Support. |
| EC-13 | Custom logo requested (E7b) | → “Custom logo requested”. Designer drafts in 3–5 business days, before setup ends. Approved in the app, then live. Posts go on with the AI direction. Social and AE told. |
| EC-14 | Logo not ready (E10) | → Posts go out without logo or frame. |
| EC-15 | Social not connected (E8) | → AE and Social Setup book a setup call. No day-based escalation. Home: call card, 6 channels, Connect myself. Logo and cover ready for the call. |
| EC-16 | The salon has its own website (E9) | → Optional URL. Decided on the call: new site (default), point the domain, link both, or keep the old one (Website “Limited”). No passwords in the app. |
| EC-17 | Staff did onboarding, the owner disagrees (E12) | → The owner edits the style anytime from Home. |
| EC-18 | The package changes during onboarding (O3) | → Entitlements are worked out again (e.g. custom logo now included). |
| EC-19 | The customer doesn’t agree to the terms | → AI and licensed content only. Setup is not blocked. |

### 8. Acceptance criteria

| Mã / mục | Nội dung |
| --- | --- |
| AC-01 | Onboarding is 7 steps. The customer can finish without uploading photos. |
| AC-02 | Known CRM, GoBooking and GoPOS data is prefilled. Package, Start Date and Booking URL can’t be edited by the customer. |
| AC-03 | Services are prefilled (or read from a menu) and saved only after confirmation. + Other takes free text. Nail services exist when Nails is picked. |
| AC-04 | No race, ethnicity or skin-tone question, field or guess. |
| AC-05 | Every question can be skipped. The customer never waits on a screen. |
| AC-06 | Capability and desired style are stored apart. Avoid comes from 04 dislikes. |
| AC-07 | Deck and capability options load from the vertical config. |
| AC-08 | 01 shows 6 channels as icons with a panel. IG handle and website are optional. |
| AC-09 | Name, address and phone changes reach CRM only after a Support/AE call. |
| AC-10 | Consent (05) comes before any upload. The box is never pre-ticked. Version, time and user are saved. |
| AC-11 | Enough info → auto style, one-tap confirm. Not enough → Default style, AE task, Home banner. |
| AC-12 | Max 3 style rounds, including a photo upload. After 06c only LOOKS GOOD or USE CLOSEST MATCH. |
| AC-13 | The plan runs with Auto, Confirmed or Default style (Default starts light). Urgent requests and customer photos can post anytime. |
| AC-14 | A missing logo never blocks posts. Logo and FB cover are ready before the setup call. |
| AC-15 | New logo: one REQUEST A NEW LOGO action. Growth / Ultra included once when the salon has none; Starter uses its own or a lifted logo (new one = Upgrade). E7b shows 3–5 business days. Social and AE are told. |
| AC-16 | All set shows a summary and the buttons for the salon’s app set-up. Home shows the Setup card, Send photos, Send request, and the E5 banner when needed. |
| AC-17 | Social connection follows the AE + Social Setup call. |
| AC-18 | One clean Salon Profile is made. It feeds Package Rules, Assets, Content Plan, Create and QC with no re-entry. |
| AC-19 | Onboarding is not reopened after it is done. Changes go through E12, E2 or a request. |
| AC-20 | Capability photos and the style deck are fixed per vertical (not AI-made). Same deck size for every salon. |
| AC-21 | Every upload uses the one shared popup. Consent is never asked inside it. |
