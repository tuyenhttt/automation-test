# CLAUDE.md — Quy tắc chung cho repo automation-test (E2E đa project)

> **Quy tắc gốc.** Bản dễ đọc cho QA/team: `docs/WORKFLOW.md`; chi tiết từng bước: `.claude/skills/qa-*`. Sửa ở đây thì **cập nhật cả hai** — khi lệch nhau, file này thắng.
> Quy tắc **riêng từng project** (ứng dụng, URL, phạm vi PRD, quyết định của QA): `projects/<key>/PROJECT.md` — **đọc file đó trước khi làm việc với project**. Quy tắc riêng được bổ sung/thu hẹp, **không** được nới các chốt an toàn ở đây.

## 0. Đa project

| Dùng chung (gốc repo) | Riêng từng project (`projects/<key>/`) |
|---|---|
| `CLAUDE.md`, `docs/WORKFLOW.md` — quy tắc & flow | `PROJECT.md` — quy tắc riêng, quyết định QA |
| `.claude/skills/qa-*` — các bước của luồng | `project.json` — cấu hình máy đọc (tracker, URL, trạng thái, phạm vi PRD, phiên bản deploy) |
| `scripts/` — chạy test, đăng nhập, email, lịch, kiểm tra | `context/` — Project Context (nghiệp vụ đã xác nhận, dữ liệu test, bug đã biết) |
| `fixtures/test.ts` — chốt an toàn PRD, dọn dữ liệu test | `test-cases/`, `tests/`, `pages/` |
| `scripts/fetch-spec.mjs` — lấy spec từ trang spec (mục 5.4) | `spec/` — bản sao spec (`INDEX.md`, `screens.md`, `sections/`, `manifest.json`) — **không sửa tay** |
| `utils/` — đọc cấu hình, môi trường | `state/` — tiến độ (`tasks.json`), `runs/`, `regression-baseline.json`, `snapshots/`, `results/`, `outbox/` |
| `.env.notify` — SendGrid | `.env.dev`, `.env.prd` — tài khoản / phạm vi (không commit) |

**Ký hiệu:** `<key>` = tên thư mục project (vd. `sat`) · `<p>` = `projects/<key>` · `<TASK>` = mã task trên tracker (vd. `SAT-123`) → thuộc project có `tracker.issuePrefix` trùng tiền tố mã task · `<env>` = `dev` | `prd`.
**Trạng thái tracker** ghi theo vai trò: `inProgress`, `inReviewDev`, `readyForPrd`, `inReviewPrd`, `done`, `stopped`, `paused` → tên thật trong `<p>/project.json` → `tracker.statuses`.

**Loại tracker** (`tracker.type`): `linear` (công cụ Linear) · `fixture` = tracker **giả bằng file**, chỉ cho bộ kiểm thử workflow trong `.wftest/` (`npm run qa:agent-e2e`): mọi bước đọc / ghi tracker trong skill dùng `node scripts/tracker-fixture.mjs <key> list | get <TASK> | comment <TASK> --body-file <f> | set-status <TASK> "<tên>"` thay cho công cụ Linear (`list` đã lọc theo `projectFilter`; `get` trả đúng dạng lưu vào `<TASK>.tracker.json`). Mọi quy tắc đọc / ghi giữ nguyên.

**Thêm project mới:** tạo `projects/<key>/` theo mẫu `projects/sat/` (`project.json`, `PROJECT.md`, `context/`, `tests/auth.<env>.setup.ts`, `tests/_guard/prd-guard.spec.ts`, `state/tasks.json`, `.env.*`), chạy `npm run qa:check` (phải không có `ERROR`), đặt `"enabled": true`. Lịch chạy và skill dùng chung tự nhận project mới.

**Project hiện có:** `sat` — Social Tool (Linear team SAT).

## 1. Bối cảnh

- **Công cụ:** Playwright + TypeScript, Claude Code, tracker (hiện tại: Linear), SendGrid (email).
- **Người dùng:** QA Manual Tester → giải thích bằng **tiếng Việt, dễ hiểu**.
- **Phạm vi task:** mỗi project tự khai báo (`tracker.projectFilter`, `tracker.startDate` trong `project.json`). `projectFilter` còn `null` → project đó **chỉ quét, không xử lý** task nào.

## 2. Luồng E2E theo trạng thái tracker

Bước nào cần QA → **luôn gửi email rồi dừng chờ** (kể cả khi phát sinh trong phiên chat). QA đọc email → mở phiên chat Claude Code trong repo → `/qa-approve <TASK>` · `/qa-revise <TASK> <góp ý>` · `/qa-manual <TASK> …` → AI **làm tiếp ngay** trong phiên. **Không** nhận lệnh qua comment trên tracker.

| # | Bước | Skill | Tín hiệu đi tiếp |
|---|---|---|---|
| 1 | Task cha **inProgress** → đọc **Project Context** + task → viết test case, **phân loại Automation / Manual / Hybrid**, môi trường áp dụng → email QA | `qa-testcase` | QA `/qa-approve` (hoặc `/qa-revise` → sửa → lại bước 1) |
| 2 | Viết **hoặc tái sử dụng** script cho case Automation (+ phần tự động của Hybrid), chuẩn bị dữ liệu test | `qa-script` | Task cha **inReviewDev** (= Dev đã deploy) |
| 3 | Kiểm thử DEV: **Feature + Smoke + Regression** (tự động, so với baseline) + danh sách **Manual** gửi QA → email kết quả | `qa-run`, `qa-regression` | QA `/qa-manual` (nếu có), rồi `/qa-approve` |
| 4 | QA duyệt → kiểm tra **điều kiện PASS DEV** (mục 9.1) → **PASS** → comment + **readyForPrd** · **FAIL** → comment + **inProgress** · khác → **không đổi tracker** | `qa-approve` → `qa-tracker` | Task cha **inReviewPrd** |
| 5 | Kiểm thử PRD: **Smoke + Feature `@prd-safe`** (chỉ đọc, không Regression) → email kết quả | `qa-run` | QA `/qa-approve` |
| 6 | **Điều kiện PASS PRD** (mục 9.2) → comment + **done** → **cập nhật Project Context** + đưa test ổn định vào Regression | `qa-tracker`, `qa-regression` | — |

