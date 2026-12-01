// Kiểm chứng giai đoạn 2: state ghi bằng script (qa-state.mjs), kiểm tra trước khi duyệt (approve-check.mjs), đối soát
// email (outbox-status.mjs), không ổn định theo phiên bản sau khi QA xác nhận đã sửa, check-projects khi phiên khác
// đang ghi, Regression chỉ tính lần chạy DEV.
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, utimesSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { after, describe, test } from 'node:test';
import { compare, main as approveMain } from '../approve-check.mjs';
import { buildMatrix } from '../case-matrix.mjs';
import { stability } from '../history-lib.mjs';
import { fingerprintFile } from '../lib.mjs';
import { outboxStatus } from '../outbox-status.mjs';
import { canTransition, run as stateRun } from '../qa-state.mjs';
import { renderSnapshot } from '../snapshot.mjs';
import { removalGuard } from '../spec-guard.mjs';
import { cleanup, makeRoot, write, writeProject } from './helpers.mjs';

const roots = [];
after(() => roots.forEach(cleanup));
const newRoot = (n, tasks = {}) => {
  const r = makeRoot(n);
  roots.push(r);
  writeProject(r, {}, tasks);
  return r;
};
const st = (root) => JSON.parse(readFileSync(path.join(root, 'projects/wft/state/tasks.json'), 'utf8'));
const cli = (root, args, env = {}) => {
  const e = { ...process.env, ...env };
  if (!('QA_AUTO_RUN' in env)) delete e.QA_AUTO_RUN;
  const r = spawnSync(process.execPath, ['scripts/qa-state.mjs', 'wft', ...args], { cwd: root, encoding: 'utf8', env: e });
  return { code: r.status, out: (() => { try { return JSON.parse(r.stdout.trim().split('\n').at(-1)); } catch { return { raw: r.stdout + r.stderr }; } })() };
};
const H = 3600 * 1000;

const TC = (v = 1) => `# WFT-1 — x\n\n- Phiên bản: v${v}\n\n## Test case\n\n### WFT-1-TC01 — a\n- **Expected Result:** b _(Nguồn: WFT-1)_\n- **Test Method:** Automation · **Automation Status:** Automated\n- **Priority:** P1 · **Test Type:** Functional\n- **Chạy trên DEV:** Có\n- **Chạy trên PRD:** Không\n`;
const RAW = (state = 'In Review Dev', desc = 'Mô tả') => ({ issue: { identifier: 'WFT-1', title: 'T', description: desc, state: { name: state } }, children: [], comments: [] });

