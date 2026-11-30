# Dữ liệu test được phép dùng

> AI **chỉ** dùng dữ liệu có trong file này. Chưa có → ghi `[CẦN XÁC NHẬN]` trong test case, không tự tạo/tìm dữ liệu khác.
> **Không** ghi mật khẩu / token / email tài khoản ở đây — chỉ ghi tên biến trong file `.env.*`.

## 1. Client / Salon

| Môi trường | Client / Salon | Được làm | Nguồn |
|---|---|---|---|
| PRD | Client/salon #19754 | **Chỉ đọc** | QA xác nhận 2026-11-25 |
| PRD | Client/salon #12 | **Chỉ đọc** | QA xác nhận 2026-11-27 |
| DEV | Client/salon **#12** | Đọc + ghi trong phạm vi mục 5 | QA xác nhận 2026-11-30 |
| DEV | Client/salon **#3** | Đọc + ghi trong phạm vi mục 5 | QA xác nhận 2026-11-30 |
| DEV | Client/salon **#19754** | Đọc + ghi trong phạm vi mục 5 | QA xác nhận 2026-11-30 |

## 2. Tài khoản theo vai trò

| Môi trường | Vai trò | Biến trong `.env.*` | Ghi chú |
|---|---|---|---|
| DEV | `[CẦN XÁC NHẬN]` vai trò của tài khoản hiện có | `TEST_USER_EMAIL` / `TEST_USER_PASSWORD` (.env.dev) | Đăng nhập email + mật khẩu |
| DEV | Mọi tài khoản thuộc salon #12, #3, #19754 (QA xác nhận 2026-11-30: được dùng tất cả) | `[CHỜ BỔ SUNG]` tên biến trong .env.dev cho từng tài khoản / vai trò | Chưa có thông tin đăng nhập trong .env.dev → chưa dùng được |
| PRD | Tài khoản QA | Đăng nhập Google thủ công (`npm run qa:auth -- sat prd`) | Chỉ đọc |

## 3. Media dùng chung (ảnh / video)
- Thư mục: `projects/sat/media/` — `[CHỜ BỔ SUNG]` (ảnh nail mẫu, video ngắn, file sai định dạng / quá dung lượng cho case Negative).
- Chỉ dùng media không có bản quyền / thông tin cá nhân.

## 4. Social account dành cho test

| Nền tảng | Tài khoản test | Môi trường | Được làm |
|---|---|---|---|
| Facebook | `[CHỜ BỔ SUNG]` | DEV | `[CẦN XÁC NHẬN]` |
| Instagram | `[CHỜ BỔ SUNG]` | DEV | `[CẦN XÁC NHẬN]` |
| Google Business | `[CHỜ BỔ SUNG]` | DEV | `[CẦN XÁC NHẬN]` |

## 5. Tạo & dọn dữ liệu test (DEV)
- Dữ liệu do test tạo phải có tiền tố **`[AUTO-TEST]`** trong tên/tiêu đề để dễ nhận biết. `[CẦN XÁC NHẬN]`
- Test tạo dữ liệu thì **tự dọn** ở cuối test (xóa đúng bản ghi mình tạo, không xóa dữ liệu khác). `[CẦN XÁC NHẬN]`
- Không dọn được → ghi vào báo cáo để QA xử lý.
- **Chỉ ghi trong client/salon được phép ở mục 1** (DEV: #12, #3, #19754 — `project.json` → `devWriteScopes`). `fixtures/test.ts` chặn request ghi tới client/salon khác, test FAIL (QA chốt 2026-11-30).
- **Chỉ tạo + dọn loại dữ liệu QA cho phép** và **chỉ dọn dữ liệu do chính Automation tạo** (QA chốt 2026-11-30): bảng dưới ↔ `project.json` → `devTestData.kinds`. Trong code: fixture `testData.create('<loại>', …)` — kiểm tra loại trước khi tạo, xóa đúng bản ghi vừa tạo theo ID, chạy cả khi test FAIL (CLAUDE.md 3.2).

| Loại dữ liệu | Được tạo | Được xóa (chỉ bản ghi Automation tạo) | Nguồn |
|---|---|---|---|
| `[CẦN XÁC NHẬN]` (vd. ảnh trong Asset Library, ghi chú salon) | | | |

- **Chưa có loại nào được QA cho phép + hai dòng `[CẦN XÁC NHẬN]` ở trên chưa chốt → hiện chưa test nào được ghi dữ liệu trên DEV** (test ghi dữ liệu sẽ để `fixme`).

## 6. Thao tác ra bên ngoài (External Actions)

| Thao tác | DEV | PRD |
|---|---|---|
| Đăng bài thật lên Meta / Google | ❌ Không (trừ khi QA duyệt từng lần) | ❌ Không bao giờ |
| Gửi email / SMS thật cho khách | ❌ Không | ❌ Không bao giờ |
| Kết nối / ngắt social account | `[CẦN XÁC NHẬN]` | ❌ Không bao giờ |
| Thanh toán / đổi gói | `[CẦN XÁC NHẬN]` | ❌ Không bao giờ |

## 7. Chốt an toàn PRD (đã có trong code — chi tiết CLAUDE.md 3.1)
- `fixtures/test.ts`: chặn mọi request ghi + WebSocket trên PRD, khóa các đường vòng (route, page.request, newContext…); test cố ghi → FAIL.
- `scripts/check-prd-safe.mjs`: tự chạy trước `npm run qa -- sat prd`, quét spec `@prd-safe` và mọi file chúng import.
- `scripts/prd-guard-selftest.mjs`: tự kiểm tra chốt chặn offline trước mỗi lần chạy PRD.
- `assertPrdAllowed()`: chặn mở client/salon ngoài danh sách (#19754, #12 — đã đối chiếu `.env.prd` ngày 2026-11-30: `PRD_CLIENT_ID` = `PRD_SALON_IDS` = 19754, 12).
- `scopeUrlPatterns` (project.json): client/salon = WHMCS ID; URL `/salon-profile/whmcs-<id>`, API `…/aisocial/salons/<id>`, `whmcsId` và `tenant_id` (API social-account) trong query / body → request tới salon ngoài phạm vi bị chặn (PRD: mọi request; DEV: request ghi). Nguồn: mã nguồn frontend DEV 2026-11-30 — chưa đối chiếu request thực tế `[CẦN XÁC NHẬN]`; `tenant_id` = salon/client ID: QA xác nhận 2026-11-30.
- Request đọc dùng POST (nếu có): QA xác nhận → khai báo `PRD_READONLY_POST_PATHS` trong `projects/sat/.env.prd` (đường dẫn cụ thể, khớp toàn bộ).
- **Automation PRD chưa bật** (QA chốt 2026-11-30): cần khai báo host API PRD (`environments.prd.apiHosts`) và QA kiểm chứng chốt chặn: `npm run qa -- sat prd --guard-probe` → ghi `environments.prd.guardVerified`.
