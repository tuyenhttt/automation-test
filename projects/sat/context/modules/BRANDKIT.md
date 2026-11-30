# Module: Brandkit (Mục 27) · tag `@mod-brandkit`

> **Quy tắc:** chỉ ghi nghiệp vụ **đã xác nhận**, mỗi dòng có nguồn (`SAT-xxx`, link spec, `QA xác nhận yyyy-mm-dd`).
> **Không** lấy từ source code hay hành vi hiện tại của hệ thống. Quan sát chưa xác nhận → chỉ ghi ở mục "Quan sát, chưa xác nhận".
> Mỗi dòng có **ID, Nguồn, Ngày xác nhận**. Comment tracker chưa được QA xác nhận **không** phải nguồn. Quy tắc đã có → **sửa / thay thế** đúng dòng đó (giữ ID), nội dung cũ chuyển xuống "Lịch sử thay đổi" — không thêm dòng trùng. Requirement mới mâu thuẫn → hỏi QA/BA, không tự sửa (CLAUDE.md 5.3).
> **QA duyệt 2026-11-30** — soạn từ Spec V2.35 (chỉ phạm vi desktop). **Ngày xác nhận của mọi dòng = 2026-11-30** trừ khi ghi khác. Điều nằm trong mục "Điểm cần QA xác nhận" **vẫn là `[CẦN XÁC NHẬN]`** (QA chưa trả lời) → chưa dùng làm Expected; tổng hợp: [OPEN_QUESTIONS.md](../OPEN_QUESTIONS.md).
> Nguồn chi tiết (nguyên văn): [spec/sections/s27-brandkit.md](../../spec/sections/s27-brandkit.md). Khi viết Expected Result, đối chiếu nguyên văn spec + task Linear; hai bên khác nhau → `[CẦN XÁC NHẬN]`.
> Phiên bản mục spec: `V1.0 (owner 2026-11-23)`. Mục 27 **không có mã** BR / EC / AC → nguồn ghi theo tên tiểu mục; ID `BK-BR-xx`, `BK-EC-xx` do bản nháp này đánh số tuần tự (không phải số của spec).
> Spec viết theo kiểu "giống Masternail BrandKit AI Studio" và gắn thẻ `[change]`, `[default]`, `[add]`, `[fix]`, `[for now]`, `[drop]`. Bản nháp chỉ ghi hành vi của **desk** (công cụ của mình); các câu mô tả Masternail chỉ là bối cảnh.
> Ký hiệu: **[Code]** = code làm, kết quả xác định · **[AI]** = AI tạo / đánh giá (chủ quan) · **[Tạm thời]** = spec gắn `[for now]` / `FOR NOW` / `[default]`.

## Mục đích
- Đưa "BrandKit AI Studio" của Masternail vào desk với cùng các bước, sửa chỗ hỏng, theo design system của desk, kèm 1 trang liệt kê mọi kit đã tạo. — `Spec V2.35 §27 (mở đầu, owner 2026-11-23)`
- Là công cụ độc lập: tạo kit cho **bất kỳ** salon nào, kể cả salon chưa làm với mình (dùng để chào hàng). Mọi thứ cần thiết đều nhập / tải lên trong tool; salon có trong hệ thống chỉ giúp điền sẵn form. Không đụng tới bài đăng (để sau). — `Spec V2.35 §27 (mở đầu)`

## Phạm vi test (desktop)

| Mã màn hình | Tên | Vai trò | Nguồn |
|---|---|---|---|
| K1 | Brand kits — danh sách mọi kit đã tạo | AE · Social · Designer · Manager · Admin | `Spec V2.35 §27 WHERE`; `§27 USERS / ROLES` |
| K2 | New brand kit — 3 bước (Upload → AI Analyze → Brand Kit). Kit mở từ K1 bắt đầu ở bước 3 với dữ liệu đã lưu. | AE · Social · Designer · Manager · Admin | `Spec V2.35 §27 WHERE`; `§27 USERS / ROLES` |

- Vào từ: sidebar desk → Tools → "Brand kits". — `§27 WHERE`
- K1, K2 **không có** trong `screens.md` (bảng màn hình theo module 1–13).

