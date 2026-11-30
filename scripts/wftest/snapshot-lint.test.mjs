// Kiểm chứng: bản chụp requirement tất định (requirement đổi / không đổi), kiểm tra script, kiểm tra an toàn PRD,
// dấu vân tay chốt chặn.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { after, describe, test } from 'node:test';
import { lintProject } from '../script-lint.mjs';
import { renderSnapshot, specIdsFromSnapshot } from '../snapshot.mjs';
import { cleanup, makeRoot, write, writeProject } from './helpers.mjs';

const roots = [];
after(() => roots.forEach(cleanup));
const newRoot = (n) => {
  const r = makeRoot(n);
  roots.push(r);
  writeProject(r);
  return r;
};

describe('Bản chụp requirement (snapshot.mjs)', () => {
  const manifest = { files: { 'sections/s07-a.md': { id: 's07', title: 'Asset Library', version: 'V1.5', fp: 'abc' } } };
  const raw = {
    issue: { identifier: 'WFT-1', title: 'Tính năng', description: 'Mô tả\r\n- [ ] Todo 1  \n', state: { name: 'In Progress' }, priority: 1 },
    children: [{ identifier: 'WFT-3', title: 'Con B', description: 'b' }, { identifier: 'WFT-2', title: 'Con A', description: 'a' }],
    comments: [
      { body: 'Comment 2', createdAt: '2026-11-30T05:00:00Z', user: { name: 'Dev' } },
      { body: '🤖 [QA automation] kết quả', createdAt: '2026-11-30T06:00:00Z', user: { name: 'QA' } },
      { body: 'Comment 1', createdAt: '2026-11-30T04:00:00Z', author: 'BA' },
    ],
  };
  const fp = (r, ids = ['s07']) => renderSnapshot({ task: 'WFT-1', raw: r, specIds: ids, manifest }).fp;

  test('WF-Q1 đảo thứ tự comment / task con, khác CRLF / khoảng trắng cuối dòng → cùng dấu vân tay', () => {
    const shuffled = { ...raw, children: [...raw.children].reverse(), comments: [...raw.comments].reverse(), issue: { ...raw.issue, description: 'Mô tả\n- [ ] Todo 1' } };
    assert.equal(fp(shuffled), fp(raw));
  });
  test('WF-Q2 chỉ đổi trạng thái / độ ưu tiên trên tracker → cùng dấu vân tay', () => {
    assert.equal(fp({ ...raw, issue: { ...raw.issue, state: { name: 'In Review Dev' }, priority: 3 } }), fp(raw));
  });
  test('WF-Q3 đổi mô tả / thêm task con / thêm comment nghiệp vụ → dấu vân tay khác', () => {
    assert.notEqual(fp({ ...raw, issue: { ...raw.issue, description: 'Mô tả mới' } }), fp(raw));
    assert.notEqual(fp({ ...raw, children: [...raw.children, { identifier: 'WFT-4', title: 'C', description: 'c' }] }), fp(raw));
    assert.notEqual(fp({ ...raw, comments: [...raw.comments, { body: 'Đổi: tối đa 5 ảnh', createdAt: '2026-11-30T07:00:00Z', author: 'BA' }] }), fp(raw));
  });
  test('WF-Q4 comment 🤖 của automation không làm đổi requirement', () => {
    assert.equal(fp({ ...raw, comments: [...raw.comments, { body: '🤖 [QA automation] lần 2', createdAt: '2026-12-01T00:00:00Z' }] }), fp(raw));
  });
  test('WF-Q5 mục spec đã dùng đổi fp → dấu vân tay khác; đọc lại được danh sách mục từ bản chụp', () => {
    const { text } = renderSnapshot({ task: 'WFT-1', raw, specIds: ['s07'], manifest });
    assert.deepEqual(specIdsFromSnapshot(text), ['s07']);
    const m2 = { files: { 'sections/s07-a.md': { ...manifest.files['sections/s07-a.md'], fp: 'def' } } };
    assert.notEqual(renderSnapshot({ task: 'WFT-1', raw, specIds: ['s07'], manifest: m2 }).fp, fp(raw));
    assert.doesNotMatch(text, /In Progress|Trạng thái/);
  });
  test('mục spec không có trong manifest / thiếu tiêu đề task → báo lỗi, không tạo bản chụp sai', () => {
    assert.throws(() => renderSnapshot({ task: 'WFT-1', raw, specIds: ['s99'], manifest }), /s99/);
    assert.throws(() => renderSnapshot({ task: 'WFT-1', raw: { issue: {} }, manifest }), /title/);
  });
});

