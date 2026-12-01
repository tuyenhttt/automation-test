---
name: qa-run
description: Chạy kiểm thử của 1 task (<TASK>) trên DEV hoặc PRD (DEV: Feature + Smoke + Regression so với baseline; PRD: Smoke + Feature @prd-safe chỉ đọc), liệt kê case Manual cho QA, phát hiện test không ổn định, tính kết quả từng case và kết quả task theo CLAUDE.md mục 8–12, soạn báo cáo + đề xuất tracker (nháp) để QA duyệt. Không ghi tracker.
argument-hint: "<TASK> dev|prd"
---

# qa-run — kiểm thử & báo cáo

Tham số: `$ARGUMENTS` (mã task + `dev` | `prd`) → project theo tiền tố mã task; `<p>` = `projects/<key>`. **Không** ghi tracker. Chỉ đọc/ghi file của project này.
`runId` = `yyyyMMdd-HHmm` (mã lượt); `group` = `<TASK>-<runId>` — dùng chung cho mọi lệnh chạy của lượt này.

## 0. Điều kiện
- PRD (**Automation PRD chưa bật** cho tới khi đủ điều kiện — CLAUDE.md 3.1): cần `environments.prd.apiHosts` đã khai báo và `environments.prd.guardVerified` khớp `node scripts/check-projects.mjs <key> --guard-fp`. Thiếu / `playwright.config.ts` từ chối → **không chạy**, kết quả `BLOCKED` (môi trường), email "Cần bạn xử lý: bật Automation PRD (khai báo apiHosts / kiểm chứng chốt chặn `npm run qa -- <key> prd --guard-probe`)" — chỉ báo 1 lần.
- Ghi lại phiên bản deploy trước khi chạy: `node scripts/deploy-version.mjs <key> <env>` (`scope` = phần hệ thống mà phiên bản phản ánh, vd. `frontend`).
- Bộ Smoke: `tasks["<PREFIX>-SMOKE"].status` phải là `done` (QA đã duyệt). Chưa → vẫn chạy Feature/Regression để có thông tin, nhưng Smoke = `NOT TESTED` ("chưa có bộ Smoke đã duyệt") → task **không thể PASS** (CLAUDE.md 9).

## 1. Chạy từng nhóm (cùng `--run-group <group>`, mỗi nhóm 1 lệnh)
| Nhóm | DEV | PRD |
|---|---|---|
| Feature | `npm run qa -- <key> dev --run-group <group> --label feature --grep "@<TASK>(?![0-9])"` | `npm run qa -- <key> prd --run-group <group> --label feature --grep "@<TASK>(?![0-9])"` (tự lọc `@prd-safe`) |
| Smoke | `… --label smoke --grep @smoke` | `… --label smoke --grep @smoke` (chỉ `@prd-safe`) |
| Regression | theo `qa-regression select <TASK>` (`--label regression`) | **Không** chạy |
| Manual | Liệt kê case Manual + phần Manual của Hybrid **áp dụng DEV** cho QA | Chỉ case "Chạy trên PRD: Có" |

- `--grep "@<TASK>(?![0-9])"`: có ranh giới — `@SAT-91` không kéo theo test của `@SAT-913`.
- Mỗi lệnh in `QA_RUN_ID=<id>` → kết quả chi tiết trong `<p>/state/runs/<id>.json` (không sửa tay). Ghi lại các id.
- `npm run qa` tự làm trước khi chạy (CLAUDE.md 3): **khóa chạy test của project** (lượt khác đang chạy → chờ; mã thoát **3** = chờ quá lâu → `BLOCKED` môi trường, lượt sau chạy lại, không tính `attempts`); **kiểm tra script** (`scripts/script-lint.mjs` — lỗi → **lỗi script**, sửa rồi chạy lại); PRD: kiểm tra an toàn + chỉ nạp file đã kiểm tra.
- Mã thoát **4** = file bảo vệ bị thay đổi trong lúc chạy → kết quả không dùng để duyệt; email "Cần bạn xử lý" kèm danh sách file (`integrity.violations` trong `state/runs/<id>.json`).
- **Smoke** chưa có (hoặc PRD: bộ Smoke không có case `@prd-safe`) → `NOT TESTED`, task không thể PASS (CLAUDE.md 9). Regression: không có test `@regression` nào cho module của task → khẳng định bằng `--no-regression-tests` ở mục 4 (script tự kiểm lại trong `tests/`).
- DEV: test FAIL vì "DEV ngoài phạm vi dữ liệu được phép ghi" → **lỗi script** (test ghi vào client/salon không được phép), không phải bug ứng dụng → sửa test cho dùng salon trong `devWriteScopes`.
- Dòng "Phiên bản deploy ĐỔI trong lúc chạy" **hoặc** "KHÔNG đọc được phiên bản deploy" → kết quả lượt này **không dùng để duyệt**: chạy lại cả lượt (group mới) 1 lần; vẫn vậy → `BLOCKED` (môi trường), lượt sau chạy lại.

