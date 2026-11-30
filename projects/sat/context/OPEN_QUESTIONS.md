# Câu hỏi còn mở — Project Context SAT (Spec V2.35)

> Context soạn từ Spec V2.35 (lấy 2026-11-30, chỉ phạm vi desktop) — **QA đã duyệt 2026-11-30, câu hỏi để trả lời sau.** Nguyên văn spec: `projects/sat/spec/sections/`.
> Điều nằm trong các câu hỏi dưới đây (và mục "Điểm cần QA xác nhận" của từng file) **vẫn là `[CẦN XÁC NHẬN]`**: test case liên quan ghi `[CẦN XÁC NHẬN]`, không tự chọn.

## Cách trả lời (trong phiên chat Claude Code)
- Ghi số câu, vd. "C1: theo Change Log; C2: không test STOCK", hoặc "WORK_QUEUE #5: badge Social đếm cả team".
- AI cập nhật đúng dòng trong context (giữ ID, ghi nguồn `QA xác nhận <ngày>`), xóa câu đã trả lời khỏi danh sách, liệt kê thay đổi trong email.

## Nội dung context

| File (trong `context/`) | Quy tắc / dòng | Câu hỏi riêng | Màn hình desktop |
|---|---|---|---|
| PROJECT_CONTEXT.md — tổng quan, phạm vi, module, luồng, quan hệ module | — | 4 | — |
| PERMISSIONS.md — vai trò, sidebar, quyền theo salon | 19 | 2 | — |
| BUSINESS_RULES.md — giờ làm việc CT, gói, dữ liệu, CRM | 18 | 2 | — |
| modules/ONBOARDING.md | 22 BR · 11 EC · 11 AC | 10 | **0** (toàn bộ là app khách) |
| modules/SALON_PROFILE.md | 23 BR · 11 EC · 10 AC | 10 | P6, P7 |
| modules/PACKAGE_RULES.md | 59 BR · 37 EC · 13 AC | 13 | R1, R2, R3, R11, R12 |
| modules/REQUESTS.md | 36 BR · 44 EC · 15 AC | 13 | T7, T8, T9, T10 |
| modules/ASSET_LIBRARY.md | 16 BR · 22 EC · 8 AC | 10 | A1, A2, A8, A9, A10 |
| modules/CONTENT_PLAN.md | 70 BR · 37 EC · 13 AC | 12 | CP1–CP5 |
| modules/WORK_QUEUE.md | 53 BR · 19 EC · 10 AC + bảng 37 loại item | 12 | W1, W2, W3, ST |
| modules/QC_APPROVAL.md | 55 BR · 30 EC · 14 AC | 15 | Q1, Q2, Q6, Q7 |
| modules/BRANDKIT.md | 26 quy tắc · 7 EC | 12 | K1, K2 |
| modules/CREATE.md | spec **chưa có** — chỉ tóm tắt Change Log | 7 | — |
| modules/SCHEDULE_PUBLISH.md | spec **chưa có** — chỉ tóm tắt Change Log | 6 | — |

## Câu hỏi chung (ảnh hưởng nhiều module) — nên trả lời trước

| # | Câu hỏi | Module bị ảnh hưởng |
|---|---|---|
| C1 | **Nội dung chi tiết spec cũ hơn Change Log.** Nhiều mục ghi phiên bản (vd. M4 V1.5, M8 V1.4) nhưng Change Log đã tới M4 V1.7, M8 V1.6; có mục ghi đúng phiên bản nhưng nội dung chưa có thay đổi của Change Log (M5 V1.8: Accept / Don't use / NOT USED YET; M6 V1.11: kéo thả, Save for later; M9 V2.10: Posts on, Channel rules check). Trang Status còn ghi phiên bản cũ hơn nữa. **Khi nội dung mục và Change Log khác nhau, theo bên nào?** | Requests, Asset Library, Content Plan, Work Queue, QC, Package Rules |
| C2 | **STOCK đã tắt toàn bộ** (Change Log V2.20, V2.26) nhưng nhiều quy tắc còn nhắc STOCK. Có test quy tắc STOCK không, hay coi là "không áp dụng"? | Asset Library, Content Plan, QC |
| C3 | Spec tự ghi **"Not built yet" / "to confirm" / "for now" / "open"** ở nhiều chỗ (AI gợi ý, notice ngoài giờ, CRM ticket "Still to build", refund…). Những quy tắc này có đưa vào phạm vi test không? | Requests, Content Plan, Work Queue, Onboarding, QC, Package Rules |
| C4 | **Luồng cần khách thao tác trên app trước** (gửi request, upload ảnh, Don't post, duyệt promo, thanh toán…) — phạm vi chỉ desktop thì chuẩn bị dữ liệu thế nào: dùng app thật (QA làm tay), AE tạo hộ trên desktop (T7), hay chỉ test phần desktop với dữ liệu có sẵn? | Hầu hết |
| C5 | **Tài khoản DEV theo vai trò** (AE, Social, Designer, Manager, Admin) — cần để test phân quyền; `.env.dev` hiện chưa có tài khoản nào. | Mọi module |
| C6 | **Quyền chưa rõ:** Admin không có trong bảng Roles của nhiều module (coi như Manager?); Designer vào màn hình nào (sidebar §17 không có Designer); AE upload ảnh ở đâu khi sidebar AE không có Assets. | Requests, Asset Library, Onboarding, Salon Profile, Package Rules |
| C7 | **Business hours** = Thứ 2–6, 9:00–18:00 giờ CT (theo M8). Áp dụng cho mọi module có SLA/hạn (M4 ghi "to confirm", M6 không định nghĩa)? Hạn "48h", "18:00" tính theo giờ làm việc hay giờ thường? | Work Queue, Requests, Content Plan, QC |
| C8 | **Tên item lệch giữa module:** item 17 M6/M4 gọi "Choose a day", M8 gọi "Request work · make it". Cùng một item? | Work Queue, Content Plan, Requests |
| C9 | **Thông báo (bell):** Change Log V2.31 "mọi item mới rung chuông người giữ" ↔ M8 BR-52/53 "không push High/Normal/Low, không alert khác". Theo bên nào? | Work Queue |
| C10 | **Màn hình "not in spec"** (P7 Salons look up, ST Settings) — có test theo prototype không, hay chờ spec? | Salon Profile, Work Queue, QC |
| C11 | **Module không có màn hình desktop** (Onboarding) — giữ trong phạm vi để test gián tiếp (P6, Work queue item 30/31) hay bỏ hẳn? | Onboarding |
| C12 | Ánh xạ module cũ → mới: "Auto Schedule" → **Content Plan**, "Plan & Usage" → **Package Rules**. Đúng ý QA? | PROJECT_CONTEXT |

Câu hỏi riêng từng module: mục **"Điểm cần QA xác nhận"** cuối mỗi file (tổng ~120 câu, nhiều câu trùng ý với C1–C12 ở trên → trả lời C1–C12 xong, AI sẽ tự đánh dấu các câu trùng).
