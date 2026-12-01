---
name: qa-daily
description: Lượt chạy tự động của luồng E2E cho 1 project (hoặc lần lượt mọi project đang bật) — kiểm tra cấu hình, quét tracker (chỉ đọc), phát hiện requirement thay đổi, đẩy từng task cha sang bước kế tiếp (viết test case, viết script, kiểm thử DEV/PRD), rồi gửi email cho QA qua SendGrid khi có việc cần duyệt. Dùng khi Task Scheduler gọi hoặc QA muốn chạy tay cả luồng.
argument-hint: "[<key>]  (bỏ trống = mọi project có enabled: true; lịch tự động gọi từng project riêng)"
---

# qa-daily — điều phối cả luồng

Làm đúng `CLAUDE.md` + `<p>/PROJECT.md` của từng project. Thường chạy **không có người** → việc gì cần QA quyết thì **gửi email rồi dừng việc đó**, không tự quyết thay QA. **Không ghi gì lên tracker** (chỉ đọc) — ghi tracker chỉ xảy ra trong `qa-approve` sau khi QA duyệt.

Project: `$ARGUMENTS` — `run-daily.ps1` gọi **mỗi project 1 tiến trình** (`/qa-daily <key>`). Trống → lần lượt mọi project `enabled`; một project lỗi không được làm dừng project khác. Trong 1 project chỉ đọc/ghi file của project đó (CLAUDE.md 13).

## Bước 0 — Kiểm tra cấu hình & state
`node scripts/check-projects.mjs <key>`:
- `ERROR` → **không xử lý** project này. Email "Cần bạn xử lý: cấu hình / state lỗi" **1 lần cho mỗi nội dung lỗi**: file `<p>/state/outbox/config-error-<dấu vân tay nội dung lỗi>.md` (`send-mail.mjs` không gửi lại file đã gửi). Dừng project.
- `WARN … KHÔI PHỤC từ tasks.json.bak` → đưa vào email "Cần bạn xử lý" (state đã quay về đầu lượt trước, kiểm tra việc bị lặp).
- `WARN` khác → ghi nhận, đi tiếp (vd. `guardVerified` chưa có → task cần chạy PRD sẽ dừng ở `qa-run` mục 0).

## Bước 0b — Cập nhật spec (CLAUDE.md 5.4)
Project có `spec` trong `project.json` → `node scripts/fetch-spec.mjs <key>` (chạy cả khi `projectFilter = null`). Đọc dòng `SPEC_RESULT`:
- Không có mục `added` / `changed` / `removed` → bỏ qua.
- Có → email mục **"Spec thay đổi"** (`qa-notify`): phiên bản spec cũ → mới, danh sách mục đổi (tiêu đề + phiên bản mục), các dòng mới trong Change Log (so `spec/history/<thời điểm>/sections/changelog-*.md` với bản mới), và task nào đang làm có dùng mục đó (mục `## Spec đã dùng` trong `<p>/state/snapshots/*.requirement.md`). **Không** tự sửa test case / context.
- Lỗi (mã 1: trang spec không mở được) → ghi nhận, đi tiếp; báo trong email nếu lỗi **3 lượt liền** (`<p>/state/tasks.json` → `specFetch: { lastOkAt, failCount }`).

## Bước 1 — Quét
Skill `qa-scan <key>` → danh sách task cha + bước kế tiếp. `projectFilter = null` → project đó dừng ở đây (không xử lý, không soạn SMOKE).

## Bước 2 — Phát hiện requirement thay đổi (CLAUDE.md 5.2)
Mỗi task trong `<p>/state/tasks.json` chưa `done`/`cancelled` và đã có `requirementFp`:
1. Chụp lại requirement bằng script (cách lấy dữ liệu: `qa-testcase` mục 6): `node scripts/snapshot.mjs <key> <TASK> --input <p>/state/snapshots/<TASK>.tracker.json --spec-from <p>/state/snapshots/<TASK>.requirement.md --out <p>/state/snapshots/<TASK>.requirement.new.md` (giữ đúng các mục spec của bản chụp cũ, phiên bản + `fp` hiện tại trong `spec/manifest.json`) → `SNAPSHOT_FP`. Chỉ đổi trạng thái / độ ưu tiên trên tracker **không** làm đổi dấu vân tay.
2. Trùng `requirementFp` → xóa file `.new`, bỏ qua.
3. Khác → so 2 file:
   - Chỉ thêm comment không liên quan nghiệp vụ (vd. "đã deploy", trao đổi tiến độ) → cập nhật bản chụp + `requirementFp`.
   - Đổi mô tả / thêm task con / comment đổi nghiệp vụ, phạm vi → `status: "tc_revise"`, `feedback: "REQUIREMENT ĐỔI: <tóm tắt>"`, hủy `pendingReview` (kết quả cũ không còn hợp lệ) → xử lý ở Bước 3, email nêu rõ.
   - **Chỉ khác ở mục `## Spec đã dùng`** (spec đổi, task trên tracker không đổi) → **không** tự đổi `status`; email "Spec thay đổi — ảnh hưởng <TASK>" kèm mục spec đổi + case liên quan (1 lần cho mỗi bản chụp mới: lưu `specChange: { newRequirementFp, notifiedAt }`, giữ file `.new`). QA quyết: `/qa-revise <TASK> <cập nhật theo spec … | giữ nguyên test case>` → `qa-testcase` chụp lại requirement.
   - Không chắc → **không** tự sửa; email QA mục "Cần bạn xử lý" kèm phần khác.

