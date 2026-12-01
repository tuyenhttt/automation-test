// Danh sách FILE BẢO VỆ — sửa cần QA xác nhận (chốt chặn DEV/PRD, logic tính kết quả, quyền ghi Linear, bộ test kiểm chứng).
// Dùng bởi hook scripts/hooks/protect-files.mjs (ghi qua Bash / PowerShell / Node…). Luật `ask` cho công cụ Edit nằm trong
// .claude/settings.json — scripts/wftest kiểm tra 2 nơi luôn khớp nhau.
// File THÔNG THƯỜNG (không cần xác nhận): docs/**, README.md, scripts/fetch-spec.mjs, scripts/export-xlsx.mjs,
// projects/*/{test-cases,tests (trừ _guard),pages,state (trừ runs, baseline),context}/** …
export const PROTECTED_GLOBS = [
  'fixtures/**',
  'utils/**',
  'playwright.config.ts',
  'package.json',
  'package-lock.json',
  'CLAUDE.md',
  '.gitignore',
  '.claude/**',
  'scripts/run-env.mjs',
  'scripts/lib.mjs',
  'scripts/check-prd-safe.mjs',
  'scripts/prd-guard-selftest.mjs',
  'scripts/selftest/**',
  'scripts/script-lint.mjs',
  'scripts/integrity.mjs',
  'scripts/run-lock.mjs',
  'scripts/case-matrix.mjs',
  'scripts/history-lib.mjs',
  'scripts/test-history.mjs',
  'scripts/snapshot.mjs',
  'scripts/deploy-version.mjs',
  'scripts/fingerprint.mjs',
  'scripts/check-projects.mjs',
  'scripts/qa-state.mjs',
  'scripts/approve-check.mjs',
  'scripts/outbox-status.mjs',
  'scripts/test-version.mjs',
  'scripts/tracker-fixture.mjs',
  'scripts/spec-guard.mjs',
  'scripts/reporters/**',
  'scripts/send-mail.mjs',
  'scripts/auth.mjs',
  'scripts/qa-lock.ps1',
  'scripts/run-daily.ps1',
  'scripts/register-schedule.ps1',
  'scripts/automation-settings.json',
  'scripts/hooks/**',
  'scripts/wftest/**',
  'projects/*/project.json',
  'projects/*/PROJECT.md',
  'projects/*/tests/_guard/**',
  'projects/*/state/regression-baseline.json',
];

/** Chỉ theo dõi (không cần hỏi qua Edit vì đã bị deny / chỉ script được ghi), nhưng ghi qua shell là bất thường. */
export const WATCH_ONLY_GLOBS = ['projects/*/context/KNOWN_BUGS.md', 'projects/*/state/runs/**', '.env*', 'projects/*/.env*'];

/** glob đơn giản (`**`, `*`) → RegExp trên đường dẫn tương đối dùng dấu "/". */
export function globToRe(glob) {
  let re = '';
  for (let i = 0; i < glob.length; i += 1) {
    const c = glob[i];
    if (c === '*' && glob[i + 1] === '*') {
      re += '.*';
      i += 1;
      if (glob[i + 1] === '/') i += 1;
    } else if (c === '*') re += '[^/]*';
    else re += c.replace(/[.+?^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp(`^${re}$`, 'i');
}

const ALL = [...PROTECTED_GLOBS, ...WATCH_ONLY_GLOBS].map(globToRe);
const PROTECTED = PROTECTED_GLOBS.map(globToRe);

export const isWatched = (rel) => ALL.some((re) => re.test(rel));
export const isProtected = (rel) => PROTECTED.some((re) => re.test(rel));
