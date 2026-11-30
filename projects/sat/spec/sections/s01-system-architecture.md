# System Architecture

- Mục: SECTION 1 · V2.35
- Nguồn: https://ai-social.iriscs.xyz/docs?doc=s01

How the parts of Aisocial fit together and connect to the CRM. Every role works on the same data; each just sees its own view.

#### The main path

- Set up the salon: Module 1 (Onboarding) → Module 2 (Salon Profile) → Module 3 (Package Rules).
- Prepare posts: Module 4 (Request / Ticket) → Module 5 (Asset Library) → Module 6 (Content Plan) → Module 7 (Create).
- Get them out: Module 8 (Work Queue) → Module 9 (QC + Approval) → Module 10 (Schedule + Publish).
- Problems go to Module 11 (Exception Center). Results go to Module 12 (Reporting).
- Module 13 (Management Dashboard) sits on top of all this.

#### Link to the CRM

- Aisocial and the CRM send updates to each other, both ways (see CRM ↔ Aisocial sync).

#### One system for every role

- Customer, AE, Social Team and Manager share the same data and the same IDs.
- Each role sees only the view it needs.

#### Later, optional: chat apps

- One day, customers may also use ChatGPT, through a connector (MCP), to reach the same Aisocial system.
- This is optional. The Business App stays the main way customers use Aisocial.
- The CRM also connects to that same system.
