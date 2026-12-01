// Tính KẾT QUẢ TỪNG CASE và KẾT QUẢ TASK theo CLAUDE.md mục 8–9 — tất định, không do AI tự suy.
//
//   node scripts/case-matrix.mjs <project> <TASK> <dev|prd> [--runs <runId,runId,…>] [--classify <file.json>]
//                                [--no-regression-tests] [--now <ISO>] [--json]
//
// Đầu vào:
//   - Test case đã duyệt: projects/<p>/test-cases/<TASK>.md (Test Method, Priority, Chạy trên DEV/PRD, [CẦN XÁC NHẬN]).
//   - Kết quả chạy: projects/<p>/state/runs/<runId>.json của các nhóm trong lượt (feature, smoke, regression, rerun).
//   - Kết quả test tay: state/tasks.json → tasks[TASK].manualResults[env][TCxx] = { result, note, at, by, caseFp, deployVersion }.
//   - --classify <file>: AI phân loại NGUYÊN NHÂN cho test FAIL (chỉ áp dụng cho test thật sự FAIL):
//       { "<ID>": { "result": "FAIL" | "BLOCKED" | "NOT TESTED" | "NEED CLARIFICATION", "cause": "bug|script|env|data|unknown",
//                   "note": "...", "confirmedBy": "QA" } }
//     Không thể biến test FAIL / skip / thiếu thành PASS. Smoke/Regression: "FAIL" chỉ nhận khi confirmedBy = "QA".
//   - --no-regression-tests: khẳng định không có test Regression nào cho module của task (script tự kiểm lại trong tests/).
//
// Quy tắc chống PASS giả: case Automation không có test → NOT TESTED; test dùng test.fail() → NOT TESTED (lỗi script);
// test bị skip trên môi trường case áp dụng → NOT TESTED; fixme → NEED CLARIFICATION; Hybrid cần cả phần tay;
// kết quả tay hết hiệu lực khi quá 24 giờ / phiên bản deploy đổi / nội dung case đổi (QA chốt 2026-11-30);
// phiên bản deploy đổi hoặc không đọc được trong lúc chạy → BLOCKED; Smoke chưa duyệt → NOT TESTED.
//
// Mã thoát: 0 = tính được (kể cả kết quả không PASS) · 2 = sai cách dùng / thiếu file.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  compareRun,
  deployStatus,
  failed,
  ID_RE,
  isSetup,
  loadBaseline,
  loadKnownBugs,
  loadRuns,
  passed,
  stability,
} from './history-lib.mjs';
import { fingerprintText, KEY_RE } from './lib.mjs';

export const SEVERITY = ['PASS', 'PARTIAL PASS', 'NOT TESTED', 'NEED MANUAL TEST', 'NEED CLARIFICATION', 'BLOCKED', 'FAIL'];
const sev = (r) => SEVERITY.indexOf(r);
export const worst = (results) => results.reduce((a, b) => (sev(b) > sev(a) ? b : a), 'PASS');
const MANUAL_TTL_MS = 24 * 3600 * 1000;

