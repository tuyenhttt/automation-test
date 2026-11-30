# Project Context — Social Tool / Aisocial (phiên bản mới)

> **Quy tắc:** chỉ ghi nghiệp vụ **đã xác nhận**, mỗi dòng có nguồn (`SAT-xxx`, link spec, `QA xác nhận yyyy-mm-dd`).
> **Không** lấy từ source code hay hành vi hiện tại của hệ thống. Quan sát chưa xác nhận → chỉ ghi ở mục "Quan sát, chưa xác nhận".
> Mỗi dòng có **ID, Nguồn, Ngày xác nhận**. Comment tracker chưa được QA xác nhận **không** phải nguồn. Quy tắc đã có → **sửa / thay thế** đúng dòng đó (giữ ID), nội dung cũ chuyển xuống "Lịch sử thay đổi" — không thêm dòng trùng. Requirement mới mâu thuẫn → hỏi QA/BA, không tự sửa (CLAUDE.md 5.3).
> **QA duyệt 2026-11-30** — soạn từ Spec V2.35 (chỉ phạm vi desktop). **Ngày xác nhận của mọi dòng = 2026-11-30** trừ khi ghi khác. Điều nằm trong mục "Điểm cần QA xác nhận" **vẫn là `[CẦN XÁC NHẬN]`** (QA chưa trả lời) → chưa dùng làm Expected; tổng hợp: [OPEN_QUESTIONS.md](OPEN_QUESTIONS.md).
> Nguyên văn spec: [spec/INDEX.md](../spec/INDEX.md) · màn hình theo nền tảng: [spec/screens.md](../spec/screens.md).

## Tổng quan

| # | Nội dung | Nguồn |
|---|---|---|
| PC-01 | Aisocial vận hành mạng xã hội cho salon (chủ yếu nail), AI làm phần lớn việc lặp lại; mục tiêu phục vụ từ ~150 lên 500–1.000 salon mà không tăng người tương ứng. | Spec V2.35 §0 |
| PC-02 | Code làm phần cần chính xác & truy vết (gói, quota, trạng thái, phân quyền, đồng bộ CRM, lịch, thử lại, chặn ảnh chưa có consent, lịch sử thao tác); AI hiểu yêu cầu, học style, xem ảnh, viết caption, chấm chất lượng; người chỉ kiểm tra cuối, duyệt việc quan trọng, xử lý ca khó. | Spec V2.35 §2 |
| PC-03 | CRM giữ hồ sơ chính thức (ticket, lịch sử); Aisocial là nơi làm việc hằng ngày; dữ liệu mỗi salon chỉ ở một nơi, không nhập 2 lần. | Spec V2.35 §0, §16 |
| PC-04 | Mọi vai trò dùng chung dữ liệu và ID, mỗi vai trò một giao diện riêng. | Spec V2.35 §1, §17 |

## Phạm vi test (QA chốt 2026-11-30)

| Nền tảng | Ai dùng | Test? | Nguồn |
|---|---|---|---|
| **Desktop** (team workspace) | AE, Social (kể cả Designer), Manager, Admin | ✅ **Có** | Spec V2.35 §0, §17; QA xác nhận 2026-11-30 |
| Mobile — Social App / Business App | Customer (chủ salon) | ❌ Không | QA xác nhận 2026-11-30 |

87 màn hình trong spec: 29 desktop, 58 mobile (`spec/screens.md`, lấy 2026-11-30).

## Danh sách module

| # | Module | File context | Tag test | Spec | Màn hình desktop | Ghi chú |
|---|---|---|---|---|---|---|
| M1 | Onboarding | [modules/ONBOARDING.md](modules/ONBOARDING.md) | `@mod-onboarding` | §3 (Locked V1.7) | 0 | Toàn bộ là app khách hàng → gần như ngoài phạm vi |
| M2 | Salon Profile | [modules/SALON_PROFILE.md](modules/SALON_PROFILE.md) | `@mod-salon-profile` | §4 (V1.9) | P6, P7 | |
| M3 | Package / Service Rules | [modules/PACKAGE_RULES.md](modules/PACKAGE_RULES.md) | `@mod-package-rules` | §5 (V1.6) | R1, R2, R3, R11, R12 | Thay module cũ "Plan & Usage" |
| M4 | Request / Ticket | [modules/REQUESTS.md](modules/REQUESTS.md) | `@mod-requests` | §6 (V1.5) | T7, T8, T9, T10 | |
| M5 | Asset Library | [modules/ASSET_LIBRARY.md](modules/ASSET_LIBRARY.md) | `@mod-asset-library` | §7 (V1.8) | A1, A2, A8, A9, A10 | |
| M6 | Content Plan | [modules/CONTENT_PLAN.md](modules/CONTENT_PLAN.md) | `@mod-content-plan` | §8 (V1.11) | CP1–CP5 | Thay module cũ "Auto Schedule" |
| M7 | Create | [modules/CREATE.md](modules/CREATE.md) | `@mod-create` | §9 — **chưa có nội dung** | — | Chỉ dựa Linear + QA |
| M8 | Work Queue | [modules/WORK_QUEUE.md](modules/WORK_QUEUE.md) | `@mod-work-queue` | §10 (V1.4) | W1, W2, W3, ST | |
| M9 | QC + Approval | [modules/QC_APPROVAL.md](modules/QC_APPROVAL.md) | `@mod-qc-approval` | §11 (V2.10) | Q1, Q2, Q6, Q7 | |
| M10 | Schedule + Publish | [modules/SCHEDULE_PUBLISH.md](modules/SCHEDULE_PUBLISH.md) | `@mod-schedule-publish` | §12 — **chưa có nội dung** | — | Chỉ dựa Linear + QA |
| M11 | Exception Center | — | `@mod-exception-center` | §13 — dàn ý | — | Chưa soạn context |
| M12 | Reporting | — | `@mod-reporting` | §14 — dàn ý | — | Chưa soạn context |
| M13 | Management Dashboard | — | `@mod-management-dashboard` | §15 — dàn ý | — | Chưa soạn context |
| — | Brandkit (Tools → Brand kits) | [modules/BRANDKIT.md](modules/BRANDKIT.md) | `@mod-brandkit` | §27 (V1.0) | — | Mục 27 không có trong mục lục spec |

