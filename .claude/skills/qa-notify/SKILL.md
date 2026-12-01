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
0. **Đối soát trước** (E1): `node scripts/outbox-status.mjs <key>` → `unsent` = email lượt trước chưa gửi được → gửi lại **đúng file đó** (bước 3); `problems` (state trỏ tới email chưa gửi / không còn) → ghi 1 dòng ở "Cần bạn xử lý".
1. Ghi nội dung vào **file mới** `<p>/state/outbox/<yyyyMMdd-HHmmss>-<loại>.md` (`<loại>` = `daily` · `<TASK>` · `config-error-<fp>`). Không ghi đè file đã có.
2. **Xuất Excel đính kèm** (QA chốt 2026-11-30 — chi tiết nằm trong file, email chỉ tóm tắt):
   - Mỗi task có test case / kết quả trong email → `node scripts/export-xlsx.mjs <key> <TASK>` → `<p>/test-cases/<TASK>.xlsx` (sheet "Test cases" theo mẫu QA + cột kết quả các lần chạy; sheet "Câu hỏi": câu hỏi `[CẦN XÁC NHẬN]`, khác biệt Spec ↔ Tracker, Expected lấy từ comment).
   - Có câu hỏi Project Context còn mở được nhắc trong email → `node scripts/export-xlsx.mjs <key> --context` → `<p>/context/OPEN_QUESTIONS.xlsx`.
   - Xuất lỗi → vẫn gửi email, ghi "chưa xuất được file Excel — xem `<p>/test-cases/<TASK>.md`".
3. `node scripts/send-mail.mjs --subject "<tiêu đề>" --body <file> --attach <xlsx> [--attach <xlsx> …]` (thử không gửi thật: thêm `--sandbox`). Chỉ đính kèm `.xlsx` vừa xuất.
4. Kết quả:
   - Thành công (mã 0; script ghi dấu `<file>.sent.json`) → `<p>/state/tasks.json`: `lastNotify: { at, file, sent: true }`, xóa file khỏi `pendingNotify`.
   - In "ĐÃ GỬI TRƯỚC ĐÓ" → email này đã gửi (lượt trước bị ngắt trước khi kịp ghi state) → chỉ cập nhật state, **không** soạn lại.
   - Mỗi việc chờ duyệt trong email → **script ghi** `pendingReview` (E2 — dấu vân tay requirement / test case / báo cáo, kết quả case-matrix, phiên bản deploy, mã duyệt do script tự tính; AI không tự ghi): `node scripts/qa-state.mjs <key> pending <TASK> --kind testcase|dev_result|prd_result --email <file outbox> --tracker-status "<trạng thái tracker lúc gửi>"`. Mã 5 (vd. báo cáo bị sửa sau khi chạy, requirement đổi chưa xử lý) → **không** coi là đã gửi duyệt; ghi "Cần bạn xử lý". Nhắc lại việc chờ: `remindedAt` (Edit).
   - Lỗi → thêm file vào `pendingNotify`, ghi lỗi (chỉ dòng thông báo của script). Lượt sau: gửi lại **đúng file đó** (không soạn file mới cho cùng nội dung); nội dung mới của lượt sau gửi file riêng, đầu thư nhắc "có email lượt trước gửi chậm".
   - Thiếu cấu hình (mã 2) → ghi "Cần QA xử lý: cấu hình SendGrid trong .env.notify".
   - `--force` (gửi lại file đã gửi) **chỉ** khi QA yêu cầu trong phiên chat.

## Nội dung
**Tiêu đề:** `[QA automation][<PREFIX>] <n> việc chờ QA — <yyyy-mm-dd HH:mm>` (vd. `[QA automation][SAT] 2 việc chờ QA — 2026-11-28 09:05`)

**Thân email — NGẮN** (QA chốt 2026-11-30: email chỉ nêu từng phần cần làm gì; chi tiết nằm trong file Excel đính kèm). Văn bản thường, mỗi việc 1–3 dòng, **không** dán test case / bảng kết quả / danh sách câu hỏi:

```
Chào QA, có <n> việc cần bạn:

1. CẦN DUYỆT
- <TASK> <tiêu đề ngắn> — duyệt test case v<n> (<x> case, <y> câu hỏi, <z> khác spec). File: <TASK>.xlsx
  → /qa-approve <TASK>  hoặc  /qa-revise <TASK> <góp ý / trả lời câu hỏi theo số>
- <TASK> — kết quả DEV: <PASS|FAIL|…> (<x>/<y> case PASS). File: <TASK>.xlsx
  Đề xuất: comment + chuyển "<trạng thái>". Comment sẽ ghi:
  "<nguyên văn nháp comment>"
  Duyệt = chấp nhận kết quả Smoke/Regression lần này làm baseline mới. Phiên bản deploy: <version | chưa kiểm tra được (hệ thống chưa hỗ trợ) | chỉ kiểm tra phần frontend>
  → /qa-approve <TASK>  hoặc  /qa-revise <TASK> <góp ý>  hoặc  /qa-revise <TASK> chạy lại
- <TASK> — cần test tay <n> case (TC03, TC05). File: <TASK>.xlsx
  → /qa-manual <TASK> TC03 PASS; TC05 FAIL <mô tả>

2. SPEC THAY ĐỔI — V2.35 → V2.36: <mục đổi>. Ảnh hưởng <TASK>.
  → /qa-revise <TASK> cập nhật theo spec …  hoặc  /qa-revise <TASK> giữ nguyên test case

3. CẦN BẠN XỬ LÝ — <1 dòng / việc: vấn đề + việc cần làm>

4. ĐÃ LÀM — <1 dòng tổng, vd. viết test case SAT-913, chạy DEV SAT-920>

(Duyệt trong phiên chat Claude Code của repo automation-test. Gửi lúc <giờ>; nội dung đổi sau email → AI yêu cầu duyệt lại.)
```

Quy tắc email ngắn:
- Mục nào không có → bỏ hẳn. Chỉ 1 việc → không cần đánh số.
- **Vẫn giữ trong email:** nguyên văn nháp comment + trạng thái tracker sẽ chuyển — vì `/qa-approve` = đồng ý đúng nội dung email (CLAUDE.md 2.1, 2026-11-27).
- Mọi chi tiết khác → **file Excel** (`export-xlsx.mjs`). Lỗi Smoke / Regression, test không ổn định, dữ liệu chưa dọn chưa có trong Excel → mỗi việc 1 dòng ở "CẦN BẠN XỬ LÝ".
- Câu hỏi Project Context còn mở → đính kèm `OPEN_QUESTIONS.xlsx`, email chỉ ghi số câu còn mở.
- Vẫn lưu `pendingReview` (mục "Cách gửi") để `qa-approve` đối chiếu.

**Những gì phải có trong file Excel / email** (danh sách kiểm tra khi soạn — không dán vào email):
1. **Việc chờ bạn duyệt** — mỗi task:
   - Mã + tiêu đề ngắn (email) — link tracker để trong file `.md`, không cần trong email.
   - Nội dung cần để duyệt (trong Excel; email chỉ tóm tắt số lượng):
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
Không mật khẩu/token/cookie/API key, không email tài khoản test, không đính kèm report/trace/video/`playwright/.auth`. Chỉ đính kèm `.xlsx` do `export-xlsx.mjs` xuất (`send-mail.mjs` từ chối mọi file khác). Kết quả trong Excel chỉ lấy từ `.matrix.json` (`case-matrix.mjs`) — chưa có thì "Untested".
