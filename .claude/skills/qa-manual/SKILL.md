---
name: qa-manual
description: QA nhập kết quả các case test tay (Manual / phần Manual của Hybrid) của 1 task (<TASK>), AI tính lại kết quả task và đề xuất tracker. Chỉ QA gõ lệnh này.
argument-hint: "<TASK> TC03 PASS [ghi chú]; TC05 FAIL <mô tả lỗi>"
disable-model-invocation: true
---

# qa-manual — QA nhập kết quả test tay

Tham số: `$ARGUMENTS` → project theo tiền tố mã task; `<p>` = `projects/<key>`. Ví dụ:
- `/qa-manual SAT-897 TC03 PASS`
- `/qa-manual SAT-897 TC03 PASS; TC05 FAIL caption bị cắt ở 120 ký tự; TC06 BLOCKED chưa có tài khoản test`
- `/qa-manual SAT-897` (không kèm kết quả) → in danh sách case đang chờ test tay kèm các bước, rồi dừng.

## Làm gì
1. Môi trường theo `status`: `dev_result_review` → `dev`; `prd_result_review` → `prd`. Khác → báo QA chưa tới bước test, dừng.
2. ID case phải có trong test case, là Manual/Hybrid và **áp dụng môi trường đó** ("Chạy trên DEV/PRD" không phải `Không`); kết quả chỉ nhận `PASS` / `FAIL` / `BLOCKED` (không nhận `NOT APPLICABLE` — muốn bỏ case khỏi môi trường thì `/qa-revise` sửa test case). Sai → báo lại, không ghi.
3. Lưu `manualResults[env][TCxx] = { result, note, at, by: "QA" }`. `FAIL` → ghi chú của QA là mô tả bug (nguồn: QA xác nhận).
4. Tính lại kết quả task (CLAUDE.md 9.1 DEV / 9.2 PRD) với kết quả tự động của `lastRun` + manual → cập nhật báo cáo `<p>/state/results/...`, `resultFp`, `proposal` (mẫu `qa-run` mục 6). Kết quả tự động đã cũ quá 24 giờ hoặc phiên bản deploy đã đổi → nói rõ: `/qa-approve` sẽ chạy lại phần tự động trước khi ghi tracker.
5. Còn case manual chưa có kết quả → nhắc lại danh sách.
6. Kết quả mới cần QA duyệt (vd. đủ điều kiện PASS) → in trong phiên **và gửi email** (`qa-notify <key>`), cập nhật `pendingReview`. QA duyệt bằng `/qa-approve <TASK>`.
7. `history`: `{ at, action: "manual", by: "QA (phiên chat)", env, cases }`.

**Không** ghi tracker ở bước này.
