// Hàm dùng chung cho các script trong scripts/ (không chạy trực tiếp).
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

export const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const KEY_RE = /^[a-z0-9-]+$/;

/** Dấu vân tay giống scripts/fingerprint.mjs: sha256 16 ký tự, bỏ khác biệt CRLF / khoảng trắng cuối dòng. */
export function fingerprintText(text) {
  const norm = text.replace(/\r\n/g, '\n').replace(/[ \t]+$/gm, '').trim();
  return createHash('sha256').update(norm).digest('hex').slice(0, 16);
}

export function fingerprintFile(file) {
  return fingerprintText(readFileSync(file, 'utf8'));
}

export function projectDir(key) {
  return path.join(repo, 'projects', key);
}

/** Danh sách thư mục project (bỏ thư mục bắt đầu bằng "_" hoặc "."). */
export function listProjectKeys() {
  const dir = path.join(repo, 'projects');
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !/^[_.]/.test(d.name))
    .map((d) => d.name)
    .sort();
}

export function loadProjectJson(key) {
  return JSON.parse(readFileSync(path.join(projectDir(key), 'project.json'), 'utf8'));
}

/** Đọc biến trong projects/<key>/.env.<env> (KHÔNG in ra). File không có → {}. */
export function readProjectEnv(key, env) {
  const file = path.join(projectDir(key), `.env.${env}`);
  return existsSync(file) ? dotenv.parse(readFileSync(file)) : {};
}

/** URL gốc của môi trường, áp dụng cùng chốt như playwright.config.ts. Lỗi → throw. */
export function resolveBaseUrl(project, env, envVars) {
  const dev = project.environments?.dev ?? {};
  const prd = project.environments?.prd ?? {};
  const prdHost = new URL(prd.url).hostname;
  if (env === 'prd') {
    const u = new URL(prd.url);
    if (prd.readOnly !== true || u.protocol !== 'https:') throw new Error('Cấu hình PRD không hợp lệ (readOnly / https).');
    return prd.url;
  }
  const url = (dev.urlEnvVar && envVars[dev.urlEnvVar]) || dev.url;
  const host = new URL(url).hostname;
  if (!dev.hostMustStartWith || !host.startsWith(dev.hostMustStartWith) || host === prdHost) {
    throw new Error(`URL DEV không hợp lệ (${host}).`);
  }
  return url;
}

/** yyyyMMdd-HHmmss theo giờ máy. */
export function stamp(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

/**
 * Biến môi trường cho tiến trình con: BỎ mọi biến riêng của project (tên biến lấy từ mọi projects/*\/.env.*)
 * và biến điều khiển của luồng QA — để không dùng nhầm tài khoản / URL / phạm vi của project khác
 * hay của cửa sổ dòng lệnh đang mở. Giá trị đúng sẽ do playwright.config.ts nạp từ file của project.
 */
export function cleanChildEnv(base = process.env) {
  const names = new Set();
  for (const key of listProjectKeys()) {
    for (const env of ['dev', 'prd']) for (const n of Object.keys(readProjectEnv(key, env))) names.add(n);
  }
  const out = {};
  for (const [k, v] of Object.entries(base)) {
    const upper = k.toUpperCase();
    if (names.has(k)) continue;
    if (/^(QA_|PRD_|TEST_USER|PLAYWRIGHT_LAST_RUN)/.test(upper)) continue;
    if (['BASE_URL', 'CONFIRM_PRD', 'TEST_ENV'].includes(upper)) continue;
    out[k] = v;
  }
  return out;
}