describe('Kiểm tra script (script-lint.mjs) — mọi file test DEV + PRD', () => {
  const head = "import { test, expect } from '../../../../fixtures/test';\n";
  const good = `${head}test('WFT-1-TC01 ok', { tag: ['@WFT-1', '@P1', '@mod-m1'] }, async ({ page }) => {\n  await expect(page).toHaveURL(/x/);\n});\n`;
  const cases = {
    'test.fail': `${head}test('WFT-1-TC01 a', { tag: ['@WFT-1', '@P1', '@mod-m1'] }, async () => { test.fail(); expect(1).toBe(1); });\n`,
    'test.only': good.replace("test('WFT", "test.only('WFT"),
    'không có assertion': `${head}test('WFT-1-TC01 a', { tag: ['@WFT-1', '@P1', '@mod-m1'] }, async ({ page }) => {\n  await page.goto('/');\n});\n`,
    'child_process': `import { execSync } from 'node:child_process';\n${good}`,
    'ghi / xóa file': `import fs from 'node:fs';\n${good.replace('{ page }) => {', '{ page }) => {\n  fs.writeFileSync("projects/wft/project.json", "{}");')}`,
    'đổi biến môi trường': good.replace('{ page }) => {', '{ page }) => {\n  process.env.TEST_ENV = "dev";'),
    waitForTimeout: good.replace('{ page }) => {', '{ page }) => {\n  await page.waitForTimeout(1000);'),
    'thiếu tag @P0': good.replace("'@P1', ", ''),
    'không bắt đầu bằng ID': good.replace('WFT-1-TC01 ok', 'mở trang'),
    'import giá trị': `import { test as t2 } from '@playwright/test';\n${good}`,
    'email viết cứng': good.replace("/x/", "/qa.user@example.com/"),
    'không ghi lý do': good.replace('{ page }) => {', '{ page }) => {\n  test.skip();'),
  };
  for (const [msg, src] of Object.entries(cases)) {
    test(`phát hiện: ${msg}`, () => {
      const root = newRoot('lint');
      write(root, 'projects/wft/tests/WFT-1/a.spec.ts', src);
      const problems = lintProject(root, 'wft').filter((p) => p.level === 'ERROR');
      assert.ok(problems.some((p) => p.msg.includes(msg)), `không thấy lỗi "${msg}": ${JSON.stringify(problems)}`);
    });
  }
  test('file hợp lệ → không có lỗi; trùng ID giữa 2 file → lỗi', () => {
    const root = newRoot('lint-ok');
    write(root, 'projects/wft/tests/WFT-1/a.spec.ts', good);
    assert.deepEqual(lintProject(root, 'wft'), []);
    write(root, 'projects/wft/tests/WFT-1/b.spec.ts', good);
    assert.ok(lintProject(root, 'wft').some((p) => /trùng ID/.test(p.msg)));
  });
  test('tests/_explore/ (spec dò tạm): chờ cố định / ghi file chỉ CẢNH BÁO; test chính thức cùng nội dung → LỖI; mạng / tiến trình / đổi env vẫn LỖI ở _explore', () => {
    const exploreSrc = `import fs from 'node:fs';\nimport { test } from '../../../../fixtures/test';\ntest('SURVEY-01 x', async ({ page }) => {\n  await page.waitForTimeout(1000);\n  await page.waitForLoadState('networkidle');\n  fs.writeFileSync(process.env.OUT ?? 'x', '{}');\n});\n`;
    const root = newRoot('lint-explore');
    write(root, 'projects/wft/tests/_explore/survey.spec.ts', exploreSrc);
    const explore = lintProject(root, 'wft');
    assert.equal(explore.filter((p) => p.level === 'ERROR').length, 0, JSON.stringify(explore));
    for (const msg of ['waitForTimeout', 'networkidle', 'ghi / xóa file']) {
      assert.ok(explore.some((p) => p.level === 'WARN' && p.msg.includes(msg)), `thiếu cảnh báo ${msg}`);
    }
    // Cùng nội dung nhưng là test chính thức → bị chặn.
    const official = newRoot('lint-official');
    write(official, 'projects/wft/tests/WFT-1/a.spec.ts', exploreSrc.replace('SURVEY-01 x', 'WFT-1-TC01 x').replace("async ({ page }) => {", "{ tag: ['@WFT-1', '@P1', '@mod-m1'] }, async ({ page }) => {\n  await expect(page).toHaveURL(/x/);").replace("import { test }", 'import { test, expect }'));
    const errs = lintProject(official, 'wft').filter((p) => p.level === 'ERROR').map((p) => p.msg).join(' | ');
    for (const msg of ['waitForTimeout', 'networkidle', 'ghi / xóa file']) assert.ok(errs.includes(msg), `test chính thức phải LỖI ${msg}: ${errs}`);
    // Mạng / tiến trình / đổi env: lỗi cả ở _explore.
    const risky = newRoot('lint-explore-risky');
    write(risky, 'projects/wft/tests/_explore/s.spec.ts', `import { exec } from 'node:child_process';\n${exploreSrc.replace("await page.waitForTimeout(1000);", "process.env.TEST_ENV = 'dev';")}`);
    const riskyErrs = lintProject(risky, 'wft').filter((p) => p.level === 'ERROR').map((p) => p.msg).join(' | ');
    assert.match(riskyErrs, /child_process/);
    assert.match(riskyErrs, /đổi biến môi trường/);
  });
});

