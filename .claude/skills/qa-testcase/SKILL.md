---
name: qa-testcase
description: Viết hoặc sửa test case cho 1 task cha trên tracker (<TASK>, vd. SAT-123, hoặc <PREFIX>-SMOKE) vào projects/<key>/test-cases/<TASK>.md theo chuẩn CLAUDE.md mục 6 — đọc Project Context + spec trước, đối chiếu spec với task (khác nhau → hỏi QA), lọc theo phạm vi nền tảng, phân loại Automation/Manual/Hybrid, lưu phiên bản requirement. Dùng khi tạo test case mới, sửa theo góp ý QA, hoặc khi requirement thay đổi.
argument-hint: "<TASK>"
---

# qa-testcase — viết / sửa test case

Task: `$ARGUMENTS` → project = project có `tracker.issuePrefix` trùng tiền tố mã task; `<p>` = `projects/<key>`. **Không** ghi gì lên tracker.

## 1. Đọc theo thứ tự
1. `<p>/PROJECT.md` (quy tắc riêng project).
2. **Project Context** (`<p>/context/`): `PROJECT_CONTEXT.md` → xác định **module** liên quan → `modules/<MODULE>.md`, `BUSINESS_RULES.md`, `PERMISSIONS.md`, `TEST_DATA.md`. **Bỏ qua** `context/_draft/` (nháp chưa duyệt).
3. **Spec** (nếu `project.json` có `spec`; CLAUDE.md 5.4): `<p>/spec/INDEX.md` → mục spec của module (`sections/<id>-*.md`: Business rules BR-xx, Exceptions EC-xx, Acceptance criteria AC-xx, Data and states) + `spec/screens.md` → **chỉ giữ màn hình / vai trò thuộc `spec.platformScope`** (vd. `desktop`). Mục ghi "Chưa có nội dung" hoặc chỉ là dàn ý → không dùng làm Expected. Ghi lại `id` + `fp` (từ `spec/manifest.json`) của các mục đã dùng.
4. **Tracker** (Linear): task cha (`get_issue`), comment (`list_comments`), ảnh (`extract_images`), task con (`list_issues` với `parentId`).
5. **Đối chiếu Spec ↔ Tracker:** từng điểm nghiệp vụ của task so với spec cùng chủ đề → giống / chỉ có ở một bên / **khác nhau**. Khác nhau → không tự chọn (mục 2).
6. Test case cũ cùng module trong `<p>/test-cases/` → **tái sử dụng** case/bước, tránh trùng.

## 2. Nguồn Expected (CLAUDE.md mục 5)
- Chỉ từ: mô tả task / task con / spec / **context đã xác nhận** / QA xác nhận. **Không** từ source code hay hành vi hiện tại.
- **Comment tracker không phải nghiệp vụ đã xác nhận:** Expected lấy từ comment → nguồn `comment <người>, <ngày> — chưa xác nhận`, liệt kê ở mục "Expected lấy từ comment" (QA duyệt test case = đồng ý dùng để test; **không** đưa vào Context).
- **Mâu thuẫn với Project Context** (task nói khác quy tắc đã xác nhận) → không tự chọn; `[CẦN XÁC NHẬN] Mâu thuẫn: <TASK> nói …; Context <ID> (nguồn, ngày) nói …`, đưa lên đầu "Câu hỏi cần QA xác nhận".
- **Spec:** nguồn ghi `Spec V<x.y> §<mục> <mã>` (vd. `Spec V2.35 §10 BR-11`). Task nói thêm điều spec không có, hoặc spec có mà task không nhắc nhưng thuộc phạm vi task → dùng được, ghi nguồn tương ứng.
- **Khác nhau giữa Spec và Tracker** (QA chốt 2026-11-30: không dựa 100% vào spec) → `[CẦN XÁC NHẬN] Khác spec: <TASK> nói …; Spec §… <mã> nói …`, liệt kê ở mục "Khác biệt Spec ↔ Tracker" và đưa lên đầu "Câu hỏi cần QA xác nhận". Case đó chưa chốt Expected cho tới khi QA trả lời.
- **Ngoài phạm vi nền tảng** (vd. màn hình Customer · Social App khi `platformScope = desktop`) → không viết case, ghi ở "Phạm vi — không test".
- Chưa rõ → `[CẦN XÁC NHẬN]`, liệt kê lại ở "Câu hỏi cần QA xác nhận".
- Task không có giao diện (chỉ BE): case kiểu gọi API (Playwright `request`).

