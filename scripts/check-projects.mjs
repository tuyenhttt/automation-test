// Kiểm tra cấu hình + state của MỌI project (hoặc 1 project) — chạy đầu mỗi lượt tự động (run-daily.ps1) và trong qa-daily.
//   node scripts/check-projects.mjs [<project>]          kiểm tra, in "OK|WARN|ERROR <project>: …", lỗi → mã thoát 1
//   node scripts/check-projects.mjs --list-enabled        in key các project "enabled": true (mỗi dòng 1 key)
//   node scripts/check-projects.mjs --repair --backup     state/tasks.json hỏng → giữ bản hỏng, khôi phục từ tasks.json.bak;
//                                                         state hợp lệ → sao lưu sang tasks.json.bak
// Không in giá trị trong .env.* (chỉ kiểm tra tên biến có tồn tại).
import { copyFileSync, existsSync, readFileSync, renameSync, statSync } from 'node:fs';
import path from 'node:path';
import { KEY_RE, listProjectKeys, projectDir, readProjectEnv, repo, stamp } from './lib.mjs';
import { STATUSES as STATUS_LIST } from './qa-state.mjs';

// utils/guard-config.ts dùng chung với playwright.config.ts (Node 24 chạy TypeScript trực tiếp) — tắt cảnh báo thử nghiệm.
const emit = process.emitWarning;
process.emitWarning = (w, ...rest) => (/type strip/i.test(String(w)) ? undefined : emit.call(process, w, ...rest));
const { guardFingerprint } = await import('../utils/guard-config.ts');

const args = process.argv.slice(2);

//   node scripts/check-projects.mjs <project> --guard-fp   in dấu vân tay chốt chặn hiện tại (ghi vào guardVerified.guardFp)
if (args.includes('--guard-fp')) {
  const k = args.find((a) => !a.startsWith('--'));
  if (!k || !KEY_RE.test(k)) {
    console.error('Cách dùng: node scripts/check-projects.mjs <project> --guard-fp');
    process.exit(2);
  }
  console.log(guardFingerprint(repo, JSON.parse(readFileSync(path.join(projectDir(k), 'project.json'), 'utf8'))));
  process.exit(0);
}
const only = args.find((a) => !a.startsWith('--'));
const REPAIR = args.includes('--repair');
const BACKUP = args.includes('--backup');

const ROLES = ['inProgress', 'inReviewDev', 'readyForPrd', 'inReviewPrd', 'done', 'stopped', 'paused'];
const STATUSES = new Set(STATUS_LIST);
const sleepSync = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

const results = new Map(); // key → { errors: [], warns: [], cfg }
const add = (key, kind, msg) => {
  if (!results.has(key)) results.set(key, { errors: [], warns: [], cfg: null });
  results.get(key)[kind].push(msg);
};

function readJson(file) {
  return JSON.parse(readFileSync(file, 'utf8'));
}

const keys = listProjectKeys();

if (args.includes('--list-enabled')) {
  for (const key of keys) {
    try {
      if (readJson(path.join(projectDir(key), 'project.json')).enabled === true) console.log(key);
    } catch {
      /* cấu hình hỏng → không liệt kê; lần kiểm tra đầy đủ sẽ báo lỗi */
    }
  }
  process.exit(0);
}

