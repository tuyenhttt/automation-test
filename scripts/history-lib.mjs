// Logic dùng chung về lịch sử chạy test (projects/<p>/state/runs/*.json do reporter run-summary ghi):
// độ ổn định (flaky), chuỗi lần chạy độc lập, so với Regression baseline + bug đã biết.
// Dùng bởi scripts/test-history.mjs (CLI) và scripts/case-matrix.mjs. Không chạy trực tiếp.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

/** ID test case ở đầu tên test: SAT-123-TC01 / SAT-SMOKE-TC01. */
export const ID_RE = /^([A-Z][A-Z0-9]*-(?:\d+|SMOKE)-TC\d+)(?![0-9])/;
// Lần chạy KHÔNG tính là độc lập khi xét điều kiện Regression.
export const NON_INDEPENDENT = new Set(['trial', 'rerun', 'probe', 'survey']);

export const testKey = (t) => t.title.match(ID_RE)?.[1] ?? `${t.file}::${t.title}`;
export const isSetup = (t) => (t.project ?? '').startsWith('setup-');
// Theo outcome của Playwright (đã tính test.fail()): expected = đúng mong đợi, unexpected = sai mong đợi.
// LƯU Ý: test dùng test.fail() mà FAIL cũng là "expected" — case-matrix.mjs coi đó là lỗi script, không phải PASS.
export const passed = (t) => t.outcome === 'expected' || (t.outcome === undefined && t.status === 'passed');
export const failed = (t) =>
  t.outcome === 'unexpected' || (t.outcome === undefined && ['failed', 'timedOut', 'interrupted'].includes(t.status));

export function loadRuns(runsDir, onBroken = (f) => console.error(`⚠️  Bỏ qua file hỏng: state/runs/${f}`)) {
  if (!existsSync(runsDir)) return [];
  return readdirSync(runsDir)
    .filter((f) => f.endsWith('.json'))
    .map((f) => {
      try {
        return JSON.parse(readFileSync(path.join(runsDir, f), 'utf8'));
      } catch {
        onBroken(f);
        return null;
      }
    })
    .filter(Boolean)
    .sort((a, b) => String(a.startedAt).localeCompare(String(b.startedAt)));
}

/** Trạng thái phiên bản deploy của 1 lần chạy: unsupported | unknown | changed | same. */
export function deployStatus(run) {
  const d = run?.deploy;
  if (!d || !d.supported) return 'unsupported';
  if (d.status) return d.status;
  if (d.before == null || d.after == null) return 'unknown';
  return d.before !== d.after ? 'changed' : 'same';
}

/** QA xác nhận đã sửa nguyên nhân không ổn định (tasks.json → flakyFixes, ghi bằng qa-state.mjs flaky-fixed). */
export function loadFlakyFixes(stateFile) {
  try {
    return JSON.parse(readFileSync(stateFile, 'utf8')).flakyFixes ?? [];
  } catch {
    return [];
  }
}

/**
 * Độ ổn định từng test. `fixes` (QA chốt 2026-11-30, C1): test có xác nhận "đã sửa" → bằng chứng không ổn định chỉ
 * tính trên các lần chạy CÙNG phiên bản file test + phụ thuộc (specFp + depsFp) với lúc xác nhận; bằng chứng của
 * phiên bản cũ vẫn giữ trong `historicalEvidence` (không xóa lịch sử). Phiên bản không đổi → bằng chứng cũ vẫn tính.
 */
export function stability(runs, { env, filter, minStreak = 3, fixes = [] } = {}) {
  const byTest = new Map();
  for (const run of runs) {
    if (env && run.env !== env) continue;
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
        depsFp: t.depsFp ?? null,
        pass: passed(t),
        fail: failed(t),
        pwFlaky: t.outcome === 'flaky',
        error: t.error,
      });
    }
  }
  const out = [];
  const flakyEvidence = (results) => {
    const evidence = [];
    if (results.some((r) => r.pwFlaky)) evidence.push('Playwright báo flaky');
    const groups = new Map();
    for (const r of results) {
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
    return evidence;
  };
  for (const s of byTest.values()) {
    const fix = fixes.filter((f) => f.test === s.key).at(-1);
    const allEvidence = flakyEvidence(s.results);
    const evidence = fix ? flakyEvidence(s.results.filter((r) => r.specFp === fix.specFp && r.depsFp === fix.depsFp)) : allEvidence;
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
      historicalEvidence: fix ? [...new Set(allEvidence)] : [],
      flakyFixedAt: fix?.at ?? null,
      // Điều kiện độ ổn định để vào Regression (QA chốt 2026-11-30): ≥ minStreak lần chạy độc lập liên tiếp PASS, không flaky.
      regressionReady: independentStreak >= minStreak && evidence.length === 0,
    });
  }
  return out;
}

export function loadBaseline(baselineFile) {
  return existsSync(baselineFile) ? JSON.parse(readFileSync(baselineFile, 'utf8')) : { tests: {} };
}

/** Bảng trong context/KNOWN_BUGS.md: | ID | Test | Mô tả | Môi trường | Nguồn / QA xác nhận | Ngày xác nhận | Trạng thái | */
export function loadKnownBugs(knownBugsFile) {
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

/**
 * So 1 lần chạy với baseline + bug đã biết (CLAUDE.md 12).
 * Trả về [{ test, class, baseline, knownBug, error, tags, skipKind }] — class: PASS · NEW_FAIL · KNOWN_BUG ·
 * OLD_FAIL_UNCONFIRMED · KNOWN_BUG_PASSED · FLAKY · SKIPPED.
 */
export function compareRun(run, runs, { baseline, knownBugs, fixes = [] }) {
  const known = knownBugs.filter((b) => b.status !== 'closed' && b.status !== 'đã sửa');
  const stab = new Map(stability(runs, { fixes }).map((s) => [s.key, s]));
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
    const skipKind = t.status === 'skipped' ? ((t.annotations ?? []).some((a) => a.type === 'fixme') ? 'fixme' : 'skip') : null;
    rows.push({
      test: k,
      class: cls,
      baseline: prev ? `${prev.status} (${prev.runId})` : 'chưa có',
      knownBug: kb?.id ?? '',
      error: t.error ?? '',
      tags: t.tags ?? [],
      skipKind,
    });
  }
  return rows;
}