- **Task bị trả về:** mặc định chạy lại test case cũ. **Requirement thay đổi** → cập nhật test case, gửi QA duyệt lại trước khi test (mục 5.2).
- Task đã có trong `<p>/state/tasks.json` → không sinh lại test case (trừ khi requirement thay đổi).
- **Chạy tự động:** máy local, Windows Task Scheduler `QA-Automation-Daily` (`scripts/register-schedule.ps1` → `scripts/run-daily.ps1` → `/qa-daily <key>` cho từng project): 09:00 · 11:00 · 13:30 · 15:30 · 17:00, thứ 2 – thứ 6. Độ ổn định đa project: mục 13.
- **Thông báo:** email qua SendGrid (`scripts/send-mail.mjs`, `.env.notify`), tiêu đề có mã project; gửi lỗi → `<p>/state/outbox/`, lượt sau gửi lại; không gửi trùng (mục 13).
- **Email ngắn + Excel đính kèm** (QA chốt 2026-11-30): email chỉ nêu từng việc cần làm + lệnh duyệt; test case, câu hỏi, kết quả từng case nằm trong file Excel theo mẫu QA (`node scripts/export-xlsx.mjs <key> <TASK>` → `<p>/test-cases/<TASK>.xlsx`; câu hỏi Project Context: `--context` → `<p>/context/OPEN_QUESTIONS.xlsx`), đính kèm bằng `send-mail.mjs --attach`. Riêng **nguyên văn nháp comment + trạng thái tracker sẽ chuyển vẫn ghi trong email** (mục 2.1). File `.md` vẫn là bản gốc; sửa trong Excel không được đọc lại — QA trả lời trong phiên chat.
- **QA tạm dừng task** (QA nói "tạm dừng <TASK>" trong phiên chat → `tasks["<TASK>"].qaHold = { at, reason }`): lượt tự động **bỏ qua hẳn** task (không viết / sửa test case, không chạy test, không nhắc email, không đổi tracker), giữ nguyên `status` / `pendingReview`; email chỉ ghi 1 dòng "Đang tạm dừng (QA)". **Chỉ gỡ khi QA nói "tiếp tục <TASK>"** (QA chốt 2026-12-01) → xóa `qaHold`, ghi `history`, làm tiếp từ đúng `status` cũ (mục 2.2, 5.2 vẫn áp dụng). `/qa-approve` · `/qa-revise` · `/qa-manual` cho task đang tạm dừng **không** tự gỡ: báo QA task đang tạm dừng, dừng (`qa-state.mjs begin` từ chối mọi bước). Đặt / gỡ bằng `node scripts/qa-state.mjs <key> hold|resume <TASK>` (lượt tự động bị từ chối).
- **Git:** theo cờ `git.commit` / `git.push` trong `<p>/state/tasks.json` (hiện `false` → chỉ lưu local).
- **Chống bỏ sót / trùng / thử lại:** skill `qa-daily`.

### 2.1. Đã chốt (QA) — áp dụng mọi project

| Ngày | Nội dung |
|---|---|
| 2026-11-27 | Tracker chỉ ghi (comment / đổi trạng thái) **sau khi QA duyệt** bằng `/qa-approve` trong phiên chat. Lượt tự động **chỉ đọc** tracker (bị chặn cả ở quyền). |
| 2026-11-27 | `/qa-approve` là **một lần duyệt**: email đã chứa nguyên văn comment + trạng thái sẽ chuyển → gõ lệnh = đồng ý. Nội dung / bối cảnh đã đổi so với email (mục 2.2) → không ghi, gửi duyệt lại. |
| 2026-11-27 | Điều kiện PASS: **không** bỏ qua case P2/P3 — mọi case trong phạm vi phải PASS. |
| 2026-11-27 | Mọi việc cần QA duyệt đều gửi email. Duyệt trong phiên chat, không qua comment tracker. |
| 2026-11-27 | Chỉ xử lý **task cha**, không chia FE/BE. |
| 2026-11-30 | **Chưa bật Automation PRD** cho tới khi kiểm chứng thành công các chốt an toàn (mục 3.1). **Không giả định** có tài khoản PRD chỉ đọc. |
| 2026-11-30 | Chưa có endpoint phiên bản deploy → giữ giới hạn **24 giờ**; phát hiện deploy mới → **kiểm thử lại** (mục 2.2). |
| 2026-11-30 | Cấu trúc URL/API chứa client/salon ID phải lấy từ **khảo sát source + request thực tế**, không tự giả định (mục 3.1). |
| 2026-11-30 | DEV: chỉ tạo/sửa dữ liệu trong phạm vi client QA cho phép; chỉ dọn dữ liệu **do chính Automation tạo** và **được phép xóa** (mục 3.2). |
| 2026-11-30 | Chưa có **bộ Smoke đã được QA duyệt** → không được kết luận task PASS (mục 9). |
| 2026-11-30 | **PRD FAIL** → báo bug, **giữ nguyên trạng thái tracker**, chờ QA quyết định (mục 9). |
| 2026-11-30 | Vào Regression: PASS **≥ 3 lần chạy độc lập liên tiếp**, không có dấu hiệu flaky (mục 12). |
| 2026-11-30 | Khóa lượt chạy: phát hiện khóa sót theo PID, thời điểm tạo, trạng thái tiến trình; **chỉ giải phóng khi xác nhận** tiến trình chủ đã dừng (mục 13). |

### 2.2. Chống duyệt nhầm kết quả cũ

Khi gửi email chờ duyệt, **script** lưu `pendingReview` (`node scripts/qa-state.mjs <key> pending …` — tự tính dấu vân tay requirement / test case / báo cáo, kết quả case-matrix, `runId`, **phiên bản deploy** lúc chạy, mã duyệt). Khi QA `/qa-approve`, **`node scripts/approve-check.mjs`** so lại toàn bộ (thêm 2026-12-01); **không ghi tracker** nếu có bất kỳ điều nào sau — báo QA điểm khác, chạy lại / cập nhật nếu cần và **gửi email duyệt lại**. Khớp hết → script ghi **dấu duyệt** (hết hạn 2 giờ); `qa-tracker` kiểm dấu này (`--verify <mã duyệt>`) trước mỗi lần ghi. Lần duyệt trước đã ghi tracker dở (`trackerWrites` cùng mã duyệt) → không coi là "tracker đổi", chỉ làm phần còn thiếu:

1. Trạng thái tracker đổi; requirement đổi; test case đổi; có lần chạy mới hơn lần trong email.
2. **Phiên bản deploy** của môi trường đó (`node scripts/deploy-version.mjs <key> <env>`) khác lúc chạy, hoặc đã đổi **trong lúc** chạy (`deploy.status = changed` trong `<p>/state/runs/<runId>.json`). Phiên bản đổi → **luôn coi là có ảnh hưởng** → chạy lại (AI không tự phán đoán "không ảnh hưởng"). Hệ thống có hỗ trợ mà **không đọc được** phiên bản (lúc chạy: `deploy.status = unknown`, hoặc lúc duyệt: `version = null`) → coi như **đã đổi** (không xác nhận được "không đổi").
3. Kết quả cũ hơn **24 giờ** (DEV và PRD).
4. Hệ thống **chưa hỗ trợ** đọc phiên bản (`environments.<env>.version = null`) → không kiểm tra được điều 2; email ghi rõ "chưa kiểm tra được phiên bản deploy", vẫn áp dụng điều 1 và 3.
5. Phiên bản chỉ phản ánh **một phần** hệ thống (`version.scope`, vd. `frontend` = mã hash bundle frontend khi không có endpoint phiên bản) → deploy phần đó được phát hiện theo điều 2; deploy phần còn lại (vd. backend) **không** phát hiện được → dựa vào điều 3. Email ghi rõ phạm vi đã kiểm tra.

## 3. Phạm vi & an toàn

- ✅ Chỉ tạo/sửa file trong repo này. ❌ Không sửa source ứng dụng (chỉ đọc).
- Chạy test **chỉ qua** `npm run qa -- <key> <dev|prd> [tham số playwright]`. `playwright.config.ts` có chốt an toàn — **không gỡ, không nới**:
  - `dev`: dừng nếu host không bắt đầu bằng `environments.dev.hostMustStartWith` hoặc trùng host PRD.
  - `prd`: dừng nếu project chưa khai báo `environments.prd.readOnly = true`, URL không phải https / sai host, không chạy qua `npm run qa`, hoặc **chốt chặn chưa được QA kiểm chứng** với phiên bản chốt chặn hiện tại (mục 3.1); chỉ chạy test gắn `@prd-safe`; **chỉ nạp file đã qua `check-prd-safe`** (danh sách + dấu vân tay); không bao giờ chạy `tests/_explore/`.
