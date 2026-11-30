/**
 * Đọc cấu hình project đang chạy: projects/<QA_PROJECT>/project.json.
 * QA_PROJECT do scripts/run-env.mjs đặt (npm run qa -- <project> <dev|prd>).
 */
import fs from 'node:fs';
import path from 'node:path';

export interface EnvConfig {
  url: string;
  urlEnvVar?: string;
  hostMustStartWith?: string;
  readOnly?: boolean;
  loginPath?: string;
  login?: 'password' | 'manual-google' | string;
  /** Cách đọc phiên bản deploy (scripts/deploy-version.mjs); null = hệ thống chưa hỗ trợ. */
  version?: { path: string; type: 'json' | 'header' | 'meta' | 'text'; field?: string; header?: string; name?: string } | null;
  /** PRD: tài khoản automation chỉ có quyền đọc (null = chưa xác nhận). */
  accountReadOnly?: boolean | null;
  /** Host API của môi trường (tính là "hệ thống" trong chốt chặn). PRD: phải là mảng mới chạy được PRD. */
  apiHosts?: string[] | null;
  /** PRD: QA đã kiểm chứng chốt chặn trên PRD thật; guardFp = utils/guard-config.ts → guardFingerprint(). */
  guardVerified?: { at: string; by: string; guardFp: string } | null;
}

export interface ProjectConfig {
  key: string;
  name: string;
  enabled: boolean;
  tracker: {
    type: string;
    team: string;
    issuePrefix: string;
    projectFilter: unknown;
    startDate: string | null;
    statuses: Record<string, string | string[]>;
  };
  environments: { dev: EnvConfig; prd: EnvConfig };
  /** Loại phạm vi được phép trên PRD → tên biến trong .env.prd (vd. client → PRD_CLIENT_ID). */
  prdScopes: Record<string, string>;
  /** Mẫu chứa client/salon ID (nhóm 1 = ID) trong URL hoặc body → fixtures/test.ts chặn ngoài phạm vi (PRD: prdScopes; DEV ghi: devWriteScopes). */
  scopeUrlPatterns?: { kind: string; in?: 'url' | 'body'; pattern: string }[];
  /** DEV: client/salon được phép tạo/sửa dữ liệu, theo loại phạm vi. */
  devWriteScopes?: Record<string, string[]>;
  /** DEV: loại dữ liệu Automation được tạo + xóa (fixture testData). */
  devTestData?: { kinds: string[] };
}

export const REPO_ROOT = path.resolve(__dirname, '..');

export function getProjectKey(): string {
  const key = (process.env.QA_PROJECT ?? '').trim().toLowerCase();
  if (!/^[a-z0-9-]+$/.test(key)) {
    throw new Error('Thiếu QA_PROJECT. Chạy qua: npm run qa -- <project> <dev|prd> [tham số playwright]');
  }
  return key;
}

export function projectDir(key = getProjectKey()): string {
  return path.join(REPO_ROOT, 'projects', key);
}

export function loadProject(key = getProjectKey()): ProjectConfig {
  const file = path.join(projectDir(key), 'project.json');
  if (!fs.existsSync(file)) throw new Error(`Không thấy cấu hình project: projects/${key}/project.json`);
  return JSON.parse(fs.readFileSync(file, 'utf8')) as ProjectConfig;
}

/** File phiên đăng nhập đã lưu của project + môi trường (không commit). */
export function authFile(env: 'dev' | 'prd', key = getProjectKey()): string {
  return path.join(REPO_ROOT, 'playwright', '.auth', `${key}-${env}.json`);
}
