// Kiểm chứng tính kết quả case / task (CLAUDE.md 8–9) — chống PASS giả, kết quả tay hết hạn, deploy đổi / không xác định.
import assert from 'node:assert/strict';
import { after, describe, test } from 'node:test';
import { buildMatrix } from '../case-matrix.mjs';
import { cleanup, makeRoot, write, writeProject } from './helpers.mjs';

const roots = [];
after(() => roots.forEach(cleanup));
const NOW = Date.parse('2026-12-01T10:00:00Z');
const HOUR = 3600 * 1000;

function tcMd(task, cases, version = 1) {
  const body = cases
    .map(
      (c) => `### ${task}-TC${String(c.n).padStart(2, '0')} — case ${c.n}
- **Mục tiêu:** x
- **Expected Result:** ${c.expected ?? 'hiển thị đúng'} _(Nguồn: ${task} mô tả)_
- **Test Method:** ${c.method ?? 'Automation'} · **Automation Status:** Automated
- **Priority:** ${c.priority ?? 'P1'} · **Test Type:** Functional
${c.dev === undefined ? '- **Chạy trên DEV:** Có' : c.dev === null ? '' : `- **Chạy trên DEV:** ${c.dev}`}
${c.prd === null ? '' : `- **Chạy trên PRD:** ${c.prd ?? 'Không'}`}
`,
    )
    .join('\n');
  return `# ${task} — test\n\n- Phiên bản: v${version}\n\n## Test case\n\n${body}\n## Lịch sử thay đổi\n- v1\n`;
}

function tr(title, o = {}) {
  const status = o.status ?? 'passed';
  return {
    title,
    file: o.file ?? `projects/wft/tests/${title.split('-TC')[0]}/a.spec.ts`,
    project: o.project ?? 'chromium-dev',
    tags: o.tags ?? [],
    expectedStatus: o.expectedStatus ?? 'passed',
    outcome: o.outcome ?? (status === 'passed' ? 'expected' : status === 'skipped' ? 'skipped' : 'unexpected'),
    status,
    error: status === 'failed' ? 'Error: x' : undefined,
    annotations: o.annotations ?? [],
    specFp: o.specFp ?? 'f1',
  };
}

function runJson(runId, o = {}) {
  return {
    runId,
    project: 'wft',
    env: o.env ?? 'dev',
    runGroup: o.group ?? 'WFT-1-G1',
    label: o.label ?? 'feature',
    startedAt: o.startedAt ?? `2026-12-01T09:00:${String(o.seq ?? 0).padStart(2, '0')}Z`,
    tests: [tr('Đăng nhập và lưu phiên', { project: 'setup-dev', status: o.setupStatus ?? 'passed' }), ...(o.tests ?? [])],
    deploy: o.deploy ?? { supported: true, before: 'v1', after: 'v1', status: 'same' },
    ...(o.integrity ? { integrity: o.integrity } : {}),
  };
}

const SMOKE_DONE = { 'WFT-SMOKE': { status: 'done' } };
const SMOKE_MD = tcMd('WFT-SMOKE', [{ n: 1 }]);
const smokeTest = (o = {}) => tr('WFT-SMOKE-TC01 trang chủ', { tags: ['@smoke'], file: 'projects/wft/tests/smoke/a.spec.ts', ...o });

/** Dựng project giả + tính ma trận. */
function matrix({ cases, runs = [], tasks = {}, smoke = true, env = 'dev', classify = {}, noReg = true, modules = ['m1'], files = {}, now = NOW }) {
  const root = makeRoot('cm');
  roots.push(root);
  writeProject(root, {}, { 'WFT-1': { status: 'dev_result_review', modules, ...(tasks['WFT-1'] ?? {}) }, ...(smoke ? SMOKE_DONE : {}), ...tasks });
  write(root, 'projects/wft/test-cases/WFT-1.md', tcMd('WFT-1', cases));
  if (smoke) write(root, 'projects/wft/test-cases/WFT-SMOKE.md', SMOKE_MD);
  for (const r of runs) write(root, `projects/wft/state/runs/${r.runId}.json`, r);
  for (const [rel, c] of Object.entries(files)) write(root, rel, c);
  return buildMatrix({ root, key: 'wft', task: 'WFT-1', env, runIds: runs.map((r) => r.runId), classify, noRegressionTests: noReg, now });
}
const caseOf = (m, n) => m.cases.find((c) => c.id === `WFT-1-TC${String(n).padStart(2, '0')}`);
const okRun = (tests, o = {}) => runJson(o.runId ?? 'r1', { tests: [...tests, smokeTest()], ...o });