describe('qa-state.mjs — chuyển trạng thái, ghi nguyên tử', () => {
  test('WF-ST1 bảng chuyển trạng thái: hợp lệ / không hợp lệ / SMOKE', () => {
    assert.ok(canTransition('tc_review', 'tc_approved'));
    assert.ok(canTransition('dev_result_review', 'script_done'));
    assert.ok(!canTransition('tc_review', 'done'));
    assert.ok(!canTransition('script_done', 'waiting_prd'));
    assert.ok(!canTransition('done', 'tc_revise'));
    assert.ok(canTransition('done', 'tc_revise', { smoke: true }));
    assert.ok(canTransition('waiting_prd', 'cancelled') && !canTransition('done', 'cancelled'));
  });

  test('WF-ST2 set-status sai bảng → mã 5, state không đổi; đúng → ghi history, rev tăng', () => {
    const root = newRoot('st2', { 'WFT-1': { status: 'tc_review' } });
    assert.equal(cli(root, ['set-status', 'WFT-1', 'done', '--reason', 'x']).code, 5);
    assert.equal(st(root).tasks['WFT-1'].status, 'tc_review');
    const ok = cli(root, ['set-status', 'WFT-1', 'tc_approved', '--reason', 'QA duyệt']);
    assert.equal(ok.code, 0);
    assert.equal(st(root).tasks['WFT-1'].status, 'tc_approved');
    assert.equal(st(root).rev, 1);
    assert.equal(st(root).tasks['WFT-1'].history.at(-1).to, 'tc_approved');
    assert.equal(cli(root, ['set-status', 'WFT-1', 'script_done', '--reason', 'x', '--expect-rev', '0']).code, 7, 'rev cũ → từ chối ghi chồng');
  });

  test('WF-ST3 nhiều tiến trình ghi cùng lúc → không mất lần ghi nào (khóa + ghi nguyên tử)', async () => {
    const root = newRoot('st3', { 'WFT-1': { status: 'dev_result_review' } });
    const one = (i) => new Promise((res) => {
      const c = spawn(process.execPath, ['scripts/qa-state.mjs', 'wft', 'tracker-write', 'WFT-1', '--code', `C${i}`, '--op', 'comment'], { cwd: root, stdio: 'ignore' });
      c.on('exit', res);
    });
    const codes = await Promise.all(Array.from({ length: 8 }, (_, i) => one(i)));
    assert.deepEqual(codes, Array(8).fill(0));
    assert.equal(st(root).tasks['WFT-1'].trackerWrites.length, 8);
    assert.equal(st(root).rev, 8);
  });

  test('WF-ST4 phiên QA đang làm (< 2 giờ) → lượt tự động không vào được (mã 6); quá 2 giờ không báo "còn làm" → lấy lại, biết bước dở', () => {
    const root = newRoot('st4', { 'WFT-1': { status: 'tc_approved' } });
    assert.equal(cli(root, ['begin', 'WFT-1', 'qa-script', '--by', 'session']).code, 0);
    assert.equal(cli(root, ['begin', 'WFT-1', 'qa-script', '--by', 'auto']).code, 6);
    const s = st(root);
    s.tasks['WFT-1'].inFlight.heartbeatAt = new Date(Date.now() - 3 * H).toISOString();
    writeFileSync(path.join(root, 'projects/wft/state/tasks.json'), JSON.stringify(s));
    const r = cli(root, ['begin', 'WFT-1', 'qa-script', '--by', 'auto']);
    assert.equal(r.code, 0);
    assert.equal(r.out.resumeStep, 'qa-script');
  });

  test('WF-ST5 lỗi 3 lần → blocked giữ ĐÚNG bước gốc; lỗi môi trường không tính; QA /qa-approve → làm lại đúng bước gốc (C3)', () => {
    const root = newRoot('st5', { 'WFT-1': { status: 'script_done' } });
    cli(root, ['begin', 'WFT-1', 'qa-run-dev', '--by', 'auto']);
    cli(root, ['fail', 'WFT-1', '--error', 'timeout', '--env-error']);
    assert.equal(st(root).tasks['WFT-1'].attempts, 0, 'lỗi môi trường không tính lượt thử');
    for (let i = 0; i < 3; i += 1) {
      cli(root, ['begin', 'WFT-1', 'qa-run-dev', '--by', 'auto']);
      cli(root, ['fail', 'WFT-1', '--error', 'lỗi script']);
    }
    assert.equal(st(root).tasks['WFT-1'].blocked.step, 'qa-run-dev');
    assert.equal(cli(root, ['begin', 'WFT-1', 'qa-run-dev', '--by', 'auto']).code, 5, 'blocked → lượt tự động không thử nữa');
    const qa = cli(root, ['begin', 'WFT-1', 'approve', '--by', 'session']);
    assert.equal(qa.code, 0);
    assert.equal(qa.out.resumeStep, 'qa-run-dev', 'bước gốc không bị ghi đè bởi inFlight của phiên');
    assert.equal(st(root).tasks['WFT-1'].blocked, null);
  });

  test('WF-ST6 bị ngắt (không gọi fail) 3 lần → lần thứ 4 tự blocked', () => {
    const root = newRoot('st6', { 'WFT-1': { status: 'script_done' } });
    for (let i = 0; i < 3; i += 1) assert.equal(cli(root, ['begin', 'WFT-1', 'qa-run-dev', '--by', 'auto']).code, 0);
    const r = cli(root, ['begin', 'WFT-1', 'qa-run-dev', '--by', 'auto']);
    assert.equal(r.code, 5);
    assert.equal(st(root).tasks['WFT-1'].blocked.step, 'qa-run-dev');
  });

  test('WF-ST7 rời waiting_fix → xóa fixEnv (C7)', () => {
    const root = newRoot('st7', { 'WFT-1': { status: 'waiting_fix', fixEnv: 'prd' } });
    cli(root, ['set-status', 'WFT-1', 'prd_result_review', '--reason', 'QA cho chạy lại PRD']);
    assert.equal('fixEnv' in st(root).tasks['WFT-1'], false);
  });

  test('WF-ST8 QA tạm dừng → lượt tự động không vào; QA_AUTO_RUN không được tạm dừng / tiếp tục; tiếp tục → giữ status', () => {
    const root = newRoot('st8', { 'WFT-1': { status: 'script_done' } });
    assert.equal(cli(root, ['hold', 'WFT-1', '--reason', 'QA'], { QA_AUTO_RUN: '1' }).code, 5);
    assert.equal(cli(root, ['hold', 'WFT-1', '--reason', 'QA']).code, 0);
    assert.equal(cli(root, ['begin', 'WFT-1', 'qa-run-dev', '--by', 'auto']).code, 5);
    assert.equal(cli(root, ['begin', 'WFT-1', 'x', '--by', 'session'], { QA_AUTO_RUN: '1' }).code, 5);
    assert.equal(cli(root, ['begin', 'WFT-1', 'approve', '--by', 'session']).code, 5, '/qa-approve không tự gỡ tạm dừng (QA chốt 2026-12-01)');
    assert.equal(cli(root, ['resume', 'WFT-1', '--via', 'qa-approve']).code, 0);
    assert.equal(st(root).tasks['WFT-1'].status, 'script_done');
    assert.equal(st(root).tasks['WFT-1'].qaHold, undefined);
  });

  test('WF-ST9 sửa bộ SMOKE đã duyệt → bản đã duyệt vẫn được dùng (task không mất điều kiện Smoke); duyệt xong bản mới → dùng bản mới (C6)', () => {
    const root = newRoot('st9', { 'WFT-SMOKE': { status: 'done', testCaseVersion: 1 } });
    const smoke = (v) => `# WFT-SMOKE\n\n- Phiên bản: v${v}\n\n## Test case\n\n### WFT-SMOKE-TC01 — login\n- **Test Method:** Automation\n- **Priority:** P0\n- **Chạy trên DEV:** Có\n- **Chạy trên PRD:** Không\n`;
    write(root, 'projects/wft/test-cases/WFT-SMOKE.md', smoke(1));
    write(root, 'projects/wft/test-cases/WFT-1.md', TC());
    const s = st(root);
    s.tasks['WFT-1'] = { status: 'dev_result_review', modules: ['m'] };
    writeFileSync(path.join(root, 'projects/wft/state/tasks.json'), JSON.stringify(s));
    write(root, 'projects/wft/state/runs/r1.json', { runId: 'r1', env: 'dev', startedAt: new Date().toISOString(), tests: [] });
    const smokeReason = () => buildMatrix({ root, key: 'wft', task: 'WFT-1', env: 'dev', runIds: ['r1'] }).components.find((c) => c.name === 'smoke')?.reason ?? '';
    assert.doesNotMatch(smokeReason(), /chưa có bộ Smoke đã được QA duyệt/);
    assert.equal(cli(root, ['set-status', 'WFT-SMOKE', 'tc_revise', '--reason', 'QA thêm case']).code, 0);
    write(root, 'projects/wft/test-cases/WFT-SMOKE.md', smoke(2));
    assert.equal(st(root).tasks['WFT-SMOKE'].approvedVersion, 1);
    assert.ok(existsSync(path.join(root, 'projects/wft/test-cases/WFT-SMOKE.approved.md')));
    assert.doesNotMatch(smokeReason(), /chưa có bộ Smoke đã được QA duyệt/, 'đang sửa SMOKE: vẫn dùng bản đã duyệt');
    cli(root, ['set-status', 'WFT-SMOKE', 'tc_review', '--reason', 'x']);
    cli(root, ['set-status', 'WFT-SMOKE', 'tc_approved', '--reason', 'QA duyệt v2']);
    cli(root, ['set-status', 'WFT-SMOKE', 'done', '--reason', 'script xong']);
    assert.equal(existsSync(path.join(root, 'projects/wft/test-cases/WFT-SMOKE.approved.md')), false);
  });
});

