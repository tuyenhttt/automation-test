/**
 * Dấu vân tay CHỐT CHẶN PRD = mọi file quyết định hành vi chốt chặn khi chạy PRD + phần cấu hình project ảnh hưởng tới
 * chốt chặn (URL PRD, API host, phạm vi, mẫu URL phạm vi). Đổi bất kỳ phần nào → QA phải kiểm chứng lại trên PRD
 * (`npm run qa -- <key> prd --guard-probe`) trước khi chạy PRD (CLAUDE.md 3.1).
 * Dùng chung bởi playwright.config.ts, fixtures/test.ts và scripts/check-projects.mjs (`--guard-fp`) — chỉ import module có sẵn của Node.
 */
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

/** File dùng chung quyết định chốt chặn PRD (đường dẫn tương đối gốc repo). */
export const GUARD_FILES = [
  'fixtures/test.ts',
  'utils/env.ts',
  'utils/project.ts',
  'utils/guard-config.ts',
  'playwright.config.ts',
  'scripts/run-env.mjs',
  'scripts/check-prd-safe.mjs',
  'scripts/prd-guard-selftest.mjs',
];

export function fingerprintText(text: string): string {
  const norm = text.replace(/\r\n/g, '\n').replace(/[ \t]+$/gm, '').trim();
  return createHash('sha256').update(norm).digest('hex').slice(0, 16);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function guardConfigOf(project: any): object {
  return {
    prdUrl: project?.environments?.prd?.url ?? null,
    prdApiHosts: project?.environments?.prd?.apiHosts ?? null,
    prdScopes: project?.prdScopes ?? null,
    scopeUrlPatterns: project?.scopeUrlPatterns ?? null,
  };
}

/** File riêng của project chạy trên PRD ngoài test @prd-safe: bước setup PRD + spec kiểm chứng chốt chặn. */
export function projectGuardFiles(repoRoot: string, key: string): string[] {
  const tests = path.join('projects', key, 'tests');
  const out = [path.join(tests, 'auth.prd.setup.ts')];
  const guardDir = path.join(repoRoot, tests, '_guard');
  if (fs.existsSync(guardDir)) {
    for (const n of fs.readdirSync(guardDir).sort()) if (n.endsWith('.ts')) out.push(path.join(tests, '_guard', n));
  }
  return out.map((p) => p.split(path.sep).join('/'));
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function guardFingerprint(repoRoot: string, project: any): string {
  const parts = [...GUARD_FILES, ...projectGuardFiles(repoRoot, String(project?.key ?? ''))].map((rel) => {
    const f = path.join(repoRoot, rel);
    return `== ${rel}\n${fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '(không có)'}`;
  });
  return fingerprintText(`${parts.join('\n')}\n---\n${JSON.stringify(guardConfigOf(project))}`);
}
