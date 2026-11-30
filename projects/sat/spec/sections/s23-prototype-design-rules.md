# Prototype / Design Rules

- Mục: SECTION 23 · V2.35
- Nguồn: https://ai-social.iriscs.xyz/docs?doc=s23

How the prototype should look and behave, and how to add new cases without redesigning everything. The prototype is there to explain the product clearly to the team before the real build.

#### Purpose

- Show how the product works to PM, BA, QC, UX/UI and dev before the real build.

#### Design direction

- Customer screens: mobile first.
- Team screens: desktop first.
- Prototype text in English first.
- Team tool: English with Vietnamese “i” help, plus an optional “Tiếng Việt” help layer (Module 9 · Post preview / UI rule).
- Very simple, obvious actions.
- Show more detail only when it is needed.
- No technical AI words on customer or team screens.
- Team screens show problems first.
- Reuse components.
- Don’t redesign the whole product because one case changes.

#### Firm rule for Figma, AI and workers

- When adding a new case, don’t change the main navigation, the design system, the overall structure or unrelated screens.
- Only do that when the spec clearly asks for a structure change.

#### Sort every new request first

| # | Type |
| --- | --- |
| 1 | Existing module behavior |
| 2 | New rule |
| 3 | New state |
| 4 | Exception |
| 5 | Truly new capability: the only type that normally needs a talk about structure |
