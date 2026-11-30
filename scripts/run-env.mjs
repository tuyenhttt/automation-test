// Chạy Playwright cho 1 project + 1 môi trường.
//   node scripts/run-env.mjs <project> <dev|prd> [tùy chọn QA] [tham số playwright...]
//   npm run qa -- sat dev --grep @SAT-897
//   npm run qa -- sat prd --grep @SAT-897      (chỉ chạy test @prd-safe, chỉ đọc)
//
// Tùy chọn QA (script tự bỏ ra trước khi gọi Playwright):
//   --run-group <mã>   gộp các lần chạy của cùng 1 lượt qa-run (vd. SAT-897-20261130-0905) → phát hiện test không ổn định
//   --label <nhóm>     feature | smoke | regression | rerun | probe … (ghi vào kết quả lần chạy)
//   --guard-probe      (chỉ PRD) chạy spec kiểm chứng chốt chặn tests/_guard/ (@prd-guard) — QA chạy trước khi bật PRD
//
// Mỗi lần chạy (trừ --list) lưu tóm tắt vào projects/<project>/state/runs/<runId>.json và in dòng "QA_RUN_ID=<runId>".
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { getDeployVersion } from './deploy-version.mjs';
import { cleanChildEnv, KEY_RE, projectDir, repo, stamp } from './lib.mjs';

const [project, env, ...rest] = process.argv.slice(2);
if (!project || !KEY_RE.test(project) || !existsSync(`projects/${project}/project.json`)) {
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
for (let i = 0; i < rest.length; i += 1) {
  const a = rest[i];
  if (a === '--run-group') runGroup = rest[++i] ?? null;
  else if (a === '--label') label = rest[++i] ?? null;
  else if (a === '--guard-probe') guardProbe = true;
  else args.push(a);
}
if (guardProbe && env !== 'prd') {
  console.error('--guard-probe chỉ dùng với prd.');
  process.exit(1);
}
const listOnly = args.includes('--list');

const extraEnv = { QA_PROJECT: project, TEST_ENV: env };
if (env === 'prd') {
  // 1. Kiểm tra tĩnh: spec @prd-safe / @prd-guard và mọi file chúng import không đi vòng chốt chặn.
  const check = spawnSync(process.execPath, ['scripts/check-prd-safe.mjs', project], { stdio: 'inherit' });
  if (check.status !== 0) process.exit(check.status ?? 1);
  // 2. Tự kiểm tra chốt chặn OFFLINE (không gửi request nào ra mạng) — chốt chặn hỏng → không chạy PRD.
  if (!listOnly) {
    const self = spawnSync(process.execPath, ['scripts/prd-guard-selftest.mjs', project, '--quiet'], { stdio: 'inherit' });
    if (self.status !== 0) {
      console.error('❌ Chốt chặn PRD tự kiểm tra thất bại — KHÔNG chạy PRD.');
      process.exit(self.status ?? 1);
    }
  }
  extraEnv.CONFIRM_PRD = 'yes';
  if (guardProbe) extraEnv.QA_GUARD_PROBE = '1';
  console.log(
    guardProbe
      ? `⚠️  PRD "${project}": chạy KIỂM CHỨNG CHỐT CHẶN (@prd-guard, chỉ đọc).`
      : `⚠️  Đang chạy trên PRD của project "${project}" — chỉ test gắn @prd-safe (chỉ đọc).`,
  );
}

let runId = null;
let before = null;
if (!listOnly) {
  runId = `${stamp()}-${env}`;
  for (let n = 2; existsSync(path.join(projectDir(project), 'state', 'runs', `${runId}.json`)); n += 1) {
    runId = `${stamp()}-${env}-${n}`;
  }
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

if (runId) {
  const after = await getDeployVersion(project, env);
  const file = path.join(projectDir(project), 'state', 'runs', `${runId}.json`);
  const changed = before.supported && after.version !== before.version;
  if (existsSync(file)) {
    const data = JSON.parse(readFileSync(file, 'utf8'));
    data.deploy = {
      supported: before.supported,
      scope: before.scope,
      before: before.version,
      after: after.version,
      error: before.error ?? after.error,
    };
    data.exitCode = result.status;
    writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  }
  if (!before.supported) console.log(`ℹ️  Phiên bản deploy ${env}: hệ thống chưa hỗ trợ (project.json → environments.${env}.version).`);
  else console.log(`ℹ️  Phiên bản deploy ${env} (${before.scope}): ${before.version ?? '?'}${changed ? ` → ${after.version ?? '?'}` : ''}`);
  if (changed) console.log('⚠️  Phiên bản deploy ĐỔI trong lúc chạy → kết quả lần chạy này không dùng để duyệt, chạy lại.');
  console.log(`QA_RUN_ID=${runId}`);
}
process.exit(result.status ?? 1);
