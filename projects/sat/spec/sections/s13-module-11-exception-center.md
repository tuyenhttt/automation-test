# Module 11 — Exception Center

- Mục: SECTION 13 · V2.35
- Nguồn: https://ai-social.iriscs.xyz/docs?doc=s13

Where problems land when something goes wrong, like a post a platform rejects. Not detailed yet: there is only an example flow and a list of cases.

#### How a problem is handled

- The system notices the problem, for example a platform rejects a post.
- Rules or AI find the likely cause.
- If the fix is safe, it is fixed automatically and tried again.
- If not, it goes to the right person’s Work Queue (Module 8) as needing action.

#### Example problems

- Publishing failed.
- Account disconnected.
- Photo or video can’t be used.
- Platform rejected the post.
- Promotion has expired.
- Missing permission.
- No consent to post the photo.
- Customer changed something after approval.
- Error from a platform connection (API).
- Missing content or photos.

#### Still to write

- Full rules, screens, states and tests, in the standard module format.
