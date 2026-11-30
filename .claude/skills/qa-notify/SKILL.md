---
name: qa-notify
description: Gửi email cho QA qua SendGrid MỖI KHI có việc cần QA duyệt/review của 1 project — cuối lượt qa-daily (1 email/project), hoặc trong phiên chat khi qa-approve/qa-revise/qa-manual tạo ra việc cần duyệt mới; gửi lỗi thì giữ trong projects/<key>/state/outbox/ và gửi lại lượt sau; không gửi trùng.
argument-hint: "<key>"
---

# qa-notify — email cho QA (qua SendGrid)

Project: `$ARGUMENTS`; `<p>` = `projects/<key>`.

- **Bắt buộc gửi mỗi khi có việc cần QA duyệt** — từ `qa-daily` (1 email / project / lượt) **và** từ phiên chat (`qa-approve`, `qa-revise`, `qa-manual`) ngay khi phát sinh việc cần duyệt mới. Không chỉ báo trong phiên chat — QA không phải lúc nào cũng theo dõi phiên.
- Gửi khi có **việc mới cần QA duyệt/review** (hoặc nhắc việc chờ > 1 ngày — tối đa 1 lần/ngày/việc, ghi `pendingReview.remindedAt`; task bị dừng vì lỗi; email cũ chờ gửi lại). Không có → không gửi.
- Người nhận, người gửi, API key nằm trong `.env.notify` — **không đọc, không in** file này; script tự đọc.

## Cách gửi (chống trùng — CLAUDE.md 13)
1. Ghi nội dung vào **file mới** `<p>/state/outbox/<yyyyMMdd-HHmmss>-<loại>.md` (`<loại>` = `daily` · `<TASK>` · `config-error-<fp>`). Không ghi đè file đã có.
2. `node scripts/send-mail.mjs --subject "<tiêu đề>" --body <file>` (thử không gửi thật: thêm `--sandbox`).
3. Kết quả:
   - Thành công (mã 0; script ghi dấu `<file>.sent.json`) → `<p>/state/tasks.json`: `lastNotify: { at, file, sent: true }`, xóa file khỏi `pendingNotify`.
   - In "ĐÃ GỬI TRƯỚC ĐÓ" → email này đã gửi (lượt trước bị ngắt trước khi kịp ghi state) → chỉ cập nhật state, **không** soạn lại.
   - Mỗi việc chờ duyệt trong email → lưu `tasks["<TASK>"].pendingReview`: `{ kind: "testcase" | "dev_result" | "prd_result", sentAt, emailFile, trackerStatus, requirementFp, testCaseFp, testCaseVersion, runId, resultFp, deployVersion, deploySupported, proposal, remindedAt }` (để `qa-approve` đối chiếu).
   - Lỗi → thêm file vào `pendingNotify`, ghi lỗi (chỉ dòng thông báo của script). Lượt sau: gửi lại **đúng file đó** (không soạn file mới cho cùng nội dung); nội dung mới của lượt sau gửi file riêng, đầu thư nhắc "có email lượt trước gửi chậm".
   - Thiếu cấu hình (mã 2) → ghi "Cần QA xử lý: cấu hình SendGrid trong .env.notify".
   - `--force` (gửi lại file đã gửi) **chỉ** khi QA yêu cầu trong phiên chat.

## Nội dung
**Tiêu đề:** `[QA automation][<PREFIX>] <n> việc chờ QA — <yyyy-mm-dd HH:mm>` (vd. `[QA automation][SAT] 2 việc chờ QA — 2026-11-28 09:05`)

