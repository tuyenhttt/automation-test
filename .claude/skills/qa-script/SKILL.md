---
name: qa-script
description: Viết hoặc tái sử dụng script Playwright cho các case Automation/Hybrid ĐÃ ĐƯỢC QA DUYỆT của 1 task (<TASK>, hoặc <PREFIX>-SMOKE), chuẩn bị dữ liệu test, kiểm tra script. Chỉ dùng khi status của task trong projects/<key>/state/tasks.json là tc_approved.
argument-hint: "<TASK>"
---

# qa-script — viết / tái sử dụng script

Task: `$ARGUMENTS` → project theo tiền tố mã task; `<p>` = `projects/<key>`. **Không** ghi gì lên tracker.

## Điều kiện
- `tasks["<TASK>"].status` = `tc_approved`. Khác → dừng, báo lại.

## Chọn case
- Chỉ case **Automation** và **phần tự động của Hybrid**. **Manual** → không viết script (QA test tay).
- Case còn `[CẦN XÁC NHẬN]` → `test.fixme()` + comment lý do (kết quả `NEED CLARIFICATION`).
- Case "Chạy trên DEV: Không" → không viết test cho DEV (nếu "Chạy trên PRD: Có" → test chỉ chạy PRD, gắn `@prd-safe` và bỏ qua trên DEV bằng `test.skip(getTestEnv() === 'dev', 'Không áp dụng DEV theo test case')`).
- Test ghi dữ liệu (CLAUDE.md 3.2) → chỉ DEV, chỉ khi test case ghi rõ tác động, QA đã duyệt, dữ liệu nằm trong `<p>/context/TEST_DATA.md` **và** quy ước đặt tên + dọn trong `TEST_DATA.md` đã xác nhận (chưa → `test.fixme()` + lý do). Dữ liệu tạo ra theo quy ước đó (vd. tiền tố `[AUTO-TEST]`), **chỉ trong salon/client thuộc `devWriteScopes`** (ghi ra ngoài → `fixtures/test.ts` chặn, test FAIL), và **chỉ qua** `testData.create('<loại>', '<mô tả>', async () => { const id = …tạo…; return { id, remove: () => …xóa đúng bản ghi theo ID… }; })` (fixture `testData`). `<loại>` phải có trong `project.json` → `devTestData.kinds` (QA cho phép tạo + xóa) — chưa có → không viết test tạo dữ liệu (`test.fixme` + lý do). Không xóa hàng loạt theo tên, không xóa dữ liệu không do test tạo.

## Tái sử dụng trước khi viết mới
- Tìm trong `<p>/pages/`, `<p>/tests/` (cùng `@mod-…`), `fixtures/`, `utils/` → dùng lại hoặc mở rộng.
- Bản sửa (test case tăng phiên bản): chỉ sửa test của case đã đổi; case bị bỏ → xóa test tương ứng.