## Bước 3 — Xử lý từng task theo `status` (trạng thái tracker theo vai trò, tên thật trong `project.json`)

**QA tạm dừng task** (`tasks["<TASK>"].qaHold = { at, reason }`, đặt trong phiên chat khi QA yêu cầu): **bỏ qua hẳn** task ở Bước 2 và Bước 3 — không viết / sửa test case, không chạy test, không nhắc email, không báo trạng thái tracker lệch; giữ nguyên `status` và `pendingReview`. Chỉ liệt kê 1 dòng "Đang tạm dừng (QA): <TASK> từ <ngày>" ở mục "Đã làm" của email (không tính là việc chờ QA). Gỡ tạm dừng chỉ khi QA nói "tiếp tục <TASK>" trong phiên chat (CLAUDE.md mục 2) → task chạy tiếp từ `status` cũ (kết quả cũ hơn 24 giờ / bản chụp requirement khác → xử lý như CLAUDE.md 2.2, 5.2). Lượt tự động **không** tự gỡ.

| `status` | Tracker | Làm gì | `status` mới |
|---|---|---|---|
| (chưa có) | inProgress | `qa-testcase` (tối đa **3 task/lượt/project**, cập nhật gần nhất trước) → email QA | `tc_review` |
| (chưa có) | inReviewDev / inReviewPrd | **Bỏ qua** (tạm ngưng) | — |
| `tc_review` | bất kỳ | Chờ QA. Nhắc lại nếu > 1 ngày (tối đa 1 lần/ngày) | — |
| `tc_revise` | bất kỳ | `qa-testcase` chế độ sửa theo `feedback` → email QA duyệt lại | `tc_review` |
| `tc_approved` | bất kỳ | `qa-script` | `script_done` |
| `script_done` / `waiting_fix` | inReviewDev | `qa-run <TASK> dev` | `dev_result_review` |
| `script_done` | inProgress | Chờ Dev deploy | — |
| `waiting_fix` | inProgress | Chờ Dev sửa bug | — |
| `waiting_fix` + `fixEnv: "prd"` | inReviewPrd | **Chờ QA quyết định** (CLAUDE.md 9 — PRD FAIL). **Không** tự chạy lại PRD. Phát hiện phiên bản PRD mới (nếu hỗ trợ) → email báo QA 1 lần ("có deploy PRD mới — `/qa-approve <TASK>` để chạy lại") | — |
| `dev_result_review` | inProgress | **Dev kéo task về sửa khi đang chờ duyệt** (QA chốt 2026-11-30, C5): `qa-state.mjs <key> cancel-pending <TASK> --reason "tracker về inProgress"` (hủy việc chờ duyệt + kết quả cũ, giữ lịch sử). Email 1 dòng "kết quả DEV trong email trước đã hủy — tự chạy lại khi task về In Review Dev". Requirement đổi → Bước 2 xử lý (`--to tc_revise`) | `script_done` |
| `dev_result_review` / `prd_result_review` | bất kỳ | Chờ QA (duyệt / `/qa-manual`). Nhắc lại nếu > 1 ngày (tối đa 1 lần/ngày). Phiên bản deploy đã đổi (hỗ trợ) → email "kết quả trong email trước không còn hợp lệ", chạy lại `qa-run` | — |
| `waiting_prd` | readyForPrd | Chờ lên inReviewPrd | — |
| `waiting_prd` | inReviewPrd | `qa-run <TASK> prd` (chỉ phạm vi được phép). Automation PRD chưa bật (thiếu `apiHosts` / `guardVerified`) → `BLOCKED`, email 1 lần | `prd_result_review` |
| `done` / `cancelled` | — | Không làm gì | — |
| bất kỳ (trừ `done`) | stopped | Dừng hẳn. Báo trong email 1 lần | `cancelled` |
| bất kỳ (trừ `done`) | paused | Tạm dừng, giữ `status`; chạy tiếp khi task quay lại luồng | — |
| chưa `done` | done (chưa qua test PRD) | Không test. Báo QA "task đã done khi chưa test PRD" (1 lần) | giữ nguyên |

