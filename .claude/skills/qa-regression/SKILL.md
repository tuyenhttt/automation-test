---
name: qa-regression
description: Quản lý Smoke & Regression của 1 project — chọn bộ regression cần chạy lại cho 1 task (theo module liên quan), so kết quả với baseline + bug đã biết, đưa test ổn định của task done vào regression (hoặc đề xuất gỡ test không ổn định), soạn bộ SMOKE. Dùng từ qa-run (chọn bộ test), qa-approve (task done) và qa-daily (project chưa có bộ SMOKE).
argument-hint: "select <TASK> | promote <TASK> | smoke <key>"
---

# qa-regression — Smoke & Regression

Tham số: `$ARGUMENTS`. Project theo tiền tố mã task (hoặc `<key>` với `smoke`); `<p>` = `projects/<key>`. **Không** ghi tracker.

## Ba nhóm kiểm thử
| Nhóm | Mục đích | Tag | Nằm ở | Môi trường |
|---|---|---|---|---|
| Feature | Tính năng của task mới | `@<TASK>` | `<p>/tests/<TASK>/` | DEV; PRD chỉ `@prd-safe` |
| Smoke | Chức năng cơ bản của hệ thống | `@smoke` | `<p>/tests/smoke/` | DEV; PRD chỉ `@prd-safe` |
| Regression | Tính năng cũ có bị ảnh hưởng không | `@regression` + `@mod-<module>` | test của các task đã done | **Chỉ DEV** |

## `select <TASK>` — chọn regression cần chạy lại (DEV)
1. Module của task: `tasks["<TASK>"].modules` (do `qa-testcase` xác định).
2. Module liên quan: bảng "Quan hệ giữa các module" trong `<p>/context/PROJECT_CONTEXT.md`.
3. Mỗi module 1 lần, bỏ test của chính task (test phải có **cả** `@regression` **và** `@mod-…`):
   `npm run qa -- <key> dev --run-group <group> --label regression --grep "(?=.*@regression)(?=.*@mod-<module>)" --grep-invert "@<TASK>"`
4. Chưa có regression cho module → ghi "chưa có regression cho <module>".
5. So với baseline + bug đã biết: `node scripts/test-history.mjs <key> --compare <runId>` → xử lý theo bảng CLAUDE.md 12 (do `qa-run` mục 3 tổng hợp).

## `promote <TASK>` — sau khi task done (QA đã duyệt PRD PASS)
Đưa test vào regression (thêm tag `@regression`, giữ `@mod-…`) **chỉ khi đủ** (CLAUDE.md 12):
- Test **Automated**, case **P0/P1**.
- `node scripts/test-history.mjs <key> --grep "^<ID>(?![0-9])"` (có ranh giới: `TC01` không khớp `TC010`) → `regressionReady = ĐỦ`: PASS **≥ 3 lần chạy độc lập liên tiếp** (`independentStreak`, cùng nội dung file test `*.spec.ts`; không tính trial / rerun / probe / survey) **và** không có dấu hiệu không ổn định trong toàn bộ lịch sử (QA chốt 2026-11-30).
- Không `fixme`; không thuộc bug đang mở trong `<p>/context/KNOWN_BUGS.md`; lần chạy cuối không có `cleanup-failed`.

- Đủ → thêm tag. Chỉ thiếu số lần chạy độc lập → thêm vào `tasks.json` → `regressionCandidates["<ID>"] = { task, since, file }`; `qa-daily` chạy ứng viên tối đa 1 lần/ngày cho tới khi đủ (skill `qa-daily` Bước 3).
- Không đủ vì lý do khác (flaky, bug đã biết, P2/P3…) → **không** đưa vào, không làm ứng viên, ghi lý do. Liệt kê test đã đưa vào / ứng viên / bị loại (kèm lý do) → email.

**Gỡ khỏi Regression:** test `@regression` bị đánh dấu không ổn định (`FLAKY`) → **đề xuất** gỡ trong email; chỉ gỡ tag khi QA `/qa-approve` email đó. Gỡ xong vẫn giữ test, ghi lý do vào "Lịch sử thay đổi" của test case.

## `smoke <key>` — soạn bộ SMOKE (khi state chưa có `tasks["<PREFIX>-SMOKE"]`)
- `qa-testcase <PREFIX>-SMOKE` → `<p>/test-cases/<PREFIX>-SMOKE.md`: đăng nhập, menu chính mở được từng module trong `PROJECT_CONTEXT.md`, mở phạm vi PRD được phép, trang chính không lỗi. Ưu tiên **chỉ đọc** để chạy cả PRD (`@prd-safe`).
- `tasks["<PREFIX>-SMOKE"]`: `status: "tc_review"` → email QA duyệt như task thường → `/qa-approve <PREFIX>-SMOKE` → `qa-script <PREFIX>-SMOKE` → `<p>/tests/smoke/` → `status: "done"` (SMOKE không đi qua tracker).
