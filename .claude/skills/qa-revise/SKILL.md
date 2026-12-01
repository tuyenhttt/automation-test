---
name: qa-revise
description: QA yêu cầu sửa bước đang chờ của 1 task (<TASK>) — test case (sửa / bổ sung case / trả lời câu hỏi CẦN XÁC NHẬN / chọn Spec hay Tracker), quyết định khi spec đổi (cập nhật theo spec / giữ nguyên test case), xác nhận lỗi Regression, hoặc nháp kết quả/comment — kèm góp ý. Chỉ QA gõ lệnh này.
argument-hint: "<TASK> <góp ý> | <TASK> cập nhật theo spec <…> | <TASK> giữ nguyên test case"
disable-model-invocation: true
---

# qa-revise — QA yêu cầu sửa

Tham số: `$ARGUMENTS` (mã task + góp ý) → project theo tiền tố mã task; `<p>` = `projects/<key>`. Trước khi sửa: `inFlight = { step: "revise", startedAt, by: "session" }`; xong → `null`. Task có `qaHold` → xóa `qaHold`, `history` `{ event: "qaResume", via: "qa-revise" }` (CLAUDE.md mục 2), báo QA 1 dòng.

| `status` | Làm gì | `status` mới |
|---|---|---|
| `tc_review` | Lưu góp ý vào `feedback` → **ngay** `qa-testcase` chế độ sửa (tăng phiên bản) → hiện phần đã sửa **và gửi email** (`qa-notify <key>`, cập nhật `pendingReview`) | `tc_revise` → `tc_review` |
| `script_done` / `waiting_fix` / `waiting_prd` / `dev_result_review` / `prd_result_review` **và góp ý là thiếu case / đổi Expected** | Như trên: sửa test case → gửi duyệt lại. Sau khi duyệt → `qa-script` cập nhật → chạy lại test | `tc_review` |
| `dev_result_review` / `prd_result_review` **và góp ý về kết quả** | Sửa **phân loại nguyên nhân** của test FAIL trong `lastRun.classifyFile` (bug / script / môi trường…) và nội dung comment, rồi tính lại bằng `case-matrix.mjs` (như `qa-run` mục 4) → cập nhật báo cáo, `.matrix.json`, `resultFp`, `proposal` → hiện lại **và gửi email**. **Không** nâng case thành PASS bằng góp ý: PASS chỉ đến từ lần chạy tự động hoặc `/qa-manual` (script bỏ qua phân loại "PASS") | giữ nguyên, chờ `/qa-approve` |
| `dev_result_review` **và QA trả lời về lỗi Smoke/Regression** (CLAUDE.md 12) | "liên quan task" → ghi `{ "result": "FAIL", "cause": "bug", "confirmedBy": "QA", "note": … }` cho test đó trong `classifyFile` → case FAIL, đề xuất trả task. "Không liên quan" / "bug đã biết" → thêm dòng `KB-xxx` vào `<p>/context/KNOWN_BUGS.md` (test, mô tả, môi trường, nguồn `QA xác nhận yyyy-mm-dd`, ngày, `open`). "Đã sửa" → đổi `KB-xxx` sang `closed`. Tính lại bằng `case-matrix.mjs`, cập nhật báo cáo + `resultFp` → hiện lại **và gửi email** | giữ nguyên, chờ `/qa-approve` |
| bất kỳ (trừ `done`/`cancelled`) **có `specChange`** và góp ý "**cập nhật theo spec** <…>" (CLAUDE.md 5.4) | `feedback: "SPEC ĐỔI: <mục spec đổi> — QA: <góp ý>"`, hủy `pendingReview` (kết quả cũ dựa trên spec cũ) → **ngay** `qa-testcase` chế độ sửa (tăng phiên bản; bản chụp requirement mới có `## Spec đã dùng` mới) → xóa `specChange` → hiện phần đã sửa **và gửi email** duyệt lại. Sau khi duyệt → `qa-script` cập nhật → chạy lại test | `tc_revise` → `tc_review` |
| bất kỳ (trừ `done`/`cancelled`) **có `specChange`** và góp ý "**giữ nguyên test case**" | Không sửa test case. Thay `<p>/state/snapshots/<TASK>.requirement.md` bằng file `.new` đã chụp, cập nhật `requirementFp` (và `pendingReview.requirementFp` nếu đang chờ duyệt — QA đã quyết rõ), xóa `specChange`; ghi "QA giữ nguyên test case v<n> khi spec đổi <mục> (yyyy-mm-dd)" vào "Lịch sử thay đổi" của test case (không tăng phiên bản) và `history`. Báo QA giờ có thể `/qa-approve` | giữ nguyên |
| khác | Báo QA không có gì đang chờ sửa | — |

- Góp ý của QA là nguồn requirement hợp lệ (CLAUDE.md 5.1) → được dùng để sửa Expected; ghi "Nguồn: QA xác nhận yyyy-mm-dd" và **cập nhật `<p>/context/`** theo CLAUDE.md 5.3: tìm quy tắc cùng chủ đề → **thay thế** (giữ ID, nội dung cũ xuống "Lịch sử thay đổi"), ghi Nguồn + Ngày xác nhận; không thêm trùng.
- QA trả lời câu hỏi `[CẦN XÁC NHẬN]` (kể cả mâu thuẫn với Context, khác biệt Spec ↔ Tracker) → thay vào test case, xóa khỏi mục "Câu hỏi cần QA xác nhận" / "Khác biệt Spec ↔ Tracker"; nguồn ghi "QA xác nhận yyyy-mm-dd (chọn theo Spec / Tracker)".
- QA muốn "chấp nhận" case chưa test / thu hẹp phạm vi → **không** sửa kết quả thành PASS; sửa test case (bỏ case, hoặc "Chạy trên DEV/PRD: Không — lý do") → phiên bản mới → duyệt lại → chạy lại (CLAUDE.md 9).
- `history`: `{ at, action: "revise", by: "QA (phiên chat)", feedback }`.
