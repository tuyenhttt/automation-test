// Kiểm tra trước khi ghi tracker khi QA /qa-approve (CLAUDE.md 2.2) — tất định, thay cho AI tự so sánh.
//
//   node scripts/approve-check.mjs <key> <TASK> [--tracker <file JSON thô của tracker>] [--now <ISO>]
//        → so pendingReview với hiện tại: trạng thái tracker, requirement (dựng lại bản chụp bằng snapshot.mjs),
//          test case, lần chạy, báo cáo, kết quả tính lại bằng case-matrix, tuổi kết quả (24 giờ), phiên bản deploy.
//          Khớp hết → ghi DẤU DUYỆT tasks["<TASK>"].approval (hết hạn sau 2 giờ) cho qa-tracker.
//   node scripts/approve-check.mjs <key> <TASK> --verify <Mã duyệt>
//        → qa-tracker gọi TRƯỚC MỖI LẦN GHI tracker: chỉ mã 0 khi có dấu duyệt còn hạn, đúng mã, đúng việc đang chờ duyệt.
//
// Dữ liệu tracker: AI đọc tracker (chỉ đọc) rồi lưu nguyên văn vào <p>/state/snapshots/<TASK>.tracker.json
// ({ issue: { identifier, title, description, state: { name } }, children, comments }) — cùng file dùng cho snapshot.mjs.
// In 1 dòng JSON { ok, kind, reviewCode, differences: [{ code, message }], notes, partialWrites }.
// Mã thoát: 0 khớp (đã ghi dấu duyệt) · 4 có điểm khác / không có dấu duyệt hợp lệ · 2 sai cách dùng · 1 lỗi.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { pathToFileURL } from 'node:url';
import { buildMatrix } from './case-matrix.mjs';
import { getDeployVersion } from './deploy-version.mjs';
import { fingerprintFile, fingerprintText, KEY_RE, repo } from './lib.mjs';
import { readState, updateState } from './qa-state.mjs';
import { renderSnapshot, specIdsFromSnapshot } from './snapshot.mjs';

export const RESULT_TTL_MS = 24 * 3600 * 1000;
export const APPROVAL_TTL_MS = 2 * 3600 * 1000;

