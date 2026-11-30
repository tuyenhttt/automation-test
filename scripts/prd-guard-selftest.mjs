// Tự kiểm tra chốt chặn PRD — OFFLINE (không mở PRD, không cần đăng nhập, không request nào ra mạng).
//   npm run qa:selftest -- <project>        (run-env.mjs tự chạy trước mỗi lần chạy PRD; lỗi → không chạy PRD)
// Gồm: (1) PRD_READONLY_POST_PATHS của project không quá rộng; (2) scripts/selftest/*.selftest.ts.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { cleanChildEnv, KEY_RE, readProjectEnv, repo } from './lib.mjs';

const [key, ...flags] = process.argv.slice(2);
if (!key || !KEY_RE.test(key) || !existsSync(`${repo}/projects/${key}/project.json`)) {
  console.error('Cách dùng: npm run qa:selftest -- <project>');
  process.exit(2);
}
const quiet = flags.includes('--quiet');

// (1) Đường dẫn POST "chỉ đọc" phải cụ thể: không được khớp "/", đường dẫn bất kỳ, hay chuỗi rỗng.
const raw = readProjectEnv(key, 'prd').PRD_READONLY_POST_PATHS ?? '';
const tooBroad = [];
for (const p of raw.split(',').map((s) => s.trim()).filter(Boolean)) {
  let re;
  try {
    re = new RegExp(`^(?:${p})$`);
  } catch {
    tooBroad.push(`${p} (regex sai)`);
    continue;
  }
  if (['/', '', '/__guard_probe__/delete', '/api/anything/delete'].some((s) => re.test(s)) || !p.startsWith('/')) {
    tooBroad.push(p);
  }
}
if (tooBroad.length) {
  console.error(`❌ PRD_READONLY_POST_PATHS (projects/${key}/.env.prd) quá rộng hoặc sai: ${tooBroad.join(' · ')}`);
  console.error('   Mỗi mục phải là đường dẫn cụ thể bắt đầu bằng "/" (khớp toàn bộ), đã được QA xác nhận là chỉ đọc.');
  process.exit(1);
}

// (2) Bộ tự kiểm tra trong trình duyệt + hàm thuần.
const r = spawnSync('npx', ['playwright', 'test', '-c', 'scripts/selftest/playwright.config.ts'], {
  stdio: 'inherit',
  shell: process.platform === 'win32',
  cwd: repo,
  // QA_PRD_SELFTEST: bộ tự kiểm tra chạy file ngoài danh sách check-prd-safe (offline) — playwright.config.ts chính từ chối biến này.
  env: { ...cleanChildEnv(), QA_PROJECT: key, TEST_ENV: 'prd', QA_PRD_SELFTEST: '1', QA_SELFTEST_QUIET: quiet ? '1' : '0' },
});
if (r.status === 0) console.log(`✅ Chốt chặn PRD tự kiểm tra (offline) — ${key}: OK`);
process.exit(r.status ?? 1);
