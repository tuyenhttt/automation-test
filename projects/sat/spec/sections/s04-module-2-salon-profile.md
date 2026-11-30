# Module 2 — Salon Profile

- Mục: SECTION 4 · V2.35 · Phiên bản mục: DETAILED V1.9
- Nguồn: https://ai-social.iriscs.xyz/docs?doc=s04

### 1. Goal

Everything about a salon in one place. Anyone on the team looks here instead of asking. Every change is saved, so an older version can always be checked.

### 2. Roles

| Role | Does |
| --- | --- |
| Code | Saves a version for each change, keeps CRM fields locked, holds affected posts for a re-check, sends events to CRM. |
| AI | Proposes only. Never writes to the profile. Never makes a new style after onboarding. |
| Customer | Sees My salon. Edits services, style, Don’t post and photo consent. Asks to change business facts. |
| AE · Support | Approves business changes after a call. Edits services and links. Reverts mistakes. Writes internal notes. |
| Social | Proposes style and Don’t post. Prepares the brand. Updates channel status after the setup call. |
| Manager | Reads everything and can override. |

### 3. Data and states

| Field group | Source · who edits · rule |
| --- | --- |
| Business facts | Name, address, phone. From CRM. The customer asks for a change; AE/Support approves after a call. |
| Account links | Website, Instagram handle. From the customer. Customer, AE and Social can edit. Used for setup and SEO. |
| Locked system | Package, start date, add-ons, booking URL. From CRM or GoBooking. View only; changed only in CRM. |
| Services | Categories, nail services, custom “Other”, main service. From GoBooking, confirmed by the customer. Customer and AE edit. |
| Target | Age. The customer edits. |
| Capability | Lengths, complexity, techniques. The customer edits. AI or Social may suggest; the customer confirms. |
| Style | Style words, style board (3–12 looks), status. The customer edits, Social proposes. No AI remake. |
| Don’t post | From 04 dislikes and requests. AE or Social propose. “Remember this?” before saving. |
| Media & consent | “Use my photos in new posts”, terms version, time, user. The customer only. |
| Brand | Logo, colors, cover, frame, QR. Made by Social; the customer approves. |
| Channels | Status per channel. From the system, updated by Social Setup after the call. |
| Internal notes | AE and Social only. Never shown to the customer. |
| Status | Setup status, style status. Set by the system. |

| Board label | Meaning |
| --- | --- |
| REF | Inspiration, e.g. a screenshot from the internet. Never posted. |
| YOURS | The salon’s own photo. Can be posted with consent. |

| Style status | Meaning |
| --- | --- |
| auto | Made from enough onboarding info. |
| default | Not enough info yet. Needs follow-up. |
| confirmed | The customer confirmed it. |

**Each version keeps:**

**Date**

**Field**

**Before → after**

**By**

**owner, staff name, AE, Social**

**Source**

**Version number**

Keep apart: business facts ≠ package rules ≠ customer preferences ≠ one-time requests.

Other modules read the clean profile, never raw answers.

### 4. What the AI does

The AI proposes. The customer or allowed staff confirms. The AI never writes to the profile and never makes a new style after onboarding (cost control).

| Mã / mục | Nội dung |
| --- | --- |
| AI-01 | A request sounds permanent (“no more long nails”) |
| Reads | What the customer said. |
| Gives back | A suggestion such as “Avoid long nails”. |
| Then | P3 asks “Should we remember this?”. Default is one-time. Not built yet. |

| Mã / mục | Nội dung |
| --- | --- |
| AI-02 | A Don’t post label is added on P2 (dont_post_check v1, Module 5) |
| Reads | The written description of every photo of the salon. |
| Gives back | Which photos match the label. Not sure → the image is checked again. |
| Then | Matching photos stop being usable. A match with the style board shows a warning; the customer decides. |

| Mã / mục | Nội dung |
| --- | --- |
| AI-03 | A caption is written (caption v7, Module 7) |
| Reads | Style words, age target, menu and Don’t post from the profile. |
| Gives back | A caption in the salon’s voice that avoids Don’t post items. |
| Then | The profile is read only. Nothing is written back. |

| Mã / mục | Nội dung |
| --- | --- |
| AI-04 | A profile change affects scheduled posts (Module 6) |
| Reads | The post and the changed profile fields. |
| Gives back | Fixed text, from the profile only. |
| Then | Held until AI QC passes, then back on schedule. Photo swaps go to Social. |

| Mã / mục | Nội dung |
| --- | --- |
| AI-05 | AI suggests a capability |
| Reads | The salon’s photos and services. |
| Gives back | A suggested length, complexity or technique. |
| Then | Shown as a proposal. The customer confirms. Not built yet. |

### 5. Business rules

**Who changes what**

| Mã / mục | Nội dung |
| --- | --- |
| BR-01 | Business facts change only through a change request confirmed by a call. |
| BR-02 | Locked system fields are view only in the app. They change only in CRM. |
| BR-03 | Internal notes are never shown to the customer. |
| BR-04 | AI never writes to the profile. It proposes; the customer or allowed staff confirms. |
| BR-05 | Social and the customer edit the same field → the customer’s confirmed value wins. Social’s proposal stays pending. |

**Versions**

| Mã / mục | Nội dung |
| --- | --- |
| BR-06 | Every change makes a new profile version: who, when, source, before → after. |
| BR-07 | The change log is internal. The customer sees pending items only. |
| BR-08 | Support can revert a change. |

