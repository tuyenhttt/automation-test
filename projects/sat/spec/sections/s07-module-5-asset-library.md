# Module 5 — Asset Library

- Mục: SECTION 7 · V2.35 · Phiên bản mục: DETAILED V1.8
- Nguồn: https://ai-social.iriscs.xyz/docs?doc=s07

### 1. Goal

Where each salon’s photos and videos are kept. For every photo we know who sent it, whether it may be posted, and which posts used it.

### 2. Roles

| Role | Does |
| --- | --- |
| Code | Keeps salons apart, checks consent, moves states, applies reuse limits. |
| AI | Tags photos. Flags quality, near-copies, faces, children, design changes. Never sets the kind. |
| Customer | Sends and removes photos, turns photos on or off, answers “Is this your work?”, asks for a design change. |
| Social | Enhances, crops faces, fixes tags, OKs or rejects flagged photos, hides, replaces photos in posts. |
| AE | Uploads or asks for changes for the customer, with the customer’s reason. |
| Designer | Makes brand files: logo, cover, frame, poster. |
| Manager · Admin | The only ones who can Mark OK a child’s face. |

### 3. Data and states

| Kind | Rule |
| --- | --- |
| CLIENT SENT | Photo or video the customer sent. Postable only with consent ON. |
| AI MADE | Made by AI for this salon only, from its style board. Fills gaps when real photos are short. |
| STOCK | Fastboy licensed images shared by salons. Area and reuse rules apply. The pool is off for now: not listed, offered or picked. |
| BRAND | Logo, cover, frame, poster. Only the latest approved version is used. |
| INSPO | Style-board inspiration. Never posted. |

| State | Meaning |
| --- | --- |
| AVAILABLE | Can be picked. |
| PICKED | Chosen by hand. Back to Available after 48h if unused. |
| SCHEDULED | Locked to a post. A photo the plan attaches comes here directly. |
| POSTED | Went live. |
| HIDDEN | Removed by the customer, photos off or service ended. Never reused. |
| REJECTED | Can’t be used: blurry, child, Don’t post. |

**Each file keeps:**

**Salon ID**

**or STOCK**

**Source**

**Kind**

**Original and versions**

**Consent snapshot**

**Flags**

**AI tags**

**Where used**

**State and log**

Usable = Available + consent ON (real photos) + not in Don’t post + quality OK. It is checked each time, not a state.

### 4. What the AI does

The AI only describes. Code decides from its answer. A person fixes what the AI got wrong (Mark OK). Faces: the AI only says if one is there, never who.

| Mã / mục | Nội dung |
| --- | --- |
| AI-01 | A photo is uploaded (tag_asset v4) |
| Reads | The photo, the salon’s menu and its Don’t post list. |
| Gives back | Services · nail length (measured, code names short / medium / long) · shape · colors · technique · season · which post types it fits · quality (ok / dark / blurry / cut off + score) · face · child · signs it isn’t their work · too much text · the area never to crop · Don’t post matches · short tags · why |
| Then | Code decides if it is usable. Flags go to Social in the Work queue (A2). |

| Mã / mục | Nội dung |
| --- | --- |
| AI-02 | A video is uploaded (tag_video v1) |
| Reads | A few stills code takes across the video. |
| Gives back | The same as a photo, plus one line on what happens. A risk in any still counts for the whole video. |
| Then | Same as a photo. |

| Mã / mục | Nội dung |
| --- | --- |
| AI-03 | A brand file is uploaded (tag_brand v1) |
| Reads | The file and what it was uploaded as (logo, poster, cover, frame). |
| Gives back | The words on it, an offer (what, price, dates), colors, style, quality, faces, another business’s logo. |
| Then | The salon’s own logo is never flagged. Code decides as for photos. |

| Mã / mục | Nội dung |
| --- | --- |
| AI-04 | The salon adds a Don’t post label (dont_post_check v1) |
| Reads | The written description of every photo, many in one go. |
| Gives back | Which photos match the label. Not sure → it looks at the image again. |
| Then | Matching photos stop being usable. |

| Mã / mục | Nội dung |
| --- | --- |
| AI-05 | Social edits a photo (enhance, change design) |
| Reads | The original and the edited version. |
| Gives back | A “design changed” flag when colors or art look different. |
| Then | Social compares and decides (A10). Never rejected by itself. |

| Mã / mục | Nội dung |
| --- | --- |
| AI-06 | A salon is short of real photos |
| Reads | The salon’s style board and what it can do. |
| Gives back | An AI MADE image for that salon only. |
| Then | Checked for style and Don’t post before use. For now the team makes it with the image tool and uploads it as AI made. |

### 5. Business rules

**Who can use a file**

| Mã / mục | Nội dung |
| --- | --- |
| BR-01 | A salon’s file is never used for another salon. Code blocks it and logs an incident. |
| BR-02 | A real photo (CLIENT SENT) needs consent ON. |
| BR-03 | Customer photos never go into STOCK. INSPO is never posted. |
| BR-04 | Removed in the app = hidden for good. Posted posts stay unless the customer asks to take them down (Module 4). |

**Picking order**

| Mã / mục | Nội dung |
| --- | --- |
| BR-05 | Checks in order: same salon (STOCK allowed) → usable → matches what the salon can do → not in Don’t post · no child · face only with consent → not used in 60 days · not a near-copy of a recent post |
| BR-06 | A STOCK photo used in a US state is never used by another salon in that state. |
| BR-07 | Rank: CLIENT SENT → AI MADE in the salon’s style → STOCK. |

