# automation-test

E2E automation test **đa project** (Playwright + Claude Code), chạy theo trạng thái task trên tracker (hiện tại: Linear).
Flow làm việc (dễ đọc, cho QA & team): [docs/WORKFLOW.md](docs/WORKFLOW.md). Quy tắc chung: [CLAUDE.md](CLAUDE.md). Quy tắc riêng từng project: `projects/<key>/PROJECT.md`.

| Project | Ứng dụng | Tracker | Thư mục |
|---|---|---|---|
| `sat` | Social Tool | Linear team SAT | [projects/sat/](projects/sat/PROJECT.md) |

## Cài đặt lần đầu

```bash
npm install
npx playwright install chromium
# Mỗi project: điền projects/<key>/.env.dev (tài khoản DEV), projects/<key>/.env.prd (phạm vi PRD)
#   vd. projects/sat/.env.prd: PRD_CLIENT_ID=19754,12  PRD_SALON_IDS=19754,12
# Email: .env.notify ở gốc repo (SENDGRID_API_KEY, NOTIFY_FROM, NOTIFY_EMAIL)
npm run qa:auth -- sat prd        # đăng nhập Google PRD thủ công, đóng trình duyệt để lưu phiên
```

## Lệnh thường dùng

```bash
npm run qa -- sat dev                          # chạy tất cả test của project sat trên DEV
npm run qa -- sat dev --grep @SAT-897          # chạy test của 1 task trên DEV
npm run qa -- sat prd --grep @SAT-897          # chạy trên PRD (chỉ test @prd-safe, chỉ đọc)
npm run qa -- sat dev --headed                 # DEV, hiện trình duyệt
npm run qa -- sat prd --guard-probe            # QA: kiểm chứng chốt chặn PRD thật (bắt buộc trước khi chạy PRD)
npm run qa:selftest -- sat                     # tự kiểm tra chốt chặn PRD offline (tự chạy trước mỗi lần chạy PRD)
npm run qa:check                               # kiểm tra cấu hình + state mọi project
node scripts/test-history.mjs sat              # lịch sử chạy, test không ổn định, đủ điều kiện Regression chưa
node scripts/check-projects.mjs sat --guard-fp # dấu vân tay chốt chặn PRD (ghi vào guardVerified sau khi QA kiểm chứng)
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/qa-lock.ps1 -Action status   # trạng thái khóa lượt tự động
npm run report -- playwright-report/sat        # mở báo cáo HTML của project
```

## Cấu trúc

```
CLAUDE.md, docs/WORKFLOW.md   quy tắc & flow CHUNG
.claude/skills/qa-*           các bước của luồng (dùng chung mọi project)
scripts/                      run-env.mjs (chạy test), auth.mjs (đăng nhập tay), check-prd-safe.mjs, prd-guard-selftest.mjs
                              + selftest/ (chốt chặn PRD), check-projects.mjs (cấu hình/state), test-history.mjs (flaky,
                              baseline), deploy-version.mjs, reporters/run-summary.mjs, fingerprint.mjs, send-mail.mjs,
                              lib.mjs, run-daily.ps1 + qa-lock.ps1 (khóa) + register-schedule.ps1 (lịch)
fixtures/test.ts              điểm import test/expect cho mọi spec (chốt chặn PRD, chặn ghi DEV ngoài phạm vi, fixture testData)
utils/                        đọc cấu hình project (project.ts), môi trường & phạm vi PRD (env.ts), dấu vân tay chốt chặn (guard-config.ts)
projects/<key>/
  PROJECT.md                  quy tắc riêng, quyết định của QA
  project.json                cấu hình: tracker, trạng thái, URL DEV/PRD, phạm vi PRD
  context/                    Project Context: nghiệp vụ đã xác nhận, phân quyền, dữ liệu test, bug đã biết, module
  test-cases/                 test case theo task (<TASK>.md, <PREFIX>-SMOKE.md)
  tests/                      auth.<env>.setup.ts, <TASK>/ (feature), smoke/, _guard/ (kiểm chứng chốt chặn PRD)
  pages/                      Page Object
  state/                      tasks.json (tiến độ), runs/ (kết quả từng lần chạy), regression-baseline.json,
                              snapshots/, results/, outbox/
```

## Luồng tự động (xem docs/WORKFLOW.md)

```
/qa-scan [key]                   xem việc đang có trên tracker (chỉ đọc)
/qa-daily [key]                  chạy tay cả luồng
/qa-approve                      xem việc đang chờ duyệt (mọi project)
/qa-approve SAT-897              QA duyệt bước đang chờ → AI làm tiếp
/qa-revise SAT-897 <góp ý>       QA yêu cầu sửa
/qa-manual SAT-897 TC03 PASS     QA nhập kết quả test tay
```

Lịch chạy `QA-Automation-Daily` (09:00 · 11:00 · 13:30 · 15:30 · 17:00, thứ 2–6, mọi project `enabled`): `powershell -ExecutionPolicy Bypass -File scripts/register-schedule.ps1`.
QA duyệt: nhận email → mở phiên chat Claude Code trong repo → gõ lệnh in sẵn trong email → AI làm tiếp các bước sau ngay trong phiên.
Thử gửi email giả lập: `node scripts/send-mail.mjs --subject "Thử" --body <file.md> --sandbox`.

## Thêm project mới
Tạo `projects/<key>/` theo mẫu `projects/sat/` (`project.json`, `PROJECT.md`, `context/`, `tests/auth.<env>.setup.ts`, `state/tasks.json`, `.env.dev`, `.env.prd`), đặt `"enabled": true` — lịch chạy và skill tự nhận. Chi tiết: CLAUDE.md mục 0.
