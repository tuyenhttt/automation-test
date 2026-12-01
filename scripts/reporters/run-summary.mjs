// Reporter Playwright: lưu tóm tắt TỪNG lần chạy vào projects/<project>/state/runs/<runId>.json
// (playwright.config.ts tự bật khi chạy qua `npm run qa`). Dùng cho: phát hiện test không ổn định (flaky),
// Regression baseline (scripts/test-history.mjs).
// Chỉ lưu dữ liệu tối thiểu — KHÔNG lưu stdout/stderr, attachment, call log (có thể chứa mật khẩu dạng chữ rõ).
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { testVersion } from '../test-version.mjs';

function fp(text) {
  const norm = text.replace(/\r\n/g, '\n').replace(/[ \t]+$/gm, '').trim();
  return createHash('sha256').update(norm).digest('hex').slice(0, 16);
}

/** Dòng đầu thông báo lỗi, bỏ mã màu, cắt ngắn; che chuỗi trông giống email/token. */
function shortError(result) {
  const msg = result.error?.message ?? result.errors?.[0]?.message ?? '';
  return msg
    .replace(/\u001b\[[0-9;]*m/g, '')
    .split('\n')[0]
    .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '<email>')
    .replace(/\b[A-Za-z0-9_\-]{32,}\b/g, '<token>')
    .slice(0, 200);
}

export default class RunSummaryReporter {
  constructor(options = {}) {
    this.file = options.file;
    this.meta = options.meta ?? {};
    this.tests = new Map();
    this.specFp = {};
  }

  onBegin(config, suite) {
    this.startedAt = new Date().toISOString();
    // Phiên bản file test + phụ thuộc (Page Object, helper…) — dùng phân loại không ổn định theo phiên bản (CLAUDE.md 11).
    const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
    this.depsFp = {};
    for (const t of suite.allTests()) {
      const file = t.location.file;
      if (!(file in this.specFp)) {
        const v = testVersion(file, root);
        this.specFp[file] = v.specFp;
        this.depsFp[file] = v.depsFp;
      }
    }
  }

  onTestEnd(test, result) {
    const key = test.id;
    const prev = this.tests.get(key);
    const attempts = (prev?.attempts ?? []).concat({ status: result.status, durationMs: result.duration });
    this.tests.set(key, {
      title: test.title,
      file: path.relative(process.cwd(), test.location.file).replace(/\\/g, '/'),
      project: test.parent.project()?.name,
      tags: test.tags,
      expectedStatus: test.expectedStatus,
      // expected | unexpected | flaky | skipped (theo Playwright, sau mọi lần thử lại)
      outcome: test.outcome(),
      status: result.status,
      attempts,
      error: result.status === 'passed' || result.status === 'skipped' ? undefined : shortError(result),
      annotations: test.annotations
        .filter((a) => ['manual-check', 'prd-guard', 'fixme', 'skip', 'cleanup-failed'].includes(a.type))
        .map((a) => ({ type: a.type, description: (a.description ?? '').slice(0, 200) })),
      specFp: this.specFp[test.location.file] ?? null,
      depsFp: this.depsFp?.[test.location.file] ?? null,
    });
  }

  onEnd(result) {
    if (!this.file) return;
    const data = {
      ...this.meta,
      startedAt: this.startedAt,
      finishedAt: new Date().toISOString(),
      overall: result.status,
      tests: [...this.tests.values()],
    };
    mkdirSync(path.dirname(this.file), { recursive: true });
    const tmp = `${this.file}.tmp`;
    writeFileSync(tmp, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
    renameSync(tmp, this.file);
  }

  printsToStdio() {
    return false;
  }
}
