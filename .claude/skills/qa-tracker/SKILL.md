---
name: qa-tracker
description: Ghi lên tracker của project (hiện tại: Linear) — comment kết quả, đổi trạng thái — đúng mẫu, không ghi trùng. CHỈ dùng từ qa-approve sau khi QA đã duyệt trong phiên chat — không bao giờ dùng từ lượt chạy tự động.
argument-hint: "<TASK>"
---

# qa-tracker — ghi lên tracker

Task: `$ARGUMENTS` → project theo tiền tố mã task; loại tracker: `<p>/project.json` → `tracker.type` (`linear`: `list_comments`, `save_comment`, `save_issue` · `fixture` (chỉ kiểm thử workflow): `node scripts/tracker-fixture.mjs <key> get|comment|set-status` — CLAUDE.md mục 0).

Mọi thao tác ghi **đứng tên QA**. **Chưa được QA duyệt → không ghi gì** (CLAUDE.md 2.1). Chỉ làm các thao tác dưới đây, không làm thêm.

## Được phép
| Thao tác | Khi nào |
|---|---|
| Comment kết quả + đổi trạng thái theo `proposal` | **Chỉ** khi gọi từ `qa-approve` (QA đã duyệt trong phiên chat) |

- Chỉ đổi trạng thái khi kết quả task là `PASS` (đủ CLAUDE.md 9.1 / 9.2) hoặc `FAIL` DEV. `FAIL` PRD → chỉ comment bug, **giữ nguyên trạng thái**, chờ QA quyết định (CLAUDE.md 9).
- Trạng thái đích: tên thật lấy từ `tracker.statuses` (vd. vai trò `readyForPrd` → "Ready for PRD" với SAT).
- Không bao giờ: xóa comment, sửa mô tả task, đổi assignee/label, @nhắc ai.

## Dấu duyệt (bắt buộc trước MỖI lần ghi)
`node scripts/approve-check.mjs <key> <TASK> --verify <reviewCode>` → chỉ mã 0 mới được ghi. Mã khác (chưa chạy `approve-check`, dấu duyệt hết hạn 2 giờ, sai mã, việc chờ duyệt đã đổi, lượt tự động) → **không ghi gì**, báo QA lý do. Không tự tạo / sửa `approval` trong state.

## Không ghi trùng (CLAUDE.md 13)
1. `reviewCode` = `pendingReview.reviewCode` (`<TASK>-<env>-<runId>`).
2. Trước khi comment: `list_comments` của task → đã có comment bắt đầu bằng `🤖 [QA automation]` chứa `Mã duyệt: <reviewCode>` → **không** đăng lại.
3. Trước khi đổi trạng thái: đọc trạng thái hiện tại → đã đúng trạng thái đích → bỏ qua.
4. Sau **mỗi** thao tác thành công → ghi ngay `node scripts/qa-state.mjs <key> tracker-write <TASK> --code <reviewCode> --op comment|status [--value "<trạng thái đích>"]` (lỗi giữa chừng → lần duyệt sau `approve-check` nhận ra phần đã ghi, chỉ làm phần còn thiếu).

## Mẫu comment
Mọi comment bắt đầu bằng `🤖 [QA automation]` để phân biệt với comment QA tự viết.

**Kết quả** (chỉ khi kết quả task là `PASS` hoặc `FAIL` — CLAUDE.md mục 9):
```
🤖 [QA automation] Kết quả test <DEV|PRD> — <PASS|FAIL>  (test case v<n>, lần chạy <runId>, phiên bản deploy <version | chưa hỗ trợ>)
Feature: X case — PASS X | FAIL X | NOT APPLICABLE X  ·  Automation X · Manual (QA test tay) X · Hybrid X
Smoke: X/X PASS · Regression: X/X PASS (DEV) / không áp dụng (PRD)
| ID | Tên | Priority | Method | Kết quả | Ghi chú |
<FAIL: bước tái hiện, Expected (nguồn) vs Actual>
Mã duyệt: <TASK>-<env>-<runId>
```

## Bảo mật (CLAUDE.md mục 4)
Không mật khẩu/token/cookie/email tài khoản test. Không đính kèm report, trace, video. Ảnh chụp lỗi chỉ đính kèm khi QA duyệt kèm theo.

## Sau khi ghi
Thêm `history` vào `<p>/state/tasks.json` (thao tác, thời gian).