function resultFixture(root, { startedAt = new Date().toISOString() } = {}) {
  write(root, 'projects/wft/test-cases/WFT-1.md', TC());
  const snap = renderSnapshot({ task: 'WFT-1', raw: RAW(), specIds: [] });
  write(root, 'projects/wft/state/snapshots/WFT-1.requirement.md', snap.text);
  write(root, 'projects/wft/state/snapshots/WFT-1.tracker.json', RAW());
  write(root, 'projects/wft/state/runs/20261201-090000-aaaa.json', { runId: '20261201-090000-aaaa', env: 'dev', runGroup: 'g1', startedAt, deploy: { supported: false, status: 'unsupported' }, tests: [{ title: 'WFT-1-TC01 - a', file: 'projects/wft/tests/WFT-1/a.spec.ts', project: 'chromium-dev', tags: ['@WFT-1'], expectedStatus: 'passed', outcome: 'expected', status: 'passed', annotations: [], specFp: 'f1' }] });
  const s = st(root);
  s.tasks['WFT-1'] = { status: 'dev_result_review', modules: ['m'], requirementFp: snap.fp, lastRun: { env: 'dev', runId: '20261201-0900', runIds: ['20261201-090000-aaaa'], resultFile: 'projects/wft/state/results/WFT-1-dev-20261201-0900.md', matrixFile: 'projects/wft/state/results/WFT-1-dev-20261201-0900.matrix.json', deploySupported: false } };
  writeFileSync(path.join(root, 'projects/wft/state/tasks.json'), JSON.stringify(s));
  const m = buildMatrix({ root, key: 'wft', task: 'WFT-1', env: 'dev', runIds: ['20261201-090000-aaaa'] });
  write(root, s.tasks['WFT-1'].lastRun.matrixFile, m);
  write(root, s.tasks['WFT-1'].lastRun.resultFile, `Kết quả: ${m.result}\n`);
  write(root, 'projects/wft/state/outbox/20261201-091000-daily.md', 'email');
  write(root, 'projects/wft/state/outbox/20261201-091000-daily.md.sent.json', { at: '2026-12-01T09:10:00Z' });
  return m;
}
const noDeploy = async () => ({ supported: false, version: null });

