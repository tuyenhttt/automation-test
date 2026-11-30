# Project SAT — Social Tool

> Quy tắc **riêng** của project này. Quy tắc chung: `CLAUDE.md` ở gốc repo. Cấu hình máy đọc: `project.json` (cùng thư mục).

## 1. Thông tin

| Mục | Giá trị |
|---|---|
| Ứng dụng | Social Tool |
| Tracker | Linear — team **SAT** (Social Automation Tool), mã task `SAT-xxx` |
| DEV | https://dev.fastboysocial.dev — test đầy đủ. Đăng nhập email + mật khẩu (`.env.dev`) |
| PRD | https://fastboysocial.dev — **chỉ đọc**. Đăng nhập **Google thủ công** bởi QA: `npm run qa:auth -- sat prd` |
| Phạm vi PRD | Client / salon **#19754 và #12** (client và salon là cùng một đối tượng) — `.env.prd`: `PRD_CLIENT_ID`, `PRD_SALON_IDS` (đối chiếu 2026-11-30: cả hai = `19754,12`, khớp `project.json` → `prdScopes` và `context/TEST_DATA.md`) |
| Automation PRD | **Chưa bật** (QA chốt 2026-11-30). Thiếu: host API PRD (`environments.prd.apiHosts = null`) và kiểm chứng chốt chặn trên PRD thật (`guardVerified = null`). Tự kiểm tra offline: `npm run qa:selftest -- sat` (đạt 2026-11-30, 15/15) |
| Tài khoản PRD | Chưa xác nhận chỉ đọc (`accountReadOnly = null`) → **coi như có quyền ghi** (không giả định) |
| API | DEV: `https://sys.dev.social.fastboy.dev`, tiền tố `/v1/mixpost/` (mã nguồn frontend DEV, 2026-11-30). PRD: chưa biết `[CẦN XÁC NHẬN]` |
| Định danh client/salon | **WHMCS ID** (UI hiển thị `#<id>`; client = salon). URL app `/salon-profile/whmcs-<id>`; API `…/aisocial/salons/<id>`, tham số / body `whmcsId`; API social-account: tham số / body `tenant_id` = salon/client ID (**QA xác nhận 2026-11-30**) → `scopeUrlPatterns`. Nguồn còn lại: khảo sát bundle frontend DEV 2026-11-30 + repo QA cũ (`/salon-profile/whmcs-3427`); **chưa đối chiếu request thực tế** (`.env.dev` chưa có tài khoản) `[CẦN XÁC NHẬN]` |
| Phiên bản deploy | Không có endpoint. DEV: mã hash bundle frontend trên `/login` (`/assets/index-<hash>.js`) → chỉ phát hiện deploy **frontend**; backend → giới hạn 24 giờ. PRD: chưa cấu hình (chưa bật PRD) |
| Ghi dữ liệu DEV | Chỉ salon/client **#12, #3, #19754** (`devWriteScopes`, theo `context/TEST_DATA.md`). Loại dữ liệu được tạo/xóa: **chưa có** (`devTestData.kinds = []`) → chưa test nào tạo dữ liệu |
| Spec | https://ai-social.iriscs.xyz/docs (không cần đăng nhập) → bản sao `spec/` (`node scripts/fetch-spec.mjs sat`). Lấy lần đầu 2026-11-30: **Spec V2.35**, 32 file, 87 màn hình (29 desktop · 58 mobile) |
| Phạm vi nền tảng | **Chỉ desktop** (AE, Social, Designer, Manager, Admin). **Không** test màn hình của Customer trên Social App (mobile) — xem `spec/screens.md` |
| Lệnh chạy | `npm run qa -- sat dev --grep @SAT-xxx` · `npm run qa -- sat prd --grep @SAT-xxx` · kiểm chứng chốt chặn: `npm run qa -- sat prd --guard-probe` |

## 2. Trạng thái Linear (QA xác nhận 2026-11-27)

Backlog, Pending, Todo, In Progress, In Review Dev, Ready for PRD, In Review PRD, Done, Canceled, Duplicate. Ánh xạ sang vai trò chung: `project.json` → `tracker.statuses`.

## 3. Đã chốt (QA)