const withoutSpecSection = (text) => text.replace(/\r\n/g, '\n').replace(/\n## Spec đã dùng\n[\s\S]*?(?=\n## |$)/, '\n');

/** Các điểm khác giữa pendingReview và hiện tại. `deploy` = kết quả getDeployVersion (đã lấy sẵn, để test). */
export function compare({ root, key, task, t, raw, deploy, now }) {
  const p = path.join(root, 'projects', key);
  const pr = t.pendingReview;
  const diffs = [];
  const notes = [];
  const add = (code, message) => diffs.push({ code, message });
  if (!pr) return { diffs: [{ code: 'no_pending', message: `${task} không có việc nào đang chờ duyệt.` }], notes, partialWrites: [] };
  const smoke = /-SMOKE$/.test(task);
  const partialWrites = (t.trackerWrites ?? []).filter((w) => w.code === pr.reviewCode);

  // 1. Trạng thái tracker (C4: đã đổi trạng thái theo đúng mã duyệt này nhưng chưa kịp ghi state → không phải "tracker đổi")
  if (!smoke) {
    if (!raw) add('tracker_missing', 'Thiếu dữ liệu tracker (--tracker) — không kiểm tra được trạng thái / requirement.');
    else {
      const cur = raw.issue?.state?.name ?? null;
      const byUs = partialWrites.some((w) => w.op === 'status' && w.value === cur);
      if (cur !== pr.trackerStatus && !byUs) add('tracker_status', `Trạng thái tracker đã đổi: lúc gửi email "${pr.trackerStatus}", hiện tại "${cur}".`);
      if (byUs) notes.push(`Đã đổi trạng thái tracker sang "${cur}" theo mã ${pr.reviewCode} ở lần duyệt trước (ghi dở) — chỉ làm phần còn thiếu.`);
    }
  }
  // 2. Requirement: dựng lại bản chụp từ dữ liệu tracker nguyên văn
  if (!smoke && raw) {
    const snapFile = path.join(p, 'state', 'snapshots', `${task}.requirement.md`);
    const old = existsSync(snapFile) ? readFileSync(snapFile, 'utf8') : '';
    const mf = path.join(p, 'spec', 'manifest.json');
    const manifest = existsSync(mf) ? JSON.parse(readFileSync(mf, 'utf8')) : null;
    let snap;
    try {
      snap = renderSnapshot({ task, raw, specIds: specIdsFromSnapshot(old), manifest });
    } catch (e) {
      add('requirement_error', `Không dựng lại được bản chụp requirement: ${e.message}`);
    }
    if (snap && snap.fp !== pr.requirementFp) {
      writeFileSync(`${snapFile}.new`, snap.text, 'utf8');
      const specOnly = old && fingerprintText(withoutSpecSection(old)) === fingerprintText(withoutSpecSection(snap.text));
      if (specOnly) add('spec_changed', `Spec nghiệp vụ đã đổi (chỉ khác mục "Spec đã dùng") — QA quyết: /qa-revise ${task} cập nhật theo spec … | giữ nguyên test case.`);
      else add('requirement_changed', `Requirement đã đổi so với lúc gửi email (bản chụp mới: ${path.relative(root, snapFile)}.new).`);
    }
  }
  // 3. Test case
  const tcFile = path.join(p, 'test-cases', `${task}.md`);
  if (!existsSync(tcFile) || fingerprintFile(tcFile) !== pr.testCaseFp) add('testcase_changed', 'Test case đã đổi so với email.');
  if (t.specChange) add('spec_change_pending', `Spec đổi chưa được QA quyết (specChange) — /qa-revise ${task} cập nhật theo spec … | giữ nguyên test case.`);

  // 4. Kết quả
  if (pr.kind !== 'testcase') {
    const env = pr.kind === 'dev_result' ? 'dev' : 'prd';
    const lr = t.lastRun;
    if (!lr || lr.runId !== pr.runId) add('newer_run', `Có lần chạy khác lần trong email (email: ${pr.runId}, hiện tại: ${lr?.runId ?? 'không có'}).`);
    const resFile = lr?.resultFile && path.resolve(root, lr.resultFile);
    if (!resFile || !existsSync(resFile) || fingerprintFile(resFile) !== pr.resultFp) add('result_changed', 'Báo cáo kết quả đã đổi / không còn so với email.');
    // runId = mã cả lượt (run-group); file kết quả từng lần chạy đứng tên theo runIds.
    const ids = pr.runIds ?? [pr.runId];
    const runList = ids.map((id) => path.join(p, 'state', 'runs', `${id}.json`)).map((f) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null));
    const missing = ids.filter((_, i) => !runList[i]);
    const starts = runList.filter(Boolean).map((r) => Date.parse(r.startedAt ?? '')).filter((x) => !Number.isNaN(x));
    if (missing.length) add('run_missing', `Không thấy lần chạy ${missing.join(', ')} trong state/runs/.`);
    else if (!starts.length) add('run_missing', 'Không xác định được thời điểm chạy.');
    else if (now - Math.min(...starts) > RESULT_TTL_MS) add('result_expired', `Kết quả đã quá 24 giờ (chạy lúc ${new Date(Math.min(...starts)).toISOString()}) — phải chạy lại.`);
    if (lr && lr.runId === pr.runId) {
      try {
        let classify = {};
        if (lr.classifyFile && existsSync(path.resolve(root, lr.classifyFile))) classify = JSON.parse(readFileSync(path.resolve(root, lr.classifyFile), 'utf8'));
        const m = buildMatrix({ root, key, task, env, runIds: lr.runIds ?? [lr.runId], classify, noRegressionTests: !!lr.noRegressionTests, now });
        if (m.result !== pr.result) add('result_recomputed', `Tính lại bằng case-matrix ra "${m.result}", email ghi "${pr.result}" (vd. kết quả test tay hết hạn).`);
      } catch (e) {
        add('matrix_error', `Không tính lại được kết quả: ${e.message}`);
      }
    }
    for (const r of runList.filter(Boolean)) {
      if (r.deploy?.status === 'changed') add('deploy_changed_during_run', `Phiên bản deploy đổi trong lúc chạy ${r.runId}.`);
      if (r.deploy?.status === 'unknown') add('deploy_unknown_during_run', `Không đọc được phiên bản deploy lúc chạy ${r.runId} — không coi là "không đổi".`);
      if (r.integrity?.violations?.length) add('integrity', `File bảo vệ bị đổi trong lúc chạy ${r.runId}.`);
    }
    if (!deploy?.supported) notes.push(`Chưa kiểm tra được phiên bản deploy ${env.toUpperCase()} (hệ thống chưa hỗ trợ) — chỉ áp dụng giới hạn 24 giờ.`);
    else if (deploy.version == null) add('deploy_unknown', `Không đọc được phiên bản deploy ${env.toUpperCase()} hiện tại (${deploy.error ?? 'lỗi'}) — coi như đã đổi.`);
    else if (deploy.version !== pr.deployVersion) add('deploy_changed', `Phiên bản deploy ${env.toUpperCase()} đã đổi: lúc chạy ${pr.deployVersion ?? '(không rõ)'}, hiện tại ${deploy.version}.`);
    else if (deploy.scope && deploy.scope !== 'full') notes.push(`Phiên bản deploy chỉ phản ánh phần ${deploy.scope}.`);
  }
  return { diffs, notes, partialWrites };
}