for (const key of keys) {
  results.set(key, { errors: [], warns: [], cfg: null });
  const dir = projectDir(key);
  if (!KEY_RE.test(key)) add(key, 'errors', 'tên thư mục project chỉ được dùng a-z, 0-9, "-"');
  const cfgFile = path.join(dir, 'project.json');
  if (!existsSync(cfgFile)) {
    add(key, 'errors', 'thiếu project.json');
    continue;
  }
  let cfg;
  try {
    cfg = readJson(cfgFile);
  } catch (e) {
    add(key, 'errors', `project.json không đọc được: ${e.message}`);
    continue;
  }
  results.get(key).cfg = cfg;
  if (cfg.key !== key) add(key, 'errors', `project.json → key "${cfg.key}" khác tên thư mục "${key}"`);
  if (typeof cfg.enabled !== 'boolean') add(key, 'errors', 'enabled phải là true/false');
  const tr = cfg.tracker ?? {};
  if (!tr.type || !tr.team) add(key, 'errors', 'thiếu tracker.type / tracker.team');
  if (!/^[A-Z][A-Z0-9]*$/.test(tr.issuePrefix ?? '')) add(key, 'errors', 'tracker.issuePrefix phải là chữ in hoa (vd. SAT)');
  for (const r of ROLES) if (!tr.statuses?.[r]) add(key, 'errors', `thiếu tracker.statuses.${r}`);
  if (tr.projectFilter == null) add(key, 'warns', 'tracker.projectFilter = null → chỉ quét, không xử lý task');

  const dev = cfg.environments?.dev ?? {};
  const prd = cfg.environments?.prd ?? {};
  let devHost;
  let prdHost;
  try {
    devHost = new URL(dev.url).hostname;
    prdHost = new URL(prd.url).hostname;
    if (new URL(prd.url).protocol !== 'https:') add(key, 'errors', 'environments.prd.url phải là https');
  } catch {
    add(key, 'errors', 'environments.dev.url / prd.url không hợp lệ');
  }
  if (!dev.hostMustStartWith) add(key, 'errors', 'thiếu environments.dev.hostMustStartWith');
  else if (devHost && !devHost.startsWith(dev.hostMustStartWith)) add(key, 'errors', 'URL DEV không khớp hostMustStartWith');
  if (devHost && devHost === prdHost) add(key, 'errors', 'URL DEV trùng PRD');
  if (prd.readOnly !== true) add(key, 'errors', 'environments.prd.readOnly phải là true');
  if (!Array.isArray(prd.apiHosts)) add(key, 'warns', 'chưa khai báo environments.prd.apiHosts → chưa chạy được PRD');
  if (!Array.isArray(dev.apiHosts)) add(key, 'warns', 'chưa khai báo environments.dev.apiHosts → chốt phạm vi ghi DEV chỉ áp dụng cho host app');
  const guardFp = guardFingerprint(repo, cfg);
  if (!prd.guardVerified) add(key, 'warns', 'chốt chặn PRD chưa được QA kiểm chứng (environments.prd.guardVerified) → chưa chạy được PRD');
  else if (prd.guardVerified.guardFp !== guardFp) {
    add(key, 'warns', 'chốt chặn PRD hoặc cấu hình phạm vi đã đổi sau lần QA kiểm chứng → phải kiểm chứng lại (--guard-probe) mới chạy được PRD');
  }
  if (prd.accountReadOnly !== true) add(key, 'warns', 'tài khoản PRD chưa xác nhận chỉ đọc → coi như có quyền ghi (mọi chốt chặn bắt buộc)');
  for (const p of cfg.scopeUrlPatterns ?? []) {
    try {
      new RegExp(p.pattern);
    } catch {
      add(key, 'errors', `scopeUrlPatterns: regex sai "${p.pattern}"`);
    }
    if (!['url', 'body', undefined].includes(p.in)) add(key, 'errors', `scopeUrlPatterns: "in" phải là url | body`);
    if (!cfg.prdScopes?.[p.kind]) add(key, 'errors', `scopeUrlPatterns: loại "${p.kind}" chưa có trong prdScopes`);
    if (!Array.isArray(cfg.devWriteScopes?.[p.kind])) add(key, 'warns', `scopeUrlPatterns: loại "${p.kind}" chưa có trong devWriteScopes → mọi request ghi chứa ${p.kind} ID trên DEV bị chặn`);
  }
  if (!cfg.scopeUrlPatterns?.length) add(key, 'warns', 'chưa khai báo scopeUrlPatterns → chưa chặn phạm vi client/salon ở mức request');
  if (!(cfg.devTestData?.kinds ?? []).length) add(key, 'warns', 'devTestData.kinds trống → chưa test nào được tạo dữ liệu trên DEV');

  // Spec nghiệp vụ (CLAUDE.md 5.4) — scripts/fetch-spec.mjs
  if (cfg.spec) {
    const KNOWN_SPEC_TYPES = ['aisocial-hub'];
    if (!KNOWN_SPEC_TYPES.includes(cfg.spec.type)) add(key, 'errors', `spec.type "${cfg.spec.type}" chưa được fetch-spec.mjs hỗ trợ`);
    try {
      if (new URL(cfg.spec.url).protocol !== 'https:') add(key, 'warns', 'spec.url không phải https');
    } catch {
      add(key, 'errors', 'spec.url không hợp lệ');
    }
    if (!cfg.spec.platformScope) add(key, 'warns', 'chưa khai báo spec.platformScope → test case không lọc được theo nền tảng');
    if (!existsSync(path.join(dir, 'spec', 'manifest.json'))) add(key, 'warns', 'chưa có bản sao spec (spec/manifest.json) → chạy node scripts/fetch-spec.mjs ' + key);
  }

  const envDev = readProjectEnv(key, 'dev');
  const envPrd = readProjectEnv(key, 'prd');
  if (!existsSync(path.join(dir, '.env.dev'))) add(key, 'warns', 'thiếu .env.dev');
  for (const v of ['TEST_USER_EMAIL', 'TEST_USER_PASSWORD']) {
    if (v in envDev && !envDev[v]) add(key, 'warns', `${v} trong .env.dev đang trống → chưa đăng nhập DEV được`);
  }
  if (dev.urlEnvVar && envDev[dev.urlEnvVar]) {
    try {
      const h = new URL(envDev[dev.urlEnvVar]).hostname;
      if (!h.startsWith(dev.hostMustStartWith ?? '\u0000') || h === prdHost) add(key, 'errors', `${dev.urlEnvVar} trong .env.dev không phải URL DEV`);
    } catch {
      add(key, 'errors', `${dev.urlEnvVar} trong .env.dev không phải URL hợp lệ`);
    }
  }
  for (const [kind, envVar] of Object.entries(cfg.prdScopes ?? {})) {
    if (!envPrd[envVar]) add(key, 'warns', `phạm vi PRD "${kind}": chưa có ${envVar} trong .env.prd (test PRD sẽ dừng)`);
  }
  if (!cfg.prdScopes || Object.keys(cfg.prdScopes).length === 0) add(key, 'warns', 'chưa khai báo prdScopes');

  // State
  const stateFile = path.join(dir, 'state', 'tasks.json');
  const bak = `${stateFile}.bak`;
  if (!existsSync(stateFile)) {
    add(key, 'errors', 'thiếu state/tasks.json');
    continue;
  }
  let state;
  let readErr = null;
  // D2: phiên chat / qa-state.mjs có thể đang ghi đúng lúc này → đọc lại vài lần trước khi coi là hỏng.
  for (let i = 0; i < 4 && !state; i += 1) {
    if (i) sleepSync(1000);
    try {
      state = readJson(stateFile);
    } catch (e) {
      readErr = e;
    }
  }
  if (!state) {
    const e = readErr;
    let restored = false;
    const recent = Date.now() - statSync(stateFile).mtimeMs < 60_000;
    if (REPAIR && recent) add(key, 'errors', `state/tasks.json không đọc được (${e.message}) nhưng vừa được ghi < 60 giây — KHÔNG khôi phục lượt này (có thể phiên khác đang ghi); để lượt sau.`);
    if (REPAIR && !recent && existsSync(bak)) {
      try {
        readJson(bak);
        const broken = `${stateFile}.broken-${stamp()}`;
        renameSync(stateFile, broken);
        copyFileSync(bak, stateFile);
        state = readJson(stateFile);
        restored = true;
        add(key, 'warns', `state/tasks.json hỏng (${e.message}) → đã giữ bản hỏng ${path.basename(broken)} và KHÔI PHỤC từ tasks.json.bak (lượt trước). Cần QA xem lại.`);
      } catch {
        /* bản sao lưu cũng hỏng */
      }
    }
    if (!restored) {
      if (!(REPAIR && recent)) add(key, 'errors', `state/tasks.json không đọc được: ${e.message}`);
      continue;
    }
  }
  if ((state.specFetch?.failCount ?? 0) >= 3) add(key, 'warns', `lấy spec lỗi ${state.specFetch.failCount} lượt liền (lần đạt gần nhất: ${state.specFetch.lastOkAt ?? 'chưa có'})`);
  const prefix = tr.issuePrefix;
  for (const [taskId, t] of Object.entries(state.tasks ?? {})) {
    if (!new RegExp(`^${prefix}-(\\d+|SMOKE)$`).test(taskId)) add(key, 'errors', `task "${taskId}" không thuộc project (tiền tố ${prefix}) — có thể ghi nhầm project`);
    if (!STATUSES.has(t.status)) add(key, 'errors', `task ${taskId}: status "${t.status}" không hợp lệ`);
  }
  if (BACKUP && results.get(key).errors.length === 0) copyFileSync(stateFile, bak);
}

