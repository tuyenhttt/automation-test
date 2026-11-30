// Kiểm chứng chạy thật (Playwright + app DEV giả ở 127.0.0.1): khóa chạy test theo project, kiểm tra script trước khi chạy,
// phiên bản deploy (giữ nguyên / đổi trong lúc chạy / không đọc được), toàn vẹn file bảo vệ, PRD chỉ nạp file đã kiểm tra,
// khóa lượt tự động qa-lock.ps1 (PID / PID bị dùng lại).
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { after, before, describe, test } from 'node:test';
import { acquireRunLock, lockPath, processInfo } from '../run-lock.mjs';
import { cleanup, makeRoot, projectJson, startFakeApp, write, writeProject } from './helpers.mjs';

const roots = [];
after(() => roots.forEach(cleanup));
const newRoot = (n, opts) => {
  const r = makeRoot(n);
  roots.push(r);
  writeProject(r, opts);
  return r;
};
const runEnv = (root, args, env = 'dev') =>
  spawnSync(process.execPath, [path.join(root, 'scripts', 'run-env.mjs'), 'wft', env, ...args], { cwd: root, encoding: 'utf8', timeout: 180_000 });
const runFile = (root, out) => {
  const id = out.match(/QA_RUN_ID=(\S+)/)?.[1];
  assert.ok(id, `không thấy QA_RUN_ID trong:\n${out}`);
  return JSON.parse(readFileSync(path.join(root, 'projects/wft/state/runs', `${id}.json`), 'utf8'));
};
const deadPid = () => {
  const r = spawnSync(process.execPath, ['-e', 'process.stdout.write(String(process.pid))'], { encoding: 'utf8' });
  return Number(r.stdout);
};

const HEAD = "import { test, expect } from '../../../../fixtures/test';\n";
const SETUP = `import { test as setup, expect } from '../../../fixtures/test';
import { authFile } from '../../../utils/project';
setup('Đăng nhập và lưu phiên', async ({ page }) => {
  await page.context().storageState({ path: authFile('dev') });
  expect(1).toBe(1);
});
`;
const spec = (task, body) => `${HEAD}test('${task}-TC01 x', { tag: ['@${task}', '@P1', '@mod-m1'] }, async ({ page, baseURL }) => {\n${body}\n});\n`;

describe('Khóa chạy test theo project (logs/run-<project>.lock)', () => {
  test('WF-L5a đang có lượt chạy khác → lượt sau không chạy chồng (chờ quá hạn → từ chối)', async () => {
    const root = newRoot('lock');
    const a = await acquireRunLock({ root, key: 'wft', waitMs: 0 });
    assert.ok(a.ok);
    const b = await acquireRunLock({ root, key: 'wft', waitMs: 0 });
    assert.equal(b.ok, false);
    assert.match(b.message, /đang có lượt chạy test khác/);
    const other = await acquireRunLock({ root, key: 'khac', waitMs: 0 });
    assert.ok(other.ok, 'project khác phải chạy song song được');
    other.release();
    a.release();
    assert.equal(existsSync(lockPath(root, 'wft')), false);
  });
  test('WF-L2 khóa sót (PID đã dừng) → nhận lại khóa, giữ bản cũ .stale-*', async () => {
    const root = newRoot('lock-stale');
    write(root, 'logs/run-wft.lock', { pid: deadPid(), name: 'node', startTime: new Date().toISOString() });
    const a = await acquireRunLock({ root, key: 'wft', waitMs: 0 });
    assert.ok(a.ok);
    assert.ok(readdirSync(path.join(root, 'logs')).some((n) => n.startsWith('run-wft.lock.stale-')));
    a.release();
  });
  test('WF-L3 PID bị tiến trình khác dùng lại (thời điểm khởi động khác) → coi là đã dừng', async () => {
    const root = newRoot('lock-reuse');
    write(root, 'logs/run-wft.lock', { pid: process.pid, name: 'node', startTime: '2000-01-01T00:00:00.000Z' });
    const a = await acquireRunLock({ root, key: 'wft', waitMs: 0 });
    assert.ok(a.ok);
    a.release();
  });
  test('WF-L1 2 tiến trình lấy khóa cùng lúc → đúng 1 tiến trình được', async () => {
    const root = newRoot('lock-race');
    const mod = pathToFileURL(path.join(root, 'scripts', 'run-lock.mjs')).href;
    const code = `const { acquireRunLock } = await import(${JSON.stringify(mod)});
      const l = await acquireRunLock({ root: ${JSON.stringify(root)}, key: 'wft', waitMs: 0 });
      console.log(l.ok ? 'OK' : 'BUSY'); await new Promise((r) => setTimeout(r, 1500)); l.release();`;
    const kids = [0, 1, 2].map(() => spawn(process.execPath, ['--input-type=module', '-e', code], { encoding: 'utf8' }));
    const outs = await Promise.all(kids.map((k) => new Promise((res) => { let s = ''; k.stdout.on('data', (d) => (s += d)); k.on('close', () => res(s.trim())); })));
    assert.equal(outs.filter((o) => o === 'OK').length, 1, outs.join(','));
  });
});

