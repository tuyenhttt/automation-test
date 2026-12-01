---
name: qa-approve
description: QA duyệt bước đang chờ của 1 task (<TASK>, vd. SAT-123 — test case hoặc kết quả test) theo email đã nhận; AI kiểm tra nội dung còn đúng với email không (chống duyệt nhầm kết quả cũ, kể cả phiên bản deploy), rồi làm tiếp ngay các bước sau. Nơi duy nhất được ghi tracker. Chỉ QA gõ lệnh này.
argument-hint: "<TASK> | <PREFIX>-SMOKE  (bỏ trống = xem việc đang chờ duyệt của mọi project)"
disable-model-invocation: true
---

# qa-approve — QA duyệt (theo email) rồi chạy tiếp

Task: `$ARGUMENTS` → project theo tiền tố mã task; `<p>` = `projects/<key>`. Đọc `<p>/PROJECT.md` trước.

- **Trống** → liệt kê việc đang chờ duyệt của mọi project (`tc_review`, `dev_result_review`, `prd_result_review`, `waiting_fix` có `fixEnv: "prd"`, `blocked`) kèm giờ gửi email (`pendingReview.sentAt`), rồi dừng.
- Có mã → nhắc lại ngắn **đang duyệt cái gì** (đúng email: phiên bản test case / kết quả + nháp comment + trạng thái sẽ chuyển).

## Bước 0 — Chặn chạy trùng
- Task có `qaHold` → QA gõ lệnh = cho làm tiếp (CLAUDE.md mục 2): xóa `qaHold`, `history` `{ at, event: "qaResume", by: "QA", via: "qa-approve" }`, báo QA 1 dòng, làm tiếp bình thường.
- Xem khóa lượt tự động: `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/qa-lock.ps1 -Action status` (chỉ đọc). `state = "alive"` và `project` là project này (hoặc khóa kiểu cũ không ghi project) **và** task đang `inFlight.by = "auto"` → báo QA đợi vài phút rồi duyệt lại, dừng. **Không** tự xóa khóa (chỉ `run-daily.ps1` nhận lại khóa sót khi đã xác nhận tiến trình chủ dừng — CLAUDE.md 13).
- Ghi `inFlight = { step, startedAt, by: "session" }`. Xong → `null`.

## Bước 1 — Kiểm tra còn đúng với email không (CLAUDE.md 2.2)
So với `pendingReview`:
1. Trạng thái tracker hiện tại vẫn như lúc gửi?
2. Requirement: chụp lại bằng `node scripts/snapshot.mjs` vào file `.new` (cách chụp: `qa-testcase` mục 6, `--spec-from` bản chụp hiện tại) → `SNAPSHOT_FP` trùng `requirementFp`?
3. Test case: dấu vân tay `<p>/test-cases/<TASK>.md` trùng `testCaseFp`?
4. Kết quả (khi duyệt kết quả): `lastRun.runId` vẫn là lần chạy trong email, `resultFp` trùng; kết quả **không cũ quá 24 giờ** (DEV và PRD). **Tính lại** bằng `node scripts/case-matrix.mjs <key> <TASK> <env> --runs <lastRun.runIds> --classify <lastRun.classifyFile> [--no-regression-tests nếu lastRun có] --json` → `result` phải **trùng** `proposal.result` (vd. kết quả tay vừa quá 24 giờ / deploy đổi → khác → không ghi tracker, nêu đúng case cần QA test lại).
5. **Phiên bản deploy** (khi duyệt kết quả): `node scripts/deploy-version.mjs <key> <env>` → `supported: true` mà `version` khác `pendingReview.deployVersion`, **hoặc `version` = null (không đọc được)**, hoặc lần chạy có `deploy.status` = `changed` / `unknown` → **khác** (phải kiểm thử lại; không đọc được phiên bản thì không coi là "không đổi"). `supported: false` → ghi "chưa kiểm tra được phiên bản deploy" vào báo cáo trong phiên (không chặn, vẫn áp dụng 1–4). `scope` chỉ là một phần (vd. `frontend`) → ghi rõ "chỉ kiểm tra được deploy <scope>; phần còn lại dựa vào giới hạn 24 giờ".

**Có điểm khác** → **không ghi tracker, không chuyển bước**. Báo QA điểm khác, rồi:
- Requirement đổi → `status: "tc_revise"`, `feedback: "REQUIREMENT ĐỔI: …"` → `qa-testcase` cập nhật → email duyệt lại.
- **Chỉ khác ở mục `## Spec đã dùng`** (spec nghiệp vụ đổi, task tracker không đổi — CLAUDE.md 5.4) → **không** tự sửa test case, không đổi `status`; ghi `specChange` (nếu chưa có) và nói QA quyết trước: `/qa-revise <TASK> cập nhật theo spec <…>` hoặc `/qa-revise <TASK> giữ nguyên test case`, rồi mới `/qa-approve` lại.
- Tracker đổi trạng thái / kết quả cũ quá 24 giờ / test case đổi / **phiên bản deploy đổi** → chạy lại `qa-run` (nếu đúng trạng thái) → email duyệt lại.
- **Không đổi gì** → đi tiếp (gõ `/qa-approve` = đồng ý đúng nội dung email, **không hỏi xác nhận lần 2** — CLAUDE.md 2.1).

