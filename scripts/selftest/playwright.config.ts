// Cấu hình RIÊNG cho bộ tự kiểm tra chốt chặn PRD (offline). Chạy qua: npm run qa:selftest -- <project>
// (scripts/prd-guard-selftest.mjs đặt QA_PROJECT, TEST_ENV=prd). KHÔNG dùng để chạy test của project.
import { defineConfig, devices } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const PROJECT = process.env.QA_PROJECT ?? '';
const repo = path.resolve(__dirname, '..', '..');
const project = JSON.parse(fs.readFileSync(path.join(repo, 'projects', PROJECT, 'project.json'), 'utf8'));
if (process.env.TEST_ENV !== 'prd') throw new Error('Selftest phải chạy với TEST_ENV=prd (qua scripts/prd-guard-selftest.mjs).');

export default defineConfig({
  testDir: __dirname,
  testMatch: /.*\.selftest\.ts$/,
  outputDir: path.join(repo, 'test-results', '_selftest', PROJECT),
  workers: 1,
  retries: 0,
  reporter: process.env.QA_SELFTEST_QUIET === '1' ? [['dot']] : [['list']],
  use: {
    ...devices['Desktop Chrome'],
    baseURL: project.environments.prd.url,
    // OFFLINE: trình duyệt không phân giải được tên miền nào → không request nào ra mạng, kể cả khi chốt chặn hỏng.
    launchOptions: { args: ['--host-resolver-rules=MAP * ~NOTFOUND'] },
  },
});