- `npm run qa` (`scripts/run-env.mjs`) tự làm, không bỏ qua được (thêm 2026-11-30):
  - **Khóa chạy test theo project** `logs/run-<key>.lock` (tạo nguyên tử, ghi PID + thời điểm khởi động; khóa sót chỉ nhận lại khi xác nhận tiến trình chủ đã dừng): phiên chat và lượt tự động không chạy test chồng nhau trên cùng project (chung tài khoản, `test-results/<key>`, phiên đăng nhập). Chờ quá lâu → mã thoát 3 → `BLOCKED` (môi trường).
  - **Kiểm tra script** `scripts/script-lint.mjs` cho **mọi** file test + Page Object (DEV và PRD, mục 7). Có `ERROR` → không chạy.
  - **Toàn vẹn file bảo vệ** (`fixtures/`, `utils/`, `scripts/`, `playwright.config.ts`, `project.json`, `tests/_guard/`, baseline, `KNOWN_BUGS.md`, kết quả các lần chạy trước): bị tạo / sửa / xóa trong lúc chạy test → lần chạy ghi `integrity.violations`, mã thoát 4, kết quả không dùng để duyệt.
  - **Phiên bản deploy** trước/sau → `deploy.status` = `same` · `changed` · `unknown` (không đọc được — **không** coi là "không đổi") · `unsupported`.
- Môi trường, biến phạm vi và cấu hình project được **chụp lúc nạp** (`utils/env.ts`): code test đổi `process.env` / file cấu hình sau đó không đổi được chế độ chốt chặn.
- **File bảo vệ** (danh sách: `scripts/hooks/protected-paths.mjs` — chốt chặn DEV/PRD, logic tính kết quả, quyền ghi Linear, bộ test kiểm chứng, cấu hình quyền) **chỉ sửa bằng công cụ Edit**, có QA xác nhận (`.claude/settings.json` → `ask`). File thông thường (docs, README, `fetch-spec.mjs`, `export-xlsx.mjs`, test case / test / Page Object / state / context của project) và thao tác hằng ngày đã cấp quyền (chạy test, script đã biết, đọc / ghi Linear sau `/qa-approve`) **không** hỏi lại (thêm 2026-11-30).
- **Hook bảo vệ file** (`scripts/hooks/protect-files.mjs`, `.claude/settings.json` → `hooks`) cho Bash / PowerShell: (1) lệnh có khả năng ghi file **và** nhắc tới file / thư mục bảo vệ (kể cả tên thư mục cha, giá trị biến, tên bị cắt bởi nháy, `--out` của script) → **chặn cứng**; lệnh có khả năng ghi khác (chuyển hướng, `rm/cp/mv`, `node -e`, script lạ, `python`, cmdlet ghi PowerShell, `npm install`, `git checkout`, `$(…)`) → hỏi; (2) **trước và sau** mỗi lệnh so trạng thái mọi file bảo vệ với 1 mốc chung (`logs/hook-state/baseline.json`; sửa bằng công cụ Edit/Write → mốc cập nhật đúng file đó) → đổi ngoài dự kiến → dừng, báo QA, ghi `logs/protected-changes.log`. Nhờ so cả **trước** lệnh: thay đổi do lệnh **thoát lỗi** (không có bước sau), tiến trình nền hay phiên khác bị phát hiện chậm nhất ở lệnh shell kế tiếp (lệnh đó bị chặn 1 lần). **Giới hạn:** ở chế độ auto, "hỏi" của hook do bộ phân loại quyết (không tới QA) — chỉ "chặn cứng" là chắc chắn; lớp (2) phát hiện **sau** khi đã ghi (không ngăn được) và báo nhầm khi phiên khác sửa file bảo vệ cùng lúc → mỗi phiên phát triển dùng **git worktree riêng** (mục 13).
- `project.json` chứa chốt an toàn → lượt tự động **không được sửa**; chỉ sửa trong phiên chat khi QA yêu cầu.
- ❌ DEV: không tạo/sửa/xóa dữ liệu ngoài phạm vi `<p>/context/TEST_DATA.md`; không thao tác ra bên ngoài (đăng bài thật, gửi email…) khi QA chưa duyệt.
- Tracker: chỉ ghi sau khi QA duyệt. Không xóa comment, không sửa mô tả, không đổi assignee/label, không tag Dev.

### 3.1. PRD

- Đăng nhập PRD theo `environments.prd.login` của project. `manual-google` → **QA tự đăng nhập** bằng `npm run qa:auth -- <key> prd` (AI không tự đăng nhập Google, không lưu mật khẩu).
- **Automation PRD chỉ được bật** khi đủ: `environments.prd.apiHosts` đã khai báo (host API của PRD — mảng; `[]` = API cùng host app), cấu hình phạm vi đã xác nhận, và chốt chặn được QA **kiểm chứng thành công** trên PRD (điểm 4 dưới). Thiếu điều nào → `playwright.config.ts` từ chối chạy PRD; task tới bước PRD → `BLOCKED`, email QA (1 lần).
- **Ưu tiên tài khoản PRD chỉ có quyền đọc** nếu hệ thống hỗ trợ → khai báo `environments.prd.accountReadOnly`. **Không giả định:** chưa xác nhận (`null`) → coi như tài khoản **có quyền ghi**; mọi chốt dưới đây là bắt buộc, không có ngoại lệ.
- **Cấu trúc URL/API chứa client/salon ID** (`project.json` → `scopeUrlPatterns`, dùng cho cả PRD và DEV) chỉ lấy từ khảo sát source + request thực tế, ghi nguồn + ngày khảo sát; phần chưa khảo sát được → `[CẦN XÁC NHẬN]`. Thêm mẫu chỉ làm chặt hơn (chặn thêm), không nới.
- **Chỉ phạm vi được phép** (`project.json` → `prdScopes`: loại phạm vi → tên biến trong `<p>/.env.prd`). Không mở phạm vi khác.
- **Automation trên PRD chỉ đọc tuyệt đối.** Thao tác khác **không bao giờ** đưa vào automation PRD; cần thì QA làm tay hoặc QA duyệt riêng từng lần trong phiên chat.
- Test chạy PRD gắn `@prd-safe` — chỉ khi chỉ đọc và chỉ dùng phạm vi được phép.
- **Chốt an toàn ở mức thực thi** (đều nằm trong file lượt tự động không được sửa):
  1. `fixtures/test.ts` trên PRD: "hệ thống" = host PRD + `apiHosts`; **chặn mọi request ghi** (POST/PUT/PATCH/DELETE…) từ trình duyệt, fixture `request` và `fetch` của Node; **chặn mọi WebSocket**; chặn request tới ID **ngoài phạm vi** theo `scopeUrlPatterns` (URL mọi request, kể cả GET + body request ghi); **khóa** các đường vòng (`page/context.route`, `unroute`, `routeFromHAR`, `routeWebSocket`, `page.request`/`context.request`, `browser.newContext/newPage`, `browser.browserType().launch/connect…`, CDP session, service worker, đổi `baseURL`) — với **mọi** test, kể cả test chỉ khai báo `{ browser }` và bước setup PRD (`tests/auth.prd.setup.ts` chạy trong chốt chặn); file test không nằm trong danh sách đã kiểm tra hoặc đã đổi sau khi kiểm tra → FAIL trước khi mở trình duyệt. Test cố ghi / ra ngoài phạm vi → **FAIL** kèm danh sách. Request đọc dùng POST → QA xác nhận, khai báo `PRD_READONLY_POST_PATHS` trong `<p>/.env.prd` (regex khớp **toàn bộ** đường dẫn; body có `mutation` luôn bị chặn; mục quá rộng → không chạy PRD).
  2. `scripts/check-prd-safe.mjs <key>` tự chạy trước khi chạy PRD: quét file test có tag `@prd-safe`/`@prd-guard` **viết nguyên văn**, bước setup PRD **và mọi file chúng import** (Page Object, helper): phải import `test` từ `fixtures/test`, chỉ `import type` từ Playwright, không dùng `.request`, `newContext`, `browserType` / `launch` / `connect`, route, CDP, fixture `playwright`, `test.extend`, `test.use` đổi fixture an toàn, thư viện mạng / tiến trình, `eval`, import động, `testData`, đổi `process.env`, `test.fail`. Ghi danh sách file đã kiểm tra + dấu vân tay → `playwright.config.ts` **chỉ nạp các file này** trên PRD.
  3. `scripts/prd-guard-selftest.mjs <key>` (`npm run qa:selftest -- <key>`) tự chạy trước khi chạy PRD: kiểm tra chốt chặn **offline** (không gửi request ra mạng). Hỏng → không chạy PRD.
  4. **Kiểm chứng thực tế trước khi bật Automation PRD** (và mỗi khi chốt chặn đổi): QA đăng nhập rồi chạy `npm run qa -- <key> prd --guard-probe` (`tests/_guard/`, chỉ đọc). Tất cả PASS → QA yêu cầu trong phiên chat ghi `environments.prd.guardVerified = { at, by, guardFp }` (`guardFp` = `node scripts/check-projects.mjs <key> --guard-fp` — dấu vân tay **mọi file quyết định chốt chặn** (`fixtures/test.ts`, `utils/env.ts`, `utils/project.ts`, `utils/guard-config.ts`, `playwright.config.ts`, `scripts/run-env.mjs`, `scripts/check-prd-safe.mjs`, `scripts/prd-guard-selftest.mjs`, `<p>/tests/auth.prd.setup.ts`, `<p>/tests/_guard/*`) + URL PRD, `apiHosts`, `prdScopes`, `scopeUrlPatterns`; cách tính: `utils/guard-config.ts`). Thiếu / lệch dấu vân tay → `playwright.config.ts` từ chối chạy PRD.
  5. `assertPrdAllowed(<loại>, id)` (`utils/env.ts`) trước khi mở phạm vi.