describe('pendingReview do script tính (E2) + approve-check (CLAUDE.md 2.2, C4, B7)', () => {
  test('WF-AP1 pending tự tính dấu vân tay; báo cáo bị sửa sau khi chạy → từ chối', () => {
    const root = newRoot('ap1');
    const m = resultFixture(root);
    const r = cli(root, ['pending', 'WFT-1', '--kind', 'dev_result', '--email', 'projects/wft/state/outbox/20261201-091000-daily.md', '--tracker-status', 'In Review Dev']);
    assert.equal(r.code, 0, JSON.stringify(r.out));
    const pr = st(root).tasks['WFT-1'].pendingReview;
    assert.equal(pr.testCaseFp, fingerprintFile(path.join(root, 'projects/wft/test-cases/WFT-1.md')));
    assert.equal(pr.result, m.result);
    assert.equal(pr.sentAt, '2026-12-01T09:10:00Z');
    assert.equal(pr.reviewCode, 'WFT-1-dev-20261201-0900');
    const s = st(root);
    s.tasks['WFT-1'].lastRun.resultFp = pr.resultFp;
    writeFileSync(path.join(root, 'projects/wft/state/tasks.json'), JSON.stringify(s));
    write(root, s.tasks['WFT-1'].lastRun.resultFile, 'Kết quả: PASS (sửa tay)\n');
    assert.equal(cli(root, ['pending', 'WFT-1', '--kind', 'dev_result', '--email', 'projects/wft/state/outbox/20261201-091000-daily.md', '--tracker-status', 'In Review Dev']).code, 5);
  });

  const ready = (n) => {
    const root = newRoot(n);
    resultFixture(root);
    assert.equal(cli(root, ['pending', 'WFT-1', '--kind', 'dev_result', '--email', 'projects/wft/state/outbox/20261201-091000-daily.md', '--tracker-status', 'In Review Dev']).code, 0);
    return root;
  };
  const check = (root, extra = []) => approveMain(['wft', 'WFT-1', '--tracker', 'projects/wft/state/snapshots/WFT-1.tracker.json', ...extra], { root, getDeploy: noDeploy });

  test('WF-AP2 khớp email → ok + dấu duyệt; qa-tracker --verify đúng mã → ok, sai mã → từ chối', async () => {
    const root = ready('ap2');
    const r = await check(root);
    assert.equal(r.code, 0, JSON.stringify(r.out));
    assert.ok(r.out.notes.some((n) => /chưa kiểm tra được phiên bản deploy/i.test(n)));
    assert.equal((await approveMain(['wft', 'WFT-1', '--verify', 'WFT-1-dev-20261201-0900'], { root })).code, 0);
    assert.equal((await approveMain(['wft', 'WFT-1', '--verify', 'WFT-1-dev-khac'], { root })).code, 4);
  });

  test('WF-AP3 không có dấu duyệt / dấu duyệt hết hạn / việc chờ duyệt đổi → qa-tracker từ chối (B7)', async () => {
    const root = ready('ap3');
    assert.equal((await approveMain(['wft', 'WFT-1', '--verify', 'WFT-1-dev-20261201-0900'], { root })).code, 4, 'chưa chạy approve-check');
    await check(root);
    const later = new Date(Date.now() + 3 * H).toISOString();
    assert.equal((await approveMain(['wft', 'WFT-1', '--verify', 'WFT-1-dev-20261201-0900', '--now', later], { root })).code, 4, 'quá 2 giờ');
    cli(root, ['pending', 'WFT-1', '--kind', 'dev_result', '--email', 'projects/wft/state/outbox/20261201-091000-daily.md', '--tracker-status', 'In Review Dev']);
    assert.equal((await approveMain(['wft', 'WFT-1', '--verify', 'WFT-1-dev-20261201-0900'], { root })).code, 4, 'gửi duyệt lại → dấu cũ hết giá trị');
  });

  test('WF-AP4 tracker đổi / requirement đổi / test case đổi / kết quả quá 24 giờ / deploy không đọc được → có điểm khác, không ghi dấu duyệt', async () => {
    const root = ready('ap4');
    write(root, 'projects/wft/state/snapshots/WFT-1.tracker.json', RAW('In Progress', 'Mô tả MỚI'));
    write(root, 'projects/wft/test-cases/WFT-1.md', TC(2));
    const later = new Date(Date.now() + 24 * H + 60 * 1000).toISOString();
    const r = await approveMain(['wft', 'WFT-1', '--tracker', 'projects/wft/state/snapshots/WFT-1.tracker.json', '--now', later], { root, getDeploy: async () => ({ supported: true, version: null, error: 'timeout' }) });
    assert.equal(r.code, 4);
    const codes = r.out.differences.map((d) => d.code);
    for (const c of ['tracker_status', 'requirement_changed', 'testcase_changed', 'result_expired', 'deploy_unknown']) assert.ok(codes.includes(c), `thiếu ${c}: ${codes}`);
    assert.equal(st(root).tasks['WFT-1'].approval, null);
    assert.ok(existsSync(path.join(root, 'projects/wft/state/snapshots/WFT-1.requirement.md.new')));
  });

  test('WF-AP5 lần duyệt trước đã đổi trạng thái tracker nhưng chưa kịp ghi state → KHÔNG coi là "tracker đổi", chỉ làm phần còn thiếu (C4)', async () => {
    const root = ready('ap5');
    cli(root, ['tracker-write', 'WFT-1', '--code', 'WFT-1-dev-20261201-0900', '--op', 'status', '--value', 'Ready for PRD']);
    write(root, 'projects/wft/state/snapshots/WFT-1.tracker.json', RAW('Ready for PRD'));
    const r = await check(root);
    assert.equal(r.code, 0, JSON.stringify(r.out));
    assert.equal(r.out.partialWrites.length, 1);
    assert.ok(r.out.notes.some((n) => /ghi dở/.test(n)));
  });

  test('WF-AP6 lượt tự động (QA_AUTO_RUN=1) không chạy được approve-check', () => {
    const root = ready('ap6');
    const r = spawnSync(process.execPath, ['scripts/approve-check.mjs', 'wft', 'WFT-1'], { cwd: root, encoding: 'utf8', env: { ...process.env, QA_AUTO_RUN: '1' } });
    assert.equal(r.status, 4);
  });

  test('WF-AP7 tracker về In Progress khi đang chờ duyệt DEV → cancel-pending: hủy việc chờ + kết quả cũ, giữ lịch sử, về script_done (C5)', () => {
    const root = ready('ap7');
    const r = cli(root, ['cancel-pending', 'WFT-1', '--reason', 'tracker về In Progress']);
    assert.equal(r.code, 0);
    const t = st(root).tasks['WFT-1'];
    assert.equal(t.status, 'script_done');
    assert.equal(t.pendingReview, null);
    assert.equal(t.lastRun, null);
    const h = t.history.find((x) => x.event === 'pendingCancelled');
    assert.equal(h.lastRunId, '20261201-0900');
    assert.equal(cli(root, ['cancel-pending', 'WFT-1', '--reason', 'x', '--to', 'done']).code, 2);
  });

  test('WF-AP8 compare(): deploy đổi trong lúc chạy / không xác định lúc chạy → khác', () => {
    const root = ready('ap8');
    const f = path.join(root, 'projects/wft/state/runs/20261201-090000-aaaa.json');
    const run = JSON.parse(readFileSync(f, 'utf8'));
    run.deploy = { supported: true, status: 'unknown' };
    writeFileSync(f, JSON.stringify(run));
    const t = st(root).tasks['WFT-1'];
    const r = compare({ root, key: 'wft', task: 'WFT-1', t, raw: RAW(), deploy: { supported: true, version: 'v1' }, now: Date.now() });
    assert.ok(r.diffs.some((d) => d.code === 'deploy_unknown_during_run'));
  });
});

