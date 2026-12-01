// Ghi state của task (projects/<key>/state/tasks.json) một cách AN TOÀN — thay cho việc AI tự sửa các trường then chốt.
//
//   node scripts/qa-state.mjs <key> show <TASK>
//   node scripts/qa-state.mjs <key> begin <TASK> <step> --by auto|session      bắt đầu 1 bước (kiểm tra + ghi inFlight nguyên tử)
//   node scripts/qa-state.mjs <key> touch <TASK>                                báo "còn đang làm" (bước dài)
//   node scripts/qa-state.mjs <key> end <TASK> [--status <status>] [--note …]   bước xong (đổi status nếu có — kiểm tra hợp lệ)
//   node scripts/qa-state.mjs <key> fail <TASK> --error "<ngắn>" [--env-error]  bước lỗi (3 lần → blocked, giữ đúng bước gốc)
//   node scripts/qa-state.mjs <key> set-status <TASK> <status> --reason "…"     đổi status ngoài 1 bước (QA quyết / tracker đổi)
//   node scripts/qa-state.mjs <key> pending <TASK> --kind testcase|dev_result|prd_result --email <outbox file> --tracker-status "<tên>"
//                                                                                lưu pendingReview — dấu vân tay do script TỰ TÍNH
//   node scripts/qa-state.mjs <key> cancel-pending <TASK> --reason "…" [--to script_done|tc_revise]
//                                                                                hủy việc chờ duyệt + kết quả cũ (giữ lịch sử)
//   node scripts/qa-state.mjs <key> hold <TASK> --reason "…"  |  resume <TASK> --via "<lệnh>"     QA tạm dừng / tiếp tục
//   node scripts/qa-state.mjs <key> tracker-write <TASK> --code <Mã duyệt> --op comment|status [--value …]
//   node scripts/qa-state.mjs <key> flaky-fixed <test> --note "…"               QA xác nhận đã sửa nguyên nhân không ổn định
//
// Mọi lệnh ghi: giữ khóa logs/run-state-<key>.lock, kiểm tra số phiên bản `rev` (--expect-rev N nếu muốn chặn ghi chồng),
// ghi file tạm rồi đổi tên (không bao giờ để file ghi dở). In 1 dòng JSON { ok, rev, … }.
// Mã thoát: 0 ok · 1 lỗi đọc/ghi · 2 sai cách dùng · 5 không hợp lệ (chuyển trạng thái sai, thiếu dữ liệu, đang blocked)
//           · 6 task đang được phiên / lượt khác làm · 7 state đã đổi (rev khác --expect-rev).
import { copyFileSync, existsSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { pathToFileURL } from 'node:url';
import { fingerprintFile, KEY_RE, repo } from './lib.mjs';
import { acquireRunLock } from './run-lock.mjs';
import { loadRuns, testKey } from './history-lib.mjs';
import { testVersion } from './test-version.mjs';

export const STATUSES = [
  'tc_review', 'tc_revise', 'tc_approved', 'script_done', 'dev_result_review',
  'waiting_fix', 'waiting_prd', 'prd_result_review', 'done', 'cancelled',
];
// Chuyển trạng thái hợp lệ (CLAUDE.md 2 + qa-daily Bước 3). Giữ nguyên status luôn hợp lệ (chạy lại cùng bước).
const NEXT = {
  '': ['tc_review', 'tc_revise'],
  tc_review: ['tc_approved', 'tc_revise'],
  tc_revise: ['tc_review'],
  tc_approved: ['script_done', 'tc_revise', 'tc_review'],
  script_done: ['dev_result_review', 'tc_revise', 'tc_review'],
  dev_result_review: ['waiting_prd', 'waiting_fix', 'script_done', 'tc_revise', 'tc_review'],
  waiting_fix: ['dev_result_review', 'prd_result_review', 'script_done', 'tc_revise', 'tc_review'],
  waiting_prd: ['prd_result_review', 'tc_revise', 'tc_review'],
  prd_result_review: ['done', 'waiting_fix', 'waiting_prd', 'tc_revise', 'tc_review'],
  done: [],
  cancelled: [],
};
const SMOKE_NEXT = { tc_approved: ['done'], script_done: ['done'], done: ['tc_revise', 'tc_review'] };
export const STALE_MS = 2 * 3600 * 1000; // inFlight không báo "còn đang làm" quá 2 giờ → coi là bỏ dở (CLAUDE.md 13)

export function canTransition(from, to, { smoke = false } = {}) {
  if (!STATUSES.includes(to)) return false;
  if (from === to) return true;
  if (to === 'cancelled') return from !== 'done' && from !== 'cancelled';
  return (NEXT[from ?? ''] ?? []).includes(to) || (smoke && (SMOKE_NEXT[from] ?? []).includes(to));
}

export class StateError extends Error {
  constructor(message, code = 5) {
    super(message);
    this.code = code;
  }
}

const statePaths = (root, key) => {
  const p = path.join(root, 'projects', key);
  return { p, file: path.join(p, 'state', 'tasks.json') };
};

export function readState(root, key) {
  const { file } = statePaths(root, key);
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch (e) {
    throw new StateError(`Không đọc được ${path.relative(root, file)}: ${e.message} — chạy "node scripts/check-projects.mjs ${key} --repair".`, 1);
  }
}

function writeAtomic(file, data) {
  const tmp = `${file}.tmp-${process.pid}`;
  writeFileSync(tmp, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  for (let i = 0; ; i += 1) {
    try {
      renameSync(tmp, file);
      return;
    } catch (e) {
      if (i >= 20) {
        rmSync(tmp, { force: true });
        throw e;
      }
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 100); // Windows: file đang được đọc → thử lại
    }
  }
}

/** Khóa + đọc + sửa + ghi nguyên tử. mutate(state, ctx) trả về dữ liệu đưa vào kết quả. */
export async function updateState(root, key, mutate, { expectRev = null, now = new Date() } = {}) {
  const lock = await acquireRunLock({ root, key: `state-${key}`, label: 'qa-state', waitMs: 15000, pollMs: 100 });
  if (!lock.ok) throw new StateError(lock.message, 6);
  try {
    const { file } = statePaths(root, key);
    const state = readState(root, key);
    const rev = Number.isInteger(state.rev) ? state.rev : 0;
    if (expectRev != null && expectRev !== rev) throw new StateError(`State đã đổi (rev ${rev}, bạn đọc rev ${expectRev}) — đọc lại rồi làm lại.`, 7);
    state.tasks ??= {};
    const out = mutate(state, { now, iso: now.toISOString() }) ?? {};
    state.rev = rev + 1;
    writeAtomic(file, state);
    return { ok: true, rev: state.rev, ...out };
  } finally {
    lock.release();
  }
}

const hist = (t, iso, entry) => {
  t.history ??= [];
  t.history.push({ at: iso, ...entry });
};
const taskOf = (state, id) => {
  const t = state.tasks[id];
  if (!t) throw new StateError(`Không có task ${id} trong state.`);
  return t;
};
const fresh = (inFlight, now) => inFlight && now - Date.parse(inFlight.heartbeatAt ?? inFlight.startedAt) < STALE_MS;

function applyStatus(root, key, id, t, to, iso, info) {
  const smoke = /-SMOKE$/.test(id);
  const from = t.status ?? '';
  if (!canTransition(from, to, { smoke })) throw new StateError(`Không được chuyển ${id} từ "${from || '(chưa có)'}" sang "${to}".`);
  if (from === to) return;
  // C6: sửa bộ SMOKE đã duyệt → giữ bản đã duyệt để các task vẫn dùng trong lúc bản mới chờ duyệt.
  if (smoke && from === 'done') {
    const { p } = statePaths(root, key);
    const src = path.join(p, 'test-cases', `${id}.md`);
    if (!existsSync(src)) throw new StateError(`Không thấy ${path.relative(root, src)} để giữ bản SMOKE đã duyệt.`);
    copyFileSync(src, path.join(p, 'test-cases', `${id}.approved.md`));
    t.approvedVersion = testCaseVersionOf(src) ?? t.testCaseVersion ?? 1;
  }
  if (smoke && to === 'done') {
    rmSync(path.join(statePaths(root, key).p, 'test-cases', `${id}.approved.md`), { force: true });
    t.approvedVersion = null;
  }
  // C7: rời waiting_fix → cờ fixEnv hết ý nghĩa.
  if (from === 'waiting_fix') delete t.fixEnv;
  t.status = to;
  hist(t, iso, { event: 'status', from: from || null, to, ...info });
}

function testCaseVersionOf(file) {
  const m = readFileSync(file, 'utf8').match(/Phiên bản:\s*v(\d+)/);
  return m ? Number(m[1]) : null;
}

/** pendingReview do script tính (E2) — không lấy dấu vân tay AI tự ghi. */
export function buildPending(root, key, id, t, { kind, email, trackerStatus }, iso) {
  const { p } = statePaths(root, key);
  if (!['testcase', 'dev_result', 'prd_result'].includes(kind)) throw new StateError(`--kind không hợp lệ: ${kind}`, 2);
  const emailAbs = path.resolve(root, email);
  if (!existsSync(emailAbs)) throw new StateError(`Không thấy email ${email}.`);
  if (!trackerStatus && !/-SMOKE$/.test(id)) throw new StateError('Thiếu --tracker-status (trạng thái tracker lúc gửi).', 2);
  const tcFile = path.join(p, 'test-cases', `${id}.md`);
  if (!existsSync(tcFile)) throw new StateError(`Không thấy test case ${path.relative(root, tcFile)}.`);
  const snap = path.join(p, 'state', 'snapshots', `${id}.requirement.md`);
  const requirementFp = existsSync(snap) ? fingerprintFile(snap) : null;
  if (!/-SMOKE$/.test(id)) {
    if (!requirementFp) throw new StateError(`Thiếu bản chụp requirement ${path.relative(root, snap)}.`);
    if (t.requirementFp && t.requirementFp !== requirementFp) throw new StateError(`Bản chụp requirement (${requirementFp}) khác requirementFp trong state (${t.requirementFp}) — requirement đổi chưa xử lý.`);
  }
  const marker = `${emailAbs}.sent.json`;
  const sentAt = existsSync(marker) ? JSON.parse(readFileSync(marker, 'utf8')).at ?? null : null;
  const pr = {
    kind,
    sentAt,
    createdAt: iso,
    emailFile: path.relative(root, emailAbs).split(path.sep).join('/'),
    trackerStatus: trackerStatus ?? null,
    requirementFp,
    testCaseFp: fingerprintFile(tcFile),
    testCaseVersion: testCaseVersionOf(tcFile),
    runId: null,
    resultFp: null,
    proposal: null,
    deployVersion: null,
    deploySupported: null,
    reviewCode: `${id}-tc-v${testCaseVersionOf(tcFile) ?? '?'}`,
    remindedAt: null,
  };
  if (kind !== 'testcase') {
    const env = kind === 'dev_result' ? 'dev' : 'prd';
    const lr = t.lastRun;
    if (!lr || lr.env !== env) throw new StateError(`Chưa có lastRun ${env.toUpperCase()} cho ${id}.`);
    const resAbs = lr.resultFile && path.resolve(root, lr.resultFile);
    if (!resAbs || !existsSync(resAbs)) throw new StateError('lastRun.resultFile không tồn tại.');
    const resultFp = fingerprintFile(resAbs);
    if (lr.resultFp && lr.resultFp !== resultFp) throw new StateError('Báo cáo kết quả đã bị sửa sau khi chạy (resultFp khác lastRun.resultFp).');
    const mAbs = lr.matrixFile && path.resolve(root, lr.matrixFile);
    if (!mAbs || !existsSync(mAbs)) throw new StateError('lastRun.matrixFile không tồn tại — kết quả phải do case-matrix.mjs tính.');
    const matrix = JSON.parse(readFileSync(mAbs, 'utf8'));
    if (t.proposal?.result && t.proposal.result !== matrix.result) throw new StateError(`Đề xuất (${t.proposal.result}) khác kết quả case-matrix (${matrix.result}).`);
    Object.assign(pr, {
      runId: lr.runId,
      runIds: lr.runIds ?? [lr.runId],
      resultFp,
      result: matrix.result,
      proposal: { ...(t.proposal ?? {}), result: matrix.result, ...(matrix.proposal ?? {}) },
      deployVersion: lr.deployVersion ?? null,
      deploySupported: lr.deploySupported ?? null,
      deployStatus: lr.deployStatus ?? null,
      reviewCode: t.proposal?.reviewCode ?? `${id}-${env}-${lr.runId}`,
    });
  }
  return pr;
}

/** QA xác nhận đã sửa nguyên nhân không ổn định (C1): ghi phiên bản file test + phụ thuộc HIỆN TẠI của test. */
export function flakyFix(root, key, test, note, iso) {
  const { p } = statePaths(root, key);
  const runs = loadRuns(path.join(p, 'state', 'runs'));
  const seen = runs.flatMap((r) => r.tests ?? []).filter((t) => testKey(t) === test).at(-1);
  if (!seen) throw new StateError(`Không thấy test "${test}" trong lịch sử chạy của ${key}.`);
  const abs = path.resolve(root, seen.file);
  if (!abs.startsWith(path.join(p, 'tests') + path.sep) || !existsSync(abs)) throw new StateError(`Không thấy file test ${seen.file}.`);
  return { test, file: seen.file, at: iso, by: 'QA', note: note ?? '', ...testVersion(abs, root) };
}

export async function run(argv, { root = repo, now = new Date() } = {}) {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      by: { type: 'string' }, status: { type: 'string' }, note: { type: 'string' }, error: { type: 'string' }, 'env-error': { type: 'boolean' },
      reason: { type: 'string' }, kind: { type: 'string' }, email: { type: 'string' }, 'tracker-status': { type: 'string' }, to: { type: 'string' },
      via: { type: 'string' }, code: { type: 'string' }, op: { type: 'string' }, value: { type: 'string' }, 'expect-rev': { type: 'string' },
    },
  });
  const [key, cmd, a1, a2] = positionals;
  if (!key || !KEY_RE.test(key) || !existsSync(path.join(root, 'projects', key, 'project.json')) || !cmd) throw new StateError('Cách dùng: xem đầu file scripts/qa-state.mjs', 2);
  const prefix = JSON.parse(readFileSync(path.join(root, 'projects', key, 'project.json'), 'utf8')).tracker?.issuePrefix;
  const id = a1;
  if (cmd !== 'flaky-fixed' && !(id && new RegExp(`^${prefix}-(\\d+|SMOKE)$`).test(id))) throw new StateError(`Mã task không hợp lệ cho project ${key}: ${id ?? '(trống)'}`, 2);
  // Lệnh chỉ QA được làm (trong phiên chat) — lượt tự động (run-daily.ps1 đặt QA_AUTO_RUN=1) bị từ chối.
  if (process.env.QA_AUTO_RUN === '1' && (['hold', 'resume', 'flaky-fixed'].includes(cmd) || (cmd === 'begin' && values.by === 'session'))) {
    throw new StateError(`"${cmd}${cmd === 'begin' ? ' --by session' : ''}" chỉ dùng trong phiên chat của QA, không dùng ở lượt tự động.`);
  }
  const opt = { expectRev: values['expect-rev'] != null ? Number(values['expect-rev']) : null, now };
  const nowMs = now.getTime();

  if (cmd === 'show') {
    const s = readState(root, key);
    return { ok: true, rev: s.rev ?? 0, task: s.tasks?.[id] ?? null };
  }
  const ops = {
    begin: (s, { iso }) => {
      const by = values.by;
      if (!['auto', 'session'].includes(by)) throw new StateError('--by phải là auto hoặc session', 2);
      const step = a2;
      if (!step) throw new StateError('Thiếu <step>', 2);
      s.tasks[id] ??= {};
      const t = s.tasks[id];
      // QA chốt 2026-12-01: chỉ gỡ tạm dừng khi QA nói "tiếp tục <TASK>" (resume) — /qa-approve, /qa-revise, /qa-manual không tự gỡ.
      if (t.qaHold) throw new StateError(`${id} đang tạm dừng theo QA (từ ${t.qaHold.at}) — không xử lý. Muốn làm tiếp: QA nói "tiếp tục ${id}".`);
      if (t.inFlight && t.inFlight.by !== by && fresh(t.inFlight, nowMs) && !t.blocked) {
        throw new StateError(`${id} đang được ${t.inFlight.by === 'session' ? 'phiên chat của QA' : 'lượt tự động'} làm (bước ${t.inFlight.step}, từ ${t.inFlight.startedAt}).`, 6);
      }
      const prev = t.inFlight ?? null;
      let resumeStep = prev?.step ?? null;
      if (t.blocked) {
        if (by === 'auto') throw new StateError(`${id} đang blocked (bước ${t.blocked.step}) — chờ QA /qa-approve ${id}.`);
        resumeStep = t.blocked.step; // C3: bước gốc bị chặn, không bị ghi đè
        hist(t, iso, { event: 'unblock', by: 'QA', step: t.blocked.step });
        t.blocked = null;
        t.attempts = 0;
      }
      if (by === 'auto') {
        if ((t.attempts ?? 0) >= 3) {
          t.blocked = { step: prev?.step ?? step, at: iso, error: t.lastError ?? 'lỗi lặp lại / bị ngắt 3 lần' };
          t.inFlight = null; // bước gốc nằm ở blocked.step — không ai còn đang làm
          return { blocked: t.blocked, abort: true };
        }
        t.attempts = (t.attempts ?? 0) + 1;
      }
      t.inFlight = { step, startedAt: iso, heartbeatAt: iso, by, ...(prev ? { resumedFrom: prev } : {}) };
      return { resumeStep, attempts: t.attempts ?? 0, inFlight: t.inFlight };
    },
    touch: (s, { iso }) => {
      const t = taskOf(s, id);
      if (!t.inFlight) throw new StateError(`${id} không có bước đang làm.`);
      t.inFlight.heartbeatAt = iso;
    },
    end: (s, { iso }) => {
      const t = taskOf(s, id);
      if (values.status) applyStatus(root, key, id, t, values.status, iso, { step: t.inFlight?.step ?? null, note: values.note });
      else if (t.inFlight) hist(t, iso, { event: 'stepDone', step: t.inFlight.step, note: values.note });
      Object.assign(t, { inFlight: null, attempts: 0, lastError: null, blocked: null, updatedAt: iso });
      return { status: t.status };
    },
    fail: (s, { iso }) => {
      const t = taskOf(s, id);
      const error = String(values.error ?? 'lỗi').slice(0, 300);
      t.lastError = error;
      if (values['env-error'] && t.attempts > 0) t.attempts -= 1; // lỗi môi trường không tính lượt thử
      hist(t, iso, { event: 'stepFailed', step: t.inFlight?.step ?? null, error, envError: !!values['env-error'] });
      if (!values['env-error'] && (t.attempts ?? 0) >= 3) {
        t.blocked = { step: t.inFlight?.step ?? null, at: iso, error };
        t.inFlight = null; // bước gốc nằm ở blocked.step (C3)
      }
      return { attempts: t.attempts ?? 0, blocked: t.blocked ?? null };
    },
    'set-status': (s, { iso }) => {
      const t = taskOf(s, id);
      if (!values.reason) throw new StateError('Thiếu --reason', 2);
      applyStatus(root, key, id, t, a2, iso, { reason: values.reason });
      t.updatedAt = iso;
      return { status: t.status };
    },
    pending: (s, { iso }) => {
      const t = taskOf(s, id);
      t.pendingReview = buildPending(root, key, id, t, { kind: values.kind, email: values.email, trackerStatus: values['tracker-status'] }, iso);
      t.approval = null;
      return { pendingReview: t.pendingReview };
    },
    'cancel-pending': (s, { iso }) => {
      const t = taskOf(s, id);
      if (!values.reason) throw new StateError('Thiếu --reason', 2);
      const to = values.to ?? 'script_done';
      if (!['script_done', 'tc_revise', 'waiting_prd'].includes(to)) throw new StateError('--to chỉ nhận script_done (chạy lại DEV với test case cũ), waiting_prd (chạy lại PRD) hoặc tc_revise (requirement đổi)', 2);
      hist(t, iso, { event: 'pendingCancelled', reason: values.reason, pendingReview: t.pendingReview ?? null, lastRunId: t.lastRun?.runId ?? null, proposal: t.proposal ?? null });
      t.pendingReview = null;
      t.approval = null;
      t.lastRun = null;
      t.proposal = null;
      applyStatus(root, key, id, t, to, iso, { reason: values.reason });
      t.updatedAt = iso;
      return { status: t.status };
    },
    hold: (s, { iso }) => {
      const t = taskOf(s, id);
      t.qaHold = { at: iso, reason: values.reason ?? 'QA yêu cầu tạm dừng trong phiên chat' };
      hist(t, iso, { event: 'qaHold', by: 'QA', note: t.qaHold.reason });
      return { qaHold: t.qaHold };
    },
    resume: (s, { iso }) => {
      const t = taskOf(s, id);
      if (!t.qaHold) return { resumed: false };
      t.qaHold = null;
      delete t.qaHold;
      hist(t, iso, { event: 'qaResume', by: 'QA', via: values.via ?? 'phiên chat' });
      return { resumed: true, status: t.status };
    },
    'tracker-write': (s, { iso }) => {
      const t = taskOf(s, id);
      if (!values.code || !['comment', 'status'].includes(values.op)) throw new StateError('Cần --code <Mã duyệt> và --op comment|status', 2);
      t.trackerWrites ??= [];
      t.trackerWrites.push({ at: iso, code: values.code, op: values.op, value: values.value ?? null });
      return { trackerWrites: t.trackerWrites.filter((w) => w.code === values.code) };
    },
    'flaky-fixed': (s, { iso }) => {
      if (!id) throw new StateError('Thiếu <test> (dạng "<file> › <tên test>" như trong test-history)', 2);
      const fix = flakyFix(root, key, id, values.note, iso);
      s.flakyFixes ??= [];
      const prev = s.flakyFixes.filter((f) => f.test === id).at(-1);
      if (prev && prev.specFp === fix.specFp && prev.depsFp === fix.depsFp) throw new StateError('File test và phụ thuộc chưa đổi kể từ lần xác nhận trước.');
      s.flakyFixes.push(fix);
      return { flakyFix: fix };
    },
  };
  if (!ops[cmd]) throw new StateError(`Lệnh không hợp lệ: ${cmd}`, 2);
  return updateState(root, key, ops[cmd], opt);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  try {
    const out = await run(process.argv.slice(2));
    console.log(JSON.stringify(out));
    process.exit(out.abort ? 5 : 0);
  } catch (e) {
    console.log(JSON.stringify({ ok: false, error: e.message }));
    process.exit(e instanceof StateError ? e.code : 1);
  }
}
