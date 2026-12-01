---
name: qa-scan
description: Quét tracker (chỉ đọc) của một hoặc mọi project đang bật, lọc task cha cần xử lý, so với state và liệt kê bước kế tiếp cho từng task. Dùng khi QA hỏi "đang có việc gì", hoặc là bước đầu của qa-daily.
argument-hint: "[<key>]  (bỏ trống = mọi project có enabled: true)"
---

# qa-scan — quét tracker (CHỈ ĐỌC)

Không comment, không đổi trạng thái, không sửa file.

Project: `$ARGUMENTS` — trống → mọi `projects/*/project.json` có `"enabled": true`.

Với **mỗi project** (`<p>` = `projects/<key>`):
0. `node scripts/check-projects.mjs <key>` → có `ERROR` → in lỗi, **không** quét project đó (cấu hình trùng / state hỏng có thể làm xử lý nhầm project).
1. Đọc `<p>/project.json` (tracker, trạng thái, `projectFilter`, `startDate`), `<p>/PROJECT.md`, `<p>/state/tasks.json`.
2. Lấy task của `tracker.team` ở các trạng thái **inProgress**, **inReviewDev**, **inReviewPrd** (tên thật trong `tracker.statuses`). Tracker `linear` → `list_issues` (fields: title, status, parentId, project, labels, updatedAt, url), lấy hết các trang (`hasNextPage`).
3. Lọc:
   - Chỉ **task cha** (`parentId` = null). Không lọc theo FE/BE.
   - Theo `projectFilter`. Còn `null` → chỉ liệt kê, **không xử lý task nào**, ghi "chờ QA cung cấp cách nhận diện project".
   - `startDate` có giá trị → bỏ task vào inProgress trước ngày đó (trừ task đã có trong state).
   - Task cha ở inReviewDev / inReviewPrd mà **chưa có trong state** → "tạm ngưng".
4. Thêm các task **đã có trong state** dù tracker đang ở trạng thái khác (để theo dõi).
5. Mỗi task → đối chiếu bảng ở skill `qa-daily` → bước kế tiếp. Task có `qaHold` → bước kế tiếp = "Tạm dừng (QA) từ <ngày> — không xử lý". Task có `lastSeenTracker` khác trạng thái hiện tại → đánh dấu "tracker đổi trạng thái".

## Kết quả (in ra, mỗi project 1 bảng)

```
Project <key> — <name>
| Task | Tiêu đề | Tracker | status (state) | Bước kế tiếp |
```
Kèm: số task tạm ngưng, số task bị bỏ (task con / ngoài phạm vi).