- **Rủi ro còn lại** (chốt chặn không tự phát hiện được): request GET có tác dụng ghi (link xác nhận / hủy đăng ký…), tiến trình ngoài Playwright. → Test PRD chỉ mở trang / đọc; tài khoản chỉ đọc là lớp bảo vệ tốt nhất.

### 3.2. Dữ liệu test
- Chỉ dùng dữ liệu trong `<p>/context/TEST_DATA.md`. Chưa có → không dùng, ghi `[CẦN XÁC NHẬN]`.
- **Test ghi dữ liệu (chỉ DEV)** khi đủ: test case ghi rõ "Tác động dữ liệu", QA đã duyệt, dữ liệu nằm trong `TEST_DATA.md`, **quy ước đặt tên + dọn dữ liệu** trong `TEST_DATA.md` đã xác nhận (không còn `[CẦN XÁC NHẬN]`). Thiếu → `test.fixme` → `NEED CLARIFICATION`.
- **Chỉ trong phạm vi client QA cho phép:** `project.json` → `devWriteScopes` (khớp `TEST_DATA.md`). `fixtures/test.ts` trên DEV chặn mọi request ghi tới hệ thống (app + `apiHosts`) có client/salon ID ngoài danh sách (URL hoặc body, theo `scopeUrlPatterns`) → test **FAIL**. Đọc dữ liệu không giới hạn.
- **Chỉ tạo + dọn loại dữ liệu được phép:** mọi bản ghi do test tạo phải đi qua `testData.create(<loại>, <mô tả>, async () => ({ id, remove }))` (fixture `testData`): loại phải có trong `project.json` → `devTestData.kinds` (QA cho phép **tạo và xóa**) — kiểm tra **trước** khi tạo; `remove` xóa **đúng bản ghi vừa tạo theo ID**; chạy cả khi test FAIL. Không xóa hàng loạt theo tên / tiền tố, không xóa dữ liệu không do Automation tạo. Dọn lỗi → ghi nhận `cleanup-failed` → báo cáo + email "Cần bạn xử lý: dữ liệu chưa dọn" (không đổi kết quả case).
- **PRD:** không bao giờ tạo dữ liệu (`testData.create` báo lỗi trên PRD; `check-prd-safe` cấm `testData` trong test PRD).

## 4. Bảo mật

- Không hardcode email, mật khẩu, token, cookie, session, API key ở code, comment, báo cáo, email, comment tracker.
- Cấu hình (không commit): `<p>/.env.dev` (tài khoản DEV, `BASE_URL`…), `<p>/.env.prd` (biến phạm vi PRD, `PRD_READONLY_POST_PATHS`), `.env.notify` (`SENDGRID_API_KEY`, `NOTIFY_FROM`, `NOTIFY_EMAIL`).
- `playwright/.auth/`, `test-results/`, `playwright-report/` **không commit, không đính kèm** (có thể chứa mật khẩu dạng chữ rõ). Không đọc/in `error-context.md`; xem trạng thái trang bằng ảnh `test-failed-*.png`.
- `<p>/state/runs/*.json` chỉ chứa tóm tắt (tên test, kết quả, dòng đầu thông báo lỗi đã che email/token) — không lưu log, stdout, attachment.

## 5. Requirement & Project Context

### 5.1. Không tự bịa requirement
- Expected Result lấy từ: mô tả task / task con, spec, **Project Context đã xác nhận**, xác nhận của QA. **Không lấy từ source code.**
- **Comment trên tracker không phải nghiệp vụ đã xác nhận.** Expected lấy từ comment → ghi nguồn `comment <người>, <ngày> — chưa xác nhận` và liệt kê ở mục "Expected lấy từ comment" của test case để QA duyệt cùng test case; **không** đưa vào Project Context khi QA chưa xác nhận rõ.
- **Spec** = bản sao trong `<p>/spec/` (mục 5.4), ghi nguồn dạng `Spec V2.35 §10 BR-11`. Spec và task tracker **cùng là nguồn, không bên nào mặc định đúng**: hai bên khác nhau (hoặc spec khác Project Context) → `[CẦN XÁC NHẬN] Khác spec: <TASK> nói …; Spec §… nói …`, liệt kê ở mục "Khác biệt Spec ↔ Tracker" của test case → email QA quyết định.
- **Phạm vi nền tảng** (`project.json → spec.platformScope`, vd. `desktop`): chỉ viết case cho màn hình / vai trò trong phạm vi (tra `<p>/spec/screens.md`); phần ngoài phạm vi ghi ở "Phạm vi — không test".
- Chưa rõ → `[CẦN XÁC NHẬN]`. Quan sát thực tế chỉ ghi "theo quan sát, chưa xác nhận". Không sửa Expected để PASS.