## 2. Phân loại nguyên nhân test FAIL (việc của AI) — CLAUDE.md mục 8
Kết quả từng case **không** do AI tự tính — `scripts/case-matrix.mjs` tính (mục 4). AI chỉ **phân loại nguyên nhân cho test thật sự FAIL** và ghi vào `<p>/state/results/<TASK>-<env>-<runId>.classify.json`:
`{ "<ID>": { "result": "FAIL" | "BLOCKED" | "NOT TESTED" | "NEED CLARIFICATION", "cause": "bug" | "script" | "env" | "data" | "unknown", "note": "<ngắn, không bí mật>" } }`. Smoke / Regression: `"FAIL"` chỉ khi QA đã xác nhận "liên quan task" (`"confirmedBy": "QA"`). Phân loại không bao giờ biến test FAIL / skip / thiếu thành PASS (script bỏ qua).
- `NOT APPLICABLE` **chỉ** theo test case đã duyệt: "Chạy trên DEV: Không" (DEV) / "Chạy trên PRD: Không" (PRD). Script tự áp dụng — không gán tay.
- Xem thông báo lỗi + ảnh `test-results/<key>/**/test-failed-*.png`. **Không** đọc `error-context.md`.
- Test FAIL, **chưa rõ nguyên nhân** → chạy lại riêng test lỗi **1 lần, không sửa gì**, **ngay sau nhóm đó** (trước khi chạy nhóm khác — `--last-failed` chỉ nhớ lần chạy gần nhất): `npm run qa -- <key> <env> --run-group <group> --label rerun --last-failed`. Rồi `node scripts/test-history.mjs <key> --grep <ID>`: cột flaky = `CÓ` → case `NOT TESTED` ghi "không ổn định" (**không bao giờ** tính PASS), nêu bằng chứng; nghi lỗi ứng dụng chập chờn → ghi rõ để QA quyết.
- **Lỗi script** → sửa, chạy lại **tối đa 1 lần** (file test `*.spec.ts` đã sửa → không tính là không ổn định), liệt kê thay đổi locator. Chưa sửa được → `NOT TESTED`.
- **Lỗi môi trường / dữ liệu** → `BLOCKED`. Phiên PRD hết hạn → báo QA chạy `npm run qa:auth -- <key> prd`.
- **Bug ứng dụng** → `FAIL` — chỉ khi khác Expected **đã xác nhận**. Không đủ bằng chứng → "Chưa xác định".
- PRD: test FAIL vì "PRD chỉ đọc: đã CHẶN…" / "PRD ngoài phạm vi được phép" → **lỗi script** (test cố ghi / mở phạm vi khác), không phải bug ứng dụng; bỏ `@prd-safe` khỏi test đó và báo QA. Nếu là request đọc dùng POST → đề xuất QA xác nhận để thêm `PRD_READONLY_POST_PATHS` (đường dẫn cụ thể).
- `test.fixme` → `NEED CLARIFICATION`; test bị skip trên môi trường case áp dụng / dùng `test.fail()` / case Automation không có test / trùng ID → `NOT TESTED` (script tự áp dụng).
- Manual: kết quả QA nhập bằng `/qa-manual` chỉ còn hiệu lực khi **≤ 24 giờ, cùng phiên bản deploy, nội dung case không đổi** (QA chốt 2026-11-30) — hết hiệu lực → `NEED MANUAL TEST`, liệt kê đúng các case cần test lại (`manualNeeded`). Hybrid = phần tự động **và** phần tay.
- Annotation `cleanup-failed` trong `state/runs/<id>.json` → mục "Dữ liệu chưa dọn" (không đổi kết quả case).