describe('Kiểm tra an toàn PRD (check-prd-safe.mjs)', () => {
  const head = "import { test, expect } from '../../../../fixtures/test';\n";
  const t = (body, tag = "'@prd-safe'") => `${head}test('WFT-1-TC01 x', { tag: ['@WFT-1', ${tag}] }, async ({ page, browser }) => {\n${body}\n  await expect(page).toHaveTitle(/x/);\n});\n`;
  const run = (root) => spawnSync(process.execPath, [path.join(root, 'scripts', 'check-prd-safe.mjs'), 'wft', '--root', root, '--out', path.join(root, 'list.json')], { encoding: 'utf8' });
  const bad = {
    'browserType().launch': t('  const b = await browser.browserType().launch();\n  const p = await b.newPage();'),
    'route': t("  await page.route('**/*', (r) => r.continue());"),
    'page.request': t("  await page.request.get('/x');"),
    'newContext': t('  await browser.newContext();'),
    'đổi biến môi trường': t("  process.env.TEST_ENV = 'dev';"),
    'child_process': `import { exec } from 'node:child_process';\n${t('')}`,
    'eval': t("  eval('1');"),
    'testData': t("  await testData.create('a', 'b', async () => ({ id: 1, remove: async () => {} }));"),
    'test.fail': t('  test.fail();'),
    'Page Object dùng .request': `import { AssetPage } from '../../pages/AssetPage';\n${t('  await new AssetPage(page).open();')}`,
  };
  for (const [name, src] of Object.entries(bad)) {
    test(`từ chối: ${name}`, () => {
      const root = newRoot('prd');
      write(root, 'projects/wft/tests/WFT-1/a.spec.ts', src);
      write(root, 'projects/wft/pages/AssetPage.ts', "import type { Page } from '@playwright/test';\nexport class AssetPage {\n  constructor(private page: Page) {}\n  async open() { await this.page.request.get('/x'); }\n}\n");
      const r = run(root);
      assert.equal(r.status, 1, r.stdout + r.stderr);
    });
  }
  test('file hợp lệ + setup PRD được ghi vào danh sách (kèm dấu vân tay); tag ghép chuỗi KHÔNG được đưa vào danh sách', () => {
    const root = newRoot('prd-ok');
    write(root, 'projects/wft/tests/WFT-1/a.spec.ts', t("  await page.goto('/');"));
    write(root, 'projects/wft/tests/WFT-1/b.spec.ts', t("  await page.goto('/');", "'@prd' + '-safe'"));
    write(root, 'projects/wft/tests/auth.prd.setup.ts', `${head.replace('../../../../', '../../../')}test('setup', async ({ page }) => { await page.goto('/'); await expect(page).toHaveTitle(/x/); });\n`);
    const r = run(root);
    assert.equal(r.status, 0, r.stdout + r.stderr);
    const list = JSON.parse(readFileSync(path.join(root, 'list.json'), 'utf8'));
    const paths = list.files.map((f) => f.path);
    assert.deepEqual(paths.sort(), ['projects/wft/tests/WFT-1/a.spec.ts', 'projects/wft/tests/auth.prd.setup.ts']);
    assert.ok(list.files.every((f) => /^[0-9a-f]{16}$/.test(f.fp)));
  });
  test('setup PRD đi vòng chốt chặn (import @playwright/test, browser.newContext) → từ chối', () => {
    const root = newRoot('prd-setup');
    write(root, 'projects/wft/tests/auth.prd.setup.ts', "import { test as setup } from '@playwright/test';\nsetup('s', async ({ browser }) => { await browser.newContext(); });\n");
    assert.equal(run(root).status, 1);
  });
});

describe('Dấu vân tay chốt chặn PRD (utils/guard-config.ts)', () => {
  test('WF-S5 đổi utils/env.ts, playwright.config.ts, setup PRD hoặc spec _guard → dấu vân tay đổi; file không liên quan → không đổi', async () => {
    const root = newRoot('gfp');
    write(root, 'projects/wft/tests/auth.prd.setup.ts', '// setup\n');
    write(root, 'projects/wft/tests/_guard/g.spec.ts', '// guard\n');
    const { guardFingerprint } = await import(pathToFileURL(path.join(root, 'utils', 'guard-config.ts')).href);
    const project = JSON.parse(readFileSync(path.join(root, 'projects/wft/project.json'), 'utf8'));
    const base = guardFingerprint(root, project);
    const touch = (rel) => {
      const f = path.join(root, rel);
      const old = readFileSync(f, 'utf8');
      write(root, rel, `${old}\n// đổi\n`);
      const fp = guardFingerprint(root, project);
      write(root, rel, old);
      return fp;
    };
    for (const rel of ['utils/env.ts', 'playwright.config.ts', 'fixtures/test.ts', 'scripts/check-prd-safe.mjs', 'projects/wft/tests/auth.prd.setup.ts', 'projects/wft/tests/_guard/g.spec.ts']) {
      assert.notEqual(touch(rel), base, `${rel} đổi mà dấu vân tay không đổi`);
    }
    assert.equal(touch('scripts/send-mail.mjs'), base);
    assert.notEqual(guardFingerprint(root, { ...project, prdScopes: { salon: 'X' } }), base);
  });
});