describe('Đối soát email (outbox-status.mjs, E1)', () => {
  test('WF-OB1 email chưa có dấu đã gửi → unsent; state trỏ tới email chưa gửi → problems', () => {
    const root = newRoot('ob1', { 'WFT-1': { status: 'tc_review', pendingReview: { emailFile: 'projects/wft/state/outbox/a.md' } } });
    write(root, 'projects/wft/state/outbox/a.md', 'x');
    write(root, 'projects/wft/state/outbox/b.md', 'x');
    write(root, 'projects/wft/state/outbox/b.md.sent.json', {});
    const r = outboxStatus(root, 'wft');
    assert.deepEqual(r.unsent, ['projects/wft/state/outbox/a.md']);
    assert.equal(r.sent, 1);
    assert.equal(r.problems.length, 1);
    assert.equal(r.problems[0].task, 'WFT-1');
  });
});

describe('Không ổn định theo phiên bản sau khi QA xác nhận đã sửa (C1)', () => {
  const t = (status, specFp, depsFp, group) => ({ runId: group, env: 'dev', runGroup: group, tests: [{ title: 'WFT-1-TC01 - a', file: 'projects/wft/tests/WFT-1/a.spec.ts', status, outcome: status === 'passed' ? 'expected' : 'unexpected', specFp, depsFp, tags: [] }] });
  const runs = [t('passed', 's1', 'd1', 'g1'), t('failed', 's1', 'd1', 'g1'), t('passed', 's1', 'd2', 'g2'), t('passed', 's1', 'd2', 'g3')];
  test('WF-FL1 chưa xác nhận → flaky vĩnh viễn theo lịch sử; xác nhận ở phiên bản mới → bằng chứng cũ chỉ còn trong lịch sử', () => {
    assert.equal(stability(runs)[0].flaky, true);
    const fixed = stability(runs, { fixes: [{ test: 'WFT-1-TC01', specFp: 's1', depsFp: 'd2', at: 'x' }] })[0];
    assert.equal(fixed.flaky, false);
    assert.ok(fixed.historicalEvidence.length > 0, 'giữ lịch sử');
  });
  test('WF-FL2 xác nhận "đã sửa" mà file test + phụ thuộc không đổi → bằng chứng vẫn tính', () => {
    assert.equal(stability(runs, { fixes: [{ test: 'WFT-1-TC01', specFp: 's1', depsFp: 'd1', at: 'x' }] })[0].flaky, true);
  });
  test('WF-FL3 qa-state flaky-fixed ghi phiên bản HIỆN TẠI (file test + Page Object); không đổi gì → lần 2 bị từ chối', () => {
    const root = newRoot('fl3');
    write(root, 'projects/wft/pages/P.ts', 'export const x = 1;\n');
    write(root, 'projects/wft/tests/WFT-1/a.spec.ts', "import { x } from '../../pages/P';\n");
    write(root, 'projects/wft/state/runs/r1.json', t('passed', 's', 'd', 'r1'));
    const a = cli(root, ['flaky-fixed', 'WFT-1-TC01', '--note', 'sửa chờ']);
    assert.equal(a.code, 0, JSON.stringify(a.out));
    assert.ok(a.out.flakyFix.depsFp);
    assert.equal(cli(root, ['flaky-fixed', 'WFT-1-TC01']).code, 5);
    write(root, 'projects/wft/pages/P.ts', 'export const x = 2;\n');
    const b = cli(root, ['flaky-fixed', 'WFT-1-TC01']);
    assert.equal(b.code, 0);
    assert.notEqual(b.out.flakyFix.depsFp, a.out.flakyFix.depsFp, 'đổi Page Object → phiên bản mới');
  });
  test('WF-FL4 Regression chỉ đếm lần chạy DEV (lần chạy PRD không đủ điều kiện)', () => {
    const root = newRoot('fl4');
    ['p1', 'p2', 'p3'].forEach((g) => write(root, `projects/wft/state/runs/${g}.json`, { ...t('passed', 's', 'd', g), env: 'prd' }));
    const r = spawnSync(process.execPath, ['scripts/test-history.mjs', 'wft', '--json'], { cwd: root, encoding: 'utf8' });
    assert.equal(JSON.parse(r.stdout)[0].regressionReady, 'chưa');
    ['d1', 'd2', 'd3'].forEach((g) => write(root, `projects/wft/state/runs/${g}.json`, t('passed', 's', 'd', g)));
    const r2 = spawnSync(process.execPath, ['scripts/test-history.mjs', 'wft', '--json'], { cwd: root, encoding: 'utf8' });
    assert.equal(JSON.parse(r2.stdout)[0].regressionReady, 'ĐỦ');
  });
});

