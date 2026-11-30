// Chạy Playwright cho 1 project + 1 môi trường.
//   node scripts/run-env.mjs <project> <dev|prd> [tùy chọn QA] [tham số playwright...]
//   npm run qa -- sat dev --grep @SAT-897
//   npm run qa -- sat prd --grep @SAT-897      (chỉ chạy test @prd-safe, chỉ đọc)
//
// Tùy chọn QA (script tự bỏ ra trước khi gọi Playwright):
//   --run-group <mã>   gộp các lần chạy của cùng 1 lượt qa-run (vd. SAT-897-20261130-0905) → phát hiện test không ổn định
//   --label <nhóm>     feature | smoke | regression | rerun | probe … (ghi vào kết quả lần chạy)
//   --guard-probe      (chỉ PRD) chạy spec kiểm chứng chốt chặn tests/_guard/ (@prd-guard) — QA chạy trước khi bật PRD
//   --lock-wait <phút> thời gian chờ tối đa khi project đang có lượt chạy test khác (mặc định 20)
//
// Trình tự: khóa chạy test của project (logs/run-<project>.lock) → kiểm tra script (scripts/script-lint.mjs) →
// [PRD: kiểm tra an toàn + danh sách file được nạp, tự kiểm tra chốt chặn offline] → chụp file bảo vệ + phiên bản deploy →
// Playwright → phiên bản deploy sau khi chạy + đối chiếu file bảo vệ → ghi vào state/runs/<runId>.json → trả khóa.
// Mỗi lần chạy (trừ --list) lưu tóm tắt vào projects/<project>/state/runs/<runId>.json và in dòng "QA_RUN_ID=<runId>".
// Mã thoát: mã của Playwright; 3 = project đang có lượt chạy khác (chờ quá lâu); 4 = file bảo vệ bị đổi trong lúc chạy.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { getDeployVersion } from './deploy-version.mjs';
import { diffSnapshots, protectedFiles, snapshotFiles } from './integrity.mjs';
import { cleanChildEnv, KEY_RE, projectDir, repo, stamp } from './lib.mjs';
import { acquireRunLock } from './run-lock.mjs';

const [project, env, ...rest] = process.argv.slice(2);
if (!project || !KEY_RE.test(project) || !existsSync(path.join(repo, 'projects', project, 'project.json'))) {
  console.error('Cách dùng: npm run qa -- <project> <dev|prd> [tham số playwright]');
  console.error('  <project> = tên thư mục trong projects/ (vd. sat)');
  process.exit(1);
}
if (env !== 'dev' && env !== 'prd') {
  console.error('Môi trường phải là "dev" hoặc "prd".');
  process.exit(1);
}

const args = [];
let runGroup = null;
let label = null;
let guardProbe = false;
let lockWaitMin = 20;
for (let i = 0; i < rest.length; i += 1) {
  const a = rest[i];
  if (a === '--run-group') runGroup = rest[++i] ?? null;
  else if (a === '--label') label = rest[++i] ?? null;
  else if (a === '--guard-probe') guardProbe = true;
  else if (a === '--lock-wait') lockWaitMin = Number(rest[++i] ?? 20);
  else args.push(a);
}
if (guardProbe && env !== 'prd') {
  console.error('--guard-probe chỉ dùng với prd.');
  process.exit(1);
}
const listOnly = args.includes('--list');

// 1. Khóa chạy test của project (không cần cho --list: không xóa test-results, không đăng nhập).
const lock = listOnly
  ? { ok: true, release: () => {} }
  : await acquireRunLock({ root: repo, key: project, label: `${env}${label ? ` ${label}` : ''}${runGroup ? ` ${runGroup}` : ''}`, waitMs: lockWaitMin * 60 * 1000 });
if (!lock.ok) {
  console.error(`⛔ ${lock.message}`);
  process.exit(3);
}

let exitCode = 1;
const checkedList = path.join(repo, 'logs', `prd-checked-${project}-${process.pid}.json`);
try {
  exitCode = await main();
} finally {
  lock.release();
  rmSync(checkedList, { force: true });
}
process.exit(exitCode);