**Ngoài phạm vi (Customer · Social App):** không có (mục 27 không có màn hình / vai trò Customer).

## Vai trò & quyền (desktop)

| Vai trò | Được làm | Không được làm | Nguồn |
|---|---|---|---|
| AE · Social · Designer · Manager · Admin | Tạo kit, sửa, export, xem **mọi** kit. Phải đăng nhập. | — (spec không nêu giới hạn theo vai trò) | `Spec V2.35 §27 USERS / ROLES (owner 2026-11-23: everyone)` |
| Chưa đăng nhập | — | Không dùng được (spec: "Signed in"; Masternail thì không kiểm tra gì). | `Spec V2.35 §27 USERS / ROLES` |

## Dữ liệu & trạng thái

### K1 — danh sách kit — `Spec V2.35 §27 WHERE`
- Cột: logo, tên salon (+ salon ID nếu là salon của mình, không thì "Not a customer"), industry, direction, made by, made at, version, PDF.
- Tìm kiếm: tên, ID. Filter: made by, industry, ours / not ours.
- Hành động: Open · Download PDF · New version · Link to a salon.
- Sắp xếp: mới nhất lên đầu.

### Bước 1 · UPLOAD — `Spec V2.35 §27 STEP 1 · UPLOAD`
| Trường | Bắt buộc | Ghi chú |
|---|---|---|
| Salon | — | Tìm salon của mình (điền sẵn tên, logo, website, địa chỉ, điện thoại) **hoặc** gõ tên salon mới. |
| Logo nền trong suốt (see-through) | Bắt buộc | |
| Logo gốc, chưa cắt nền | Không bắt buộc | Dùng để đọc màu. |
| Website | Bắt buộc **[default]** | Có ô "No website" để tick: khi đó AI làm việc từ tên, industry và địa chỉ. |
| Industry | — | Auto detect + 16 loại: Nail Salon, Hair Salon, Head Spa, Facial, Brows, Eyeliner, Lashes, Lips, Waxing, Massage, Makeup, Tattoo, Toe Nails, Pedicure/Toe Nails, Food, Other Local Business. |
| Image quality | — | 1x / 2x / 3x. |
| Address, phone **[add]** | — | Slide có hiển thị. |