## Bước 2 — Làm theo bảng (tiếp tục ngay, không chờ lượt tự động)

| `status` | Làm gì | `status` mới |
|---|---|---|
| `tc_review` | Ghi nhận test case đã duyệt → **ngay** `qa-script`. Task đã ở inReviewDev → chạy tiếp `qa-run <TASK> dev`. **Không** comment tracker. SMOKE → `qa-script <PREFIX>-SMOKE` rồi `done` | `tc_approved` → `script_done` (→ `dev_result_review`) |
| `dev_result_review` | Theo `proposal.result`: **PASS** (đủ CLAUDE.md 9.1) → `qa-tracker` comment + **readyForPrd**. **FAIL** → `qa-tracker` comment bug + **inProgress**. **Khác** (kể cả `PARTIAL PASS`) → **không đụng tracker**; nói rõ QA cần làm gì (`/qa-manual`, `/qa-revise`, chờ môi trường). Mọi trường hợp: cập nhật Regression baseline (Bước 3a) | PASS → `waiting_prd` · FAIL → `waiting_fix` · khác → giữ nguyên |
| `prd_result_review` | **PASS** (đủ CLAUDE.md 9.2) → `qa-tracker` comment + **done** → Bước 3. **FAIL** → `qa-tracker` comment bug, **giữ nguyên trạng thái tracker**, chờ QA quyết định bước tiếp (nội dung đã có trong email — không hỏi lại). **Khác** → không đụng tracker, nói rõ việc cần làm | PASS → `done` · FAIL → `waiting_fix` (`fixEnv: "prd"`) · khác → giữ nguyên |
| `waiting_fix` + `fixEnv: "prd"` | QA quyết định chạy lại PRD (task vẫn inReviewPrd) → `qa-run <TASK> prd` → email. Đây là cách **duy nhất** chạy lại PRD sau PRD FAIL | `prd_result_review` |
| `blocked: true` | Xóa `blocked`, `attempts = 0`, chạy lại **ngay** bước đang dở (`inFlight.step`) | theo bước đó |
| khác | Không có gì chờ duyệt → báo trạng thái hiện tại | — |

- **Không chuyển trạng thái khi chưa đủ điều kiện PASS** — không có ngoại lệ "QA chấp nhận PARTIAL PASS". QA muốn thu hẹp phạm vi → `/qa-revise` sửa test case (phiên bản mới, duyệt lại) rồi chạy lại.
- Lỗi Smoke/Regression (`NEW_FAIL`, `OLD_FAIL_UNCONFIRMED`) đã là `NEED CLARIFICATION` trong email → QA trả lời bằng `/qa-revise` (không hỏi lúc duyệt).

## Bước 3 — Sau khi duyệt kết quả / done
a. **Baseline** (sau khi QA duyệt kết quả DEV, mọi kết quả): với từng `runId` nhóm Smoke / Regression của `lastRun.runIds` → `node scripts/test-history.mjs <key> --update-baseline <runId>`.
b. Task **done**: `qa-regression promote <TASK>` — test đủ điều kiện CLAUDE.md 12 (≥ 3 lần chạy độc lập liên tiếp PASS, không flaky) → vào Regression; chưa đủ số lần → **ứng viên** (`regressionCandidates`), `qa-daily` chạy tiếp.

**Ghi `guardVerified`** (chỉ khi QA yêu cầu trong phiên, sau khi QA chạy `--guard-probe` và tất cả test GUARD PASS): kiểm tra lần chạy probe mới nhất trong `<p>/state/runs/` (`label: "probe"`, mọi test `@prd-guard` PASS, cùng ngày) → ghi `environments.prd.guardVerified = { at, by: "QA", guardFp: <node scripts/check-projects.mjs <key> --guard-fp> }`. Probe chưa PASS / không tìm thấy → không ghi.
c. **Cập nhật Project Context** (CLAUDE.md 5.3): `<p>/context/modules/<MODULE>.md` mục "Quy tắc nghiệp vụ đã xác nhận" (nguồn `<TASK>`, ngày xác nhận = ngày done) và "Task đã test"; câu trả lời `[CẦN XÁC NHẬN]` của QA → `BUSINESS_RULES.md` / `PERMISSIONS.md` (nguồn `QA xác nhận yyyy-mm-dd`). Trước khi thêm: tìm quy tắc cùng chủ đề → **thay thế** (giữ ID, cũ xuống "Lịch sử thay đổi"), không thêm trùng. Expected lấy từ **comment** tracker → **không** đưa vào Context; liệt kê trong email "Comment cần QA xác nhận trước khi đưa vào Context".
d. Liệt kê thay đổi context + baseline + regression trong phiên và email.

## Bước 4 — Báo QA
- Bước sau lại cần duyệt (vd. kết quả DEV) → **luôn gửi email** (`qa-notify <key>`, cập nhật `pendingReview`), đồng thời in trong phiên.
- `history`: `{ at, action: "approve", by: "QA (phiên chat)", step, result }`.