**Thân email** (văn bản thường, dễ đọc trên điện thoại):
1. **Việc chờ bạn duyệt** — mỗi task 1 mục:
   - Mã + tiêu đề + link tracker.
   - **Dán đủ nội dung để duyệt ngay trên email** (QA có thể đọc trên điện thoại, không mở được file trên máy):
     - Test case: phiên bản (`v<n>`; bản sửa → **phần đã đổi** trước), tổng quan Automation/Manual/Hybrid · P0–P3 · số case không áp dụng DEV/PRD, câu hỏi `[CẦN XÁC NHẬN]` (kể cả **mâu thuẫn với Project Context**) lên đầu, **Expected lấy từ comment tracker** (QA duyệt test case = đồng ý dùng để test), rồi **toàn bộ** `<p>/test-cases/<TASK>.md`.
     - Requirement thay đổi: tóm tắt phần đã đổi + test case đã cập nhật.
     - Test case có **khác biệt Spec ↔ Tracker**: dán bảng "Khác biệt Spec ↔ Tracker" lên đầu (QA quyết bên nào đúng bằng `/qa-revise`).
     - Kết quả test: **kết quả task** + điều kiện PASS còn thiếu (CLAUDE.md 9.1 / 9.2) — lấy nguyên từ `<p>/state/results/<TASK>-<env>-<runId>.matrix.json` (`scripts/case-matrix.mjs`), bảng CLAUDE.md mục 10 (Feature + Smoke + Regression, phiên bản deploy hoặc "chưa kiểm tra được phiên bản deploy" / "không đọc được phiên bản deploy — phải chạy lại"), **case cần QA test tay lại** (`manualNeeded`: kết quả tay cũ hết hiệu lực vì quá 24 giờ / deploy đổi / nội dung case đổi), **file bảo vệ bị thay đổi trong lúc chạy** (nếu có), **lỗi Smoke/Regression cần QA xác nhận** (`NEW_FAIL` → liên quan task?; `OLD_FAIL_UNCONFIRMED` → bug đã biết?), **test không ổn định**, **dữ liệu chưa dọn**, đề xuất + **nguyên văn nháp comment** + trạng thái sẽ chuyển (hoặc "không đổi tracker").
     - **Case cần QA test tay**: ID, mục tiêu, các bước, Expected, môi trường.
   - **Cách duyệt:** mở phiên chat Claude Code trong repo `automation-test`, gõ đúng lệnh in sẵn:
     - `/qa-approve <TASK>` — duyệt → AI làm tiếp ngay trong phiên (task bị dừng vì lỗi: cũng dùng lệnh này để thử lại)
     - `/qa-revise <TASK> <góp ý>` — sửa / bổ sung case / trả lời câu hỏi / xác nhận lỗi Regression
     - `/qa-manual <TASK> TC03 PASS; TC05 FAIL <mô tả>` — nhập kết quả test tay
   - Ghi giờ gửi + phiên bản test case + mã lần chạy + phiên bản deploy (nội dung / phiên bản đổi sau email → AI sẽ yêu cầu duyệt lại). **Không** duyệt qua comment tracker.
2. **Spec thay đổi** (`qa-daily` Bước 0b, nếu có): phiên bản spec cũ → mới; mục nào thêm / đổi / bỏ (tiêu đề + phiên bản mục); dòng mới trong Change Log (nguyên văn, ngắn); task đang làm bị ảnh hưởng + cách xử lý (`/qa-revise <TASK> cập nhật theo spec …` hoặc `/qa-revise <TASK> giữ nguyên test case`). Spec chỉ là 1 nguồn — QA quyết.
3. **Đã làm trong lượt này** (test case, script viết / tái sử dụng, test đã chạy, test đưa vào / đề xuất gỡ khỏi regression, thay đổi Project Context / baseline…).
4. **Cần bạn xử lý** (task bị dừng sau 3 lần lỗi, phiên PRD hết hạn, chốt chặn PRD chưa kiểm chứng, cấu hình / state lỗi hoặc đã khôi phục, dữ liệu test chưa dọn, trạng thái tracker lệch, task bị hủy / done sớm, thiếu cấu hình…).
5. **Để lượt sau** (task chưa kịp xử lý).
6. **Thông báo lượt trước chưa gửi được** (nếu có).

## Bảo mật
Không mật khẩu/token/cookie/API key, không email tài khoản test, không đính kèm report/trace/video/`playwright/.auth`.