### Bước 2 · AI ANALYZE — `Spec V2.35 §27 STEP 2 · AI ANALYZE`
| Phần | Ai làm | Nội dung |
|---|---|---|
| Xử lý logo | [Code] không AI | Cắt nền trơn khỏi logo; đọc tối đa 5 màu logo (mỗi màu ≥ 2% logo); xác định sáng / tối; nền rối → logo đặt trên badge. |
| Palette | [Code] | Deep = màu 1 đậm hơn · Primary = màu 1 · Support / Soft / Neutral = màu 2–4 hoặc tint của màu 1 (Neutral dự phòng #F4F1EA). Một quy tắc duy nhất, có test. |
| Direction | [Code] theo quy tắc | 1 trong 5: Holo Gradient · Soft Luxury · Modern Minimal · Bold Editorial · Noir Luxe, chọn theo logo (logo nhiều màu → màu của chính nó; logo sáng → Noir Luxe …). Font cố định theo direction (headline Cormorant Garamond / Fraunces / Jost, body Jost). Đổi được ở bước 3. |
| Đọc website | [AI] | Perplexity sonar đọc website (dịch vụ, menu, giọng văn, điểm khác biệt). |
| Viết nội dung guideline | [AI] | Gemini 2.5 Flash viết nội dung dạng JSON: brand name, industry (Auto detect), story + support line, DNA (essence, personality, promise, keywords, tone of voice), logo rules, color roles, typography pairing, brand elements, art direction, social media (gồm bài mẫu FB, IG), short-form video (gồm Reel mẫu), website & email, stationery & uniform, price menu, hashtags. Không bịa người sáng lập, giải thưởng hay giá. |
| Nhà cung cấp AI | [Tạm thời] | Owner 2026-11-23: giữ Perplexity + Gemini. **FOR NOW:** khi chưa có key Gemini / Perplexity trong .env, 2 bước này chạy trên Claude (Sonnet 5.5 đọc website bằng web tools rồi viết cùng JSON). Nhà cung cấp là 1 thiết lập. |
| Chi phí | [Code] ghi nhận | Cả 2 call đi qua packages/ai và ghi ai_runs; chi phí / kit hiện trên K1. Khoảng $0.01–0.03 / kit (Perplexity + Gemini); ≈ $0.05–0.08 / kit trên Claude; dịch tiếng Việt ≈ thêm 1 call Gemini. |

### Bước 3 · BRAND KIT — `Spec V2.35 §27 STEP 3 · BRAND KIT`
- **15 slide**, 1280 × 960, theo thứ tự: 1 Cover · 2 Contents · 3 Brand Story · 4 Brand DNA · 5 Logo System · 6 Logo Misuse · 7 Stationery (namecard, giftcard) · 8 Uniform (apron, uniform mockups) · 9 Color Palette · 10 Typography · 11 Brand Elements · 12 Art Direction · 13 Social Media (Instagram, Facebook) · 14 Short-form Video (Reels) · 15 Price Menu. Website & Email **không** hiện (để dành).
- **Sửa chữ:** brand name, story, supporting story, DNA essence, promise, keywords, tone, màu nền card và logo, menu categories, dịch vụ manicure và pedicure ("name: price", mỗi dòng 1 mục, **người** gõ — AI không bao giờ viết giá). Save & redraw.
- **Theo từng slide:** phiên bản logo (Auto, Reversed, Original, White, Black), cỡ logo, badge (None, Gold / Silver ring, circles, pills, rects), cỡ và crop badge, ô màu palette, màu apron / uniform (13 mockup), ảnh mới (shuffle).
- **Translate to Vietnamese:** giữ bản tiếng Anh; dịch 1 lần (AI ≈ $0.04), sau đó EN ⇄ VI là công tắc không dùng AI, lưu cùng kit; PDF theo ngôn ngữ đang hiển thị.
- **What AI did** cho từng kit: mọi call AI và chi phí (chi phí cũng hiện trên danh sách).
- **Download PDF** (15 trang, theo chất lượng đã chọn) · **Download** 1 slide dạng PNG.
- **Ảnh:** pool của Masternail theo industry, chép 1 lần vào storage của mình, không dùng Drive. **[Tạm thời]** pool chưa chép: salon của mình dùng ảnh đã duyệt của chính salon, salon khác dùng ảnh nail mẫu.
- **[fix]** template namecard / giftcard thiếu → card được vẽ tạm cho tới khi có file. **[fix]** logo 1 màu (Monochrome, Reversed, White, Black) là đúng 1 màu.

### Lưu / phiên bản — `Spec V2.35 §27 SAVE / VERSIONS`
- Mỗi lần export hoặc Save = 1 **phiên bản mới** của kit.
- Lưu: input, file logo, nội dung AI đã sửa, lựa chọn từng slide, PDF, các AI run.
- PDF riêng tư (link có hạn). Không dùng Drive.
- Bỏ PDF dự phòng do server tạo của Masternail **[drop]**.

### Phân loại kiểm tra: Code (xác định) / AI (chủ quan) — theo spec
- **Xác định (code):** cắt nền logo, số màu (≤5, mỗi màu ≥2%), sáng / tối, badge khi nền rối, palette (Deep / Primary / Support / Soft / Neutral, dự phòng #F4F1EA), chọn direction theo quy tắc, font theo direction, 15 slide đúng thứ tự + kích thước, giá chỉ do người nhập, EN ⇄ VI không gọi AI sau lần dịch đầu, mỗi Save / export tạo phiên bản, ghi ai_runs + chi phí, PDF 15 trang. — `§27 STEP 2`, `STEP 3`, `SAVE / VERSIONS`
- **Chủ quan (AI):** nội dung đọc từ website, toàn bộ chữ guideline (story, DNA, tone, bài mẫu…), Industry "Auto detect", bản dịch tiếng Việt; quy tắc "không bịa founders, awards, prices" là yêu cầu với nội dung AI. — `§27 STEP 2`, `STEP 3`

## Quy tắc nghiệp vụ (desktop)

| ID | Quy tắc | Nguồn |
|---|---|---|
| BK-BR-01 | Kit tạo được cho bất kỳ salon nào, kể cả salon chưa là khách hàng; salon trong hệ thống chỉ điền sẵn form. | `Spec V2.35 §27 (mở đầu)` |
| BK-BR-02 | Tất cả AE · Social · Designer · Manager · Admin tạo, sửa, export, xem mọi kit; phải đăng nhập. | `Spec V2.35 §27 USERS / ROLES` |
| BK-BR-03 | Lối vào: sidebar desk → Tools → "Brand kits". | `Spec V2.35 §27 WHERE` |
| BK-BR-04 | K1: salon của mình hiện salon ID, salon khác hiện "Not a customer"; tìm theo tên / ID; filter made by, industry, ours / not ours; mới nhất lên đầu. | `Spec V2.35 §27 WHERE` |
| BK-BR-05 | Kit mở từ K1 bắt đầu ở bước 3 với dữ liệu đã lưu. | `Spec V2.35 §27 WHERE` |
| BK-BR-06 | Bước 1: chọn salon của mình → điền sẵn tên, logo, website, địa chỉ, điện thoại; hoặc gõ tên salon mới. | `Spec V2.35 §27 STEP 1 · UPLOAD` |
| BK-BR-07 | Logo nền trong suốt là bắt buộc; logo gốc không bắt buộc (dùng đọc màu). | `Spec V2.35 §27 STEP 1 · UPLOAD` |
| BK-BR-08 | Website bắt buộc, trừ khi tick "No website" (AI dùng tên, industry, địa chỉ). [Tạm thời — `[default]`] | `Spec V2.35 §27 STEP 1 · UPLOAD` |
| BK-BR-09 | Industry: Auto detect + 16 lựa chọn; Image quality 1x / 2x / 3x; có trường Address, Phone. | `Spec V2.35 §27 STEP 1 · UPLOAD` |
| BK-BR-10 | Logo được code xử lý (không AI): cắt nền trơn, đọc tối đa 5 màu (mỗi màu ≥2%), sáng / tối, nền rối → đặt trên badge. [Code] | `Spec V2.35 §27 STEP 2 · AI ANALYZE` |
| BK-BR-11 | Palette theo 1 quy tắc: Deep = màu 1 đậm hơn · Primary = màu 1 · Support / Soft / Neutral = màu 2–4 hoặc tint màu 1; Neutral dự phòng #F4F1EA. [Code] | `Spec V2.35 §27 STEP 2 · AI ANALYZE` |
| BK-BR-12 | Direction là 1 trong 5, chọn theo quy tắc từ logo; font cố định theo direction; đổi được ở bước 3. [Code] | `Spec V2.35 §27 STEP 2 · AI ANALYZE` |
| BK-BR-13 | AI viết nội dung guideline; không bịa founders, awards hay giá. [AI] | `Spec V2.35 §27 STEP 2 · AI ANALYZE` |
| BK-BR-14 | Cả 2 call AI đi qua packages/ai và ghi ai_runs; chi phí mỗi kit hiện trên K1. | `Spec V2.35 §27 STEP 2 · AI ANALYZE` |
| BK-BR-15 | Kit có 15 slide 1280 × 960 theo đúng thứ tự đã liệt kê; không có slide Website & Email. | `Spec V2.35 §27 STEP 3 · BRAND KIT` |
| BK-BR-16 | Sửa chữ các trường đã liệt kê rồi Save & redraw. Giá dịch vụ do người gõ ("name: price", mỗi dòng 1 mục); AI không bao giờ viết giá. | `Spec V2.35 §27 STEP 3 · BRAND KIT` |
| BK-BR-17 | Tùy chỉnh theo slide: phiên bản logo (Auto, Reversed, Original, White, Black), cỡ logo, badge (None, Gold / Silver ring, circles, pills, rects), cỡ + crop badge, ô màu, màu apron / uniform (13 mockup), ảnh mới (shuffle). | `Spec V2.35 §27 STEP 3 · BRAND KIT` |
| BK-BR-18 | Dịch tiếng Việt 1 lần bằng AI, giữ bản tiếng Anh; sau đó EN ⇄ VI là công tắc không gọi AI, lưu cùng kit; PDF theo ngôn ngữ đang hiển thị. | `Spec V2.35 §27 STEP 3 · BRAND KIT` |
| BK-BR-19 | "What AI did" liệt kê mọi call AI của kit và chi phí. | `Spec V2.35 §27 STEP 3 · BRAND KIT` |
| BK-BR-20 | Download PDF 15 trang theo chất lượng đã chọn; Download 1 slide dạng PNG. | `Spec V2.35 §27 STEP 3 · BRAND KIT` |
| BK-BR-21 | Logo 1 màu (Monochrome, Reversed, White, Black) hiển thị đúng 1 màu. | `Spec V2.35 §27 STEP 3 · BRAND KIT ([fix])` |
| BK-BR-22 | Ảnh trong slide: [Tạm thời] salon của mình dùng ảnh đã duyệt của salon, salon khác dùng ảnh nail mẫu. | `Spec V2.35 §27 STEP 3 · BRAND KIT ([for now])` |
| BK-BR-23 | Mỗi lần Save hoặc export tạo 1 phiên bản mới (không ghi đè). Lưu input, file logo, nội dung AI đã sửa, lựa chọn slide, PDF, AI run. | `Spec V2.35 §27 SAVE / VERSIONS` |
| BK-BR-24 | PDF riêng tư, link có hạn; không dùng Drive. | `Spec V2.35 §27 SAVE / VERSIONS` |
| BK-BR-25 | Link to a salon: logo vào tab Brand của salon thành phiên bản logo mới (draft → approval, M5); màu Primary / Accent / Soft của kit được **đề xuất** làm màu thương hiệu. Không chuyển gì khác. (Spec: làm sau K1 / K2.) | `Spec V2.35 §27 LINK TO A SALON` |
| BK-BR-26 | Bài đăng, caption, template **không** đọc kit (để sau). | `Spec V2.35 §27 NOT NOW` |

## Ngoại lệ cần test

| ID | Khi | Thì | Nguồn |
|---|---|---|---|
| BK-EC-01 | Call AI bị lỗi | Tool báo lỗi và đưa nút Try again (không tự điền chữ có sẵn). | `Spec V2.35 §27 STEP 2 · AI ANALYZE ([change])` |
| BK-EC-02 | Tick "No website" | AI làm việc từ tên, industry và địa chỉ. | `Spec V2.35 §27 STEP 1 · UPLOAD` |
| BK-EC-03 | Logo có nền rối | Logo được đặt trên badge. | `Spec V2.35 §27 STEP 2 · AI ANALYZE` |
| BK-EC-04 | Logo ít màu (không đủ màu 2–4) | Support / Soft / Neutral dùng tint của màu 1; Neutral dự phòng #F4F1EA. | `Spec V2.35 §27 STEP 2 · AI ANALYZE` |
| BK-EC-05 | Salon không phải khách hàng | K1 hiện "Not a customer"; ảnh slide dùng ảnh nail mẫu [Tạm thời]. | `Spec V2.35 §27 WHERE`; `§27 STEP 3 ([for now])` |
| BK-EC-06 | Thiếu file template namecard / giftcard | Card được vẽ (slide không bị trống). | `Spec V2.35 §27 STEP 3 · BRAND KIT ([fix])` |
| BK-EC-07 | Chưa có key Gemini / Perplexity trong .env | Hai bước AI chạy trên Claude qua packages/ai. [Tạm thời] | `Spec V2.35 §27 STEP 2 · AI ANALYZE (FOR NOW)` |

## Tiêu chí chấp nhận

| ID | Tiêu chí | Nguồn |
|---|---|---|
| — | Mục 27 **không có** phần Acceptance criteria. Không tự đặt tiêu chí; khi viết test case dùng các BK-BR / BK-EC ở trên + task Linear. | `Spec V2.35 §27` |

## Liên quan tới module khác
- **M5 Asset Library:** Link to a salon → logo vào tab Brand thành phiên bản logo mới (draft → approval). — `§27 LINK TO A SALON`
- **Salon (M2 / dữ liệu salon):** tìm salon của mình để điền sẵn tên, logo, website, địa chỉ, điện thoại. — `§27 STEP 1 · UPLOAD`
- **M12 Reporting / AI cost:** call AI ghi ai_runs qua packages/ai (chi phí / kit). — `§27 STEP 2 · AI ANALYZE`
- **M7 Create / bài đăng:** hiện **không** đọc kit. — `§27 NOT NOW`

## Điểm cần QA xác nhận (`[CẦN XÁC NHẬN]` — QA chưa trả lời)
1. **Phiên bản:** dòng "Phiên bản mục" = V1.0 (owner 2026-11-23); Change Log V2.33 chỉ ghi "new Section 27" (không số phiên bản); trang Status / mục lục không liệt kê mục 27 ("Nhóm: không có trong mục lục"). — `§27 header`; `Change Log V2.33`; `Spec V2.35 Status`
2. **Sidebar:** §27 ghi "Desk sidebar → Tools → Brand kits", nhưng §17 (Sidebar per role) không có mục Tools cho vai trò nào. — `§27 WHERE`; `§17 Sidebar per role`
3. **Chi phí trên K1:** §27 ghi chi phí / kit hiện trên K1, nhưng danh sách cột K1 không có cột chi phí. — `§27 WHERE`, `STEP 2`, `STEP 3`
4. **Nhà cung cấp AI trên DEV:** Perplexity + Gemini hay Claude (FOR NOW)? Ảnh hưởng tới "What AI did" và chi phí hiển thị. — `§27 STEP 2 · AI ANALYZE`
5. **Quy tắc chọn direction bị cắt:** "colorful → its own colors; light logo → Noir Luxe …" — thiếu quy tắc đầy đủ cho 5 direction; cũng chưa có bảng direction → font. — `§27 STEP 2 · AI ANALYZE`
6. **Industry:** danh sách có cả "Toe Nails" và "Pedicure/Toe Nails" — có phải 2 lựa chọn riêng? — `§27 STEP 1 · UPLOAD`
7. **Màu khi Link to a salon:** đề xuất "Primary / Accent / Soft" nhưng palette chỉ có Deep / Primary / Support / Soft / Neutral (không có Accent). — `§27 LINK TO A SALON`, `STEP 2`
8. **Link to a salon** ghi "built after K1/K2" — đã có trên DEV chưa, có đưa vào phạm vi test không? — `§27 LINK TO A SALON`
9. **Các mục tạm thời** (`[default]` Website bắt buộc + "No website", `[for now]` ảnh mẫu / pool chưa chép, FOR NOW Claude, card vẽ tạm) — có dùng làm Expected không, hay chờ bản chính thức? — `§27 STEP 1`, `STEP 2`, `STEP 3`
10. **Thời hạn link PDF** ("link that expires") không ghi bao lâu. — `§27 SAVE / VERSIONS`
11. **"New version" trên K1** khác gì với Save / export trong K2 (đều tạo phiên bản mới)? — `§27 WHERE`, `SAVE / VERSIONS`
12. **Hiển thị theo Image quality** 1x / 2x / 3x: chỉ ảnh hưởng PDF / PNG tải về hay cả màn hình? Spec chỉ ghi "Download PDF (… at the chosen quality)". — `§27 STEP 1`, `STEP 3`

## Task đã test (Done)

| Task | Nội dung | Test case | Ngày |
|---|---|---|---|

## Quan sát, chưa xác nhận
- (chưa có)

## Lịch sử thay đổi

| Ngày | ID | Nội dung cũ | Lý do / nguồn mới |
|---|---|---|---|
| 2026-11-30 | (cả file) | Khung trống | Soạn từ Spec V2.35, QA duyệt 2026-11-30 |