export function verifyApproval(t, code, now) {
  const a = t?.approval;
  const pr = t?.pendingReview;
  if (!a || !pr) return 'chưa có dấu duyệt (chạy approve-check trước)';
  if (a.code !== code || pr.reviewCode !== code) return `mã duyệt không khớp (dấu duyệt: ${a.code}, việc đang chờ: ${pr.reviewCode}, yêu cầu: ${code})`;
  if (a.pendingCreatedAt !== pr.createdAt) return 'việc chờ duyệt đã đổi sau khi kiểm tra';
  if (now > Date.parse(a.expiresAt)) return `dấu duyệt đã hết hạn (${a.expiresAt}) — chạy lại approve-check`;
  return null;
}

export async function main(argv, { root = repo, getDeploy = getDeployVersion } = {}) {
  const { values, positionals } = parseArgs({ args: argv, allowPositionals: true, options: { tracker: { type: 'string' }, now: { type: 'string' }, verify: { type: 'string' } } });
  const [key, task] = positionals;
  if (!key || !KEY_RE.test(key) || !task || !existsSync(path.join(root, 'projects', key, 'project.json'))) return { code: 2, out: { ok: false, error: 'Cách dùng: node scripts/approve-check.mjs <key> <TASK> [--tracker <file>] | --verify <Mã duyệt>' } };
  if (process.env.QA_AUTO_RUN === '1') return { code: 4, out: { ok: false, error: 'Lượt tự động không được duyệt / ghi tracker (CLAUDE.md 2.1).' } };
  const now = values.now ? Date.parse(values.now) : Date.now();
  const state = readState(root, key);
  const t = state.tasks?.[task];
  if (!t) return { code: 4, out: { ok: false, error: `Không có task ${task} trong state.` } };
  if (values.verify) {
    const why = verifyApproval(t, values.verify, now);
    return { code: why ? 4 : 0, out: why ? { ok: false, error: `KHÔNG ghi tracker: ${why}.` } : { ok: true, reviewCode: values.verify } };
  }
  const raw = values.tracker ? JSON.parse(readFileSync(path.resolve(root, values.tracker), 'utf8')) : null;
  const pr = t.pendingReview;
  const env = pr?.kind === 'prd_result' ? 'prd' : 'dev';
  const deploy = pr && pr.kind !== 'testcase' ? await getDeploy(key, env) : null;
  const { diffs, notes, partialWrites } = compare({ root, key, task, t, raw, deploy, now });
  const ok = diffs.length === 0;
  if (ok) {
    const iso = new Date(now).toISOString();
    await updateState(root, key, (s) => {
      const cur = s.tasks[task];
      if (cur.pendingReview?.createdAt !== pr.createdAt) throw new Error('Việc chờ duyệt vừa đổi trong lúc kiểm tra — chạy lại.');
      cur.approval = { code: pr.reviewCode, at: iso, expiresAt: new Date(now + APPROVAL_TTL_MS).toISOString(), pendingCreatedAt: pr.createdAt, by: 'QA /qa-approve' };
    }, { now: new Date(now) });
  }
  return { code: ok ? 0 : 4, out: { ok, kind: pr?.kind ?? null, reviewCode: pr?.reviewCode ?? null, differences: diffs, notes, partialWrites } };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  try {
    const { code, out } = await main(process.argv.slice(2));
    console.log(JSON.stringify(out));
    process.exit(code);
  } catch (e) {
    console.log(JSON.stringify({ ok: false, error: e.message }));
    process.exit(1);
  }
}