## 3. Smoke / Regression — so với baseline (CLAUDE.md mục 12)
Do `case-matrix.mjs` tính (dùng chung logic với `node scripts/test-history.mjs <key> --compare <id>`):
- `NEW_FAIL` / `OLD_FAIL_UNCONFIRMED` → `NEED CLARIFICATION`, nêu câu hỏi cho QA (liên quan task? là bug đã biết?). **Không** tự bỏ qua, **không** tự tính `FAIL` của task.
- `KNOWN_BUG` → ghi chú `KB-xxx`, không chặn PASS. `KNOWN_BUG_PASSED` → ghi chú cho QA. `FLAKY` → `NOT TESTED` + đề xuất gỡ `@regression`. Test bị skip / fixme → `NOT TESTED` / `NEED CLARIFICATION`.
- PRD: chỉ Smoke; không có baseline → Smoke FAIL trên PRD: `NEED CLARIFICATION` (hoặc phân loại `BLOCKED` / `NOT TESTED` ở mục 2).

## 4. Kết quả task — script tính, AI không tự suy
```
node scripts/case-matrix.mjs <key> <TASK> <env> --runs <id1,id2,…> --classify <p>/state/results/<TASK>-<env>-<runId>.classify.json [--no-regression-tests] --json
```
→ lưu nguyên đầu ra vào `<p>/state/results/<TASK>-<env>-<runId>.matrix.json`. Dùng **đúng** `result`, `cases`, `components`, `conditions` (9.1 / 9.2), `proposal`, `manualNeeded` của script cho báo cáo + đề xuất. Mức nặng nhất (bỏ `NOT APPLICABLE`): `FAIL` → `BLOCKED` → `NEED CLARIFICATION` → `NEED MANUAL TEST` → `NOT TESTED` → `PARTIAL PASS` → `PASS`. Thấy script tính sai → **không** sửa tay kết quả: báo QA trong email (mục "Cần bạn xử lý").

## 5. Báo cáo (CLAUDE.md mục 10)
Ghi `<p>/state/results/<TASK>-<env>-<runId>.md`: bảng mục 10 (kèm phiên bản deploy, số `NOT APPLICABLE`, phân loại Regression, test không ổn định, dữ liệu chưa dọn) + case cần QA test tay kèm các bước + nháp comment. `node scripts/fingerprint.mjs <file>` → `resultFp`.
Sau đó **xuất Excel cho QA**: `node scripts/export-xlsx.mjs <key> <TASK>` → `<p>/test-cases/<TASK>.xlsx` có thêm 1 cột kết quả cho lần chạy này (lấy từ `.matrix.json`; Final Result = lần chạy mới nhất, lý do case không PASS ở cột Note). Email (`qa-notify`) chỉ tóm tắt + đính kèm file này.

## 6. Đề xuất tracker (nháp — chờ QA duyệt qua `qa-approve`)
| Kết quả task | Đề xuất |
|---|---|
| `PASS` DEV | Comment kết quả + **readyForPrd** |
| `PASS` PRD | Comment kết quả + **done** |
| `FAIL` DEV | Comment bug (bước tái hiện, Expected vs Actual) + **inProgress** |
| `FAIL` PRD | Comment bug, **giữ nguyên trạng thái**, chờ QA quyết định (CLAUDE.md 9) |
| Khác (kể cả `PARTIAL PASS`) | **Không đổi tracker**. Ghi việc QA cần làm: test tay (`/qa-manual`), trả lời câu hỏi / xác nhận lỗi Regression (`/qa-revise`), chờ môi trường… |

Nháp comment theo mẫu trong `qa-tracker` (có dòng `Mã duyệt: <TASK>-<env>-<runId>`). Tên trạng thái thật lấy từ `<p>/project.json` → `tracker.statuses`.

## 7. Lưu state
`tasks["<TASK>"]` (Edit): `lastRun: { env, runId, group, runIds: [..], at, result, counts, resultFile, resultFp, matrixFile, classifyFile, noRegressionTests, deployVersion, deploySupported, deployStatus }`, `proposal: { result, action, targetStatus, commentDraft, reviewCode }`, `history`. `result` / `proposal` lấy từ `case-matrix.mjs`. Rồi `node scripts/qa-state.mjs <key> end <TASK> --status dev_result_review | prd_result_review` (không sửa tay `status`).
Chỉ `BLOCKED` vì môi trường (không có FAIL) → giữ status cũ, lượt sau chạy lại (không tính `attempts`).