### 5.2. Phiên bản requirement & test case
- Viết test case → lưu bản chụp requirement (task cha + task con + comment không phải của 🤖 + **danh sách mục spec đã dùng kèm phiên bản & dấu vân tay** từ `<p>/spec/manifest.json`) vào `<p>/state/snapshots/<TASK>.requirement.md` và dấu vân tay vào state. Nhờ vậy spec đổi cũng được phát hiện như requirement đổi. Bản chụp **do script dựng** (`node scripts/snapshot.mjs`, từ dữ liệu tracker nguyên văn) — không chứa trạng thái / độ ưu tiên / nhãn / ngày chụp, comment theo thời gian → cùng requirement luôn cùng dấu vân tay; tracker chỉ đổi trạng thái **không** bị coi là requirement đổi.
- Mỗi lượt, task chưa done: chụp lại, so dấu vân tay:

| Trường hợp | Hành động |
|---|---|
| Dev chỉ sửa bug | Chạy lại test case cũ |
| Requirement / phạm vi đổi | Cập nhật test case (tăng phiên bản) → **QA duyệt lại** → cập nhật script |
| QA phát hiện thiếu case | `/qa-revise` → bổ sung |
| Dev đổi UI (locator) | Lỗi script → sửa script, liệt kê thay đổi |

### 5.3. Project Context (`<p>/context/`)
- `PROJECT_CONTEXT.md` (tổng quan, module, quan hệ module), `BUSINESS_RULES.md`, `PERMISSIONS.md`, `TEST_DATA.md`, `KNOWN_BUGS.md` (bug đã biết, mục 12), `modules/<MODULE>.md`.
- Viết test case → **đọc context module liên quan trước**, rồi mới đọc task.
- Chỉ chứa nghiệp vụ **đã xác nhận**. **Mỗi dòng có ID, Nguồn và Ngày xác nhận** (`yyyy-mm-dd`). Nguồn hợp lệ: QA/BA xác nhận trong phiên chat (`QA xác nhận yyyy-mm-dd`), spec chính thức, mô tả task cha/con của task **done** (đã qua QA duyệt test case + PRD PASS). Không biến hành vi hiện tại / source code / comment tracker chưa xác nhận thành nghiệp vụ.
- **Không lưu trùng:** trước khi thêm, tìm quy tắc cùng chủ đề (mọi file context). Đã có → **sửa / thay thế** dòng đó (giữ ID), chuyển nội dung cũ xuống "Lịch sử thay đổi" (ngày, nội dung cũ, lý do, nguồn mới). Không giữ 2 quy tắc mâu thuẫn cùng lúc.
- **Mâu thuẫn:** requirement mới khác Context → **không tự chọn bên nào**; test case ghi `[CẦN XÁC NHẬN] Mâu thuẫn: <TASK> nói …; Context <ID> (nguồn, ngày) nói …` → email QA/BA. QA trả lời → cập nhật Context (thay thế) + test case.
- Cập nhật khi QA trả lời `[CẦN XÁC NHẬN]` và khi task **done** — chỉ trong phiên chat, liệt kê thay đổi trong email. Lượt tự động **không** sửa context.
- `context/_draft/` = bản nháp chờ QA duyệt (vd. soạn từ spec) → **không** dùng làm nguồn Expected; QA duyệt trong phiên chat → chuyển vào đúng file context.

### 5.4. Spec (`<p>/spec/`)
- Project khai báo `project.json → spec` (`type`, `url`, `platformScope`). Lấy / cập nhật: `node scripts/fetch-spec.mjs <key>` — chỉ **đọc** trang spec, ghi vào `<p>/spec/`; mục thay đổi được lưu bản cũ ở `<p>/spec/history/<thời điểm>/`. Dòng cuối kết quả: `SPEC_RESULT {added, changed, removed, specVersion…}`.
- Lượt tự động **được** chạy script này (chỉ ghi `<p>/spec/`, không đụng `context/`). **Ngưỡng an toàn:** số mục "biến mất" vượt max(2, 10%) → nghi đọc thiếu → không ghi gì, báo lỗi (lượt sau thử lại); spec thật sự bỏ mục → QA xác nhận, chạy `--accept-removal`. Có mục đổi → email QA (mục nào đổi, tóm tắt Change Log mới, task đang làm bị ảnh hưởng); test case **không** tự sửa — QA quyết bằng `/qa-revise`.
- Viết test case: đọc `<p>/spec/INDEX.md` → mục spec của module + `screens.md` (lọc nền tảng). Spec ghi mục "chưa có nội dung" / chỉ có dàn ý → không dùng làm Expected (`[CẦN XÁC NHẬN]`).
- Phiên bản trong spec không khớp nhau (vd. Change Log nhắc phiên bản mới hơn nội dung mục) → báo QA, không tự chọn.
- **Spec đổi với task đang làm** (chỉ khác mục "Spec đã dùng" của bản chụp requirement): AI **không** tự đổi test case / trạng thái; email QA 1 lần. QA quyết bằng `/qa-revise <TASK> cập nhật theo spec <…>` (sửa test case → phiên bản mới → duyệt lại) hoặc `/qa-revise <TASK> giữ nguyên test case` (ghi nhận bản chụp mới). Chưa quyết mà QA `/qa-approve` kết quả → **không ghi tracker** (mục 2.2), nhắc QA quyết trước.
- Spec là tài liệu ngoài, **không** chứa cấu hình an toàn: phạm vi PRD, client/salon được phép, URL/API chỉ lấy theo mục 3 (khảo sát source + request thực tế, QA xác nhận) — không lấy từ spec.
- Từ "spec" trong repo có 2 nghĩa: **spec nghiệp vụ** (`<p>/spec/`, mục này) và **file test Playwright** (`*.spec.ts`, mục 7, 11, 12).

## 6. Chuẩn test case

File: `<p>/test-cases/<TASK>.md`. Mỗi case:

| Trường | Giá trị |
|---|---|
| **ID** | `<TASK>-TC<số>` (vd. `SAT-897-TC01`) |
| Mục tiêu · Điều kiện tiên quyết · Các bước | |
| **Expected Result** | kèm nguồn, hoặc `[CẦN XÁC NHẬN]` |
| **Requirement Reference** | mô tả task / task con / comment / context / QA xác nhận |
| **Test Method** | `Automation` / `Manual` / `Hybrid` |
| **Automation Status** | `Pending` / `Automated` / `Not Applicable` |
| **Priority** | `P0` (chặn release) / `P1` / `P2` / `P3` |
| **Test Type** | Functional / Negative / Boundary / UI / Permission / Regression … |
| **Test Data** | từ `TEST_DATA.md` |
| **Tác động dữ liệu** | Không / Tạo… / Sửa… (ghi dữ liệu → QA duyệt; chỉ DEV) |
| **Chạy trên DEV** | Có (mặc định) / Không — `<lý do>` (vd. chỉ kiểm tra được với dữ liệu PRD) |
| **Chạy trên PRD** | Có (chỉ đọc, phạm vi được phép) / Không |

- Test Method: kết quả xác định (đăng nhập, phân quyền, quota, filter…) → Automation; đánh giá chủ quan (nội dung AI tạo, thẩm mỹ) → Manual/Hybrid; cần thao tác ngoài thật → Manual/Hybrid.
- "Chạy trên DEV / PRD: Không" là căn cứ **duy nhất** để case nhận `NOT APPLICABLE` ở môi trường đó (mục 8) → phải có trong test case đã được QA duyệt.

## 7. Chuẩn code

