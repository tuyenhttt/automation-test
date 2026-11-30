/**
 * Dấu vân tay CHỐT CHẶN PRD = fixtures/test.ts + phần cấu hình project ảnh hưởng tới chốt chặn
 * (URL PRD, API host, phạm vi, mẫu URL phạm vi). Đổi bất kỳ phần nào → QA phải kiểm chứng lại trên PRD
 * (`npm run qa -- <key> prd --guard-probe`) trước khi chạy PRD (CLAUDE.md 3.1).
 * Dùng chung bởi playwright.config.ts và scripts/check-projects.mjs (`--guard-fp`) — chỉ import module có sẵn của Node.
 */
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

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

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function guardFingerprint(repoRoot: string, project: any): string {
  const fixture = fs.readFileSync(path.join(repoRoot, 'fixtures', 'test.ts'), 'utf8');
  return fingerprintText(`${fixture}\n---\n${JSON.stringify(guardConfigOf(project))}`);
}
