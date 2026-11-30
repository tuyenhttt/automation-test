import { loadProject, type ProjectConfig } from './project';

/**
 * Biến môi trường được CHỤP LẠI lúc nạp module (trước khi code test chạy) — code test có đổi process.env sau đó
 * (vd. TEST_ENV=dev, PRD_SALON_IDS=…) cũng KHÔNG làm đổi môi trường / phạm vi mà chốt an toàn dùng (CLAUDE.md 3.1).
 * scripts/script-lint.mjs + check-prd-safe.mjs cũng chặn việc đổi biến môi trường trong test.
 */
const ENV_AT_LOAD: Readonly<Record<string, string | undefined>> = Object.freeze({ ...process.env });

export type TestEnv = 'dev' | 'prd';
const TEST_ENV_AT_LOAD: TestEnv = ENV_AT_LOAD.TEST_ENV === 'prd' ? 'prd' : 'dev';

let projectAtLoad: ProjectConfig | null = null;
try {
  projectAtLoad = loadProject();
} catch {
  /* chưa có QA_PROJECT (vd. import ngoài lần chạy test) → báo lỗi khi thật sự cần */
}

/** Giá trị biến môi trường tại lúc nạp module (không đổi trong lúc test chạy). */
export function envAtLoad(name: string): string | undefined {
  return ENV_AT_LOAD[name];
}

/** Cấu hình project tại lúc nạp module. */
export function projectAtLoadOrThrow(): ProjectConfig {
  if (!projectAtLoad) projectAtLoad = loadProject();
  return projectAtLoad;
}

/** Đọc biến môi trường bắt buộc; báo lỗi rõ ràng (không in giá trị) nếu thiếu. */
export function requireEnv(name: string): string {
  const value = ENV_AT_LOAD[name];
  if (!value) {
    throw new Error(`Thiếu biến môi trường ${name} trong file projects/<project>/.env.<dev|prd>.`);
  }
  return value;
}

export function getTestUser() {
  return {
    email: requireEnv('TEST_USER_EMAIL'),
    password: requireEnv('TEST_USER_PASSWORD'),
  };
}

/** Môi trường đang chạy (do playwright.config.ts / scripts/run-env.mjs đặt) — cố định từ lúc nạp. */
export function getTestEnv(): TestEnv {
  return TEST_ENV_AT_LOAD;
}

/** Tách danh sách "19754, 12" → ['19754', '12']. */
function parseIdList(value: string | undefined): string[] {
  return (value ?? '')
    .split(',')
    .map((id) => id.trim().replace(/^#/, ''))
    .filter(Boolean);
}

/**
 * Danh sách ID được phép test trên PRD cho 1 loại phạm vi (vd. 'client', 'salon').
 * Loại phạm vi + tên biến khai báo trong projects/<project>/project.json → prdScopes.
 */
export function getPrdScopeIds(kind: string): string[] {
  const envVar = projectAtLoadOrThrow().prdScopes?.[kind];
  if (!envVar) throw new Error(`Project chưa khai báo phạm vi PRD "${kind}" (project.json → prdScopes).`);
  return parseIdList(ENV_AT_LOAD[envVar]);
}

/** Chốt an toàn: dừng test nếu định mở client/salon/... ngoài danh sách cho phép trên PRD. */
export function assertPrdAllowed(kind: string, id: string | number): void {
  if (getTestEnv() !== 'prd') return;
  if (!getPrdScopeIds(kind).includes(String(id).replace(/^#/, ''))) {
    throw new Error(`Dừng: ${kind} #${id} không nằm trong danh sách được phép test trên PRD.`);
  }
}