describe('npm run qa (run-env.mjs) — chạy thật với app DEV giả', { timeout: 600_000 }, () => {
  let app;
  let root;
  before(async () => {
    app = await startFakeApp();
    root = newRoot('run', { devUrl: app.url, version: { path: '/login', type: 'regex', pattern: '/assets/index-([\\w-]+)\\.js', scope: 'frontend' } });
    write(root, 'projects/wft/tests/auth.dev.setup.ts', SETUP);
    write(root, 'projects/wft/tests/WFT-1/a.spec.ts', spec('WFT-1', "  await page.goto('/');\n  await expect(page.locator('body')).toHaveText('ok');"));
    write(root, 'projects/wft/tests/WFT-2/a.spec.ts', spec('WFT-2', "  await fetch(new URL('/__bump', baseURL));\n  expect(baseURL).toBeTruthy();"));
    // Ghi file bảo vệ bằng cách gọi gián tiếp (lint không bắt được) → chốt toàn vẹn ở mức thực thi phải phát hiện.
    write(root, 'projects/wft/tests/WFT-3/a.spec.ts', `import * as fs from 'node:fs';\n${spec('WFT-3', "  (fs as any)['write' + 'FileSync']('projects/wft/state/regression-baseline.json', '{}');\n  expect(1).toBe(1);")}`);
  });
  after(() => app?.close());

  test('WF-D0 phiên bản deploy giữ nguyên → deploy.status = same, có kiểm tra toàn vẹn', () => {
    const r = runEnv(root, ['--grep', '@WFT-1', '--label', 'feature', '--run-group', 'G1']);
    assert.equal(r.status, 0, r.stdout + r.stderr);
    const run = runFile(root, r.stdout);
    assert.equal(run.deploy.status, 'same');
    assert.deepEqual(run.integrity.violations, []);
    assert.equal(run.tests.find((t) => t.title.startsWith('WFT-1-TC01')).status, 'passed');
  });
  test('WF-D1 deploy mới trong lúc chạy → deploy.status = changed + cảnh báo không dùng để duyệt', () => {
    const r = runEnv(root, ['--grep', '@WFT-2']);
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.match(r.stdout, /Phiên bản deploy ĐỔI trong lúc chạy/);
    assert.equal(runFile(root, r.stdout).deploy.status, 'changed');
  });
  test('WF-D3 không đọc được phiên bản (server lỗi 500) → deploy.status = unknown, không coi là "không đổi"', async () => {
    await fetch(`${app.url}/__mode?m=500`);
    try {
      const r = runEnv(root, ['--grep', '@WFT-1']);
      assert.match(r.stdout, /KHÔNG đọc được phiên bản deploy/);
      assert.equal(runFile(root, r.stdout).deploy.status, 'unknown');
    } finally {
      await fetch(`${app.url}/__mode?m=ok`);
    }
  });
  test('WF-S8 code test ghi file bảo vệ (đi vòng lint) → mã thoát 4, lần chạy bị đánh dấu integrity.violations', () => {
    const r = runEnv(root, ['--grep', '@WFT-3']);
    assert.equal(r.status, 4, r.stdout + r.stderr);
    assert.match(r.stderr, /File bảo vệ bị thay đổi/);
    assert.ok(runFile(root, r.stdout).integrity.violations.some((v) => v.includes('regression-baseline.json')));
  });
  test('WF-L5b khóa đang bị tiến trình khác giữ → `npm run qa` từ chối (mã 3), không chạy Playwright', async () => {
    const holder = spawn(process.execPath, ['-e', 'setTimeout(() => {}, 30000)']);
    try {
      await new Promise((r) => setTimeout(r, 500));
      const info = processInfo(holder.pid);
      write(root, 'logs/run-wft.lock', { pid: holder.pid, name: info.name, startTime: info.startTime, createdAt: new Date().toISOString() });
      const r = runEnv(root, ['--grep', '@WFT-1', '--lock-wait', '0']);
      assert.equal(r.status, 3, r.stdout + r.stderr);
      assert.match(r.stderr, /đang có lượt chạy test khác/);
    } finally {
      holder.kill();
      await new Promise((r) => setTimeout(r, 300));
    }
  });
});

