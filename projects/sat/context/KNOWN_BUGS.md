# Bug đã biết (QA đã xác nhận)

> Dùng để phân biệt **bug đã tồn tại** với **lỗi mới phát sinh** khi chạy Smoke / Regression (CLAUDE.md mục 12).
> **Chỉ** thêm / đóng dòng khi QA xác nhận trong phiên chat (`/qa-revise`). Lượt tự động không sửa file này.
> Lỗi FAIL mà **không** có ở đây → AI không được tự bỏ qua (báo `NEED CLARIFICATION` để QA xác nhận).
> `scripts/test-history.mjs --compare` đọc bảng dưới: cột **Test** = ID test case (vd. `SAT-897-TC02`, nhiều ID cách nhau dấu phẩy);
> chỉ tính dòng có **Nguồn** chứa "QA" và có **Ngày xác nhận**. Trạng thái: `open` · `closed` (đã sửa).

| ID | Test | Mô tả | Môi trường | Nguồn | Ngày xác nhận | Trạng thái |
|---|---|---|---|---|---|---|

## Lịch sử thay đổi
| Ngày | ID | Thay đổi | Nguồn |
|---|---|---|---|