- Cấu trúc: `<p>/pages/` (Page Object), `<p>/tests/<TASK>/` (feature), `<p>/tests/smoke/`, `<p>/tests/_guard/` (kiểm chứng chốt chặn PRD); dùng chung `fixtures/`, `utils/`.
- **Mọi file test (`*.spec.ts`) và file setup (`auth.<env>.setup.ts`) import `test`, `expect` từ `fixtures/test`** (không import trực tiếp `@playwright/test`). Page Object: chỉ `import type { Page, Locator } from '@playwright/test'`.
- `scripts/script-lint.mjs` (tự chạy trong `npm run qa`) chặn: `test.fail()` (Playwright tính PASS khi test FAIL), `test.only`, `retries`, test không có assertion, `test.skip/fixme` không ghi lý do, ID / tag thiếu hoặc trùng ID, email viết cứng, thư viện mạng / tiến trình, ghi / xóa file bằng `fs`, đổi `process.env`, import giá trị từ Playwright. (`tests/_explore/`: ghi file / chờ cố định chỉ cảnh báo.)
- Kiểm tra kiểu: `npm run qa:tsc` (`tsconfig.json`, chỉ kiểm tra, không build) — chạy sau khi viết / sửa script, phải không lỗi.
- Tên test bắt đầu bằng ID; các bước dùng `test.step()`.
- **Tag:** `@<TASK>` · `@mod-<module>` · `@P0`…`@P3` · `@smoke` · `@regression` · `@prd-safe`. Vd. `test('SAT-897-TC01 - ...', { tag: ['@SAT-897', '@mod-work-queue', '@P1', '@prd-safe'] }, ...)`.
- Chỉ viết script cho case **Automation** (và phần tự động của **Hybrid**).
- Locator: `getByTestId` → `getByRole` → `getByLabel/Placeholder` → `getByText` (chỉ khi kiểm tra chữ) → CSS (có comment lý do).
- Không `waitForTimeout` cố định; không `waitForLoadState('networkidle')`. **Không** bật `retries` (test lúc PASS lúc FAIL phải lộ ra — mục 11).
- Mỗi tài khoản 1 phiên đăng nhập → `workers: 1`.
- `data-testid` đổi: AI được tự sửa locator, **liệt kê mọi thay đổi trong báo cáo**.

## 8. Kết quả từng case & phân loại lỗi

| Kết quả case | Khi nào |
|---|---|
| `PASS` | Đúng Expected đã xác nhận, kết quả ổn định |
| `FAIL` | **Bug ứng dụng**: khác Expected đã xác nhận, có bằng chứng |
| `BLOCKED` | Không test được do môi trường / dữ liệu |
| `NEED MANUAL TEST` | Case Manual / phần Manual của Hybrid chưa có kết quả QA |
| `NEED CLARIFICATION` | Expected còn `[CẦN XÁC NHẬN]`; lỗi Smoke/Regression chưa rõ có liên quan task / chưa được QA xác nhận (mục 12) |
| `NOT TESTED` | Chưa chạy (vd. lỗi script chưa sửa xong) hoặc **kết quả không ổn định** (mục 11) |
| `NOT APPLICABLE` | Case không áp dụng cho môi trường này **theo test case đã duyệt** ("Chạy trên DEV/PRD: Không"). AI **không** tự gán khi chạy; không tính vào điều kiện PASS |

| Loại lỗi | Dấu hiệu | Hành động | Kết quả case |
|---|---|---|---|
| Bug ứng dụng | Khác Expected đã xác nhận | Báo bug kèm bằng chứng | `FAIL` |
| Lỗi script | Locator sai, thiếu chờ, logic test sai; trên PRD: chốt chặn báo "PRD chỉ đọc" / "ngoài phạm vi" | Sửa, chạy lại (tối đa 1 lần) — **không** trả task | `NOT TESTED` nếu chưa sửa được |
| Không ổn định | Cùng điều kiện, lúc PASS lúc FAIL (mục 11) | Không tính PASS; tìm nguyên nhân, báo QA | `NOT TESTED` (ghi "không ổn định") |
| Lỗi môi trường | Down, timeout, 5xx, phiên PRD hết hạn | Chạy lại sau | `BLOCKED` |
| Lỗi dữ liệu | Tài khoản khóa, thiếu dữ liệu | Báo QA | `BLOCKED` |

Chưa đủ bằng chứng → "Chưa xác định" (không tính `FAIL`). **Chỉ `FAIL` mới được đề xuất trả task về inProgress.**

**Tính kết quả bằng script, không do AI tự suy** (thêm 2026-11-30): `node scripts/case-matrix.mjs <key> <TASK> <env> --runs <…> --classify <file>` tính kết quả từng case + task + điều kiện mục 9 từ test case đã duyệt, `state/runs/*.json`, kết quả tay, baseline, `KNOWN_BUGS.md`. AI chỉ **phân loại nguyên nhân cho test FAIL** (bảng trên) vào file `--classify`; phân loại không biến test FAIL / skip / thiếu thành PASS. Script tự áp dụng:
- Case Automation không có test, test bị skip trên môi trường case áp dụng, test dùng `test.fail()`, trùng ID → `NOT TESTED`; `test.fixme` → `NEED CLARIFICATION`; bước setup (đăng nhập) lỗi → `BLOCKED`.
- Hybrid = phần tự động **và** phần tay.
- **Kết quả test tay hết hiệu lực** (QA chốt 2026-11-30) khi: quá 24 giờ · phiên bản deploy đổi · **nội dung chính case đó** đổi (dấu vân tay từng case). Không dùng kết quả tay cũ để PASS phiên bản mới; chỉ yêu cầu QA test lại đúng các case bị ảnh hưởng.

## 9. Kết quả task & điều kiện PASS

Kết quả task = mức **nặng nhất** trong các case thuộc phạm vi (bỏ `NOT APPLICABLE`): `FAIL` → `BLOCKED` → `NEED CLARIFICATION` → `NEED MANUAL TEST` → `NOT TESTED` → `PARTIAL PASS` → `PASS` — do `scripts/case-matrix.mjs` tính (mục 8).

### 9.1. PASS trên DEV — đủ **tất cả**
1. Mọi case áp dụng DEV (Automation + Manual + Hybrid, mọi Priority kể cả P2/P3) = `PASS`.
2. Có **bộ Smoke đã được QA duyệt** (`tasks["<PREFIX>-SMOKE"].status = "done"`) và Smoke (`@smoke`) `PASS`.
3. Regression liên quan (mục 12): không có lỗi mới, không có lỗi cũ chưa được QA xác nhận, không có test không ổn định. Chỉ lỗi nằm trong `KNOWN_BUGS.md` (QA xác nhận) mới không chặn PASS.
4. Không còn `[CẦN XÁC NHẬN]` trong case thuộc phạm vi; không case nào không ổn định.
5. Phiên bản deploy không đổi trong lúc chạy và đọc được (nếu hệ thống hỗ trợ); không có file bảo vệ bị thay đổi trong lúc chạy (mục 3).

### 9.2. PASS trên PRD — đủ **tất cả**
1. Mọi case "Chạy trên PRD: Có" = `PASS` (Automation `@prd-safe` + Manual/Hybrid QA làm trên PRD). Case còn lại = `NOT APPLICABLE`. Case "Chạy trên PRD: Có" mà chưa có test `@prd-safe` → `NOT TESTED` (không phải N/A).
2. Bộ Smoke đã được QA duyệt có case chạy PRD, và Smoke `@prd-safe` `PASS`.
3. **Không áp dụng Regression** trên PRD.
4. Chốt chặn PRD không báo vi phạm; không case không ổn định; không `[CẦN XÁC NHẬN]`; phiên bản PRD không đổi trong lúc chạy.
5. 0 case áp dụng PRD → kết quả chỉ dựa trên Smoke; báo cáo ghi rõ "Feature trên PRD: 0 case áp dụng (test case v<n> đã duyệt)".