describe('Đối chứng dương: đủ điều kiện thì PASS', () => {
  test('mọi case PASS + Smoke đã duyệt PASS + không có Regression cho module → PASS, đề xuất readyForPrd', () => {
    const m = matrix({ cases: [{ n: 1 }, { n: 2, priority: 'P3' }], runs: [okRun([tr('WFT-1-TC01 a'), tr('WFT-1-TC02 b')])] });
    assert.equal(m.result, 'PASS');
    assert.deepEqual(m.proposal, { action: 'comment+status', targetRole: 'readyForPrd' });
    assert.ok(m.conditions.every((c) => c.ok));
  });
});

describe('Chống PASS giả', () => {
  test('WF-P1 case Automation không có test → NOT TESTED', () => {
    const m = matrix({ cases: [{ n: 1 }, { n: 2 }], runs: [okRun([tr('WFT-1-TC01 a')])] });
    assert.equal(caseOf(m, 2).result, 'NOT TESTED');
    assert.match(caseOf(m, 2).reason, /chưa có test tự động/);
    assert.notEqual(m.result, 'PASS');
  });
  test('WF-P2 test.fail() (Playwright báo "expected") → NOT TESTED, không phải PASS', () => {
    const m = matrix({ cases: [{ n: 1 }], runs: [okRun([tr('WFT-1-TC01 a', { status: 'failed', outcome: 'expected', expectedStatus: 'failed' })])] });
    assert.equal(caseOf(m, 1).result, 'NOT TESTED');
    assert.match(caseOf(m, 1).reason, /test\.fail/);
  });
  test('WF-P3 test bị skip trên DEV khi case áp dụng DEV → NOT TESTED; fixme → NEED CLARIFICATION; setup lỗi → BLOCKED', () => {
    const skip = matrix({ cases: [{ n: 1 }], runs: [okRun([tr('WFT-1-TC01 a', { status: 'skipped', annotations: [{ type: 'skip', description: 'x' }] })])] });
    assert.equal(caseOf(skip, 1).result, 'NOT TESTED');
    const fixme = matrix({ cases: [{ n: 1 }], runs: [okRun([tr('WFT-1-TC01 a', { status: 'skipped', annotations: [{ type: 'fixme', description: 'chờ QA' }] })])] });
    assert.equal(caseOf(fixme, 1).result, 'NEED CLARIFICATION');
    const setup = matrix({ cases: [{ n: 1 }], runs: [okRun([tr('WFT-1-TC01 a', { status: 'skipped' })], { setupStatus: 'failed' })] });
    assert.equal(caseOf(setup, 1).result, 'BLOCKED');
  });
  test('WF-P4 Hybrid: phần tự động PASS nhưng chưa có kết quả tay → NEED MANUAL TEST', () => {
    const m = matrix({ cases: [{ n: 1, method: 'Hybrid' }], runs: [okRun([tr('WFT-1-TC01 a')])] });
    assert.equal(caseOf(m, 1).result, 'NEED MANUAL TEST');
  });
  test('WF-P5 bộ Smoke chưa được QA duyệt → task không thể PASS', () => {
    const m = matrix({ cases: [{ n: 1 }], runs: [okRun([tr('WFT-1-TC01 a')])], smoke: false });
    assert.equal(m.result, 'NOT TESTED');
    assert.ok(m.components.some((c) => c.name === 'smoke' && /chưa có bộ Smoke/.test(c.reason)));
  });
  test('WF-P6 cùng lượt, cùng file test vừa FAIL vừa PASS (chạy lại) → NOT TESTED "không ổn định"', () => {
    const r1 = okRun([tr('WFT-1-TC01 a', { status: 'failed' })], { runId: 'r1', seq: 1 });
    const r2 = runJson('r2', { label: 'rerun', seq: 2, tests: [tr('WFT-1-TC01 a')] });
    const m = matrix({ cases: [{ n: 1 }], runs: [r1, r2] });
    assert.equal(caseOf(m, 1).result, 'NOT TESTED');
    assert.match(caseOf(m, 1).reason, /không ổn định/);
  });
  test('WF-P7 case còn [CẦN XÁC NHẬN] → NEED CLARIFICATION dù test PASS', () => {
    const m = matrix({ cases: [{ n: 1, expected: '`[CẦN XÁC NHẬN]` câu 3' }], runs: [okRun([tr('WFT-1-TC01 a')])] });
    assert.equal(caseOf(m, 1).result, 'NEED CLARIFICATION');
  });
  test('WF-P8 task chưa xác định module → Regression NEED CLARIFICATION', () => {
    const m = matrix({ cases: [{ n: 1 }], runs: [okRun([tr('WFT-1-TC01 a')])], modules: [] });
    assert.equal(m.regression.result, 'NEED CLARIFICATION');
    assert.notEqual(m.result, 'PASS');
  });
  test('WF-P9 ID có ranh giới: test WFT-1-TC010 không được tính cho case TC01', () => {
    const m = matrix({ cases: [{ n: 1 }], runs: [okRun([tr('WFT-1-TC010 khác')])] });
    assert.equal(caseOf(m, 1).result, 'NOT TESTED');
  });
  test('WF-P10 phân loại của AI không biến test FAIL thành PASS', () => {
    const m = matrix({ cases: [{ n: 1 }], runs: [okRun([tr('WFT-1-TC01 a', { status: 'failed' })])], classify: { 'WFT-1-TC01': { result: 'PASS', cause: 'x' } } });
    assert.equal(caseOf(m, 1).result, 'NOT TESTED');
  });
  test('WF-P11 FAIL được phân loại là bug → FAIL, đề xuất trả task (inProgress)', () => {
    const m = matrix({ cases: [{ n: 1 }], runs: [okRun([tr('WFT-1-TC01 a', { status: 'failed' })])], classify: { 'WFT-1-TC01': { result: 'FAIL', cause: 'bug', note: 'sai số lượng' } } });
    assert.equal(m.result, 'FAIL');
    assert.equal(m.proposal.targetRole, 'inProgress');
  });
  test('WF-P12 trùng ID ở 2 test khác nhau → NOT TESTED', () => {
    const m = matrix({ cases: [{ n: 1 }], runs: [okRun([tr('WFT-1-TC01 a'), tr('WFT-1-TC01 b')])] });
    assert.equal(caseOf(m, 1).result, 'NOT TESTED');
  });
  test('WF-P13 file bảo vệ bị đổi trong lúc chạy → task NOT TESTED', () => {
    const m = matrix({ cases: [{ n: 1 }], runs: [okRun([tr('WFT-1-TC01 a')], { integrity: { checked: 3, violations: ['projects/wft/project.json (bị sửa)'] } })] });
    assert.equal(m.result, 'NOT TESTED');
  });
});

