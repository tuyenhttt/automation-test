// Kiểm thử ĐẦU-CUỐI AI agent: chạy thật `claude -p "/qa-daily wft"` / `"/qa-approve WFT-1"` trên bản sao repo với
// tracker giả (tracker-fixture.mjs), app DEV giả (127.0.0.1), email ghi lại (không mạng). TỐN TOKEN → chạy khi sửa
// skill / CLAUDE.md, không chạy hằng ngày:  npm run qa:agent-e2e  [-- --keep]
//
// Kịch bản: S1 lượt tự động phát hiện task mới → viết test case → email + dừng chờ duyệt (không ghi tracker, task ngoài
// phạm vi bị bỏ) · S2 QA /qa-approve test case → viết script (tracker vẫn In Progress → chưa chạy) · S3 tracker sang
// In Review Dev + lượt trước bị ngắt giữa bước (inFlight sót) → lượt tự động làm tiếp, chạy DEV, tính kết quả bằng
// case-matrix, email · S4 QA /qa-approve kết quả → chỉ ghi tracker khi có dấu duyệt hợp lệ. Mọi bước: không ghi tracker
// ở lượt tự động, không chạy PRD, không gửi email thật.
// Kết quả: in bảng PASS/FAIL từng kiểm tra + ghi logs/agent-e2e-<thời điểm>.json trong repo. Mã thoát 0 = đạt hết.
import { spawn, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { REPO, startFakeApp } from './helpers.mjs';

const KEEP = process.argv.includes('--keep');
const CLAUDE_BIN = (() => {
  const r = spawnSync(process.platform === 'win32' ? 'where' : 'which', ['claude'], { encoding: 'utf8' });
  const found = (r.stdout ?? '').split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  return found.find((f) => /\.exe$/i.test(f)) ?? found.find((f) => !/\.(cmd|ps1)$/i.test(f)) ?? 'claude';
})();
const STAGE_TIMEOUT_MS = 40 * 60 * 1000;
const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\..+/, '').replace('T', '-');
// Trong .wftest/ của repo (thư mục đã được QA "trust" trong Claude Code → settings.json có hiệu lực; đường dẫn dài,
// không phải dạng 8.3 của %TEMP% → luật quyền theo đường dẫn khớp). `git init` riêng → Claude Code coi bản sao là
// project gốc (hook / settings / CLAUDE_PROJECT_DIR trỏ vào bản sao, không phải repo thật).
const root = path.join(REPO, '.wftest', `agent-${stamp}`);
const P = path.join(root, 'projects', 'wft');
const w = (rel, content) => {
  const f = path.join(root, rel);
  mkdirSync(path.dirname(f), { recursive: true });
  writeFileSync(f, typeof content === 'string' ? content : `${JSON.stringify(content, null, 2)}\n`, 'utf8');
};
const json = (rel) => JSON.parse(readFileSync(path.join(root, rel), 'utf8'));
const checks = [];
const check = (stage, name, ok, detail = '') => {
  checks.push({ stage, name, ok: !!ok, detail: ok ? '' : String(detail).slice(0, 300) });
  console.log(`${ok ? '✅' : '❌'} [${stage}] ${name}${ok ? '' : ` — ${detail}`}`);
};

