# Role-Based UX/UI

- Mục: SECTION 17 · V2.35
- Nguồn: https://ai-social.iriscs.xyz/docs?doc=s17

One product with a view for each role, not four separate products. Every screen should quickly tell people where they are, whether there is a problem and what to do next.

#### Shared by every role

- The same system behind the screens, the same IDs and the same data.
- The same design and reusable parts.
- What each role sees and can do depends on the role.

#### Main path per role

| Role | Main path |
| --- | --- |
| Customer · mobile app | Onboarding → Home → Send Photos → Send Request → Review / Approve → Status. After onboarding, Home shows SEND PHOTOS and SEND REQUEST up front. |
| AE · desktop | Salon Overview → Requests → Needs My Approval → Status / History. AE doesn’t need to know how posts are made. |
| Social Team · desktop | Work Queue → Create → QC → Exceptions → Salon Detail. |
| Manager · desktop | Dashboard → Problems → Team / System Performance → click in for detail. |

#### Sidebar per role

| Role | Sidebar |
| --- | --- |
| AE | Work queue · Salons · Requests |
| Social | Work queue · Salons · Posts · Assets |
| Manager · Admin | Dashboard · Salons · Requests · Posts · Assets · Reports · Settings |

#### Sidebar rules

- TO DO comes first: Work queue for AE and Social, Dashboard for Manager.
- That is the only item with a count. A count never shows twice.
- LOOK UP items come next. Manager and Admin see all of them.
- A work item opens its detail screen directly, e.g. flagged photo → A2, request missing facts → R3, replace photos → A9.

#### Every screen answers

- Where am I?
- Is there a problem?
- What do I do next?