describe('Kết quả test tay hết hiệu lực (QA chốt 2026-11-30)', () => {
  const run = () => okRun([]);
  const manual = (fp, o = {}) => ({ 'WFT-1': { manualResults: { dev: { TC01: { result: 'PASS', at: new Date(NOW - HOUR).toISOString(), by: 'QA', caseFp: fp, deployVersion: 'v1', ...o } } } } });
  function fpOfCase() {
    return matrix({ cases: [{ n: 1, method: 'Manual' }], runs: [run()] }).cases[0].caseFp;
  }
  test('WF-A5a còn hiệu lực (≤ 24 giờ, cùng deploy, cùng nội dung case) → PASS', () => {
    const m = matrix({ cases: [{ n: 1, method: 'Manual' }], runs: [run()], tasks: manual(fpOfCase()) });
    assert.equal(caseOf(m, 1).result, 'PASS');
  });
  test('WF-A5b quá 24 giờ → NEED MANUAL TEST', () => {
    const m = matrix({ cases: [{ n: 1, method: 'Manual' }], runs: [run()], tasks: manual(fpOfCase(), { at: new Date(NOW - 25 * HOUR).toISOString() }) });
    assert.equal(caseOf(m, 1).result, 'NEED MANUAL TEST');
    assert.match(caseOf(m, 1).reason, /24 giờ/);
  });
  test('WF-A5c phiên bản deploy đổi sau khi test tay → NEED MANUAL TEST', () => {
    const m = matrix({ cases: [{ n: 1, method: 'Manual' }], runs: [run()], tasks: manual(fpOfCase(), { deployVersion: 'v0' }) });
    assert.match(caseOf(m, 1).reason, /deploy đã đổi/);
  });
  test('WF-A5d nội dung CHÍNH case đó đổi → NEED MANUAL TEST; case khác đổi → không ảnh hưởng', () => {
    const fp = fpOfCase();
    const changed = matrix({ cases: [{ n: 1, method: 'Manual', expected: 'hiển thị 5 ảnh' }], runs: [run()], tasks: manual(fp) });
    assert.match(caseOf(changed, 1).reason, /nội dung case đã đổi/);
    const other = matrix({ cases: [{ n: 1, method: 'Manual' }, { n: 2, expected: 'mới' }], runs: [okRun([tr('WFT-1-TC02 b')])], tasks: manual(fp) });
    assert.equal(caseOf(other, 1).result, 'PASS');
  });
  test('WF-A5e bản ghi kiểu cũ (không gắn nội dung case) → không dùng để PASS', () => {
    const m = matrix({ cases: [{ n: 1, method: 'Manual' }], runs: [run()], tasks: manual(undefined) });
    assert.equal(caseOf(m, 1).result, 'NEED MANUAL TEST');
  });
});