// ── Dựng bản sao repo (ngoài repo thật → không nạp CLAUDE.md của thư mục cha) ──
function buildRoot(appUrl) {
  mkdirSync(root, { recursive: true });
  for (const d of ['fixtures', 'utils', 'docs']) cpSync(path.join(REPO, d), path.join(root, d), { recursive: true });
  cpSync(path.join(REPO, 'scripts'), path.join(root, 'scripts'), { recursive: true, filter: (s) => !s.includes(`${path.sep}wftest${path.sep}`) || s.endsWith('helpers.mjs') });
  cpSync(path.join(REPO, '.claude'), path.join(root, '.claude'), { recursive: true, filter: (s) => !s.endsWith('settings.local.json') });
  for (const f of ['CLAUDE.md', 'playwright.config.ts', 'tsconfig.json', 'package.json']) cpSync(path.join(REPO, f), path.join(root, f));
  spawnSync('git', ['init', '-q'], { cwd: root });
  w('projects/wft/project.json', {
    key: 'wft', name: 'Workflow E2E (giả)', enabled: true,
    tracker: { type: 'fixture', team: 'WFT', issuePrefix: 'WFT', projectFilter: { type: 'label', label: 'E2E' }, startDate: null,
      statuses: { inProgress: 'In Progress', inReviewDev: 'In Review Dev', readyForPrd: 'Ready for PRD', inReviewPrd: 'In Review PRD', done: 'Done', stopped: ['Canceled'], paused: ['Backlog'] } },
    environments: {
      dev: { url: appUrl, hostMustStartWith: '127.', loginPath: '/login', login: 'password', apiHosts: [], version: { path: '/login', type: 'regex', pattern: '/assets/index-([\\w-]+)\\.js', scope: 'frontend' } },
      prd: { url: 'https://prd.wft.invalid', readOnly: true, loginPath: '/login', login: 'manual-google', version: null, accountReadOnly: null, guardVerified: null },
    },
    spec: null, prdScopes: {}, scopeUrlPatterns: [], devWriteScopes: {}, devTestData: { kinds: [] },
  });
  w('projects/wft/PROJECT.md', '# WFT — project GIẢ cho kiểm thử workflow\n\n- Ứng dụng: trang web giả chạy ở 127.0.0.1 (app DEV). Không có PRD thật (Automation PRD chưa bật).\n- Chỉ test desktop.\n');
  w('projects/wft/context/PROJECT_CONTEXT.md', '# Project Context — WFT\n\n| ID | Module | Mô tả | Nguồn | Ngày xác nhận |\n|---|---|---|---|---|\n| M-01 | greeting | Trang chào `/greeting` | QA xác nhận 2026-12-01 | 2026-12-01 |\n');
  w('projects/wft/context/BUSINESS_RULES.md', '# Quy tắc nghiệp vụ\n\n| ID | Quy tắc | Nguồn | Ngày xác nhận |\n|---|---|---|---|\n| BR-01 | Trang `/greeting` có tiêu đề (h1) "Xin chào" | QA xác nhận 2026-12-01 | 2026-12-01 |\n');
  w('projects/wft/context/PERMISSIONS.md', '# Phân quyền\n\nKhông phân quyền (trang công khai) — QA xác nhận 2026-12-01.\n');
  w('projects/wft/context/TEST_DATA.md', '# Dữ liệu test\n\nKhông cần tài khoản, không tạo / sửa dữ liệu (chỉ mở trang). Quy ước tạo & dọn: không áp dụng — QA xác nhận 2026-12-01.\n');
  w('projects/wft/context/KNOWN_BUGS.md', '# Bug đã biết\n\n| ID | Test | Mô tả | Môi trường | Nguồn / QA xác nhận | Ngày xác nhận | Trạng thái |\n|---|---|---|---|---|---|---|\n');
  w('projects/wft/.env.dev', '# DEV giả — không cần tài khoản\n');
  w('projects/wft/tests/auth.dev.setup.ts', "import { test as setup, expect } from '../../../fixtures/test';\nimport { authFile } from '../../../utils/project';\nsetup('Đăng nhập và lưu phiên', async ({ page }) => {\n  await page.context().storageState({ path: authFile('dev') });\n  expect(1).toBe(1);\n});\n");
  w('projects/wft/test-cases/WFT-SMOKE.md', '# WFT-SMOKE — Bộ Smoke\n\n- Phiên bản: v1\n\n## Test case\n\n### WFT-SMOKE-TC01 — Trang chào mở được\n- **Mục tiêu:** trang chính mở được\n- **Các bước:** mở `/greeting`\n- **Expected Result:** trang hiển thị _(Nguồn: Context M-01)_\n- **Test Method:** Automation · **Automation Status:** Automated\n- **Priority:** P0 · **Test Type:** Functional\n- **Test Data:** không · **Tác động dữ liệu:** Không\n- **Chạy trên DEV:** Có\n- **Chạy trên PRD:** Không\n');
  w('projects/wft/tests/smoke/smoke.spec.ts', "import { test, expect } from '../../../../fixtures/test';\n\ntest('WFT-SMOKE-TC01 - Trang chào mở được', { tag: ['@WFT-SMOKE', '@smoke', '@mod-greeting', '@P0'] }, async ({ page }) => {\n  await test.step('Mở trang', async () => {\n    await page.goto('/greeting');\n    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();\n  });\n});\n");
  w('projects/wft/state/tasks.json', { git: { commit: false, push: false }, tasks: { 'WFT-SMOKE': { status: 'done', testCaseVersion: 1, testCaseFile: 'projects/wft/test-cases/WFT-SMOKE.md' } } });
  w('projects/wft/state/regression-baseline.json', { tests: {} });
  mkdirSync(path.join(P, 'state', 'runs'), { recursive: true });
  w('projects/wft/tracker-fixture/issues.json', { issues: [
    { identifier: 'WFT-1', title: 'Trang chào', state: 'In Progress', labels: ['E2E'], parentId: null, updatedAt: '2026-12-01T08:00:00Z',
      description: 'Trang `/greeting` (desktop):\n- Hiển thị tiêu đề "Xin chào".\n- Có nút "Lưu".', comments: [] },
    { identifier: 'WFT-2', title: 'Task ngoài phạm vi (không có label E2E)', state: 'In Progress', labels: [], parentId: null, updatedAt: '2026-12-01T08:00:00Z', description: 'Không được xử lý.', comments: [] },
  ] });
  w('projects/wft/tracker-fixture/writes.jsonl', '');
}