## 3. Phân loại từng case
- **Test Method:** `Automation` (kết quả xác định) · `Manual` (đánh giá chủ quan; cần thao tác ngoài thật) · `Hybrid` (phần tự động + phần người nhìn).
- **Automation Status:** `Pending` (Automation/Hybrid chưa có script) · `Not Applicable` (Manual).
- **Priority:** P0 chặn release · P1 chức năng chính · P2 phụ · P3 hiếm/thẩm mỹ.
- **Test Data:** chỉ dữ liệu trong `TEST_DATA.md`; thiếu → `[CẦN XÁC NHẬN]`.
- **Tác động dữ liệu:** có ghi → chỉ DEV, cần quy ước đặt tên + dọn trong `TEST_DATA.md` đã xác nhận (CLAUDE.md 3.2); chưa có → `[CẦN XÁC NHẬN]`.
- **Chạy trên DEV:** `Có` (mặc định) · `Không — <lý do>` (case không kiểm được trên DEV) → `NOT APPLICABLE` trên DEV.
- **Chạy trên PRD:** `Có` chỉ khi chỉ đọc + phạm vi PRD được phép (Manual trên PRD: QA tự làm, chỉ đọc) · `Không` → `NOT APPLICABLE` trên PRD.

## 4. Mẫu file

```markdown
# <TASK> — <tiêu đề task cha>

- Project: <key> · Link: <url tracker>
- Phiên bản: v1   ·   Module: <MODULE> (`@mod-<module>`)
- Task con: <TASK-a>, <TASK-b>
- Nguồn: mô tả task cha + task con + context + Spec V<x.y> §<mục> (ngày đọc: yyyy-mm-dd)

## Phạm vi
<được test / không test — ghi cả phần ngoài phạm vi nền tảng, vd. màn hình mobile của Customer>

## Khác biệt Spec ↔ Tracker
| # | Chủ đề | Tracker (<TASK>) nói | Spec (§ mã) nói | Case liên quan |
|---|---|---|---|---|
(không có → ghi "Không có khác biệt")

## Tổng quan
| Method | Số case | | Priority | Số case |
|---|---|---|---|---|
| Automation | n | | P0 | n |
| Manual | n | | P1 | n |
| Hybrid | n | | P2/P3 | n |

Không áp dụng DEV: n case · Không áp dụng PRD: n case (PRD áp dụng: n case)

## Câu hỏi cần QA xác nhận
1. ... (mâu thuẫn với Project Context lên đầu, rồi mọi chỗ `[CẦN XÁC NHẬN]`)

## Expected lấy từ comment (chưa xác nhận — QA duyệt test case = đồng ý dùng để test)
- <TASK>-TCxx: "<nội dung>" — comment <người>, <ngày>

## Test case

### <TASK>-TC01 — <tên ngắn>
- **Mục tiêu:**
- **Điều kiện tiên quyết:**
- **Các bước:**
  1. ...
- **Expected Result:** ... _(Nguồn: ... / `[CẦN XÁC NHẬN]`)_
- **Requirement Reference:** <TASK> mô tả / task con / context BR-001 / Spec V2.35 §10 BR-11 / QA xác nhận yyyy-mm-dd
- **Test Method:** Automation · **Automation Status:** Pending
- **Priority:** P1 · **Test Type:** Functional
- **Test Data:** ... (TEST_DATA.md mục ...)
- **Tác động dữ liệu:** Không
- **Chạy trên DEV:** Có
- **Chạy trên PRD:** Có (chỉ đọc, phạm vi được phép)

## Lịch sử thay đổi
- yyyy-mm-dd v1: Tạo mới
```

