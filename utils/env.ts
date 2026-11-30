import { loadProject } from './project';

/** Đọc biến môi trường bắt buộc; báo lỗi rõ ràng (không in giá trị) nếu thiếu. */
export function requireEnv(name: string): string {
  const value = process.env[name];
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

export type TestEnv = 'dev' | 'prd';

/** Môi trường đang chạy (do playwright.config.ts / scripts/run-env.mjs đặt). */
export function getTestEnv(): TestEnv {
  return process.env.TEST_ENV === 'prd' ? 'prd' : 'dev';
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
  const envVar = loadProject().prdScopes?.[kind];
  if (!envVar) throw new Error(`Project chưa khai báo phạm vi PRD "${kind}" (project.json → prdScopes).`);
  return parseIdList(process.env[envVar]);
}

/** Chốt an toàn: dừng test nếu định mở client/salon/... ngoài danh sách cho phép trên PRD. */
export function assertPrdAllowed(kind: string, id: string | number): void {
  if (getTestEnv() !== 'prd') return;
  if (!getPrdScopeIds(kind).includes(String(id).replace(/^#/, ''))) {
    throw new Error(`Dừng: ${kind} #${id} không nằm trong danh sách được phép test trên PRD.`);
  }
}
