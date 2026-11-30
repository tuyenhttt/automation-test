# Module: Create (M7) · tag `@mod-create`

> **Quy tắc:** chỉ ghi nghiệp vụ **đã xác nhận**, mỗi dòng có nguồn (`SAT-xxx`, link spec, `QA xác nhận yyyy-mm-dd`).
> **Không** lấy từ source code hay hành vi hiện tại của hệ thống. Quan sát chưa xác nhận → chỉ ghi ở mục "Quan sát, chưa xác nhận".
> Mỗi dòng có **ID, Nguồn, Ngày xác nhận**. Comment tracker chưa được QA xác nhận **không** phải nguồn. Quy tắc đã có → **sửa / thay thế** đúng dòng đó (giữ ID), nội dung cũ chuyển xuống "Lịch sử thay đổi" — không thêm dòng trùng. Requirement mới mâu thuẫn → hỏi QA/BA, không tự sửa (CLAUDE.md 5.3).
> **QA duyệt 2026-11-30** — soạn từ Spec V2.35 (chỉ phạm vi desktop). **Ngày xác nhận của mọi dòng = 2026-11-30** trừ khi ghi khác. Điều nằm trong mục "Điểm cần QA xác nhận" **vẫn là `[CẦN XÁC NHẬN]`** (QA chưa trả lời) → chưa dùng làm Expected; tổng hợp: [OPEN_QUESTIONS.md](../OPEN_QUESTIONS.md).
> Nguồn chi tiết (nguyên văn): [spec/sections/s09-module-7-create.md](../../spec/sections/s09-module-7-create.md). Khi viết Expected Result, đối chiếu nguyên văn spec + task Linear; hai bên khác nhau → `[CẦN XÁC NHẬN]`.
> ⚠️ **Spec chi tiết chưa có.** Trang mục 9 ghi "This module is still being built. Please check back later." (Phiên bản mục: DETAILED V1.9 — Brand setup: each part on or off per channel).
> ⚠️ **Toàn bộ nội dung bên dưới chưa có spec chi tiết, cần QA xác nhận trước khi dùng làm Expected.** Phần Change Log chỉ là tóm tắt lịch sử thay đổi, có thể đã bị bản sau thay thế.

## Mục đích
- Thuộc nhóm "Prepare posts": Module 4 → Module 5 → Module 6 → **Module 7 (Create)**. — `Spec V2.35 §1 The main path`
- "AI makes the post (Module 7)." — `Spec V2.35 §18 The steps`
- Main path của Social Team (desktop): Work Queue → **Create** → QC → Exceptions → Salon Detail. — `Spec V2.35 §17 Main path per role`
- Trang Status: Module 7 · Create = V1.1 · detailed. — `Spec V2.35 Status`

## Phạm vi test (desktop)
- `screens.md` chưa có màn hình nào cho Module 7. Change Log có nhắc **C1 Make post** và **C4 Templates** (`Spec V2.35 Change Log V2.17`) nhưng chưa có trong bảng màn hình.

## Tóm tắt Change Log liên quan M7 (desktop) — chưa có spec chi tiết, cần QA xác nhận