**Faces**

| Mã / mục | Nội dung |
| --- | --- |
| BR-08 | We only detect that a face is there. No face recognition, nothing biometric stored. |
| BR-09 | Adult face: OK with consent, crop is optional. Child: crop or reject, never posted. |

**Edits and design**

| Mã / mục | Nội dung |
| --- | --- |
| BR-10 | The original is never overwritten. Each edit is a linked version. |
| BR-11 | Light edits (crop, light, background) keep CLIENT SENT. Crop and resize are free. Other edits use 1 photo edit (Module 3). |
| BR-12 | Design (color, art, shape) changes only on a customer request · or AE with the customer’s reason. The result is AI MADE · logged · and uses the edit quota. Social never does it alone |
| BR-13 | AI says “design changed” after a light edit → Social compares and decides. Never rejected by itself. |

**Team actions**

| Mã / mục | Nội dung |
| --- | --- |
| BR-14 | Upload for salon asks What is it?: Salon photos · AI made · Brand or Inspiration. The person sets the kind · never the AI. AI made skips consent · the month cap and the “their work?” check |
| BR-15 | Mark OK: the AI was wrong on quality · Don’t post · adult face or design changed → a person marks it OK with a reason. Logged · can be undone. Child’s face: Manager or Admin only. Code rules have no Mark OK |
| BR-16 | Delete only a team upload made by mistake that nothing uses. Anything else → Hide. |

**What the customer sees**

| Mã / mục | Nội dung |
| --- | --- |
| BR-17 | Plain labels only: Ready · Used N× · Can’t use: reason + tip · Similar to another. |
| BR-18 | Never internal states or kinds. |

### 6. Screens

| Screen | Who · what for |
| --- | --- |
| A1 | Social · Asset library: one salon at a time, filters, Upload for salon. |
| A2 | Social · Asset detail: “Can this be posted?” checklist and the actions. |
| A3 | Customer · My photos: photos with plain labels, photos on or off. |
| A4 | Customer · Upload check: the result right after sending, “Is this your work?”. |
| A5 | Customer · Send photos: consent, tips, pick and upload. |
| A6 | Customer · Photo detail: status, where used, Remove. |
| A7 | Customer · Remove photo: confirm, and take down posts if wanted. |
| A8 | Social · Reject + reason: a reason with a tip for the customer. |
| A9 | Social · Replace in posts: a new photo for each scheduled post. |
| A10 | Social · Change design: a new AI MADE version from a request. |

### 7. Exceptions

|  | When | Then |
| --- | --- | --- |
| EC-01 | A photo of another salon is picked | → Code blocks it and logs an incident. |
| EC-02 | A STOCK photo was used in the same state | → Blocked for good for other salons there. Hidden in pickers. |
| EC-03 | Near-copy upload | → Grouped. The best one is main. The others are not reused for 30 days. |
| EC-04 | Blurry, dark, nails cut off | → Can’t use: reason + tip. Social may enhance it. |
| EC-05 | Adult face | → OK with consent. Crop offered. No recognition. |
| EC-06 | Child in the photo | → Never posted. Crop or reject. Customer sees “Can’t use: shows a child”. |
| EC-07 | Customer turns photos off | → No new use. Social replaces them in scheduled posts. Posted posts stay. |
| EC-08 | Customer removes a photo | → Hidden, never reused. Posted posts stay unless they ask to take them down. |
| EC-09 | AI thinks the design changed | → Social decides. The original is kept. |
| EC-10 | AI MADE image matches Don’t post | → Rejected when made. |
| EC-11 | Social tries to post INSPO | → Code blocks it. |
| EC-12 | Picked by hand, not used in 48h | → Back to Available. Attached by the plan → Scheduled, no 48h. |
| EC-13 | The post is cancelled | → The photo is back to Available. |
| EC-14 | The salon ends its service | → All files hidden. Kept as the terms say. |
| EC-15 | Looks like someone else’s work | → Their work? ✕. Not postable until the customer answers Yes. |
| EC-16 | Video too long or wrong format | → Converted by itself. Social trims it, no content change. |
| EC-17 | Same salon reuse within 60 days | → Blocked unless the customer asks. |
| EC-18 | A new logo is approved | → The new version is used. The old one is kept, never picked. |
| EC-19 | Photo edits over the package limit | → $30 add-on (Module 3). The customer confirms first. |
| EC-20 | Customer wants a different color or design | → Allowed. The new version is AI MADE, logged, uses the edit quota. |
| EC-21 | AE asks for a design change for the customer | → Allowed only with the customer’s reason logged. |
| EC-22 | Social changes the design on its own | → Not allowed. |
| EC-23 | Customer doesn’t like the photo on a plan post | → The team picks another from the library. No new AI image. The customer doesn’t pick. |

### 8. Acceptance criteria

| Mã / mục | Nội dung |
| --- | --- |
| AC-01 | Every file has a salon ID (or STOCK), source, kind and full log. |
| AC-02 | Picking another salon’s file is impossible in code. |
| AC-03 | Originals are never overwritten. Every edit is a linked version. |
| AC-04 | Only usable files can be picked. INSPO never. |
| AC-05 | Consent off stops new use at once and flags scheduled posts for a new photo. |
| AC-06 | Faces are detected, never identified. Children are never posted. |
| AC-07 | Reuse limits (60 days per salon, STOCK once per state) are enforced by code. |
| AC-08 | Design changes happen only with a logged customer request and make the file AI MADE. |
| AC-09 | Customers see plain labels with a reason and tip, never internal states. |