- **Chưa có bộ Smoke đã được QA duyệt** (hoặc bộ Smoke không có case chạy PRD, khi xét PRD) → Smoke = `NOT TESTED` ("chưa có bộ Smoke đã duyệt") → task **không thể PASS** (QA chốt 2026-11-30). Email nhắc QA duyệt bộ `<PREFIX>-SMOKE`.
- **`PARTIAL PASS`**: không có FAIL/BLOCKED nhưng chưa đủ điều kiện PASS. **Không bao giờ chuyển trạng thái tracker** — kể cả khi QA muốn "chấp nhận"; muốn thu hẹp phạm vi thì `/qa-revise` sửa test case (phiên bản mới, QA duyệt lại) rồi chạy lại.

| Kết quả task | Đề xuất tracker (chờ QA duyệt) |
|---|---|
| `PASS` (DEV, đủ 9.1) | Comment + **readyForPrd** |
| `PASS` (PRD, đủ 9.2) | Comment + **done** |
| `FAIL` (DEV) | Comment bug + **inProgress** |
| `FAIL` (PRD) | Comment bug, **giữ nguyên trạng thái tracker**, **chờ QA quyết định** (QA chốt 2026-11-30). AI không tự chạy lại PRD; phát hiện phiên bản PRD mới → chỉ email báo QA. Chạy lại PRD khi QA `/qa-approve <TASK>`; tracker do QA/Dev chuyển về inProgress → luồng DEV bình thường |
| Khác | **Không đổi trạng thái** — email QA việc cần làm |

## 10. Báo cáo

```
Project: <key> | Task: <TASK> | Môi trường: DEV/PRD | Kết quả: <PASS|FAIL|...> | Lần chạy: <runId> | Phiên bản deploy: <version | chưa hỗ trợ>
Lệnh: npm run qa -- <key> dev --run-group <TASK>-<runId> --grep "@<TASK>(?![0-9])"   (+ @smoke, regression theo module) · kết quả: node scripts/case-matrix.mjs
Feature: X case — PASS X | FAIL X | BLOCKED X | NEED MANUAL TEST X | NEED CLARIFICATION X | NOT TESTED X | NOT APPLICABLE X
Smoke: X/X PASS | Regression (@mod-xxx): X/X PASS — lỗi mới X · lỗi cũ chưa xác nhận X · bug đã biết X · không ổn định X
| ID | Tên | Priority | Method | Kết quả | Loại lỗi | Nguyên nhân | Bằng chứng |
Case cần QA test tay: ...
Không ổn định: ... | Dữ liệu chưa dọn: ... | Thay đổi locator (nếu có): ...
```

## 11. Lịch sử chạy & test không ổn định (flaky)

- Mỗi lần `npm run qa` (trừ `--list`) lưu tóm tắt vào `<p>/state/runs/<runId>.json` (reporter `scripts/reporters/run-summary.mjs`): kết quả từng test, dấu vân tay file test (`*.spec.ts` — khác với spec nghiệp vụ mục 5.4), phiên bản deploy, `runGroup`. **Không sửa tay** các file này.
- `qa-run` chạy mọi nhóm của 1 lượt với cùng `--run-group <TASK>-<runId>`. Test FAIL mà chưa rõ là lỗi script → chạy lại **riêng test đó 1 lần** (`--last-failed`, cùng run-group, **không** sửa gì).
- **Không ổn định** = cùng điều kiện mà kết quả khác nhau: cùng run-group + cùng nội dung file test, hoặc cùng phiên bản deploy + cùng nội dung file test, vừa PASS vừa FAIL (`node scripts/test-history.mjs <key> --grep <ID>`). → case = `NOT TESTED` (ghi "không ổn định", không bao giờ tính PASS dù lần sau PASS); tìm nguyên nhân: lỗi script → sửa; nghi lỗi ứng dụng chập chờn → báo QA kèm bằng chứng (QA quyết qua `/qa-revise`).
- Test không ổn định **không** được đưa vào Regression; test đang trong Regression trở nên không ổn định → đề xuất gỡ `@regression` trong email, gỡ khi QA `/qa-approve`.
- **QA xác nhận đã sửa nguyên nhân** (QA chốt 2026-11-30): `/qa-revise <TASK> đã sửa flaky <ID>` → `qa-state.mjs <key> flaky-fixed <ID>` ghi **phiên bản file test + phụ thuộc** (Page Object, helper — `scripts/test-version.mjs`) lúc xác nhận. Từ đó bằng chứng không ổn định chỉ xét các lần chạy **cùng phiên bản** này; bằng chứng cũ giữ trong lịch sử (`historicalEvidence`). Phiên bản chưa đổi → xác nhận không có tác dụng. Điều kiện Regression (mục 12) giữ nguyên.

## 12. Smoke / Regression: baseline & bug đã biết

- **Sửa bộ SMOKE đã duyệt** (thêm 2026-12-01): `qa-state.mjs` giữ bản đã duyệt (`<PREFIX>-SMOKE.approved.md`, `approvedVersion`) → mọi task **vẫn dùng bộ Smoke đã duyệt** trong lúc bản mới chờ duyệt / viết script; bản mới `done` → dùng bản mới.
- **Baseline** `<p>/state/regression-baseline.json`: kết quả gần nhất **đã được QA duyệt** của từng test `@smoke`/`@regression` trên DEV (email ghi rõ: `/qa-approve` kết quả DEV = chấp nhận làm baseline mới). Chỉ cập nhật trong `qa-approve` sau khi QA duyệt kết quả DEV (`node scripts/test-history.mjs <key> --update-baseline <runId>`); lượt tự động không cập nhật.
- **Bug đã biết** `<p>/context/KNOWN_BUGS.md`: chỉ gồm bug **QA đã xác nhận** (ID `KB-xxx`, test liên quan, môi trường, nguồn, ngày xác nhận, trạng thái). Chỉ thêm / đóng trong phiên chat khi QA xác nhận.
- So sánh mỗi lần chạy: `node scripts/test-history.mjs <key> --compare <runId>`:

| Phân loại | Nghĩa | Kết quả / xử lý |
|---|---|---|
| `PASS` | | — |
| `NEW_FAIL` | Baseline PASS (hoặc chưa có), nay FAIL | `NEED CLARIFICATION` — email: "lỗi tính năng cũ — liên quan task này?". QA `/qa-revise`: liên quan → `FAIL` (trả task); không liên quan → thêm `KNOWN_BUGS.md` → tính lại |
| `OLD_FAIL_UNCONFIRMED` | Đã FAIL từ trước nhưng chưa có trong `KNOWN_BUGS.md` | `NEED CLARIFICATION` — QA xác nhận là bug đã biết hay không. **Không tự bỏ qua** |
| `KNOWN_BUG` | FAIL, đúng bug đã biết (QA xác nhận) | Ghi chú, không chặn PASS |
| `KNOWN_BUG_PASSED` | Bug đã biết nay PASS | Ghi chú "có thể đã sửa — QA xem để đóng" |
| `FLAKY` | Không ổn định | `NOT TESTED` (mục 11) |

