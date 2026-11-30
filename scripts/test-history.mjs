// Lịch sử kết quả test của 1 project (đọc projects/<p>/state/runs/*.json do reporter run-summary ghi).
//
//   node scripts/test-history.mjs <project> [--env dev|prd] [--grep <regex>]
//        → độ ổn định từng test: số lần chạy, PASS/FAIL, số lần chạy ĐỘC LẬP liên tiếp PASS, KHÔNG ỔN ĐỊNH (flaky) hay không,
//          đủ điều kiện ổn định để vào Regression chưa (≥ 3 lần độc lập liên tiếp PASS + không flaky; --min-streak <n> để đổi khi QA quyết)
//   node scripts/test-history.mjs <project> --compare <runId>
//        → so lần chạy với Regression baseline + bug đã biết (context/KNOWN_BUGS.md):
//          PASS · NEW_FAIL · KNOWN_BUG · OLD_FAIL_UNCONFIRMED · KNOWN_BUG_PASSED · FLAKY · SKIPPED
//   node scripts/test-history.mjs <project> --update-baseline <runId>
//        → ghi kết quả test @smoke/@regression của lần chạy vào state/regression-baseline.json
//          (CHỈ dùng trong qa-approve sau khi QA duyệt kết quả DEV — lượt tự động không gọi).
//   Thêm --json để in JSON.
//
// "Không ổn định" (flaky) khi có bằng chứng cùng điều kiện mà kết quả khác nhau:
//   - Playwright báo outcome "flaky"; hoặc
//   - cùng env + cùng nội dung file test *.spec.ts (specFp — KHÔNG phải spec nghiệp vụ projects/<key>/spec) + cùng runGroup (1 lượt qa-run) → vừa PASS vừa FAIL; hoặc
//   - cùng env + cùng specFp + cùng phiên bản deploy (khi hệ thống hỗ trợ) → vừa PASS vừa FAIL.
import { existsSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { KEY_RE, projectDir } from './lib.mjs';

const [key, ...rest] = process.argv.slice(2);
if (!key || !KEY_RE.test(key) || !existsSync(path.join(projectDir(key), 'project.json'))) {
  console.error('Cách dùng: node scripts/test-history.mjs <project> [--env dev|prd] [--grep <regex>] [--compare <runId> | --update-baseline <runId>] [--json]');
  process.exit(2);
}
const opt = {};
for (let i = 0; i < rest.length; i += 1) {
  const a = rest[i];
  if (a === '--json') opt.json = true;
  else if (a.startsWith('--')) opt[a.slice(2)] = rest[++i];
}

const p = projectDir(key);
const runsDir = path.join(p, 'state', 'runs');
const baselineFile = path.join(p, 'state', 'regression-baseline.json');
const knownBugsFile = path.join(p, 'context', 'KNOWN_BUGS.md');

const ID_RE = /^([A-Z][A-Z0-9]*-(?:\d+|SMOKE)-TC\d+)/;
// Lần chạy KHÔNG tính là độc lập khi xét điều kiện Regression.
const NON_INDEPENDENT = new Set(['trial', 'rerun', 'probe', 'survey']);
const MIN_STREAK = Number(opt['min-streak'] ?? 3);
const testKey = (t) => t.title.match(ID_RE)?.[1] ?? `${t.file}::${t.title}`;
const isSetup = (t) => (t.project ?? '').startsWith('setup-');
// Theo outcome của Playwright (đã tính test.fail()): expected = đúng mong đợi, unexpected = sai mong đợi.
const passed = (t) => t.outcome === 'expected' || (t.outcome === undefined && t.status === 'passed');
const failed = (t) => t.outcome === 'unexpected' || (t.outcome === undefined && ['failed', 'timedOut', 'interrupted'].includes(t.status));

function loadRuns() {
  if (!existsSync(runsDir)) return [];
  return readdirSync(runsDir)
    .filter((f) => f.endsWith('.json'))
    .map((f) => {
      try {
        return JSON.parse(readFileSync(path.join(runsDir, f), 'utf8'));
      } catch {
        console.error(`⚠️  Bỏ qua file hỏng: state/runs/${f}`);
        return null;
      }
    })
    .filter(Boolean)
    .sort((a, b) => String(a.startedAt).localeCompare(String(b.startedAt)));
}

function stability(runs, filter) {
  const byTest = new Map();
  for (const run of runs) {
    if (opt.env && run.env !== opt.env) continue;
    for (const t of run.tests ?? []) {
      if (isSetup(t) || t.status === 'skipped') continue;
      const k = testKey(t);
      if (filter && !filter.test(`${k} ${t.title} ${(t.tags ?? []).join(' ')}`)) continue;
      if (!byTest.has(k)) byTest.set(k, { key: k, title: t.title, tags: t.tags, results: [] });
      byTest.get(k).results.push({
        runId: run.runId,
        env: run.env,
        group: run.runGroup,
        label: run.label,
        deploy: run.deploy?.supported ? run.deploy.before : null,
        specFp: t.specFp,
        pass: passed(t),
        fail: failed(t),
        pwFlaky: t.outcome === 'flaky',
        error: t.error,
      });
    }
  }
  const out = [];
  for (const s of byTest.values()) {
    const evidence = [];
    if (s.results.some((r) => r.pwFlaky)) evidence.push('Playwright báo flaky');
    const groups = new Map();
    for (const r of s.results) {
      const keys = [];
      if (r.group) keys.push(`group:${r.env}:${r.group}:${r.specFp}`);
      if (r.deploy) keys.push(`deploy:${r.env}:${r.deploy}:${r.specFp}`);
      for (const g of keys) {
        if (!groups.has(g)) groups.set(g, { pass: 0, fail: 0 });
        const c = groups.get(g);
        if (r.pass) c.pass += 1;
        if (r.fail) c.fail += 1;
      }
    }
    for (const [g, c] of groups) if (c.pass && c.fail) evidence.push(`vừa PASS vừa FAIL (${g.split(':')[0]} ${g.split(':')[2]})`);
    let streak = 0;
    for (let i = s.results.length - 1; i >= 0 && s.results[i].pass; i -= 1) streak += 1;
    const last = s.results.at(-1);
    // Lần chạy ĐỘC LẬP: mỗi runGroup (1 lượt qa-run / 1 lượt ứng viên) tính 1 lần; bỏ lần chạy thử / chạy lại /
    // kiểm chứng / khảo sát. Chỉ tính các lần cùng nội dung file test với lần gần nhất (file test đổi → đếm lại từ đầu).
    const official = s.results.filter((r) => !NON_INDEPENDENT.has(r.label ?? ''));
    const lastFp = official.at(-1)?.specFp;
    const byGroup = new Map();
    for (const r of official) {
      const g = r.group || `run:${r.runId}`;
      if (!byGroup.has(g)) byGroup.set(g, { pass: true, specFp: r.specFp, order: 0 });
      const c = byGroup.get(g);
      c.pass &&= r.pass;
      if (r.specFp !== c.specFp) c.specFp = null;
      c.order = official.indexOf(r);
    }
    let independentStreak = 0;
    for (const c of [...byGroup.values()].sort((a, b) => b.order - a.order)) {
      if (!c.pass || c.specFp !== lastFp) break;
      independentStreak += 1;
    }
    out.push({
      key: s.key,
      title: s.title,
      tags: s.tags,
      runs: s.results.length,
      pass: s.results.filter((r) => r.pass).length,
      fail: s.results.filter((r) => r.fail).length,
      last: last.pass ? 'PASS' : last.fail ? 'FAIL' : 'KHÁC',
      lastRunId: last.runId,
      passStreak: streak,
      independentStreak,
      flaky: evidence.length > 0,
      evidence: [...new Set(evidence)],
      // Điều kiện độ ổn định để vào Regression (QA chốt 2026-11-30): ≥ MIN_STREAK lần chạy độc lập liên tiếp PASS, không flaky.
      regressionReady: independentStreak >= MIN_STREAK && evidence.length === 0,
    });
  }
  return out;
}

function loadBaseline() {
  return existsSync(baselineFile) ? JSON.parse(readFileSync(baselineFile, 'utf8')) : { tests: {} };
}

/** Bảng trong context/KNOWN_BUGS.md: | ID | Test | Mô tả | Môi trường | Nguồn / QA xác nhận | Ngày xác nhận | Trạng thái | */
function loadKnownBugs() {
  if (!existsSync(knownBugsFile)) return [];
  return readFileSync(knownBugsFile, 'utf8')
    .split('\n')
    .filter((l) => /^\|\s*KB-\d+/.test(l))
    .map((l) => l.split('|').slice(1, -1).map((c) => c.trim()))
    .map(([id, tests, desc, env, source, confirmedAt, status]) => ({
      id,
      tests: (tests ?? '').split(/[,\s]+/).map((s) => s.replace(/`/g, '')).filter(Boolean),
      desc,
      env,
      source,
      confirmedAt,
      status: (status ?? '').toLowerCase(),
    }))
    .filter((b) => b.confirmedAt && /qa/i.test(b.source ?? ''));
}

function findRun(runs, runId) {
  const run = runs.find((r) => r.runId === runId);
  if (!run) {
    console.error(`Không thấy lần chạy ${runId} trong state/runs/.`);
    process.exit(1);
  }
  return run;
}

function print(rows, cols) {
  if (opt.json) {
    console.log(JSON.stringify(rows, null, 2));
    return;
  }
  console.log(`| ${cols.join(' | ')} |`);
  console.log(`|${cols.map(() => '---').join('|')}|`);
  for (const r of rows) console.log(`| ${cols.map((c) => String(r[c] ?? '').replace(/\|/g, '/')).join(' | ')} |`);
}

const runs = loadRuns();

if (opt.compare) {
  const run = findRun(runs, opt.compare);
  const baseline = loadBaseline();
  const known = loadKnownBugs().filter((b) => b.status !== 'closed' && b.status !== 'đã sửa');
  const stab = new Map(stability(runs).map((s) => [s.key, s]));
  const rows = [];
  for (const t of run.tests ?? []) {
    if (isSetup(t)) continue;
    const k = testKey(t);
    const prev = baseline.tests?.[k];
    const kb = known.find((b) => b.tests.includes(k) && (!b.env || b.env.toLowerCase().includes(run.env)));
    let cls;
    if (t.status === 'skipped') cls = 'SKIPPED';
    else if (stab.get(k)?.flaky) cls = 'FLAKY';
    else if (passed(t)) cls = kb ? 'KNOWN_BUG_PASSED' : 'PASS';
    else if (kb) cls = 'KNOWN_BUG';
    else if (prev && prev.status === 'FAIL') cls = 'OLD_FAIL_UNCONFIRMED';
    else cls = 'NEW_FAIL';
    rows.push({ test: k, class: cls, baseline: prev ? `${prev.status} (${prev.runId})` : 'chưa có', knownBug: kb?.id ?? '', error: t.error ?? '' });
  }
  print(rows, ['test', 'class', 'baseline', 'knownBug', 'error']);
} else if (opt['update-baseline']) {
  const run = findRun(runs, opt['update-baseline']);
  if (run.env !== 'dev') {
    console.error('Baseline Regression chỉ lấy từ kết quả DEV.');
    process.exit(1);
  }
  const baseline = loadBaseline();
  baseline.tests ??= {};
  let n = 0;
  for (const t of run.tests ?? []) {
    if (isSetup(t) || t.status === 'skipped') continue;
    if (!(t.tags ?? []).some((g) => g === '@smoke' || g === '@regression')) continue;
    baseline.tests[testKey(t)] = { status: passed(t) ? 'PASS' : 'FAIL', runId: run.runId, at: run.startedAt, deployVersion: run.deploy?.before ?? null };
    n += 1;
  }
  baseline.updatedAt = new Date().toISOString();
  baseline.updatedFrom = run.runId;
  const tmp = `${baselineFile}.tmp`;
  writeFileSync(tmp, `${JSON.stringify(baseline, null, 2)}\n`, 'utf8');
  renameSync(tmp, baselineFile);
  console.log(`✅ Cập nhật Regression baseline (${key}) từ ${run.runId}: ${n} test @smoke/@regression.`);
} else {
  const filter = opt.grep ? new RegExp(opt.grep) : null;
  const rows = stability(runs, filter).map((s) => ({ ...s, flaky: s.flaky ? `CÓ — ${s.evidence.join('; ')}` : 'không' }));
  print(
    rows.map((r) => ({ ...r, regressionReady: r.regressionReady ? 'ĐỦ' : 'chưa' })),
    ['key', 'runs', 'pass', 'fail', 'last', 'independentStreak', 'flaky', 'regressionReady'],
  );
}