| Bản | Nội dung (tóm tắt) | Nguồn |
|---|---|---|
| V2.35 (M7 V1.9) | Trong Brand setup, mỗi phần (frame, logo, QR) có danh sách channel riêng; tắt ở channel nào thì bài trên channel đó được vẽ không có phần đó. | `Spec V2.35 Change Log V2.35` |
| V2.32 (M7 V1.6) | Poster khó chỉ cần assign cho designer; AI viết chữ trên poster bằng tiếng Anh (code kiểm tra các con số); thêm kiểu poster nổi bật hơn (Flyer, Big offer, Price list). | `Spec V2.35 Change Log V2.32` |
| V2.31 (M7 V1.5) | Request Poster / Flyer là một design job: Social của salon làm từ poster template (hoặc upload), hoặc giao designer; AE cho khách xem; khách OK thì thành poster của salon và thành 1 bài trong plan đúng ngày. Mỗi sub-task đều mở ra một màn hình / việc. | `Spec V2.35 Change Log V2.31` |
| V2.29 (M7 V1.4) | Mỗi channel theo quy tắc riêng: vẫn viết 1 caption, mỗi channel có bản riêng — Instagram, TikTok, YouTube giữ 5 hashtag đầu; link không mở được thành "link in bio" (YouTube: "link on our channel"); Facebook và Google giữ nguyên. Preview video giống từng app (TikTok, IG Reels, FB Reels, Shorts) có công tắc tô vùng app che. | `Spec V2.35 Change Log V2.29` |
| V2.28 (M7 V1.3) | Video theo package (Growth 4 trên FB + IG Reels, Ultra 8 + YouTube Shorts + TikTok), làm từ ảnh của salon (slideshow, tạm thời không có AI video); đăng lên Instagram, YouTube, TikTok để sau (giữ "not built yet"). | `Spec V2.35 Change Log V2.28` |
| V2.21 (M7 V1.2) | Packages 2026: mức caption (Starter cơ bản; Growth / Ultra có brand voice, trend, từ khóa địa phương); video không có nguồn → AI video; nguồn nhiều hơn số video của tháng → tháng sau. | `Spec V2.35 Change Log V2.21` |
| V2.20 (M7 V1.1) | Auto make thay cho "made at post date − 7 days": 1 công tắc Admin / vertical (mặc định off), ngày tạo 25–28 (mặc định 25), 08:00 giờ Việt Nam cho cả tháng sau, Monday catch-up; off → Make now. Góc bài (post angle) theo loại nội dung do code chọn (caption v6+). | `Spec V2.35 Change Log V2.20` |
| V2.18 (consistency) | Số điện thoại trong caption = MUST FIX tier Google only (Skip Google) ở M7 giống M9; edge case M7 có 22 mục. | `Spec V2.35 Change Log V2.18 (CONSISTENCY PASS)` |
| V2.17 (M7 V1.0) | Create chi tiết: làm gì theo từng loại bài, ai làm, dùng template nào; giá / ưu đãi / ngày chỉ lấy từ request hoặc profile. Plan post do code + AI làm, không cần người (post date − 7 days — đã bị V2.20 thay). Quy tắc caption (1 caption, dòng chính ≤100 ký tự, 5–10 hashtag, không có số điện thoại) và quy tắc render (crop / fit, logo tránh key area, chữ ≤20%). Request work mở Make post (C1) với bản nháp AI hoàn chỉnh; việc khó chuyển designer trong Social team (Design job, item 37). Plan video = AI video từ ảnh salon, không đổi design, Social kiểm tra từng video (item 38), dự phòng slideshow. Bài review từ Google review thật (4–5 sao, tên + chữ cái đầu họ). Template: 1 thư viện sẵn trước launch; template mới: yêu cầu → designer → dev → kiểm tra và publish trong Templates (C4); code không bao giờ chọn bản draft. | `Spec V2.35 Change Log V2.17 (RELEASE 2026-10-15 · MODULE 7 V1.0)` |

**Ngoài phạm vi (Customer · Social App):** Change Log V2.17 "Customer approves one poster version, 2 free changes" (thao tác của khách).

## Điểm cần QA xác nhận (`[CẦN XÁC NHẬN]` — QA chưa trả lời)
1. **Spec chi tiết chưa có** — mọi dòng ở trên chỉ từ Change Log; cần spec M7 hoặc task Linear trước khi viết Expected. — `Spec V2.35 §9`
2. **Phiên bản lệch:** "Phiên bản mục" = DETAILED V1.9; Change Log mới nhất ghi M7 V1.9 (V2.35); trang Status ghi Module 7 = V1.1. — `§9 header`; `Spec V2.35 Status`; `Change Log V2.35`
3. **Hashtag:** quy tắc caption 5–10 hashtag (V2.17, cũng có ở M9) vs Instagram / TikTok / YouTube chỉ giữ 5 hashtag đầu (V2.29). — `Change Log V2.17`, `V2.29`
4. **Video:** V2.21 "không có nguồn → AI video", V2.17 "AI video từ ảnh salon"; V2.28 "slideshow, tạm thời không có AI video". — `Change Log V2.17`, `V2.21`, `V2.28`
5. **Đăng video lên Instagram / YouTube / TikTok:** V2.28 ghi "để sau, not built yet", V2.30 (M10 V1.4) ghi đã làm. — `Change Log V2.28`, `V2.30`
6. **Thời điểm tạo plan post:** "post date − 7 days" (V2.17) đã bị Auto make (V2.20) thay — xác nhận chỉ dùng V2.20. — `Change Log V2.17`, `V2.20`
7. **Màn hình C1 Make post, C4 Templates** chưa có trong `screens.md`; vị trí Brand setup (V2.35) trên desktop chưa rõ. — `Change Log V2.17`, `V2.35`

## Task đã test (Done)

| Task | Nội dung | Test case | Ngày |
|---|---|---|---|

## Quan sát, chưa xác nhận
- (chưa có)

## Lịch sử thay đổi

| Ngày | ID | Nội dung cũ | Lý do / nguồn mới |
|---|---|---|---|
| 2026-11-30 | (cả file) | Khung trống | Soạn từ Spec V2.35, QA duyệt 2026-11-30 |