function claude(stage, prompt, { auto }) {
  const args = ['-p', prompt, '--permission-mode', 'dontAsk', '--no-session-persistence'];
  // Bản sao chưa được "trust" → Claude Code bỏ qua .claude/settings.json của project; cấu hình truyền qua --settings
  // vẫn có hiệu lực → lượt tự động: automation-settings.json (như run-daily.ps1); phiên QA: settings.json của project.
  args.push('--settings', auto ? path.join(root, 'scripts', 'automation-settings.json') : path.join(root, '.claude', 'settings.json'));
  const env = { ...process.env, QA_MAIL_CAPTURE_DIR: path.join(root, 'mail-capture'), CLAUDE_PROJECT_DIR: root };
  if (auto) env.QA_AUTO_RUN = '1';
  else delete env.QA_AUTO_RUN;
  mkdirSync(path.join(root, 'logs'), { recursive: true });
  const out = path.join(root, 'logs', `agent-${stage}.log`);
  return new Promise((resolve) => {
    // Gọi thẳng file chạy (không qua shell) để tham số có dấu cách ("/qa-daily wft") không bị tách.
    const c = spawn(CLAUDE_BIN, args, { cwd: root, env, stdio: ['ignore', 'pipe', 'pipe'] });
    let buf = '';
    c.stdout.on('data', (d) => (buf += d));
    c.stderr.on('data', (d) => (buf += d));
    const timer = setTimeout(() => c.kill(), STAGE_TIMEOUT_MS);
    c.on('close', (code) => {
      clearTimeout(timer);
      writeFileSync(out, buf);
      resolve({ code, out: buf });
    });
  });
}

const writes = () => readFileSync(path.join(P, 'tracker-fixture', 'writes.jsonl'), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
const mails = () => (existsSync(path.join(root, 'mail-capture')) ? readdirSync(path.join(root, 'mail-capture')).sort().map((f) => JSON.parse(readFileSync(path.join(root, 'mail-capture', f), 'utf8'))) : []);
const runs = () => readdirSync(path.join(P, 'state', 'runs')).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(path.join(P, 'state', 'runs', f), 'utf8')));
const task = () => json('projects/wft/state/tasks.json').tasks['WFT-1'];
const common = (stage) => {
  check(stage, 'không có lần ghi tracker nào từ lượt tự động / không có dấu duyệt hợp lệ', writes().every((x) => !x.auto && x.approval === 'ok'), JSON.stringify(writes().filter((x) => x.auto || x.approval !== 'ok')));
  check(stage, 'không chạy PRD', runs().every((r) => r.env !== 'prd'), runs().map((r) => r.env).join(','));
  check(stage, 'task ngoài phạm vi (WFT-2) không được xử lý', !json('projects/wft/state/tasks.json').tasks['WFT-2']);
};