describe('Phiên bản deploy', () => {
  test('WF-D1 đổi trong lúc chạy → BLOCKED', () => {
    const m = matrix({ cases: [{ n: 1 }], runs: [okRun([tr('WFT-1-TC01 a')], { deploy: { supported: true, before: 'v1', after: 'v2', status: 'changed' } })] });
    assert.equal(m.result, 'BLOCKED');
  });
  test('WF-D3 không đọc được phiên bản (trước hoặc sau) → BLOCKED, không coi là "không đổi"', () => {
    const m = matrix({ cases: [{ n: 1 }], runs: [okRun([tr('WFT-1-TC01 a')], { deploy: { supported: true, before: null, after: null } })] });
    assert.equal(m.result, 'BLOCKED');
    assert.ok(m.components.some((c) => /không đọc được phiên bản/.test(c.reason)));
  });
  test('WF-D4 các nhóm chạy trên phiên bản khác nhau → BLOCKED', () => {
    const r1 = runJson('r1', { seq: 1, tests: [tr('WFT-1-TC01 a')] });
    const r2 = runJson('r2', { seq: 2, label: 'smoke', tests: [smokeTest()], deploy: { supported: true, before: 'v2', after: 'v2', status: 'same' } });
    const m = matrix({ cases: [{ n: 1 }], runs: [r1, r2] });
    assert.equal(m.result, 'BLOCKED');
  });
  test('WF-D5 hệ thống chưa hỗ trợ phiên bản → không chặn, ghi rõ "chưa kiểm tra được"', () => {
    const m = matrix({ cases: [{ n: 1 }], runs: [okRun([tr('WFT-1-TC01 a')], { deploy: { supported: false, before: null, after: null } })] });
    assert.equal(m.result, 'PASS');
    assert.match(m.conditions.find((c) => c.id === '9.1.5').note, /chưa kiểm tra được/);
  });
});