## 5. Chế độ
- **Mới:** tạo file `v1`.
- File cũ chưa có trường "Chạy trên DEV" → hiểu là `Có`; thêm trường khi sửa phiên bản kế tiếp.
- **Sửa theo QA** (`tc_revise` + `feedback`): sửa đúng chỗ góp ý, tăng phiên bản, ghi "Lịch sử thay đổi". Góp ý QA là nguồn hợp lệ → "Nguồn: QA xác nhận yyyy-mm-dd" (bổ sung context do `qa-revise` làm trong phiên chat).
- **Requirement thay đổi** (`feedback` bắt đầu bằng `REQUIREMENT ĐỔI:`): so bản chụp cũ/mới, sửa/thêm/bỏ case liên quan, tăng phiên bản, ghi rõ case nào đổi vì sao. Case đã có script mà đổi → `Automation Status: Pending`.
- **SMOKE** (`<PREFIX>-SMOKE`): `<p>/test-cases/<PREFIX>-SMOKE.md` — case cơ bản (đăng nhập, menu chính mở được từng module trong `PROJECT_CONTEXT.md`, mở phạm vi PRD được phép…), ưu tiên chỉ đọc để chạy cả PRD. Không có task trên tracker → bỏ bước đọc tracker và chụp requirement.

## 6. Sau khi viết
1. Chụp requirement — **bằng script, không tự viết tay** (cùng requirement luôn ra cùng dấu vân tay; trạng thái / độ ưu tiên / nhãn tracker KHÔNG nằm trong bản chụp):
   - Ghi dữ liệu tracker **nguyên văn** (không tóm tắt) vào `<p>/state/snapshots/<TASK>.tracker.json` (ghi đè mỗi lần; nằm trong vùng lượt tự động được ghi; state không commit), dạng `{ "issue": { "identifier", "title", "description" }, "children": [ { "identifier", "title", "description" } ], "comments": [ { "body", "createdAt", "author" } ] }` — `children` lấy đủ mô tả (gọi `get_issue` từng task con nếu `list_issues` không trả mô tả); `comments` là comment của task cha.
   - `node scripts/snapshot.mjs <key> <TASK> --input <p>/state/snapshots/<TASK>.tracker.json --spec <id mục spec đã dùng, cách nhau dấu phẩy>` → ghi `<p>/state/snapshots/<TASK>.requirement.md` (gồm mục `## Spec đã dùng`: `<id> · <tiêu đề> · <phiên bản mục> · fp <fp>` lấy từ `spec/manifest.json`) và in `SNAPSHOT_FP=<fp>` = `requirementFp`.
2. `node scripts/fingerprint.mjs <p>/test-cases/<TASK>.md` → `testCaseFp`.
3. `<p>/state/tasks.json` → `tasks["<TASK>"]` (Edit): `title`, `url`, `modules`, `testCaseFile`, `testCaseVersion`, `requirementFp`, `testCaseFp`, `updatedAt`, `history`. Rồi đổi trạng thái **bằng script**: `node scripts/qa-state.mjs <key> end <TASK> --status tc_review --note "test case v<n>"` (CLAUDE.md 13 — không sửa tay `status`).
4. **Xuất Excel cho QA** (QA chốt 2026-11-30): `node scripts/export-xlsx.mjs <key> <TASK>` → `<p>/test-cases/<TASK>.xlsx` (sheet "Test cases" theo mẫu QA + sheet "Câu hỏi"). File `.md` vẫn là bản gốc; `.xlsx` chỉ để đính kèm email (`qa-notify`). Xuất lỗi → ghi nhận, vẫn đi tiếp.
5. **Git:** chỉ khi `git.commit = true` (hiện `false` → không commit).
6. Trả về (để đưa vào email — email chỉ tóm tắt, chi tiết trong `.xlsx`): số case theo Method/Priority, số câu hỏi `[CẦN XÁC NHẬN]`, **số khác biệt Spec ↔ Tracker (kèm bảng)**, tóm tắt 3–5 dòng, phần đã đổi (nếu là bản sửa).