**Requests vs preferences**

| Mã / mục | Nội dung |
| --- | --- |
| BR-09 | A request is one-time by default. |
| BR-10 | It changes the profile only when the customer confirms “Remember this?” (YES, ALWAYS AVOID). |

**Style board and Don’t post**

| Mã / mục | Nội dung |
| --- | --- |
| BR-11 | The style board holds 3 to 12 looks. |
| BR-12 | REF is never posted. Only YOURS (salon photo + consent) can be posted. |
| BR-13 | No AI style remake after onboarding. |
| BR-14 | Don’t post is a red “DON’T POST THESE” section with crossed chips, so it is never mistaken for likes. |
| BR-15 | A Don’t post item that matches looks on the board shows a warning. The customer decides. |

**Photo consent**

| Mã / mục | Nội dung |
| --- | --- |
| BR-16 | Only the customer turns “Use my photos in new posts” on or off. |
| BR-17 | Off stops future use only. Posted posts stay unless the customer asks to remove them (Module 4). |
| BR-18 | The consent record is kept for audit. Turning it on again = agree to the terms again. |

**Effect on posts**

| Mã / mục | Nội dung |
| --- | --- |
| BR-19 | Profile changes apply to new posts. |
| BR-20 | Scheduled posts not yet posted that a change affects are held and checked again (Module 6). Posts not affected stay as scheduled. |
| BR-21 | AI fixes text only from the profile. A photo swap needs Social. |

**CRM sync**

| Mã / mục | Nội dung |
| --- | --- |
| BR-22 | CRM owns business facts and locked fields. Aisocial shows them read-only and sends change requests. |
| BR-23 | Approved business changes go back to CRM with who and when. |
| BR-24 | Only real events are sent (change requested, approved, rejected), not every edit. |

### 6. Screens

| Screen | Who · what for |
| --- | --- |
| P1 | Customer · My salon: every section with Edit, pending items. No change log. |
| P2 | Customer · Edit style & don’t post: style words, style board x/12, red DON’T POST THESE, SAVE CHANGES. |
| P3 | Customer · Remember this?: YES, ALWAYS AVOID or JUST FOR THIS REQUEST. |
| P4 | Customer · Photos & consent: AI content always on, photo toggle, consent record. |
| P7 | AE · Social · Salons: find a salon and open its profile. |
| P6 | AE · Social · Manager · Salon profile (internal): header, Profile / History / Notes / Requests tabs, Needs action. History (P5) is a table of every version. |

### 7. Exceptions

|  | When | Then |
| --- | --- | --- |
| EC-01 | Style board full (12) | → “Board full · remove one to add another.” No AI generation. |
| EC-02 | Down to 3 looks | → ✕ disabled. “Keep at least 3 so we know your style.” |
| EC-03 | An internet screenshot is added | → Tagged REF. Inspiration only, never posted. |
| EC-04 | Don’t post matches looks on the board | → “Matches 2 looks on your style board. Remove them?” The customer decides. |
| EC-05 | Don’t post added by mistake | → ✕ removes it. Versioned. Support can revert. |
| EC-06 | A request sounds permanent | → P3 “Should we remember this?”. One-time by default. |
| EC-07 | Style edited with posts scheduled | → Affected posts are checked again (Module 6). Most pass and stay. |
| EC-08 | The customer stops using their photos | → Future use stops. Posted posts stay. Consent record kept. Turning on again = agree again. |
| EC-09 | The customer wants a posted photo removed | → Send Request “remove post” (Module 4). Social removes it per channel. |
| EC-10 | Salon sold, new owner | → Business change request + AE call. The new owner agrees to the media terms again. The old consent stays in the log. |
| EC-11 | Staff edits, the owner disagrees | → History shows the staff name. The owner asks Support to revert. |
| EC-12 | A business change is rejected | → “Not changed · Support will contact you”. Old info stays. Reason logged. |
| EC-13 | The customer never answers the call | → The change stays pending. Old info is used. AE gets a CRM reminder. |
| EC-14 | New service in GoBooking | → “Add [service] to your content?”. Never added by itself. |
| EC-15 | Social and the customer edit the same field | → The customer’s confirmed value wins. Social’s proposal stays pending. |
| EC-16 | Price, service or hours change with posts scheduled | → Affected posts held. Text fixed by itself, back on schedule if AI QC passes. Photo swaps → Social. |

### 8. Acceptance criteria

| Mã / mục | Nội dung |
| --- | --- |
| AC-01 | Home links to My salon (P1), which shows every profile section. |
| AC-02 | Business facts change only through a confirmed change request. |
| AC-03 | Locked system fields are view only in the app. |
| AC-04 | Every change is versioned with who, when, source and before → after. The log is internal; customers see pending items. |
| AC-05 | Preferences from requests are saved only after “Remember this?” is confirmed. |
| AC-06 | A profile change never alters scheduled posts without a re-check: affected posts are held, AI fixes text only from the profile, photo swaps need Social, other posts stay. |
| AC-07 | The salon photo toggle is logged. Turning it on again needs the terms agreed again. |
| AC-08 | Internal notes are never visible to the customer. |
| AC-09 | AI proposals never write to the profile directly. |
| AC-10 | CRM gets only real change events. |
| AC-11 | No AI style remake after onboarding. The style board holds 3–12 looks. REF is never posted. |
| AC-12 | Don’t post looks clearly different from likes: red section, crossed chips, plain words. |