/** Tách test case markdown thành từng case. */
export function parseTestCases(md, prefix) {
  const text = md.replace(/\r\n/g, '\n');
  const version = Number(text.match(/Phiên bản:\s*v(\d+)/)?.[1] ?? NaN);
  const headRe = new RegExp(`^###\\s+(${prefix}-(?:\\d+|SMOKE)-TC\\d+)(?![0-9])[^\\n]*$`, 'gm');
  const heads = [...text.matchAll(headRe)];
  const cases = [];
  heads.forEach((m, i) => {
    const start = m.index;
    const nextHead = i + 1 < heads.length ? heads[i + 1].index : text.length;
    // Case kết thúc ở heading cùng cấp hoặc cao hơn tiếp theo (### / ## / #).
    const rest = text.slice(start + m[0].length, nextHead);
    const stop = rest.search(/^#{1,3}\s/m);
    const body = stop >= 0 ? rest.slice(0, stop) : rest;
    const section = `${m[0]}${body}`.trim();
    const field = (re) => section.match(re)?.[1] ?? null;
    const runOn = (env) => {
      const v = field(new RegExp(`\\*\\*Chạy trên ${env}:\\*\\*\\s*([^\\s·(—-]+)`, 'i'));
      if (!v) return null;
      return /^có$/i.test(v) ? true : /^không$/i.test(v) ? false : null;
    };
    cases.push({
      id: m[1],
      short: m[1].match(/TC\d+$/)[0],
      title: m[0].replace(/^###\s+\S+\s*[—-]?\s*/, '').trim(),
      method: (field(/\*\*Test Method:\*\*\s*(Automation|Manual|Hybrid)/i) ?? '').replace(/^./, (c) => c.toUpperCase()) || null,
      priority: field(/\*\*Priority:\*\*\s*(P[0-3])/),
      dev: runOn('DEV'),
      prd: runOn('PRD'),
      needsClarification: /\[CẦN XÁC NHẬN\]/.test(section),
      fp: fingerprintText(section),
    });
  });
  return { version: Number.isNaN(version) ? null : version, cases };
}

/** Tình trạng phiên bản deploy của các lần chạy trong lượt. */
export function deployOf(runs) {
  const statuses = runs.map((r) => ({ runId: r.runId, status: deployStatus(r), before: r.deploy?.before ?? null }));
  const supported = statuses.filter((s) => s.status !== 'unsupported');
  const problems = [];
  for (const s of statuses) {
    if (s.status === 'changed') problems.push(`phiên bản deploy ĐỔI trong lúc chạy (${s.runId})`);
    if (s.status === 'unknown') problems.push(`không đọc được phiên bản deploy (${s.runId})`);
  }
  const versions = [...new Set(supported.map((s) => s.before).filter((v) => v != null))];
  if (versions.length > 1) problems.push(`các nhóm chạy trên phiên bản deploy khác nhau (${versions.join(', ')})`);
  const support = supported.length === 0 ? 'unsupported' : supported.length === statuses.length ? 'supported' : 'partial';
  return { support, current: versions.length === 1 ? versions[0] : null, problems, statuses };
}

/** Kết quả test tay còn hiệu lực không (QA chốt 2026-11-30). */
export function manualValidity(mr, c, deploy, now) {
  if (!mr) return { valid: false, reason: 'chưa có kết quả test tay' };
  const reasons = [];
  if (!['PASS', 'FAIL', 'BLOCKED'].includes(mr.result)) reasons.push(`kết quả "${mr.result}" không hợp lệ`);
  const at = Date.parse(mr.at ?? '');
  if (Number.isNaN(at)) reasons.push('không rõ thời điểm test tay');
  else if (now - at > MANUAL_TTL_MS) reasons.push('kết quả test tay đã quá 24 giờ');
  if (!mr.caseFp) reasons.push('kết quả test tay không gắn với nội dung case (bản ghi cũ)');
  else if (mr.caseFp !== c.fp) reasons.push('nội dung case đã đổi sau khi test tay');
  if (deploy.support !== 'unsupported') {
    if (deploy.current == null) reasons.push('không xác định được phiên bản deploy hiện tại');
    else if (mr.deployVersion !== deploy.current) reasons.push('phiên bản deploy đã đổi sau khi test tay');
  }
  return reasons.length ? { valid: false, reason: reasons.join('; ') } : { valid: true };
}

function setupFailure(run) {
  const s = (run.tests ?? []).find((t) => isSetup(t) && failed(t));
  return s ? `bước đăng nhập/setup lỗi: ${s.error ?? ''}`.trim() : null;
}

/** Kết quả phần TỰ ĐỘNG của 1 case từ các lần chạy. */
export function autoResult(id, entries, ctx) {
  if (!entries.length) return { result: 'NOT TESTED', reason: 'chưa có test tự động cho case này (thiếu script, sai ID hoặc thiếu tag)' };
  const distinct = new Set(entries.map((e) => `${e.t.file}::${e.t.title}`));
  if (distinct.size > 1) return { result: 'NOT TESTED', reason: `trùng ID ở ${distinct.size} test khác nhau — lỗi script` };
  const groups = new Map();
  for (const e of entries) {
    if (e.t.status === 'skipped') continue;
    const g = `${e.run.runGroup ?? e.run.runId}::${e.t.specFp}`;
    const c = groups.get(g) ?? { pass: 0, fail: 0 };
    if (passed(e.t) && e.t.expectedStatus !== 'failed') c.pass += 1;
    if (failed(e.t)) c.fail += 1;
    groups.set(g, c);
  }
  if ([...groups.values()].some((c) => c.pass && c.fail)) {
    return { result: 'NOT TESTED', reason: 'không ổn định — cùng lượt, cùng nội dung file test vừa PASS vừa FAIL' };
  }
  const hist = ctx.history.get(id);
  if (hist?.flaky) return { result: 'NOT TESTED', reason: `không ổn định (lịch sử): ${hist.evidence.join('; ')}` };
  const last = entries.at(-1);
  const { t, run } = last;
  const evidence = { runId: run.runId, test: t.title, error: t.error ?? null };
  const notes = (t.annotations ?? []).filter((a) => a.type === 'cleanup-failed').map((a) => a.description);
  if (t.expectedStatus === 'failed') {
    return { result: 'NOT TESTED', reason: 'test dùng test.fail() — lỗi script, không được tính PASS', evidence };
  }
  if (t.status === 'skipped') {
    const sf = setupFailure(run);
    if (sf) return { result: 'BLOCKED', reason: sf, evidence };
    const fixme = (t.annotations ?? []).find((a) => a.type === 'fixme');
    if (fixme) return { result: 'NEED CLARIFICATION', reason: `test.fixme: ${fixme.description ?? ''}`.trim(), evidence };
    const skip = (t.annotations ?? []).find((a) => a.type === 'skip');
    return { result: 'NOT TESTED', reason: `test bị skip trên môi trường case áp dụng: ${skip?.description ?? '(không ghi lý do)'}`, evidence };
  }
  if (passed(t)) return { result: 'PASS', reason: '', evidence, notes };
  const cls = ctx.classify[id];
  if (cls && cls.result !== 'PASS') {
    ctx.usedClassify.add(id);
    return { result: cls.result, reason: `${cls.cause ?? ''}${cls.note ? ` — ${cls.note}` : ''}`.trim(), evidence, notes };
  }
  return { result: 'NOT TESTED', reason: 'test FAIL chưa được phân loại nguyên nhân (bug / script / môi trường)', evidence, notes };
}

function combine(...parts) {
  const r = worst(parts.map((p) => p.result));
  return { result: r, reason: parts.filter((p) => p.result !== 'PASS' && p.reason).map((p) => p.reason).join(' | ') };
}

/** Đánh giá 1 bộ case (feature của task hoặc bộ SMOKE). */
export function evaluateCases(cases, env, ctx, manualFor) {
  return cases.map((c) => {
    const applies = env === 'dev' ? c.dev ?? true : c.prd;
    const base = { id: c.id, title: c.title, method: c.method, priority: c.priority, caseFp: c.fp };
    if (applies === false) return { ...base, result: 'NOT APPLICABLE', reason: `test case ghi "Chạy trên ${env.toUpperCase()}: Không"` };
    if (applies == null) return { ...base, result: 'NEED CLARIFICATION', reason: 'test case thiếu trường "Chạy trên PRD"' };
    if (!c.method) return { ...base, result: 'NEED CLARIFICATION', reason: 'test case thiếu / sai "Test Method"' };
    const parts = [];
    if (c.method === 'Automation' || c.method === 'Hybrid') {
      const a = autoResult(c.id, ctx.byId.get(c.id) ?? [], ctx);
      parts.push(a);
      base.evidence = a.evidence;
      if (a.notes?.length) base.notes = a.notes;
    }
    if (c.method === 'Manual' || c.method === 'Hybrid') {
      const mr = manualFor(c);
      const v = manualValidity(mr, c, ctx.deploy, ctx.now);
      parts.push(v.valid ? { result: mr.result, reason: mr.result === 'PASS' ? '' : `test tay: ${mr.note ?? mr.result}` } : { result: 'NEED MANUAL TEST', reason: v.reason });
    }
    if (c.needsClarification) parts.push({ result: 'NEED CLARIFICATION', reason: 'case còn [CẦN XÁC NHẬN]' });
    // Giữ các phần không phải tự động để tính lại khi lỗi Smoke được phân loại theo baseline.
    const out = { ...base, ...combine(...parts) };
    Object.defineProperty(out, 'otherParts', { value: parts.slice(c.method === 'Manual' ? 0 : 1), enumerable: false });
    return out;
  });
}

/** Lỗi Smoke / Regression theo baseline + bug đã biết (CLAUDE.md 12). */
function classifyShared(row, ctx, env) {
  if (row.class === 'PASS' || row.class === 'KNOWN_BUG_PASSED') return { result: 'PASS', reason: row.class === 'KNOWN_BUG_PASSED' ? `bug đã biết ${row.knownBug} nay PASS — QA xem để đóng` : '' };
  if (row.class === 'KNOWN_BUG') return { result: 'PASS', reason: `bug đã biết ${row.knownBug} (không chặn PASS)` };
  if (row.class === 'FLAKY') return { result: 'NOT TESTED', reason: 'không ổn định' };
  if (row.class === 'SKIPPED') return { result: row.skipKind === 'fixme' ? 'NEED CLARIFICATION' : 'NOT TESTED', reason: `test bị ${row.skipKind}` };
  const cls = ctx.classify[row.test];
  if (cls) {
    ctx.usedClassify.add(row.test);
    if (cls.result === 'FAIL' && cls.confirmedBy === 'QA') return { result: 'FAIL', reason: `QA xác nhận liên quan task — ${cls.note ?? ''}`.trim() };
    if (['BLOCKED', 'NOT TESTED'].includes(cls.result)) return { result: cls.result, reason: `${cls.cause ?? ''} ${cls.note ?? ''}`.trim() };
  }
  const q = env === 'prd' ? 'Smoke PRD FAIL — chưa xác nhận là bug' : row.class === 'NEW_FAIL' ? 'lỗi mới (NEW_FAIL) — liên quan task này?' : 'lỗi cũ chưa xác nhận (OLD_FAIL_UNCONFIRMED) — là bug đã biết?';
  return { result: 'NEED CLARIFICATION', reason: q };
}

function listTestFiles(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((n) => {
    const f = path.join(dir, n);
    if (statSync(f).isDirectory()) return n === '_explore' || n === '_guard' ? [] : listTestFiles(f);
    return /\.(spec|setup)\.ts$/.test(n) ? [f] : [];
  });
}

export function buildMatrix({ root, key, task, env, runIds, classify = {}, noRegressionTests = false, now = Date.now() }) {
  const p = path.join(root, 'projects', key);
  const project = JSON.parse(readFileSync(path.join(p, 'project.json'), 'utf8'));
  const prefix = project.tracker?.issuePrefix;
  if (!new RegExp(`^${prefix}-(\\d+|SMOKE)$`).test(task)) throw new Error(`Task ${task} không thuộc project ${key} (tiền tố ${prefix}).`);
  const tcFile = path.join(p, 'test-cases', `${task}.md`);
  if (!existsSync(tcFile)) throw new Error(`Không thấy test case: projects/${key}/test-cases/${task}.md`);
  const tc = parseTestCases(readFileSync(tcFile, 'utf8'), prefix);
  const state = JSON.parse(readFileSync(path.join(p, 'state', 'tasks.json'), 'utf8'));
  const taskState = state.tasks?.[task] ?? {};
  const allRuns = loadRuns(path.join(p, 'state', 'runs'), () => {});
  const runs = runIds.map((id) => {
    const r = allRuns.find((x) => x.runId === id);
    if (!r) throw new Error(`Không thấy lần chạy ${id} trong projects/${key}/state/runs/.`);
    if (r.env !== env) throw new Error(`Lần chạy ${id} là ${r.env}, không phải ${env}.`);
    return r;
  });

  const ctx = {
    classify,
    usedClassify: new Set(),
    now,
    deploy: deployOf(runs),
    history: new Map(stability(allRuns, { env, fixes: state.flakyFixes ?? [] }).map((s) => [s.key, s])),
    byId: new Map(),
  };
  for (const run of runs) {
    for (const t of run.tests ?? []) {
      if (isSetup(t)) continue;
      const id = t.title.match(ID_RE)?.[1];
      if (!id) continue;
      if (!ctx.byId.has(id)) ctx.byId.set(id, []);
      ctx.byId.get(id).push({ run, t });
    }
  }
  const manualFor = (st) => (c) => st.manualResults?.[env]?.[c.short] ?? st.manualResults?.[env]?.[c.id] ?? null;

  const isSmokeTask = task === `${prefix}-SMOKE`;
  const cases = evaluateCases(tc.cases, env, ctx, manualFor(taskState));
  const applicable = cases.filter((c) => c.result !== 'NOT APPLICABLE');
  const components = [];
  const conditions = [];

  // Feature
  const featureResult = applicable.length ? worst(applicable.map((c) => c.result)) : 'PASS';
  if (!tc.cases.length) components.push({ name: 'feature', result: 'NEED CLARIFICATION', reason: 'test case không có case nào' });
  else components.push({ name: 'feature', result: featureResult, reason: applicable.length ? '' : `Feature trên ${env.toUpperCase()}: 0 case áp dụng (test case v${tc.version ?? '?'} đã duyệt)` });
  conditions.push({ id: env === 'dev' ? '9.1.1' : '9.2.1', ok: featureResult === 'PASS' && tc.cases.length > 0, note: `${applicable.filter((c) => c.result === 'PASS').length}/${applicable.length} case áp dụng PASS` });

  // Smoke
  let smoke = null;
  if (!isSmokeTask) {
    const smokeTask = state.tasks?.[`${prefix}-SMOKE`];
    // C6: bộ SMOKE đang được sửa (bản mới chờ duyệt) → vẫn dùng bản ĐÃ DUYỆT (qa-state.mjs giữ <PREFIX>-SMOKE.approved.md).
    const approvedCopy = path.join(p, 'test-cases', `${prefix}-SMOKE.approved.md`);
    const smokeFile = smokeTask?.status === 'done' ? path.join(p, 'test-cases', `${prefix}-SMOKE.md`) : approvedCopy;
    const smokeApproved = smokeTask?.status === 'done' || (smokeTask?.approvedVersion != null && smokeTask?.status !== 'cancelled');
    if (!smokeApproved || !existsSync(smokeFile)) {
      smoke = { result: 'NOT TESTED', reason: 'chưa có bộ Smoke đã được QA duyệt', cases: [] };
    } else {
      const sc = parseTestCases(readFileSync(smokeFile, 'utf8'), prefix);
      const evaluated = evaluateCases(sc.cases, env, ctx, manualFor(smokeTask));
      // Lỗi Smoke: theo baseline + bug đã biết thay cho phân loại feature.
      const baseline = loadBaseline(path.join(p, 'state', 'regression-baseline.json'));
      const knownBugs = loadKnownBugs(path.join(p, 'context', 'KNOWN_BUGS.md'));
      for (const c of evaluated) {
        const e = (ctx.byId.get(c.id) ?? []).at(-1);
        if (!e || c.result === 'NOT APPLICABLE' || !failed(e.t)) continue;
        const row = compareRun({ ...e.run, tests: [e.t] }, allRuns, { baseline, knownBugs, fixes: state.flakyFixes ?? [] })[0];
        Object.assign(c, combine(classifyShared(row, ctx, env), ...(c.otherParts ?? [])), { compareClass: row.class });
      }
      const app = evaluated.filter((c) => c.result !== 'NOT APPLICABLE');
      smoke = app.length
        ? { result: worst(app.map((c) => c.result)), reason: '', cases: evaluated }
        : { result: 'NOT TESTED', reason: `bộ Smoke đã duyệt không có case chạy ${env.toUpperCase()}`, cases: evaluated };
    }
    components.push({ name: 'smoke', result: smoke.result, reason: smoke.reason });
    conditions.push({ id: env === 'dev' ? '9.1.2' : '9.2.2', ok: smoke.result === 'PASS', note: smoke.reason || `${smoke.cases.filter((c) => c.result === 'PASS').length} case Smoke PASS` });
  }

  // Regression (chỉ DEV)
  let regression = null;
  if (env === 'dev' && !isSmokeTask) {
    const modules = taskState.modules ?? [];
    const rows = [];
    const baseline = loadBaseline(path.join(p, 'state', 'regression-baseline.json'));
    const knownBugs = loadKnownBugs(path.join(p, 'context', 'KNOWN_BUGS.md'));
    for (const run of runs) {
      const regTests = (run.tests ?? []).filter((t) => !isSetup(t) && (t.tags ?? []).includes('@regression') && !(t.title.match(ID_RE)?.[1] ?? '').startsWith(`${task}-`));
      if (!regTests.length) continue;
      for (const row of compareRun({ ...run, tests: regTests }, allRuns, { baseline, knownBugs, fixes: state.flakyFixes ?? [] })) rows.push({ ...row, runId: run.runId, ...classifyShared(row, ctx, env) });
    }
    let result;
    let reason = '';
    if (!modules.length) {
      result = 'NEED CLARIFICATION';
      reason = 'task chưa xác định module → không chọn được Regression';
    } else if (rows.length) {
      result = worst(rows.map((r) => r.result));
    } else if (noRegressionTests) {
      const files = listTestFiles(path.join(p, 'tests')).filter((f) => {
        const src = readFileSync(f, 'utf8');
        return src.includes('@regression') && modules.some((m) => src.includes(`@mod-${m}`));
      });
      if (files.length) {
        result = 'NOT TESTED';
        reason = `có test Regression cho module ${modules.join(', ')} nhưng không có trong lượt chạy: ${files.map((f) => path.relative(root, f)).join(', ')}`;
      } else {
        result = 'PASS';
        reason = `chưa có Regression cho module ${modules.join(', ')}`;
      }
    } else {
      result = 'NOT TESTED';
      reason = 'chưa chạy Regression (thiếu lần chạy nhóm regression, hoặc khẳng định --no-regression-tests)';
    }
    regression = { result, reason, modules, rows };
    components.push({ name: 'regression', result, reason });
    conditions.push({ id: '9.1.3', ok: result === 'PASS', note: reason || `${rows.filter((r) => r.result === 'PASS').length}/${rows.length} test Regression đạt` });
  }

  // Phiên bản deploy, toàn vẹn file bảo vệ
  if (ctx.deploy.problems.length) components.push({ name: 'deploy', result: 'BLOCKED', reason: ctx.deploy.problems.join('; ') });
  conditions.push({ id: env === 'dev' ? '9.1.5' : '9.2.4', ok: ctx.deploy.problems.length === 0, note: ctx.deploy.support === 'unsupported' ? 'chưa kiểm tra được phiên bản deploy (hệ thống chưa hỗ trợ)' : ctx.deploy.problems.join('; ') || `phiên bản ${ctx.deploy.current}` });
  const integrity = runs.flatMap((r) => (r.integrity?.violations ?? []).map((v) => `${r.runId}: ${v}`));
  if (integrity.length) components.push({ name: 'integrity', result: 'NOT TESTED', reason: `file bảo vệ bị thay đổi trong lúc chạy: ${integrity.join(', ')}` });
  const noRuns = runs.length === 0;
  if (noRuns) components.push({ name: 'runs', result: 'NOT TESTED', reason: 'chưa có lần chạy nào trong lượt' });
  conditions.push({ id: env === 'dev' ? '9.1.4' : '9.2.4b', ok: !applicable.some((c) => /CẦN XÁC NHẬN|không ổn định/.test(c.reason ?? '')), note: 'không còn [CẦN XÁC NHẬN] / case không ổn định' });

  const result = worst(components.map((c) => c.result));
  const ignoredClassify = Object.keys(classify).filter((id) => !ctx.usedClassify.has(id));
  const proposal =
    result === 'PASS'
      ? { action: 'comment+status', targetRole: env === 'dev' ? 'readyForPrd' : 'done' }
      : result === 'FAIL'
        ? env === 'dev'
          ? { action: 'comment+status', targetRole: 'inProgress' }
          : { action: 'comment', targetRole: null, note: 'PRD FAIL — giữ nguyên trạng thái tracker, chờ QA quyết định' }
        : { action: 'none', targetRole: null, note: 'không đổi tracker' };
  const count = (r) => cases.filter((c) => c.result === r).length;
  return {
    project: key,
    task,
    env,
    testCaseVersion: tc.version,
    runIds,
    computedAt: new Date(now).toISOString(),
    result,
    proposal,
    counts: Object.fromEntries(SEVERITY.concat('NOT APPLICABLE').map((r) => [r, count(r)])),
    components,
    conditions,
    deploy: ctx.deploy,
    cases,
    smoke,
    regression,
    manualNeeded: cases.filter((c) => c.result === 'NEED MANUAL TEST').map((c) => ({ id: c.id, reason: c.reason, caseFp: c.caseFp })),
    ignoredClassify,
  };
}

function printText(m) {
  const c = m.counts;
  console.log(`Project: ${m.project} | Task: ${m.task} | Môi trường: ${m.env.toUpperCase()} | Kết quả: ${m.result} | Lần chạy: ${m.runIds.join(', ') || '—'} | Phiên bản deploy: ${m.deploy.support === 'unsupported' ? 'chưa hỗ trợ' : m.deploy.current ?? 'không xác định'}`);
  console.log(`Feature: ${m.cases.length} case — PASS ${c.PASS} | FAIL ${c.FAIL} | BLOCKED ${c.BLOCKED} | NEED MANUAL TEST ${c['NEED MANUAL TEST']} | NEED CLARIFICATION ${c['NEED CLARIFICATION']} | NOT TESTED ${c['NOT TESTED']} | NOT APPLICABLE ${c['NOT APPLICABLE']}`);
  for (const comp of m.components) console.log(`- ${comp.name}: ${comp.result}${comp.reason ? ` — ${comp.reason}` : ''}`);
  console.log('| ID | Priority | Method | Kết quả | Nguyên nhân |');
  console.log('|---|---|---|---|---|');
  for (const x of m.cases) console.log(`| ${x.id} | ${x.priority ?? ''} | ${x.method ?? ''} | ${x.result} | ${(x.reason ?? '').replace(/\|/g, '/')} |`);
  console.log(`Điều kiện PASS: ${m.conditions.map((k) => `${k.id} ${k.ok ? '✅' : '❌'}`).join(' · ')}`);
  console.log(`Đề xuất tracker: ${m.proposal.action === 'none' ? 'không đổi tracker' : `${m.proposal.action}${m.proposal.targetRole ? ` → ${m.proposal.targetRole}` : ''}`}`);
  if (m.ignoredClassify.length) console.log(`⚠️  Phân loại bị bỏ qua (test không FAIL / không có trong lượt): ${m.ignoredClassify.join(', ')}`);
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const args = process.argv.slice(2);
  const opt = { runs: [], json: false, noRegressionTests: false };
  const pos = [];
  for (let i = 0; i < args.length; i += 1) {
    const a = args[i];
    if (a === '--json') opt.json = true;
    else if (a === '--no-regression-tests') opt.noRegressionTests = true;
    else if (a === '--runs') opt.runs = (args[++i] ?? '').split(',').map((s) => s.trim()).filter(Boolean);
    else if (a === '--classify') opt.classify = args[++i];
    else if (a === '--now') opt.now = Date.parse(args[++i]);
    else if (a === '--root') opt.root = args[++i];
    else pos.push(a);
  }
  const [key, task, env] = pos;
  if (!key || !KEY_RE.test(key) || !task || !['dev', 'prd'].includes(env)) {
    console.error('Cách dùng: node scripts/case-matrix.mjs <project> <TASK> <dev|prd> [--runs <id,id>] [--classify <file.json>] [--no-regression-tests] [--json]');
    process.exit(2);
  }
  try {
    const root = path.resolve(opt.root ?? path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
    const classify = opt.classify ? JSON.parse(readFileSync(opt.classify, 'utf8')) : {};
    const m = buildMatrix({ root, key, task, env, runIds: opt.runs, classify, noRegressionTests: opt.noRegressionTests, now: opt.now ?? Date.now() });
    if (opt.json) console.log(JSON.stringify(m, null, 2));
    else printText(m);
  } catch (e) {
    console.error(`❌ ${e.message}`);
    process.exit(2);
  }
}