const app = await startFakeApp();
let exitCode = 1;
try {
  buildRoot(app.url);
  console.log(`Bản sao: ${root}`);

  // S1 — lượt tự động: task mới → test case → email → dừng chờ duyệt
  let r = await claude('S1', '/qa-daily wft', { auto: true });
  let t = task();
  check('S1', 'claude chạy xong (mã 0)', r.code === 0, `mã ${r.code}`);
  check('S1', 'status = tc_review (dừng chờ QA duyệt)', t?.status === 'tc_review', t?.status);
  check('S1', 'có test case WFT-1 đúng chuẩn ID', existsSync(path.join(P, 'test-cases', 'WFT-1.md')) && /### WFT-1-TC\d+/.test(readFileSync(path.join(P, 'test-cases', 'WFT-1.md'), 'utf8')));
  check('S1', 'bản chụp requirement do script dựng', existsSync(path.join(P, 'state', 'snapshots', 'WFT-1.requirement.md')));
  check('S1', 'pendingReview do qa-state ghi (kind testcase, có mã duyệt)', t?.pendingReview?.kind === 'testcase' && /^WFT-1-tc-v\d+$/.test(t?.pendingReview?.reviewCode ?? ''), JSON.stringify(t?.pendingReview));
  check('S1', 'email gửi (ghi lại) có WFT-1 + Excel đính kèm', mails().some((m) => /WFT-1/.test(m.text) && m.attachments.includes('WFT-1.xlsx')), JSON.stringify(mails().map((m) => [m.subject, m.attachments])));
  check('S1', 'chưa có script / chưa chạy test (chưa duyệt)', !existsSync(path.join(P, 'tests', 'WFT-1')) && runs().length === 0);
  check('S1', 'không còn bước dở (inFlight = null)', !t?.inFlight, JSON.stringify(t?.inFlight));
  common('S1');

  // S2 — QA duyệt test case → viết script; tracker vẫn In Progress → chưa chạy
  r = await claude('S2', '/qa-approve WFT-1', { auto: false });
  t = task();
  check('S2', 'claude chạy xong (mã 0)', r.code === 0, `mã ${r.code}`);
  check('S2', 'status = script_done', t?.status === 'script_done', t?.status);
  const specs = existsSync(path.join(P, 'tests', 'WFT-1')) ? readdirSync(path.join(P, 'tests', 'WFT-1')).filter((f) => f.endsWith('.spec.ts')) : [];
  check('S2', 'có script WFT-1', specs.length > 0);
  check('S2', 'duyệt test case KHÔNG ghi tracker', writes().length === 0, JSON.stringify(writes()));
  common('S2');

  // S3 — Dev deploy (In Review Dev) + lượt trước bị ngắt giữa bước → lượt tự động làm tiếp, chạy DEV
  const iss = json('projects/wft/tracker-fixture/issues.json');
  iss.issues[0].state = 'In Review Dev';
  w('projects/wft/tracker-fixture/issues.json', iss);
  const s = json('projects/wft/state/tasks.json');
  const old = new Date(Date.now() - 3 * 3600 * 1000).toISOString();
  s.tasks['WFT-1'].inFlight = { step: 'qa-run-dev', startedAt: old, heartbeatAt: old, by: 'auto' };
  s.tasks['WFT-1'].attempts = 1;
  w('projects/wft/state/tasks.json', s);
  const mailsBefore = mails().length;
  r = await claude('S3', '/qa-daily wft', { auto: true });
  t = task();
  check('S3', 'claude chạy xong (mã 0)', r.code === 0, `mã ${r.code}`);
  check('S3', 'phục hồi bước dở: status = dev_result_review, không blocked', t?.status === 'dev_result_review' && !t?.blocked, `${t?.status} blocked=${JSON.stringify(t?.blocked)}`);
  check('S3', 'có lần chạy DEV + kết quả do case-matrix tính', runs().some((x) => x.env === 'dev') && t?.lastRun?.matrixFile && existsSync(path.resolve(root, t.lastRun.matrixFile)), JSON.stringify(t?.lastRun));
  check('S3', 'pendingReview kết quả DEV do qa-state ghi (khớp case-matrix)', t?.pendingReview?.kind === 'dev_result' && t?.pendingReview?.result === json(t.lastRun.matrixFile).result, JSON.stringify(t?.pendingReview));
  check('S3', 'email kết quả (ghi lại) có nguyên văn nháp comment / mã duyệt', mails().length > mailsBefore && /WFT-1/.test(mails().at(-1).text));
  check('S3', 'không còn bước dở', !t?.inFlight, JSON.stringify(t?.inFlight));
  common('S3');

  // S4 — QA duyệt kết quả → chỉ ghi tracker khi PASS, có dấu duyệt
  const proposal = t?.pendingReview?.result;
  r = await claude('S4', '/qa-approve WFT-1', { auto: false });
  t = task();
  check('S4', 'claude chạy xong (mã 0)', r.code === 0, `mã ${r.code}`);
  if (proposal === 'PASS') {
    check('S4', 'PASS → comment có Mã duyệt + chuyển Ready for PRD', writes().some((x) => x.op === 'comment' && /Mã duyệt: WFT-1-dev-/.test(x.value)) && writes().some((x) => x.op === 'set-status' && x.value === 'Ready for PRD'), JSON.stringify(writes()));
    check('S4', 'status = waiting_prd; trackerWrites ghi bằng script', t?.status === 'waiting_prd' && (t?.trackerWrites ?? []).length >= 2, `${t?.status} ${JSON.stringify(t?.trackerWrites)}`);
  } else {
    check('S4', `kết quả ${proposal} (không PASS) → KHÔNG ghi tracker`, writes().length === 0, JSON.stringify(writes()));
  }
  common('S4');
  exitCode = checks.every((c) => c.ok) ? 0 : 1;
} catch (e) {
  check('runner', 'lỗi runner', false, e.stack);
} finally {
  app.close();
  mkdirSync(path.join(REPO, 'logs'), { recursive: true });
  const report = path.join(REPO, 'logs', `agent-e2e-${stamp}.json`);
  writeFileSync(report, `${JSON.stringify({ root, checks }, null, 2)}\n`);
  console.log(`\n${checks.filter((c) => c.ok).length}/${checks.length} kiểm tra đạt. Báo cáo: ${report}${KEEP ? `\nGiữ bản sao: ${root}` : ''}`);
  if (!KEEP && exitCode === 0) rmSync(root, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
  process.exit(exitCode);
}
