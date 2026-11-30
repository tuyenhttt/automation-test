import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import fs from 'node:fs';
import { guardFingerprint } from './utils/guard-config';

// Chạy qua: npm run qa -- <project> <dev|prd> [tham số playwright]   (scripts/run-env.mjs đặt QA_PROJECT, TEST_ENV, QA_RUN_ID)
// Cấu hình riêng từng project: projects/<project>/project.json (URL, chốt an toàn), .env.<dev|prd> (tài khoản).

const TEST_ENV = (process.env.TEST_ENV || 'dev').toLowerCase();
if (TEST_ENV !== 'dev' && TEST_ENV !== 'prd') {
  throw new Error(`TEST_ENV không hợp lệ: ${TEST_ENV}. Chỉ nhận "dev" hoặc "prd".`);
}

const PROJECT = (process.env.QA_PROJECT || '').trim().toLowerCase();
const projectFile = `projects/${PROJECT}/project.json`;
if (!/^[a-z0-9-]+$/.test(PROJECT) || !fs.existsSync(projectFile)) {
  throw new Error('Thiếu hoặc sai project. Chạy qua: npm run qa -- <project> <dev|prd> [tham số playwright]');
}
const project = JSON.parse(fs.readFileSync(projectFile, 'utf8'));
if (project.key !== PROJECT) {
  throw new Error(`projects/${PROJECT}/project.json có key "${project.key}" khác tên thư mục. Dừng chạy.`);
}
// override: biến trong file của project LUÔN thắng biến môi trường bên ngoài (tránh dùng nhầm tài khoản / URL / phạm vi).
dotenv.config({ path: `projects/${PROJECT}/.env.${TEST_ENV}`, quiet: true, override: true });

const devCfg = project.environments?.dev ?? {};
const prdCfg = project.environments?.prd ?? {};
const prdHost = new URL(prdCfg.url).hostname;

const baseURL =
  TEST_ENV === 'prd' ? prdCfg.url : (devCfg.urlEnvVar && process.env[devCfg.urlEnvVar]) || devCfg.url;
const host = new URL(baseURL).hostname;
const GUARD_PROBE = TEST_ENV === 'prd' && process.env.QA_GUARD_PROBE === '1';

// ───────── Chốt an toàn — KHÔNG gỡ, KHÔNG nới ─────────
if (TEST_ENV === 'dev') {
  const prefix = devCfg.hostMustStartWith;
  if (!prefix || !host.startsWith(prefix)) {
    throw new Error(`TEST_ENV=dev nhưng URL không phải DEV (${baseURL}; cần bắt đầu bằng "${prefix}"). Dừng chạy.`);
  }
  if (host === prdHost) {
    throw new Error(`URL DEV trùng với PRD: ${baseURL}. Dừng chạy.`);
  }
}
if (TEST_ENV === 'prd') {
  if (prdCfg.readOnly !== true) {
    throw new Error(`Project ${PROJECT} chưa khai báo PRD chỉ đọc (environments.prd.readOnly = true). Dừng chạy.`);
  }
  if (new URL(prdCfg.url).protocol !== 'https:' || host !== prdHost) {
    throw new Error(`URL PRD không hợp lệ: ${baseURL}. Dừng chạy.`);
  }
  if (process.env.CONFIRM_PRD !== 'yes') {
    throw new Error('Chạy PRD phải qua lệnh `npm run qa -- <project> prd` (thiếu CONFIRM_PRD=yes). Dừng chạy.');
  }
  // API host của PRD phải được khai báo rõ (mảng, [] = API cùng host app) — nếu không, request ghi tới API sẽ bị
  // coi là "bên thứ ba" (vẫn bị chặn nhưng không làm test FAIL) và không được kiểm tra phạm vi.
  if (!Array.isArray(prdCfg.apiHosts)) {
    throw new Error(
      `Project ${PROJECT} chưa khai báo environments.prd.apiHosts (host API của PRD) [CẦN XÁC NHẬN]. Dừng chạy PRD.`,
    );
  }
  // Chốt chặn phải được QA kiểm chứng thực tế trên PRD (npm run qa -- <project> prd --guard-probe) với ĐÚNG
  // fixtures/test.ts + cấu hình chốt chặn hiện tại (utils/guard-config.ts), rồi mới chạy test PRD thật (CLAUDE.md 3.1).
  const verified = prdCfg.guardVerified;
  if (!GUARD_PROBE && (!verified?.at || verified.guardFp !== guardFingerprint('.', project))) {
    throw new Error(
      `Chốt chặn PRD của project ${PROJECT} chưa được kiểm chứng với phiên bản chốt chặn hiện tại ` +
        `(project.json → environments.prd.guardVerified). QA chạy: npm run qa -- ${PROJECT} prd --guard-probe. Dừng chạy.`,
    );
  }
}

const RUN_ID = process.env.QA_RUN_ID;
const reporters: any[] = [
  ['list'],
  ['html', { open: 'never', outputFolder: `playwright-report/${PROJECT}` }],
];
if (RUN_ID) {
  reporters.push([
    './scripts/reporters/run-summary.mjs',
    {
      file: `projects/${PROJECT}/state/runs/${RUN_ID}.json`,
      meta: {
        runId: RUN_ID,
        project: PROJECT,
        env: TEST_ENV,
        runGroup: process.env.QA_RUN_GROUP || null,
        label: process.env.QA_RUN_LABEL || null,
        deployVersion: process.env.QA_DEPLOY_VERSION || null,
        args: process.env.QA_RUN_ARGS || null,
      },
    },
  ]);
}

export default defineConfig({
  testDir: `./projects/${PROJECT}/tests`,
  // PRD: không bao giờ chạy spec tạm dò locator (không qua kiểm tra tĩnh).
  // DEV: không chạy spec kiểm chứng chốt chặn PRD (tests/_guard/ — chỉ có nghĩa trên PRD).
  testIgnore: TEST_ENV === 'prd' ? ['**/_explore/**'] : ['**/_guard/**'],
  outputDir: `./test-results/${PROJECT}`,
  // Mỗi tài khoản chỉ 1 phiên đăng nhập → không chạy song song.
  fullyParallel: false,
  workers: 1,
  // Không tự chạy lại: test lúc PASS lúc FAIL phải lộ ra (qa-run đánh dấu không ổn định), không được "PASS ở lần 2".
  retries: 0,
  forbidOnly: !!process.env.CI,
  reporter: reporters,
  use: {
    baseURL,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: `setup-${TEST_ENV}`, testMatch: new RegExp(`auth\.${TEST_ENV}\.setup\.ts$`) },
    {
      name: `chromium-${TEST_ENV}`,
      use: { ...devices['Desktop Chrome'], storageState: `playwright/.auth/${PROJECT}-${TEST_ENV}.json` },
      dependencies: [`setup-${TEST_ENV}`],
      // PRD: chỉ chạy test gắn tag @prd-safe (chỉ đọc); chế độ --guard-probe chỉ chạy test @prd-guard.
      // Lọc này cộng thêm với --grep trên dòng lệnh.
      ...(TEST_ENV === 'prd' ? { grep: GUARD_PROBE ? /@prd-guard/ : /@prd-safe/ } : {}),
    },
  ],
});