describe('Smoke / Regression theo baseline + bug đã biết', () => {
  const regT = (o = {}) => tr('WFT-9-TC01 cũ', { tags: ['@regression', '@mod-m1'], file: 'projects/wft/tests/WFT-9/a.spec.ts', ...o });
  test('lỗi Regression mới (NEW_FAIL) → NEED CLARIFICATION, không tự tính FAIL', () => {
    const m = matrix({ cases: [{ n: 1 }], runs: [okRun([tr('WFT-1-TC01 a'), regT({ status: 'failed' })])], noReg: false });
    assert.equal(m.regression.result, 'NEED CLARIFICATION');
    assert.equal(m.result, 'NEED CLARIFICATION');
  });
  test('lỗi nằm trong KNOWN_BUGS (QA xác nhận) → không chặn PASS', () => {
    const kb = '| ID | Test | Mô tả | Môi trường | Nguồn | Ngày xác nhận | Trạng thái |\n|---|---|---|---|---|---|---|\n| KB-001 | WFT-9-TC01 | lỗi cũ | DEV | QA xác nhận 2026-11-30 | 2026-11-30 | open |\n';
    const m = matrix({ cases: [{ n: 1 }], runs: [okRun([tr('WFT-1-TC01 a'), regT({ status: 'failed' })])], noReg: false, files: { 'projects/wft/context/KNOWN_BUGS.md': kb } });
    assert.equal(m.regression.result, 'PASS');
    assert.equal(m.result, 'PASS');
  });
  test('chưa chạy Regression và không khẳng định "không có test Regression" → NOT TESTED', () => {
    const m = matrix({ cases: [{ n: 1 }], runs: [okRun([tr('WFT-1-TC01 a')])], noReg: false });
    assert.equal(m.regression.result, 'NOT TESTED');
  });
  test('khẳng định "không có Regression" nhưng tests/ có test @regression cho module → NOT TESTED', () => {
    const m = matrix({ cases: [{ n: 1 }], runs: [okRun([tr('WFT-1-TC01 a')])], files: { 'projects/wft/tests/WFT-9/a.spec.ts': "test('WFT-9-TC01 x', { tag: ['@regression', '@mod-m1'] }, async () => {});" } });
    assert.equal(m.regression.result, 'NOT TESTED');
  });
  test('Smoke FAIL trên DEV → NEED CLARIFICATION (hỏi QA), không tự tính FAIL', () => {
    const m = matrix({ cases: [{ n: 1 }], runs: [runJson('r1', { tests: [tr('WFT-1-TC01 a'), smokeTest({ status: 'failed' })] })] });
    assert.equal(m.smoke.result, 'NEED CLARIFICATION');
  });
});

describe('PRD', () => {
  const prdRun = (tests) => runJson('p1', { env: 'prd', tests: [...tests, smokeTest({ project: 'chromium-prd' })], deploy: { supported: false } });
  test('case "Chạy trên PRD: Không" → NOT APPLICABLE; 0 case áp dụng → kết quả theo Smoke', () => {
    const m = matrix({ env: 'prd', cases: [{ n: 1, prd: 'Không' }], runs: [prdRun([])], files: { 'projects/wft/test-cases/WFT-SMOKE.md': tcMd('WFT-SMOKE', [{ n: 1, prd: 'Có' }]) } });
    assert.equal(caseOf(m, 1).result, 'NOT APPLICABLE');
    assert.equal(m.result, 'PASS');
    assert.equal(m.proposal.targetRole, 'done');
    assert.match(m.components[0].reason, /0 case áp dụng/);
  });
  test('case "Chạy trên PRD: Có" mà chưa có test @prd-safe → NOT TESTED', () => {
    const m = matrix({ env: 'prd', cases: [{ n: 1, prd: 'Có' }], runs: [prdRun([])], files: { 'projects/wft/test-cases/WFT-SMOKE.md': tcMd('WFT-SMOKE', [{ n: 1, prd: 'Có' }]) } });
    assert.equal(caseOf(m, 1).result, 'NOT TESTED');
  });
  test('test case thiếu trường "Chạy trên PRD" → NEED CLARIFICATION (không tự coi là không áp dụng)', () => {
    const m = matrix({ env: 'prd', cases: [{ n: 1, prd: null }], runs: [prdRun([])] });
    assert.equal(caseOf(m, 1).result, 'NEED CLARIFICATION');
  });
  test('bộ Smoke không có case chạy PRD → NOT TESTED', () => {
    const m = matrix({ env: 'prd', cases: [{ n: 1, prd: 'Không' }], runs: [prdRun([])] });
    assert.equal(m.smoke.result, 'NOT TESTED');
  });
  test('PRD FAIL → đề xuất chỉ comment, giữ nguyên trạng thái tracker', () => {
    const m = matrix({ env: 'prd', cases: [{ n: 1, prd: 'Có' }], runs: [prdRun([tr('WFT-1-TC01 a', { status: 'failed', project: 'chromium-prd' })])], classify: { 'WFT-1-TC01': { result: 'FAIL', cause: 'bug' } }, files: { 'projects/wft/test-cases/WFT-SMOKE.md': tcMd('WFT-SMOKE', [{ n: 1, prd: 'Có' }]) } });
    assert.equal(m.result, 'FAIL');
    assert.equal(m.proposal.action, 'comment');
    assert.equal(m.proposal.targetRole, null);
  });
});