Module mới → thêm dòng ở đây + tạo `modules/<MODULE>.md` theo mẫu.

## Luồng chính (đường đi của một bài đăng)

| Bước | Module | Nguồn |
|---|---|---|
| Thiết lập salon | M1 Onboarding → M2 Salon Profile → M3 Package Rules | Spec V2.35 §1 |
| Chuẩn bị bài | M4 Request / Ticket → M5 Asset Library → M6 Content Plan → M7 Create | Spec V2.35 §1 |
| Đưa bài ra | M8 Work Queue → M9 QC + Approval → M10 Schedule + Publish | Spec V2.35 §1 |
| Sự cố / kết quả | M11 Exception Center · M12 Reporting · M13 Dashboard (trên cùng) | Spec V2.35 §1, §18 |
| Bước lỗi | Thành item sự cố (M11) → tự sửa hoặc giao người → bài quay lại đúng bước lỗi | Spec V2.35 §18 |

## Quan hệ giữa các module (dùng để chọn Regression)

> Bản đầu theo luồng chính (§1, §18) + mục "Liên quan tới module khác" của từng file module. QA bổ sung khi có kinh nghiệm thực tế.

| Module thay đổi | Cần chạy lại Regression của | Nguồn |
|---|---|---|
| Salon Profile | Content Plan (đổi profile → giữ & kiểm lại bài), Asset Library (Don't post, consent), Create, Work Queue (item 23, 30), Requests | Spec V2.35 §4 BR-16, BR-20, EC-07, EC-09, AI-02–04; §10 Data and states |
| Package Rules | Content Plan (quota), Asset Library / Create / QC (entitlements), Requests (class & giá), Schedule + Publish (publish gate), Work Queue (item 1–4, 11–13), Salon Profile (tab R2) | Spec V2.35 §5 Data and states, Screens; §10 Data and states |
| Requests | Package Rules (class, giá, R3/R11/R12), Work Queue (item 1, 5–10, 14, 15; T10), Content Plan (item 17), QC + Approval, Asset Library (ảnh đính kèm), Schedule + Publish (pause, take down) | Spec V2.35 §6 Roles, BR-04, BR-08, BR-13, BR-14, AI-03; §10 Data and states |
| Asset Library | Content Plan (pool ảnh, khóa ảnh), QC + Approval (Pick photo), Work Queue (item 28, 29; A2, A9), Requests (take down, A10), Package Rules (quota chỉnh ảnh) | Spec V2.35 §7 BR-04, BR-11, AI-01; §8 BR-49–53; §10 Data and states |
| Content Plan | Work Queue (item 16, 17, 23–26), QC + Approval, Schedule + Publish (khóa 1h, lỗi đăng, pause), Package Rules (quota, 1 bài/ngày/kênh) | Spec V2.35 §8 BR-08, BR-14, BR-17, BR-21, BR-26, BR-53, BR-57, BR-59–62, BR-71–75 |
| Work Queue | Gom item từ M1–M7, M9, M10 → chạy lại phần liên quan của module nguồn có item bị đổi | Spec V2.35 §10 AC-01, Data and states |
| QC + Approval | Work Queue (item 18, 20–22; công tắc Auto-approve ở ST), Content Plan (nhãn lịch, frozen post), Schedule + Publish (sau Approve), Asset Library (Pick photo) | Spec V2.35 §11 BR-03, BR-04, BR-08, BR-17, BR-39; §10 Data and states |

## Điểm cần QA xác nhận (`[CẦN XÁC NHẬN]` — QA chưa trả lời)
1. **Phiên bản spec không khớp:** Change Log nhắc phiên bản mới hơn nội dung chi tiết đang hiển thị (vd. M4 V1.7, M8 V1.6 trong Change Log; mục chi tiết là V1.5, V1.4). Nội dung chi tiết có thể chưa cập nhật — cần biết bản nào chuẩn.
2. **M7, M10 chưa có spec; M11–M13 chỉ dàn ý** → task thuộc các module này chỉ dựa vào Linear + QA xác nhận.
3. **Tên gọi app khách hàng:** §0 gọi "Business App", màn hình gọi "Social App" — cùng một app? (không ảnh hưởng vì ngoài phạm vi, chỉ để hiểu đúng task).
4. Ánh xạ module cũ: "Auto Schedule" → Content Plan, "Plan & Usage" → Package Rules — đúng ý QA?

## Lịch sử cập nhật
- 2026-11-27: Tạo khung (danh sách module theo đề xuất QA, nội dung chờ bổ sung).
- 2026-11-30: Soạn từ Spec V2.35 — đổi tên module theo spec, thêm phạm vi desktop, luồng chính, quan hệ module. **QA duyệt 2026-11-30** (câu hỏi để sau: [OPEN_QUESTIONS.md](OPEN_QUESTIONS.md)).
