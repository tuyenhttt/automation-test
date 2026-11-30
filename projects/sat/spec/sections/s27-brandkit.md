# Brandkit

- Mục: SECTION 27 · V2.35 · Phiên bản mục: V1.0 (owner 2026-11-23) · Nhóm: (không có trong mục lục)
- Nguồn: https://ai-social.iriscs.xyz/docs?doc=s27

Owner 2026-11-23: BrandKit — the Masternail "BrandKit AI Studio" (masternail/brandkit, route /brandkit-tool) brought into the

desk with the same steps, fixed where it is broken, in the desk's design system, plus a page of every kit made.

A tool on its own: a kit can be made for ANY salon, also one that has never worked with us (a sales pitch). Everything it

needs is typed or uploaded in the tool; a salon in the system only fills the form for you. Posts are not touched (later).

USERS / ROLES (owner 2026-11-23: everyone)

AE · Social · Designer · Manager · Admin: make kits, edit, export, see every kit. Signed in (Masternail: no check at all).

##### WHERE

Desk sidebar → Tools → "Brand kits".

- K1Brand kits — every kit made: logo, salon name (+ salon ID when it is one of ours, else "Not a customer"), industry,

direction, made by, made at, version, PDF. Search (name, ID), filters (made by, industry, ours / not ours). Open · Download

PDF · New version · Link to a salon. Newest first.

- K2New brand kit — the 3 steps below. A kit opened from K1 starts at step 3 with what was saved.

STEP 1 · UPLOAD (as Masternail)

- Salon: search our salons (fills name, logo, website, address, phone) OR type a new salon's name. [change] Masternail only

listed salons in its database, and that list fails to load on dev.

- Logo, see-through (required) · Original logo, not cut out (optional, read for colors) · Website (required in Masternail;

[default] kept required, with "No website" to tick: then the AI works from name, industry and address) · Industry (Auto

detect + 16: Nail Salon, Hair Salon, Head Spa, Facial, Brows, Eyeliner, Lashes, Lips, Waxing, Massage, Makeup, Tattoo,

Toe Nails, Pedicure/Toe Nails, Food, Other Local Business) · Image quality 1x / 2x / 3x.

- [add] Address and phone (the slides show them; Masternail read them from its database only).

STEP 2 · AI ANALYZE (as Masternail)

- Code, no AI: cut a plain background off the logo, read up to 5 logo colors (each ≥ 2% of the logo), light or dark, a busy

background → the logo goes on a badge. Palette: Deep = color 1 darker · Primary = color 1 · Support / Soft / Neutral =

colors 2–4 or tints of color 1 (Neutral falls back to #F4F1EA). One rule with tests [change: Masternail has three setters

that disagree on which colors win].

- Direction: one of 5 (Holo Gradient · Soft Luxury · Modern Minimal · Bold Editorial · Noir Luxe) picked by rule from the

logo (colorful → its own colors; light logo → Noir Luxe …); fonts fixed per direction (Cormorant Garamond / Fraunces / Jost

headlines, Jost body). Can be changed in step 3.

- AI (owner 2026-11-23: keep Masternail's providers for now): Perplexity sonar reads the website (services, menu, tone, what

sets it apart); Gemini 2.5 Flash writes the guideline's words as JSON: brand name, industry (Auto detect), story + support

line, DNA (essence, personality, promise, keywords, tone of voice), logo rules (clear space, minimum size, on light / dark /

photo), color roles, typography pairing, brand elements (motifs, pattern rules), art direction, social media (avatar,

content balance, caption style, sample FB and IG post), short-form video (theme, logo rule, text overlay, sample Reel),

website & email, stationery & uniform, price menu (categories, readability), hashtags. No invented founders, awards or prices.

- [change] Both calls go through packages/ai and write ai_runs (cost per kit shown on K1). [change] When a call fails the

tool says so and offers Try again; Masternail silently filled in preset words.

- About $0.01–0.03 a kit (one sonar + one Gemini Flash call); translating to Vietnamese ≈ one more Gemini call.
- FOR NOW (owner 2026-11-23): until the Gemini and Perplexity keys are in .env, the same two steps run on Claude

(Sonnet 5.5 reading the website with the API's web tools, then writing the same JSON), also through packages/ai. The

provider is one setting; with the keys in, it goes back to Perplexity + Gemini. About $0.05–0.08 a kit on Claude.

STEP 3 · BRAND KIT (as Masternail)

- 15 slides, 1280 × 960, in the order Masternail shows them (its run-time order, not its base list): 1 Cover · 2 Contents ·

3 Brand Story · 4 Brand DNA · 5 Logo System · 6 Logo Misuse · 7 Stationery (namecard, giftcard) · 8 Uniform (apron,

uniform mockups) · 9 Color Palette · 10 Typography · 11 Brand Elements · 12 Art Direction · 13 Social Media (Instagram,

Facebook) · 14 Short-form Video (Reels) · 15 Price Menu. Website & Email is in Masternail's code but never shown: kept

out, ready to add.

- Edit words: brand name, story, supporting story, DNA essence, promise, keywords, tone, card and logo background colors,

menu categories, manicure and pedicure services ("name: price", one per line, typed by the person: the AI never writes a

price). Save & redraw.

- Per slide: logo version (Auto, Reversed, Original, White, Black), logo size, badge (None, Gold / Silver ring, circles,

pills, rects), badge size and crop, palette swatches, apron / uniform color (13 mockups), new photos (shuffle).

- Translate to Vietnamese [change: the English is kept; translated once (AI ≈ $0.04), then EN ⇄ VI is a switch with no AI,

saved with the kit; the PDF is in the language shown] · What AI did per kit (every AI call and its cost; the cost on the

list) · Download PDF (15 pages, at the chosen quality) · Download one slide as PNG.

- Photos: Masternail's pool per industry (synced from a Drive folder every 12h) [change: copied once into our storage, no

Drive]. [for now] the pool is not copied yet: a salon of ours uses its own approved photos, others get sample nail photos.

[fix] the namecard and giftcard templates are missing in Masternail (the slide stayed blank): the cards are drawn until

the files are added. [fix] the one-colour logos (Monochrome, Reversed, White, Black) are one colour; Masternail's

part-by-part mixing erased most logos' names and stays a choice.

##### SAVE / VERSIONS

- Each export or Save is a new version of the kit (Masternail overwrote one row and one Drive file, and a new run wiped it).
- Kept: the inputs, the logo files, the AI's words as edited, the per-slide choices, the PDF, the AI runs.
- The PDF stays private (link that expires; Masternail shared it with "anyone with the link"). No Drive.
- [drop] Masternail's server-made fallback PDF (its colors are always the default purple: it reads the wrong field).

LINK TO A SALON (owner 2026-11-23: yes; built after K1/K2)

A kit for a salon that later signs up can be linked to it: the logo goes to its Brand tab as a new logo version (draft →

approval, M5) and the kit's Primary / Accent / Soft colors are offered as its brand colors. Nothing else moves.

##### NOT NOW

Posts, captions and templates do not read the kit (Masternail's video captions read brand name, story and tone; later).
