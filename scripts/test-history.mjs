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
import { existsSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { compareRun, isSetup, loadBaseline, loadFlakyFixes, loadKnownBugs, loadRuns, passed, stability as stabilityOf, testKey } from './history-lib.mjs';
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
const MIN_STREAK = Number(opt['min-streak'] ?? 3);
const fixes = loadFlakyFixes(path.join(p, 'state', 'tasks.json'));
const stability = (runs, filter, env = opt.env) => stabilityOf(runs, { env, filter, minStreak: MIN_STREAK, fixes });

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

const runs = loadRuns(runsDir);

if (opt.compare) {
  const run = findRun(runs, opt.compare);
  const rows = compareRun(run, runs, { baseline: loadBaseline(baselineFile), knownBugs: loadKnownBugs(knownBugsFile), fixes });
  print(rows, ['test', 'class', 'baseline', 'knownBug', 'error']);
} else if (opt['update-baseline']) {
  const run = findRun(runs, opt['update-baseline']);
  if (run.env !== 'dev') {
    console.error('Baseline Regression chỉ lấy từ kết quả DEV.');
    process.exit(1);
  }
  const baseline = loadBaseline(baselineFile);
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
  // Vào Regression chỉ tính lần chạy DEV (PRD không chạy Regression; lần chạy PRD không phải "lần chạy độc lập" để
  // đếm). Dấu hiệu không ổn định thì xét mọi môi trường.
  const dev = new Map(stability(runs, filter, 'dev').map((s) => [s.key, s]));
  print(
    rows.map((r) => ({ ...r, independentStreak: dev.get(r.key)?.independentStreak ?? 0, regressionReady: r.flaky === 'không' && dev.get(r.key)?.regressionReady ? 'ĐỦ' : 'chưa' })),
    ['key', 'runs', 'pass', 'fail', 'last', 'independentStreak', 'flaky', 'regressionReady'],
  );
}