// Trùng giữa các project
const seen = { prefix: new Map(), key: new Map(), scope: new Map(), host: new Map() };
for (const [key, r] of results) {
  const cfg = r.cfg;
  if (!cfg) continue;
  const lower = key.toLowerCase();
  if (seen.key.has(lower)) add(key, 'errors', `trùng key với project ${seen.key.get(lower)}`);
  seen.key.set(lower, key);
  const pre = cfg.tracker?.issuePrefix;
  if (pre) {
    if (seen.prefix.has(pre)) {
      add(key, 'errors', `trùng tracker.issuePrefix "${pre}" với project ${seen.prefix.get(pre)}`);
      add(seen.prefix.get(pre), 'errors', `trùng tracker.issuePrefix "${pre}" với project ${key}`);
    }
    seen.prefix.set(pre, key);
  }
  const scope = `${cfg.tracker?.type}:${cfg.tracker?.team}:${JSON.stringify(cfg.tracker?.projectFilter ?? null)}`;
  if (seen.scope.has(scope)) add(key, 'errors', `trùng phạm vi tracker (team + projectFilter) với project ${seen.scope.get(scope)} → 1 task bị xử lý 2 lần`);
  seen.scope.set(scope, key);
  for (const env of ['dev', 'prd']) {
    try {
      const h = new URL(cfg.environments[env].url).hostname;
      if (seen.host.has(h)) add(key, 'warns', `URL ${env} trùng host với project ${seen.host.get(h)} — kiểm tra lại tài khoản / dữ liệu dùng chung`);
      seen.host.set(h, key);
    } catch {
      /* đã báo ở trên */
    }
  }
}

let bad = false;
for (const [key, r] of results) {
  if (only && key !== only) continue;
  if (r.errors.length) bad = true;
  if (!r.errors.length && !r.warns.length) console.log(`OK ${key}`);
  for (const e of r.errors) console.log(`ERROR ${key}: ${e}`);
  for (const w of r.warns) console.log(`WARN ${key}: ${w}`);
}
if (only && !results.has(only)) {
  console.log(`ERROR ${only}: không có thư mục projects/${only}`);
  bad = true;
}
process.exit(bad ? 1 : 0);