async function main() {
  // 2. Kiểm tra tĩnh mọi file test / Page Object của project (DEV + PRD).
  const lint = spawnSync(process.execPath, [path.join(repo, 'scripts', 'script-lint.mjs'), project], { stdio: 'inherit', cwd: repo });
  if (lint.status !== 0) {
    console.error('❌ Kiểm tra script thất bại — sửa các lỗi trên rồi chạy lại (lỗi script, không phải bug ứng dụng).');
    return lint.status ?? 1;
  }

  const extraEnv = { QA_PROJECT: project, TEST_ENV: env };
  if (env === 'prd') {
    // 3a. Kiểm tra tĩnh spec @prd-safe / @prd-guard + setup PRD và mọi file chúng import; ghi danh sách file được nạp.
    const check = spawnSync(process.execPath, [path.join(repo, 'scripts', 'check-prd-safe.mjs'), project, '--out', checkedList], { stdio: 'inherit', cwd: repo });
    if (check.status !== 0) return check.status ?? 1;
    // 3b. Tự kiểm tra chốt chặn OFFLINE (không gửi request nào ra mạng) — chốt chặn hỏng → không chạy PRD.
    if (!listOnly) {
      const self = spawnSync(process.execPath, [path.join(repo, 'scripts', 'prd-guard-selftest.mjs'), project, '--quiet'], { stdio: 'inherit', cwd: repo });
      if (self.status !== 0) {
        console.error('❌ Chốt chặn PRD tự kiểm tra thất bại — KHÔNG chạy PRD.');
        return self.status ?? 1;
      }
    }
    extraEnv.CONFIRM_PRD = 'yes';
    extraEnv.QA_PRD_CHECKED = checkedList;
    if (guardProbe) extraEnv.QA_GUARD_PROBE = '1';
    // Chưa phải "đang chạy PRD": playwright.config.ts còn kiểm tra readOnly / URL / apiHosts / kiểm chứng chốt chặn
    // và tự in thông báo chạy PRD khi tất cả đạt.
    console.log(`🔒 PRD "${project}": kiểm tra tĩnh${listOnly ? '' : ' + tự kiểm tra chốt chặn'} đạt — playwright.config.ts kiểm tra tiếp điều kiện bật PRD…`);
  }

  let runId = null;
  let before = null;
  let protectedBefore = null;
  if (!listOnly) {
    runId = `${stamp()}-${env}`;
    for (let n = 2; existsSync(path.join(projectDir(project), 'state', 'runs', `${runId}.json`)); n += 1) {
      runId = `${stamp()}-${env}-${n}`;
    }
    protectedBefore = snapshotFiles(protectedFiles(repo, project));
    before = await getDeployVersion(project, env);
    Object.assign(extraEnv, {
      QA_RUN_ID: runId,
      QA_RUN_GROUP: runGroup ?? '',
      QA_RUN_LABEL: guardProbe ? 'probe' : (label ?? ''),
      QA_DEPLOY_VERSION: before.version ?? '',
      QA_RUN_ARGS: args.join(' ').slice(0, 300),
    });
  }

  // Windows chạy qua cmd (shell) → bọc ngoặc kép tham số có ký tự đặc biệt (vd. --grep "@a|@b", regex có ngoặc).
  const quote = (a) => (process.platform === 'win32' && /[\s&|<>^()"]/.test(a) ? `"${a.replace(/"/g, '\\"')}"` : a);
  const result = spawnSync('npx', ['playwright', 'test', ...args.map(quote)], {
    stdio: 'inherit',
    shell: process.platform === 'win32',
    cwd: repo,
    env: { ...cleanChildEnv(), ...extraEnv },
  });
  if (!runId) return result.status ?? 1;

  const after = await getDeployVersion(project, env);
  const file = path.join(projectDir(project), 'state', 'runs', `${runId}.json`);
  // Phiên bản deploy: unsupported (chưa cấu hình) · unknown (không đọc được trước/sau → KHÔNG coi là "không đổi") ·
  // changed · same.
  const status = !before.supported ? 'unsupported' : before.version == null || after.version == null ? 'unknown' : before.version !== after.version ? 'changed' : 'same';
  // File bảo vệ: so cả file mới xuất hiện (trừ file kết quả của chính lần chạy này).
  const afterFiles = protectedFiles(repo, project).filter((f) => path.resolve(f) !== path.resolve(file));
  const keys = new Set([...protectedBefore.keys(), ...afterFiles]);
  for (const f of keys) if (!protectedBefore.has(f)) protectedBefore.set(f, null);
  const violations = diffSnapshots(protectedBefore, snapshotFiles([...keys]), repo);
  if (existsSync(file)) {
    const data = JSON.parse(readFileSync(file, 'utf8'));
    data.deploy = {
      supported: before.supported,
      scope: before.scope,
      before: before.version,
      after: after.version,
      status,
      error: before.error ?? after.error,
    };
    data.integrity = { checked: keys.size, violations };
    data.exitCode = result.status;
    writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  }
  if (status === 'unsupported') console.log(`ℹ️  Phiên bản deploy ${env}: hệ thống chưa hỗ trợ (project.json → environments.${env}.version).`);
  else console.log(`ℹ️  Phiên bản deploy ${env} (${before.scope}): ${before.version ?? '?'}${status === 'changed' ? ` → ${after.version ?? '?'}` : ''}`);
  if (status === 'changed') console.log('⚠️  Phiên bản deploy ĐỔI trong lúc chạy → kết quả lần chạy này không dùng để duyệt, chạy lại.');
  if (status === 'unknown') console.log(`⚠️  KHÔNG đọc được phiên bản deploy (${before.error ?? after.error ?? 'không rõ'}) → không xác nhận được deploy không đổi; kết quả không dùng để duyệt khi chưa đọc lại được.`);
  if (violations.length) {
    console.error(`⛔ File bảo vệ bị thay đổi trong lúc chạy test: ${violations.join(', ')} — kết quả lần chạy này không dùng để duyệt. Kiểm tra code test / phiên làm việc khác.`);
  }
  console.log(`QA_RUN_ID=${runId}`);
  return violations.length ? 4 : (result.status ?? 1);
}