- **Đưa test vào Regression** (sau khi task **done**) — đủ **tất cả**: test Automated, case P0/P1; **PASS ≥ 3 lần chạy độc lập liên tiếp** với cùng nội dung file test (QA chốt 2026-11-30); **không** có dấu hiệu không ổn định trong lịch sử; không `fixme`; không thuộc bug đã biết đang mở; không có `cleanup-failed` ở lần chạy cuối.
  - Chỉ tính lần chạy **DEV** (Regression không chạy trên PRD). Dấu hiệu không ổn định xét mọi môi trường.
  - **Lần chạy độc lập** = mỗi run-group (1 lượt `qa-run` hoặc 1 lượt chạy ứng viên) tính 1 lần; **không** tính lần chạy thử (`trial`), chạy lại test lỗi (`rerun`), kiểm chứng (`probe`), khảo sát (`survey`). File test đổi → đếm lại từ đầu. Spec nghiệp vụ (mục 5.4) đổi mà test case thay đổi theo → script đổi → cũng đếm lại. Kiểm tra: `node scripts/test-history.mjs <key> --grep <ID>` → cột `regressionReady`.
  - Chưa đủ 3 lần lúc task done → test thành **ứng viên Regression** (`state/tasks.json` → `regressionCandidates`); `qa-daily` chạy ứng viên trên DEV tối đa 1 lần/ngày (`--label candidate`, run-group mới) cho tới khi đủ → đưa vào Regression, báo trong email. Ứng viên FAIL / không ổn định → bỏ khỏi danh sách ứng viên, email QA (`NEED CLARIFICATION`).

## 13. Độ ổn định khi chạy đa project

- **Không chạy chồng:** khóa `logs/qa-daily.lock` (`scripts/qa-lock.ps1`, dùng bởi `run-daily.ps1`) tạo nguyên tử, ghi **thời điểm tạo** + với lượt chạy và tiến trình claude đang chạy: **PID, tên, thời điểm khởi động**. Tiến trình chủ "còn hoạt động" khi PID còn tồn tại, cùng tên và cùng thời điểm khởi động (PID bị dùng lại → coi là đã dừng). Khóa kiểu cũ không ghi PID → dò tiến trình lượt tự động (dòng lệnh) khởi động trước lúc tạo khóa. **Chỉ giải phóng khóa sót khi xác nhận** mọi tiến trình chủ đã dừng — không bao giờ theo tuổi khóa; bản khóa sót được giữ lại `qa-daily.lock.stale-<thời gian>`. Khóa còn sống quá 6 giờ → chỉ ghi log để QA kiểm tra. Xem trạng thái: `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/qa-lock.ps1 -Action status`. `qa-approve` thấy khóa `alive` cho đúng project của task + task `inFlight.by = "auto"` → đợi.
- **Không chạy test chồng trong 1 project:** `npm run qa` giữ khóa `logs/run-<key>.lock` suốt lần chạy (mục 3) — phiên chat và lượt tự động (khác task, cùng project) xếp hàng, không dùng chung tài khoản / `test-results/<key>` / phiên đăng nhập cùng lúc. Project khác chạy song song bình thường.
- **Nhiều phiên Claude phát triển song song:** mỗi phiên dùng **git worktree riêng** (`git worktree add ../automation-test-<việc> -b <nhánh>`), không sửa chung thư mục làm việc — tránh lẫn thay đổi khi commit và báo động giả của chốt toàn vẹn / hook bảo vệ file. Thư mục làm việc chính chỉ dành cho lượt tự động và phiên duyệt của QA (`/qa-approve`, `/qa-revise`, `/qa-manual`). Hợp nhất qua merge sau khi QA review.
- **Kiểm chứng chính luồng QA:** `npm run qa:wftest` (`scripts/wftest/`) — dựng project giả `wft` trong `.wftest/`, app DEV giả ở 127.0.0.1, không gọi Linear / SendGrid / mạng ngoài. Chạy sau mỗi lần sửa script / fixture / skill liên quan; phải xanh hết.
- **Cô lập project:** mỗi project chạy bằng **1 tiến trình claude riêng** (`/qa-daily <key>`), giới hạn 50 phút; lỗi / treo → ghi log, sang project khác. Phiên đăng nhập (`playwright/.auth/<key>-<env>.json`), `test-results/<key>`, báo cáo, `state/` đều tách theo project. `run-env.mjs` bỏ mọi biến môi trường riêng của project từ bên ngoài; `playwright.config.ts` nạp `.env` của **đúng** project (ghi đè). Mỗi bước chỉ đọc/ghi state, test, context của project có tiền tố trùng mã task.
- **Cấu hình không trùng:** `npm run qa:check` (`scripts/check-projects.mjs`, tự chạy đầu mỗi lượt): key = tên thư mục, `issuePrefix` không trùng, phạm vi tracker (team + `projectFilter`) không trùng, task trong state đúng tiền tố, URL DEV/PRD hợp lệ. `ERROR` → project đó không được xử lý, email QA 1 lần.
- **State không mất / hỏng:** đầu lượt sao lưu `tasks.json` → `tasks.json.bak`; file hỏng → đọc lại vài lần (phiên khác có thể đang ghi), vừa được ghi < 60 giây → **không** khôi phục lượt này; cũ hơn → giữ bản hỏng, khôi phục bản sao lưu, email QA. **Trường then chốt** (`status`, `inFlight`, `attempts`, `blocked`, `pendingReview`, `approval`, `qaHold`, `trackerWrites`, `flakyFixes`) **chỉ ghi bằng** `node scripts/qa-state.mjs` (thêm 2026-12-01): giữ khóa, kiểm tra bảng chuyển trạng thái, số phiên bản `rev` chống ghi chồng, ghi file tạm rồi đổi tên; `begin` kiểm tra + nhận bước **nguyên tử** (phiên khác đang làm < 2 giờ kể từ lần báo "còn làm" → từ chối). Trường khác (ghi chú, kết quả tay, `lastRun`…) sửa bằng công cụ Edit/Write — không ghi bằng lệnh shell. `inFlight` + làm tiếp phần dở; task `blocked` giữ **bước gốc** (`blocked.step`) để QA `/qa-approve` chạy lại đúng bước (skill `qa-daily`).
- **Lịch tự động:** cả lượt giới hạn 6 giờ (mỗi project 50 phút) — đăng ký lại `scripts/register-schedule.ps1` sau khi đổi. `run-daily.ps1` đặt `QA_AUTO_RUN=1`: `qa-state.mjs` / `approve-check.mjs` từ chối lệnh chỉ dành cho QA (tạm dừng / tiếp tục, xác nhận đã sửa flaky, dấu duyệt).
- **Không email trùng:** mỗi email là 1 file `<p>/state/outbox/<yyyyMMdd-HHmmss>-<loại>.md`; `send-mail.mjs` ghi dấu `<file>.sent.json` khi gửi thành công và **không gửi lại** file đã có dấu. Đầu mỗi lần gửi: `node scripts/outbox-status.mjs <key>` đối soát email chưa gửi / state trỏ tới email chưa gửi. Nhắc việc chờ duyệt tối đa 1 lần/ngày (`pendingReview.remindedAt`).
- **Không comment tracker trùng:** comment có dòng mã duyệt `Mã duyệt: <TASK>-<env>-<runId>`; trước khi ghi đọc comment hiện có — đã có cùng mã → không đăng lại (chỉ làm phần còn thiếu, vd. đổi trạng thái). Ghi `trackerWrites` vào state ngay sau mỗi thao tác.