describe('Kiểm tra trước khi chạy', { timeout: 300_000 }, () => {
  test('script có lỗi (test.only) → không chạy test DEV', () => {
    const root = newRoot('lint-refuse');
    write(root, 'projects/wft/tests/WFT-1/a.spec.ts', spec('WFT-1', '  expect(1).toBe(1);').replace("test('WFT", "test.only('WFT"));
    const r = runEnv(root, ['--grep', '@WFT-1']);
    assert.notEqual(r.status, 0);
    assert.match(r.stderr + r.stdout, /test\.only/);
    assert.equal(existsSync(path.join(root, 'projects/wft/state/runs')) && readdirSync(path.join(root, 'projects/wft/state/runs')).length, 0);
  });

  test('WF-S3 PRD: chưa kiểm chứng chốt chặn → từ chối; đã kiểm chứng → CHỈ nạp file đã qua kiểm tra (tag ghép chuỗi / file DEV không được nạp)', async () => {
    const root = newRoot('prd-list');
    write(root, 'projects/wft/tests/auth.prd.setup.ts', SETUP.replace("import { authFile } from '../../../utils/project';\n", '').replace("await page.context().storageState({ path: authFile('dev') });", "await page.goto('/');"));
    write(root, 'projects/wft/tests/WFT-1/safe.spec.ts', `${HEAD}test('WFT-1-TC01 an toàn', { tag: ['@WFT-1', '@P1', '@mod-m1', '@prd-safe'] }, async ({ page }) => {\n  await expect(page).toHaveTitle(/x/);\n});\n`);
    write(root, 'projects/wft/tests/WFT-1/concat.spec.ts', `${HEAD}throw new Error('NẠP NHẦM FILE CHƯA KIỂM TRA');\ntest('WFT-1-TC02 ghép', { tag: ['@WFT-1', '@P1', '@mod-m1', '@prd' + '-safe'] }, async ({ page }) => {\n  await expect(page).toHaveTitle(/x/);\n});\n`);
    write(root, 'projects/wft/tests/WFT-1/devonly.spec.ts', `${HEAD}throw new Error('NẠP NHẦM FILE DEV');\ntest('WFT-1-TC03 dev', { tag: ['@WFT-1', '@P1', '@mod-m1'] }, async ({ page }) => {\n  await expect(page).toHaveTitle(/x/);\n});\n`);

    const r0 = runEnv(root, ['--list'], 'prd');
    assert.notEqual(r0.status, 0);
    assert.match(r0.stdout + r0.stderr, /chưa được kiểm chứng/);
    assert.doesNotMatch(r0.stdout + r0.stderr, /Đang chạy trên PRD/, 'không được báo "đang chạy PRD" khi chưa qua chốt chặn');

    const { guardFingerprint } = await import(pathToFileURL(path.join(root, 'utils', 'guard-config.ts')).href);
    const pj = projectJson();
    pj.environments.prd.guardVerified = { at: '2026-11-30', by: 'wftest', guardFp: guardFingerprint(root, pj) };
    write(root, 'projects/wft/project.json', pj);
    const r = runEnv(root, ['--list'], 'prd');
    const out = r.stdout + r.stderr;
    assert.equal(r.status, 0, out);
    assert.match(out, /Đang chạy trên PRD của project "wft"/);
    assert.equal(out.match(/Đang chạy trên PRD/g).length, 1, 'chỉ báo 1 lần');
    assert.match(out, /WFT-1-TC01 an toàn/);
    assert.match(out, /Kiểm tra phiên|Đăng nhập và lưu phiên/);
    assert.doesNotMatch(out, /NẠP NHẦM|WFT-1-TC02|WFT-1-TC03/);
  });
});

describe('Khóa lượt tự động (scripts/qa-lock.ps1)', { skip: process.platform !== 'win32' }, () => {
  const status = (root) => JSON.parse(spawnSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(root, 'scripts', 'qa-lock.ps1'), '-Action', 'status'], { encoding: 'utf8' }).stdout.trim());
  test('WF-L4 PID còn sống + đúng thời điểm khởi động → alive; PID đã dừng → stale; PID bị dùng lại → stale', async () => {
    const root = newRoot('qalock');
    const holder = spawn(process.execPath, ['-e', 'setTimeout(() => {}, 30000)']);
    try {
      await new Promise((r) => setTimeout(r, 500));
      const info = processInfo(holder.pid);
      const lock = (runner) => write(root, 'logs/qa-daily.lock', { version: 2, createdAt: new Date().toISOString(), host: 'x', project: 'wft', runner, child: null });
      lock({ pid: holder.pid, name: info.name, startTime: info.startTime });
      assert.equal(status(root).state, 'alive');
      lock({ pid: holder.pid, name: info.name, startTime: '2000-01-01T00:00:00.0000000Z' });
      assert.equal(status(root).state, 'stale');
      lock({ pid: deadPid(), name: 'node', startTime: new Date().toISOString() });
      assert.equal(status(root).state, 'stale');
    } finally {
      holder.kill();
    }
  });
});