## Viết (CLAUDE.md mục 7)
- File: `<p>/tests/<TASK>/*.spec.ts` (SMOKE → `<p>/tests/smoke/*.spec.ts`). **Import `test`, `expect` từ `fixtures/test`** (đường dẫn tương đối, vd. `../../../../fixtures/test`).
- Mỗi case 1 test, tên bắt đầu bằng ID, bước dùng `test.step()`.
- Tag: `@<TASK>`, `@mod-<module>`, `@P0..P3`; SMOKE thêm `@smoke`; `@prd-safe` **chỉ** khi test case ghi "Chạy trên PRD: Có".
- Test `@prd-safe`: chỉ đọc; chỉ dùng phạm vi từ `getPrdScopeIds('<loại>')`, gọi `assertPrdAllowed('<loại>', id)` trước khi mở (loại phạm vi: `project.json` → `prdScopes`). Test và **mọi file nó import** (Page Object, helper) **không** dùng: `.request` (page/context), `newContext`, `browserType` / `launch` / `connect`, `route`/`unroute`/`routeFromHAR`/`routeWebSocket`, CDP, fixture `playwright`, `test.extend`, `test.use` đổi `baseURL`/`storageState`/fixture, thư viện mạng / tiến trình, `eval`, import động, `testData`, đổi `process.env`. Page Object chỉ `import type` từ `@playwright/test`. Tag `@prd-safe` phải viết **nguyên văn** trong file test (tag ghép chuỗi / lấy từ file khác → file không được nạp trên PRD). (`check-prd-safe.mjs` chặn; `fixtures/test.ts` khóa thêm lúc chạy.)
- **Mọi** test (DEV + PRD) và Page Object — `scripts/script-lint.mjs` chặn trước khi chạy: không `test.fail()` (Playwright tính PASS khi test FAIL), `test.only`, `retries`, test thiếu assertion, `test.skip/fixme` không ghi lý do, ID / tag thiếu (`@<TASK>`, `@P0..P3`, `@mod-…`), trùng ID, email viết cứng, thư viện mạng / tiến trình, ghi / xóa file bằng `fs`, đổi `process.env`, import giá trị từ `@playwright/test`. File setup (`auth.<env>.setup.ts`) cũng import `test` từ `fixtures/test` (chạy trong chốt chặn).
- **Không** sửa `tests/_guard/` (spec kiểm chứng chốt chặn — chỉ đổi trong phiên chat khi QA yêu cầu).
- Hybrid: test làm phần tự động; phần QA cần nhìn → `test.info().annotations.push({ type: 'manual-check', description: '...' })`.
- Locator: `getByTestId` → `getByRole` → `getByLabel/Placeholder` → `getByText` → CSS (có comment lý do). Không `waitForTimeout`, không `networkidle`, không hardcode tài khoản.
- Tìm locator: spec tạm `<p>/tests/_explore/` trên DEV (xóa sau khi xong) hoặc đọc source ứng dụng (chỉ lấy locator, **không** lấy Expected).

## Kiểm tra
- `node scripts/script-lint.mjs <key>` không có `ERROR` (`npm run qa` cũng tự chạy, lỗi → không chạy test).
- `npm run qa:tsc` không lỗi kiểu (sai tên hàm Page Object, sai kiểu tham số… — Playwright không tự báo khi chạy).
- `npm run qa -- <key> dev --list --grep "@<TASK>(?![0-9])"` liệt kê đủ test — **mỗi case Automation / Hybrid đúng 1 test** (thiếu → `case-matrix.mjs` tính `NOT TESTED`).
- Có `@prd-safe` → `node scripts/check-prd-safe.mjs <key>` phải OK.
- Tính năng đã deploy DEV → chạy thử 1 lần (`--label trial`); FAIL do script → sửa. FAIL do ứng dụng → **không** sửa Expected, ghi chú cho lần test chính thức. Kết quả chạy thử không dùng để duyệt.
- Không bật `retries`, không bọc assertion trong vòng lặp thử lại để "cho qua" kết quả chập chờn (CLAUDE.md 11).

## Cập nhật test case
`Automation Status: Pending` → `Automated` cho case đã có script (không tăng phiên bản), cập nhật `testCaseFp`.

## Git — chỉ khi `git.commit = true` (hiện `false` → bỏ qua)
`git add <p>/test-cases/<TASK>.md <p>/tests/<TASK> <p>/pages` → `git commit -m "test(<TASK>): …"`; `git.push = true` + có `origin` → push. Không `git add -A`. Không commit `.env*`, `playwright/.auth/`, `test-results/`, `playwright-report/`, `logs/`, `<p>/state/outbox/`.

## Sau khi xong
`node scripts/qa-state.mjs <key> end <TASK> --status script_done` (SMOKE → `--status done`; không sửa tay `status`), `history`. Trả về: số test, số `fixme`, số case Manual (QA test tay), Page Object dùng lại / tạo mới.