- Trạng thái tracker lệch (vd. inReviewDev mà test case còn `tc_review`) → **không test**, email "Cần bạn xử lý" (1 lần cho mỗi lần lệch).
- Đang chờ duyệt kết quả mà tracker đổi trạng thái → email báo "kết quả trong email trước không còn hợp lệ".
- Project chưa có `tasks["<PREFIX>-SMOKE"]` → `qa-regression smoke <key>` (1 lần, soạn bộ SMOKE chờ QA duyệt). Bộ SMOKE chưa `done` → mọi task đều không thể PASS: nhắc QA duyệt trong email (tối đa 1 lần/ngày).
- **Ứng viên Regression** (`regressionCandidates` trong `<p>/state/tasks.json`, tối đa **1 lần/ngày/project**): `npm run qa -- <key> dev --run-group CAND-<yyyyMMdd> --label candidate --grep "(<ID1>|<ID2>|…)(?![0-9])"` → `node scripts/test-history.mjs <key> --grep "^<ID>(?![0-9])"`: `regressionReady = ĐỦ` → thêm tag `@regression` (CLAUDE.md 12), xóa khỏi ứng viên, ghi email "đã đưa vào Regression"; FAIL / không ổn định → xóa khỏi ứng viên, email `NEED CLARIFICATION` kèm bằng chứng.
- Một task lỗi không được làm dừng cả lượt — ghi lỗi rồi sang task khác.
- Mỗi task: ghi `lastSeenTracker` (trạng thái tracker lượt này) để phát hiện đổi trạng thái.

## Chống bỏ sót · chống trùng · thử lại

Mỗi task: `inFlight: { step, startedAt, heartbeatAt, by: "auto" | "session" } | null`, `attempts`, `lastError`, `blocked: { step, at, error } | null`, `pendingReview`. Các trường này + `status` **chỉ ghi bằng** `node scripts/qa-state.mjs` (khóa + kiểm tra bảng chuyển trạng thái + ghi nguyên tử — CLAUDE.md 13).

1. **Trước khi làm 1 bước:** `qa-state.mjs <key> begin <TASK> <step> --by auto` (tự `attempts += 1`). Mã 6 → phiên chat của QA đang làm task (báo "còn làm" < 2 giờ) → **bỏ qua task**. Mã 5 → task `blocked` / đang tạm dừng / vừa bị chặn sau 3 lần → không làm, email "Cần bạn xử lý" (1 lần). Kết quả có `resumeStep` → làm tiếp phần dở (mục 3). Bước dài (viết script, chạy nhiều nhóm test) → `qa-state.mjs <key> touch <TASK>` giữa các phần.
2. **Phiên chat bỏ dở** (không báo "còn làm" quá 2 giờ) lúc đang chờ ghi tracker → **không** tự ghi thay QA; giữ status chờ duyệt, **email nhắc**.
3. **Thấy `inFlight` còn đó** (lượt trước lỗi / máy tắt / hết giờ) → làm lại bước đó **từ phần còn dở**; kiểm tra trước khi làm:
   - Test case: file đã có đủ case → không viết lại.
   - Script: `<p>/tests/<TASK>/*.spec.ts` đã có và `--list` đủ test → không viết lại.
   - Kết quả: `<p>/state/results/<TASK>-<env>-<runId>.md` đã có cho lần chạy này → không chạy lại.
   - Email: do `qa-notify` lo (dấu `.sent.json`, `pendingNotify`) — không soạn email mới cho việc đã gửi.
4. **Chỉ đổi `status` khi đủ hết các phần của bước:** `qa-state.mjs <key> end <TASK> --status <mới> --note "…"` (sai bảng chuyển trạng thái → mã 5 → báo lỗi, không ép). Email lỗi **không** chặn đổi status.
5. **Lỗi:** `qa-state.mjs <key> fail <TASK> --error "<ngắn, không bí mật>"` (giữ `inFlight` để làm tiếp). Lần thứ 3 → script đặt `blocked` (giữ **bước gốc**), email "Cần bạn xử lý" (QA `/qa-approve <TASK>` → chạy lại đúng bước gốc).
6. Lỗi môi trường khi chạy test → `fail … --env-error` (không tính lượt thử).
7. Mỗi bước xong: `updatedAt`, `history`.

## Bước 4 — Thông báo
Skill `qa-notify <key>` — **1 email / project / lượt** khi có việc mới (việc đã làm, việc chờ QA, task `blocked`, requirement thay đổi, cấu hình / chốt chặn PRD cần QA). Mỗi việc chờ duyệt → lưu `pendingReview`. Không có gì mới → không gửi.

## Bước 5 — Git
Chỉ khi `git.commit = true` trong `<p>/state/tasks.json`: commit state của project (`chore(<key>): lượt qa-daily <yyyy-mm-dd HH:mm>`); `git.push = true` + có `origin` → push. Hiện `false` → **không commit, không push**.

## Bước 6 — Kết thúc
In tóm tắt ngắn theo project: task nào chuyển bước nào, requirement nào đổi, đã gửi email chưa.