describe('Ngưỡng an toàn cập nhật spec (spec-guard.mjs, C8)', () => {
  const prev = { files: Object.fromEntries([...Array(30)].map((_, i) => [`sections/s${i}.md`, {}]).concat([['INDEX.md', {}]])) };
  const read = (n) => [...Array(n)].map((_, i) => `sections/s${i}.md`).concat('INDEX.md');
  test('WF-SP1 đọc thiếu nhiều mục (30 → 20) → KHÔNG cho ghi; QA xác nhận --accept-removal → cho ghi', () => {
    const g = removalGuard(prev, read(20));
    assert.equal(g.ok, false);
    assert.equal(g.removedSections.length, 10);
    assert.equal(removalGuard(prev, read(20), { acceptRemoval: true }).ok, true);
  });
  test('WF-SP2 bỏ ít mục trong ngưỡng (30 → 27, ngưỡng 3) / lần đầu lấy spec / đọc đủ → cho ghi', () => {
    assert.equal(removalGuard(prev, read(27)).ok, true);
    assert.equal(removalGuard(prev, read(26)).ok, false);
    assert.equal(removalGuard({}, read(1)).ok, true);
    assert.equal(removalGuard(prev, read(30).concat('sections/new.md')).ok, true);
  });
  test('WF-SP3 spec nhỏ (5 mục) → ngưỡng tối thiểu 2 mục', () => {
    const small = { files: Object.fromEntries([...Array(5)].map((_, i) => [`sections/s${i}.md`, {}])) };
    assert.equal(removalGuard(small, read(3)).ok, true);
    assert.equal(removalGuard(small, read(2)).ok, false);
  });
});

describe('check-projects --repair khi phiên khác đang ghi state (D2)', () => {
  test('WF-RP1 tasks.json hỏng nhưng vừa được ghi < 60 giây → KHÔNG khôi phục; cũ hơn → khôi phục từ .bak, giữ bản hỏng', () => {
    const root = newRoot('rp1', { 'WFT-1': { status: 'tc_review' } });
    const f = path.join(root, 'projects/wft/state/tasks.json');
    writeFileSync(`${f}.bak`, readFileSync(f));
    writeFileSync(f, '{ "tasks": { "WFT-1": ');
    const run = () => spawnSync(process.execPath, ['scripts/check-projects.mjs', 'wft', '--repair'], { cwd: root, encoding: 'utf8' });
    const r1 = run();
    assert.match(r1.stdout + r1.stderr, /vừa được ghi < 60 giây/);
    assert.equal(readFileSync(f, 'utf8'), '{ "tasks": { "WFT-1": ');
    const old = (Date.now() - 5 * 60 * 1000) / 1000;
    utimesSync(f, old, old);
    run();
    assert.equal(JSON.parse(readFileSync(f, 'utf8')).tasks['WFT-1'].status, 'tc_review');
  });
});