| Ngày | Nội dung |
|---|---|
| 2026-11-27 | Mọi task cha thuộc **project Linear của phiên bản mới**, không chia FE/BE. |
| 2026-11-27 | PRD: client/salon **#19754 và #12**, khai báo ở cả `PRD_CLIENT_ID` và `PRD_SALON_IDS`. Trong test gọi `assertPrdAllowed('client', id)` hoặc `assertPrdAllowed('salon', id)`. |
| 2026-11-25 | PRD chỉ đọc, đăng nhập Google thủ công bởi QA. |
| 2026-11-30 | Áp dụng các quyết định chung ngày 2026-11-30 (CLAUDE.md 2.1): chưa bật Automation PRD; không giả định tài khoản chỉ đọc; giữ 24 giờ khi chưa có endpoint phiên bản; khảo sát cấu trúc URL/API; chỉ ghi DEV trong client được phép; Smoke đã duyệt là bắt buộc để PASS; PRD FAIL giữ trạng thái; Regression ≥ 3 lần chạy độc lập. |
| 2026-11-30 | **Spec + task Linear là nguồn requirement**, không dựa 100% vào spec. Spec khác Linear → AI báo QA (`[CẦN XÁC NHẬN] Khác spec`), QA quyết. Spec có thể thay đổi → kiểm tra mỗi lượt tự động, email khi đổi. |
| 2026-11-30 | **Chỉ test desktop**, không làm flow mobile (app của khách hàng). |
| 2026-11-30 | Đặt tên module trong context **theo spec** (Package Rules thay "Plan & Usage", Content Plan thay "Auto Schedule"…). |
| 2026-11-30 | **Duyệt Project Context** soạn từ Spec V2.35 (11 module + tổng quan, phân quyền, quy tắc chung). Câu hỏi để trả lời sau (`context/OPEN_QUESTIONS.md`) — điều trong câu hỏi vẫn `[CẦN XÁC NHẬN]`. |
| 2026-11-30 | `tenant_id` (API social-account) **là salon / client ID** → được chặn phạm vi như `whmcsId` (`scopeUrlPatterns`: query + body). |

## 4. Còn chờ QA `[CẦN XÁC NHẬN]`

1. **Cách nhận diện task của phiên bản mới** → `tracker.projectFilter` trong `project.json`. Chưa có → chỉ quét, **không xử lý** task nào.
2. **Câu hỏi về nghiệp vụ** (Project Context soạn từ Spec V2.35, QA duyệt 2026-11-30, câu hỏi để sau): [context/OPEN_QUESTIONS.md](context/OPEN_QUESTIONS.md) — 12 câu chung C1–C12 + mục "Điểm cần QA xác nhận" cuối mỗi file module. Còn thiếu: TEST_DATA theo vai trò.
3. Lưu ý: comment Linear đứng tên QA nên Linear **không** báo cho QA → mọi thông báo qua email.
4. **Tài khoản DEV**: `TEST_USER_EMAIL` / `TEST_USER_PASSWORD` trong `.env.dev` đang **trống** → chưa đăng nhập DEV được (test DEV và khảo sát request thực tế đều dừng ở bước đăng nhập). Khi có: chạy lại khảo sát `SURVEY_OUT=<file ngoài repo> npm run qa -- sat dev --label survey --grep SURVEY-01` (`tests/_explore/survey-scope.spec.ts`, chỉ đọc) để đối chiếu `scopeUrlPatterns`.
5. **Bật Automation PRD** (theo thứ tự): (a) host API của PRD → `environments.prd.apiHosts` (dự đoán dạng `sys.<…>.fastboy.dev` theo DEV — **không dùng khi chưa xác nhận**); (b) QA `npm run qa:auth -- sat prd` → `npm run qa -- sat prd --guard-probe` → 5 test GUARD PASS → yêu cầu AI ghi `environments.prd.guardVerified`.
6. **Tài khoản PRD chỉ đọc**: hệ thống có hỗ trợ tài khoản / vai trò chỉ xem không? Có → dùng cho automation PRD, ghi `environments.prd.accountReadOnly = true`. Chưa → coi như có quyền ghi.
7. **Phiên bản deploy backend**: có endpoint / header cho biết phiên bản backend không? Hiện chỉ phát hiện được deploy frontend (hash bundle).
8. ~~`tenant_id` có phải ID salon không~~ → **đã xác nhận 2026-11-30** (mục 3).
9. **Quy ước tạo & dọn dữ liệu test DEV** (`context/TEST_DATA.md` mục 5) + **loại dữ liệu Automation được tạo và xóa** (`devTestData.kinds`, vd. ảnh trong Asset Library) — chưa chốt → chưa test nào được ghi dữ liệu.
10. **Spec không khớp phiên bản**: Change Log nhắc phiên bản mới hơn nội dung chi tiết đang hiển thị (vd. M4 V1.7 / M8 V1.6 trong Change Log, nhưng mục chi tiết là V1.5 / V1.4); thẻ trang chủ cũng khác. Cần biết bản nào là chuẩn (= câu C1 trong `context/OPEN_QUESTIONS.md`).
11. **Spec chưa có nội dung**: M7 Create, M10 Schedule + Publish ("still being built"); M11–M13 chỉ có dàn ý → task thuộc các module này chỉ dựa vào Linear + QA xác nhận.

## 5. Module (chi tiết: `context/PROJECT_CONTEXT.md`)

Theo spec (desktop): Salon Profile · Package Rules · Requests · Asset Library · Content Plan · Create · Work Queue · QC + Approval · Schedule + Publish · Brandkit. Onboarding gần như toàn bộ là app khách hàng (ngoài phạm vi, chỉ test gián tiếp). Context từng module: `context/modules/` (QA duyệt 2026-11-30).
