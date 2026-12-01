// Hook Claude Code chặn sửa FILE BẢO VỆ qua Bash / PowerShell / Node / trình thông dịch khác (CLAUDE.md 3).
//   PreToolUse  (Bash|PowerShell): node scripts/hooks/protect-files.mjs pre
//   PostToolUse (Bash|PowerShell): node scripts/hooks/protect-files.mjs post
//
// Lớp 1 — PreToolUse: lệnh CÓ KHẢ NĂNG GHI FILE (chuyển hướng >, rm/cp/mv/sed -i, node -e, script ngoài danh sách,
//   python, cmdlet ghi của PowerShell, npm install, git checkout/restore…, $(…)):
//   - có nhắc tới file / thư mục bảo vệ (kể cả tên thư mục cha, giá trị biến, tên bị cắt bởi nháy) → CHẶN CỨNG ("deny");
//   - không thấy → hỏi ("ask"; ở chế độ auto do bộ phân loại quyết — lớp 2 vẫn phát hiện nếu file bảo vệ bị đổi).
//   Lệnh hằng ngày đã cấp quyền (npm run qa…, node scripts/<script đã biết>.mjs, git status/diff/log, đọc file) → không hỏi.
//   Script đã biết mà `--out` trỏ vào file bảo vệ → hỏi.
// Lớp 2 — PostToolUse: so trạng thái (kích thước + thời điểm sửa) mọi file bảo vệ trước/sau lệnh → có thay đổi ngoài
//   dự kiến → báo QA ngay (Claude phải dừng, báo cáo) + ghi logs/protected-changes.log. Bắt cả cách đi vòng lớp 1.
// Giới hạn: xem CLAUDE.md 3 ("Hook bảo vệ file").
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isProtected, isWatched, PROTECTED_GLOBS, WATCH_ONLY_GLOBS } from './protected-paths.mjs';

const KNOWN_SCRIPTS = new Set([
  'run-env', 'check-projects', 'check-prd-safe', 'prd-guard-selftest', 'test-history', 'deploy-version', 'fingerprint',
  'send-mail', 'fetch-spec', 'case-matrix', 'snapshot', 'script-lint', 'auth', 'export-xlsx',
  'qa-state', 'approve-check', 'outbox-status', 'tracker-fixture',
]);
const NPM_RUN_OK = new Set(['qa', 'qa:check', 'qa:selftest', 'qa:lint', 'qa:tsc', 'qa:wftest', 'qa:auth', 'report']);
const WRITE_CMDS = new Set([
  'rm', 'rmdir', 'mv', 'cp', 'touch', 'mkdir', 'ln', 'chmod', 'chown', 'truncate', 'dd', 'tee', 'install', 'rsync',
  'unzip', 'patch', 'xargs', 'eval', 'source', '.', 'wget', 'shred', 'del', 'erase', 'rd', 'ren', 'move', 'copy', 'md',
  'robocopy', 'xcopy', 'mklink', 'attrib', 'icacls', 'takeown', '7z', 'tar',
]);
const INTERPRETERS = new Set(['python', 'python3', 'py', 'perl', 'ruby', 'php', 'deno', 'bun', 'tsx', 'ts-node', 'osascript', 'wscript', 'cscript', 'mshta', 'rundll32', 'regsvr32']);
const SHELLS = new Set(['bash', 'sh', 'zsh', 'dash', 'ksh', 'fish', 'cmd', 'powershell', 'pwsh']);
const GIT_WRITE = new Set(['checkout', 'restore', 'reset', 'stash', 'clean', 'mv', 'rm', 'apply', 'am', 'cherry-pick', 'merge', 'rebase', 'pull', 'switch', 'revert', 'worktree', 'filter-branch', 'update-index', 'read-tree', 'checkout-index', 'config']);
const NPM_WRITE = new Set(['install', 'i', 'ci', 'uninstall', 'un', 'remove', 'rm', 'update', 'up', 'exec', 'x', 'link', 'pkg', 'set-script', 'init', 'rebuild', 'prune', 'dedupe']);
const PS_WRITE =
  /\b(Set-Content|Add-Content|Out-File|New-Item|Remove-Item|Move-Item|Copy-Item|Rename-Item|Clear-Content|Clear-Item|Set-Item|Expand-Archive|Compress-Archive|Start-Process|Invoke-Expression|iex|Invoke-WebRequest|iwr|Invoke-RestMethod|irm|Export-Csv|Export-Clixml|Tee-Object|Invoke-Command|icm|Start-Job|sc|ac|ni|ri|mi|cpi|rni|Set-Acl)\b|\[\s*(System\.)?IO\.(File|Directory|FileInfo|StreamWriter)\s*\]|New-Object\s+(System\.)?IO\./i;
const NULL_TARGETS = /^(\/dev\/null|\$null|nul|NUL)$/;

/** Thay nội dung trong '…' / "…" bằng khoảng trắng (giữ dấu nháy) → chỉ còn cấu trúc lệnh. */
export function stripQuoted(cmd) {
  let out = '';
  for (let i = 0; i < cmd.length; i += 1) {
    const c = cmd[i];
    if (c === "'" || c === '"') {
      const q = c;
      out += q;
      for (i += 1; i < cmd.length && cmd[i] !== q; i += 1) {
        if (q === '"' && cmd[i] === '\\' && i + 1 < cmd.length) {
          i += 1;
          out += ' ';
        }
        out += ' ';
      }
      out += q;
    } else out += c;
  }
  return out;
}

function tokenize(seg) {
  const toks = [];
  const re = /"([^"]*)"|'([^']*)'|(\S+)/g;
  for (const m of seg.matchAll(re)) toks.push(m[1] ?? m[2] ?? m[3]);
  return toks;
}

const base = (t) => path.basename(String(t ?? '')).toLowerCase().replace(/\.(exe|cmd|bat|ps1)$/, '');

/**
 * Lệnh shell có khả năng ghi file không. Trả về [] (không) hoặc danh sách lý do.
 * Thận trọng: lệnh có cấu trúc lạ → coi như có thể ghi.
 */
export function writeReasons(cmd, { tool = 'Bash', root = process.cwd() } = {}) {
  const reasons = [];
  const bare = stripQuoted(cmd);
  if (/\$\(/.test(bare) || (tool === 'Bash' && /`/.test(bare))) reasons.push('thay thế lệnh $(…) / `…` (nội dung chạy không xác định trước)');
  if (/<</.test(bare)) reasons.push('here-doc / here-string (đưa nội dung vào lệnh khác)');
  for (const m of bare.matchAll(/(^|[^<>&=\-\d])\d*>>?(?!&)\s*("[^"]*"|'[^']*'|[^\s|;&)]*)/g)) {
    const target = m[2].replace(/^["']|["']$/g, '');
    const realTarget = (cmd.slice(m.index).match(/>>?\s*("([^"]*)"|'([^']*)'|[^\s|;&)]*)/) ?? [])[2] ?? target;
    if (!NULL_TARGETS.test(target.trim()) && !NULL_TARGETS.test(String(realTarget).trim())) reasons.push(`ghi file bằng chuyển hướng ">" (${realTarget || target || '?'})`);
  }
  if (/\|\s*(node|sh|bash|zsh|python\d?|py|perl|ruby|pwsh|powershell|cmd|iex|Invoke-Expression)\b/i.test(bare)) reasons.push('đưa dữ liệu vào trình thông dịch qua "|"');
  if (PS_WRITE.test(bare)) reasons.push('lệnh PowerShell ghi / xóa / tải file hoặc chạy lệnh khác');

  // Từng lệnh trong chuỗi (;, &&, ||, |, xuống dòng) — tách trên cấu trúc đã bỏ nội dung trong nháy.
  const cuts = [];
  // "&" đơn là ngắt lệnh, trừ khi thuộc chuyển hướng (2>&1, &>file, >&2).
  for (const m of bare.matchAll(/&&|\|\||[;|\n]|(?<![>&])&(?![>&])/g)) cuts.push([m.index, m.index + m[0].length]);
  let start = 0;
  const segments = [];
  for (const [a, b] of cuts) {
    segments.push(cmd.slice(start, a));
    start = b;
  }
  segments.push(cmd.slice(start));

  for (const seg of segments) {
    // Bỏ token chuyển hướng (2>&1, >/dev/null, 2> x) — chuyển hướng ghi file đã được xét ở trên.
    const raw = tokenize(seg.trim());
    let toks = [];
    for (let i = 0; i < raw.length; i += 1) {
      if (/^(\d*|&)>>?$/.test(raw[i])) i += 1;
      else if (!/^(\d*|&)>>?./.test(raw[i]) && !/^<$/.test(raw[i])) toks.push(raw[i]);
    }
    while (toks.length && /^[A-Za-z_]\w*=/.test(toks[0])) toks = toks.slice(1);
    if (!toks.length) continue;
    const head = base(toks[0]);
    const args = toks.slice(1);
    const lower = args.map((a) => a.toLowerCase());
    if (WRITE_CMDS.has(head)) reasons.push(`lệnh "${head}" có thể ghi / xóa / đổi file`);
    else if (head === 'sed' && lower.some((a) => /^-[a-z]*i/.test(a) || a.startsWith('--in-place'))) reasons.push('sed -i (sửa file tại chỗ)');
    else if (head === 'find' && lower.some((a) => ['-delete', '-exec', '-execdir', '-ok', '-fprint'].includes(a))) reasons.push('find -delete / -exec');
    else if (head === 'curl' && lower.some((a) => /^(-o|-O|--output|--remote-name)/.test(a))) reasons.push('curl ghi file');
    else if (head === 'git' && GIT_WRITE.has(lower.find((a) => !a.startsWith('-')) ?? '')) reasons.push(`git ${lower.find((a) => !a.startsWith('-'))} (đổi file trong thư mục làm việc / cấu hình)`);
    else if (head === 'npm') {
      const sub = lower.find((a) => !a.startsWith('-')) ?? '';
      if (NPM_WRITE.has(sub)) reasons.push(`npm ${sub} (đổi node_modules / package*.json / chạy gói)`);
      else if (sub === 'run' || sub === 'run-script') {
        const name = args[lower.indexOf(sub) + 1];
        if (!NPM_RUN_OK.has(name)) reasons.push(`npm run ${name ?? '?'} (script ngoài danh sách)`);
      } else if (sub && !['test', 'ls', 'list', 'view', 'outdated', 'config', '--version', 'help'].includes(sub)) reasons.push(`npm ${sub}`);
    } else if (head === 'npx') {
      const pkg = lower.find((a) => !a.startsWith('-'));
      const sub = lower[lower.indexOf(pkg) + 1];
      if (!(pkg === 'playwright' && ['test', 'show-report', '--version', 'show-trace'].includes(sub))) reasons.push(`npx ${pkg ?? '?'} (chạy gói bất kỳ)`);
    } else if (head === 'node') {
      if (lower.some((a) => ['-e', '--eval', '-p', '--print', '-i', '--interactive', '-', '-r', '--require', '--import', '--loader', '--experimental-loader'].includes(a) || a.startsWith('--input-type') || a.startsWith('--eval=') || a.startsWith('--import='))) {
        reasons.push('node chạy mã trực tiếp (-e / --eval / stdin / --import)');
      } else if (lower.includes('--check') || lower.includes('-c')) {
        // Chỉ kiểm tra cú pháp, không chạy mã.
      } else if (lower.includes('--test')) {
        const files = args.filter((a) => !a.startsWith('-'));
        if (!files.every((f) => /^scripts[\\/]wftest[\\/]/.test(f.replace(/^\.\//, '')))) reasons.push('node --test ngoài scripts/wftest');
      } else {
        const script = args.find((a) => !a.startsWith('-'));
        const rel = script ? path.relative(root, path.resolve(root, script)).split(path.sep).join('/') : '';
        const m = rel.match(/^scripts\/([\w-]+)\.mjs$/);
        if (!script) reasons.push('node không có script (chạy mã từ stdin)');
        else if (!m || !KNOWN_SCRIPTS.has(m[1])) reasons.push(`node chạy script ngoài danh sách (${rel})`);
        else {
          for (const flag of ['--out', '--input', '--root']) {
            const i = lower.indexOf(flag);
            if (i >= 0 && args[i + 1] && flag === '--out') {
              const out = path.relative(root, path.resolve(root, args[i + 1])).split(path.sep).join('/');
              if (isWatched(out)) reasons.push(`${m[1]}.mjs ghi vào file bảo vệ (${out})`);
            }
            if (flag === '--root' && i >= 0) reasons.push(`${m[1]}.mjs --root (đổi thư mục gốc)`);
          }
        }
      }
    } else if (INTERPRETERS.has(head)) reasons.push(`trình thông dịch "${head}" (có thể ghi file)`);
    else if (SHELLS.has(head)) {
      const isLockStatus = (head === 'powershell' || head === 'pwsh') && /scripts[\\/]qa-lock\.ps1$/i.test(args[lower.indexOf('-file') + 1] ?? '') && lower.includes('-action') && lower[lower.indexOf('-action') + 1] === 'status' && args.length <= 7;
      if (!isLockStatus) reasons.push(`chạy shell lồng "${head}" (lệnh bên trong không kiểm tra được)`);
    }
  }
  return [...new Set(reasons)];
}

/**
 * Lệnh có NHẮC tới file / thư mục bảo vệ không (kể cả qua tên thư mục cha, giá trị gán biến, tên bị cắt bởi dấu nháy).
 * Dùng cùng writeReasons: có khả năng ghi + nhắc tới file bảo vệ → CHẶN CỨNG (deny) ở mọi chế độ quyền.
 */
export function mentionsProtected(cmd, root = process.cwd()) {
  const rootNorm = path.resolve(root).split(path.sep).join('/').toLowerCase();
  const flat = cmd.replace(/["'`]/g, '').replace(/\\/g, '/');
  const globsSeg = PROTECTED_SEGMENTS;
  for (let tok of flat.split(/[\s=<>|;&(),]+/)) {
    if (!tok) continue;
    tok = tok.replace(/^\$\{?\w+\}?\//, '').replace(/^\.\//, '').replace(/\/+$/, '');
    if (tok.toLowerCase().startsWith(`${rootNorm}/`)) tok = tok.slice(rootNorm.length + 1);
    if (!tok || tok.startsWith('-')) continue;
    if (isWatched(tok)) return tok;
    // Thư mục cha của file bảo vệ (vd. "fixtures", "scripts", "scripts/hooks", "projects/sat/tests").
    const parts = tok.split('/');
    for (const segs of globsSeg) {
      if (parts.length >= segs.length) continue;
      if (parts.every((p, i) => segs[i] === '**' || segs[i].test(p))) return tok;
    }
  }
  return null;
}

const PROTECTED_SEGMENTS = PROTECTED_GLOBS.map((g) =>
  g.split('/').map((s) => (s === '**' ? '**' : new RegExp(`^${s.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^/]*')}$`, 'i'))),
);

// ── Trạng thái file bảo vệ ─────────────────────────────────────────────────────────────────────────────────────────
function walk(dir, out, rootDir) {
  if (!existsSync(dir)) return;
  for (const n of readdirSync(dir)) {
    if (n === 'node_modules' || n === '.git') continue;
    const f = path.join(dir, n);
    let st;
    try {
      st = statSync(f);
    } catch {
      continue;
    }
    if (st.isDirectory()) walk(f, out, rootDir);
    else {
      const rel = path.relative(rootDir, f).split(path.sep).join('/');
      if (rel !== '.claude/settings.local.json' && isWatched(rel)) out.set(rel, `${st.size}:${Math.round(st.mtimeMs)}`);
    }
  }
}

/** { đường dẫn tương đối → "kích thước:mtime" } của mọi file được theo dõi (không đọc nội dung — kể cả .env). */
export function snapshotWatched(root) {
  const out = new Map();
  for (const n of readdirSync(root)) {
    const f = path.join(root, n);
    let st;
    try {
      st = statSync(f);
    } catch {
      continue;
    }
    if (st.isFile() && isWatched(n)) out.set(n, `${st.size}:${Math.round(st.mtimeMs)}`);
  }
  for (const d of ['fixtures', 'utils', 'scripts', '.claude']) walk(path.join(root, d), out, root);
  const projects = path.join(root, 'projects');
  if (existsSync(projects)) {
    for (const key of readdirSync(projects)) {
      const p = path.join(projects, key);
      if (!statSync(p).isDirectory()) continue;
      for (const n of readdirSync(p)) {
        const f = path.join(p, n);
        if (statSync(f).isFile() && isWatched(`projects/${key}/${n}`)) out.set(`projects/${key}/${n}`, `${statSync(f).size}:${Math.round(statSync(f).mtimeMs)}`);
      }
      for (const d of ['tests/_guard', 'state', 'context']) walk(path.join(p, d), out, root);
    }
  }
  return out;
}

/** Thay đổi ngoài dự kiến giữa 2 lần chụp. */
export function unexpectedChanges(before, after, cmd) {
  const changes = [];
  const keys = new Set([...before.keys(), ...after.keys()]);
  const updatesBaseline = /test-history\.mjs/.test(cmd) && /--update-baseline/.test(cmd);
  for (const k of keys) {
    const a = before.get(k);
    const b = after.get(k);
    if (a === b) continue;
    const kind = a === undefined ? 'được tạo' : b === undefined ? 'bị xóa' : 'bị sửa';
    // Dự kiến: lần chạy test tạo file kết quả mới; qa-approve cập nhật baseline bằng script.
    if (kind === 'được tạo' && /^projects\/[^/]+\/state\/runs\/[^/]+\.json$/.test(k)) continue;
    if (updatesBaseline && /^projects\/[^/]+\/state\/regression-baseline\.json$/.test(k)) continue;
    changes.push(`${k} (${kind}${isProtected(k) ? '' : ', file theo dõi'})`);
  }
  return changes;
}

// ── Hook ────────────────────────────────────────────────────────────────────────────────────────────────────────────
function emit(obj) {
  process.stdout.write(`${JSON.stringify(obj)}\n`);
}

// Lớp 2 dùng 1 MỐC SO SÁNH chung (logs/hook-state/baseline.json) thay cho trạng thái riêng từng lệnh: mỗi lần hook chạy
// (trước VÀ sau mọi lệnh shell) đều so trạng thái file bảo vệ với mốc → thay đổi do lệnh thoát lỗi (không có bước post),
// tiến trình nền hay phiên khác vẫn bị phát hiện chậm nhất ở lệnh shell kế tiếp. Sửa bằng công cụ Edit/Write (đã qua
// luật "ask" của QA) → hook PostToolUse cập nhật mốc cho đúng file đó.
const baselinePath = (root) => path.join(root, 'logs', 'hook-state', 'baseline.json');

// Danh sách file bảo vệ đổi (thêm / bớt mục) → mốc cũ không so được → đặt lại, không báo nhầm.
const LIST_ID = JSON.stringify([PROTECTED_GLOBS, WATCH_ONLY_GLOBS]);

function loadMark(root) {
  try {
    const m = JSON.parse(readFileSync(baselinePath(root), 'utf8'));
    return m.list === LIST_ID ? new Map(m.files) : null;
  } catch {
    return null;
  }
}

function saveMark(root, files) {
  const f = baselinePath(root);
  mkdirSync(path.dirname(f), { recursive: true });
  const tmp = `${f}.${process.pid}.tmp`;
  writeFileSync(tmp, JSON.stringify({ at: new Date().toISOString(), list: LIST_ID, files: [...files] }));
  try {
    renameSync(tmp, f);
  } catch {
    rmSync(tmp, { force: true }); // hook khác vừa ghi mốc — lần sau so lại
  }
}

function logChanges(root, tool, cmd, changes) {
  mkdirSync(path.join(root, 'logs'), { recursive: true });
  appendFileSync(path.join(root, 'logs', 'protected-changes.log'), `${new Date().toISOString()}\t${tool}\t${cmd.replace(/\s+/g, ' ').slice(0, 300)}\t${changes.join(' | ')}\n`);
}

/** Dọn file trạng thái kiểu cũ (mỗi lệnh 1 file) còn sót. */
function cleanupLegacy(root) {
  const dir = path.join(root, 'logs', 'hook-state');
  if (!existsSync(dir)) return;
  for (const n of readdirSync(dir)) {
    if (n === 'baseline.json' || !n.endsWith('.json')) continue;
    try {
      if (Date.now() - statSync(path.join(dir, n)).mtimeMs > 3600_000) rmSync(path.join(dir, n), { force: true });
    } catch {
      /* phiên khác vừa dọn */
    }
  }
}

export function runHook(mode, input, root) {
  const tool = input.tool_name;
  // Edit / Write / NotebookEdit: luật "ask" trong settings đã hỏi QA → chỉ cập nhật mốc của đúng file vừa sửa.
  if (['Edit', 'Write', 'MultiEdit', 'NotebookEdit'].includes(tool)) {
    if (mode !== 'post') return null;
    const fp = input.tool_input?.file_path ?? input.tool_input?.notebook_path;
    const mark = loadMark(root);
    if (!fp || !mark) return null;
    const rel = path.relative(root, path.resolve(root, fp)).split(path.sep).join('/');
    if (!isWatched(rel)) return null;
    try {
      const st = statSync(path.join(root, rel));
      mark.set(rel, `${st.size}:${Math.round(st.mtimeMs)}`);
    } catch {
      mark.delete(rel);
    }
    saveMark(root, mark);
    return null;
  }
  if (tool !== 'Bash' && tool !== 'PowerShell') return null;
  const cmd = String(input.tool_input?.command ?? '');
  const now = snapshotWatched(root);
  const mark = loadMark(root);
  if (mode === 'pre') {
    cleanupLegacy(root);
    saveMark(root, now);
    // Thay đổi xảy ra từ lần kiểm tra trước mà chưa ai báo (lệnh trước thoát lỗi, tiến trình nền, phiên khác).
    const missed = mark ? unexpectedChanges(mark, now, '') : [];
    if (missed.length) {
      logChanges(root, tool, `(phát hiện trước lệnh) ${cmd}`, missed);
      return {
        hookSpecificOutput: {
          hookEventName: 'PreToolUse',
          permissionDecision: 'deny',
          permissionDecisionReason: `DỪNG: file bảo vệ đã thay đổi ngoài dự kiến kể từ lần kiểm tra trước (lệnh trước thoát lỗi / tiến trình nền / phiên khác): ${missed.join(', ')}. Lệnh này CHƯA chạy. Báo QA trước khi làm tiếp (đã ghi logs/protected-changes.log).`,
        },
      };
    }
    const reasons = writeReasons(cmd, { tool, root });
    if (!reasons.length) return null;
    const hit = mentionsProtected(cmd, root);
    if (hit) {
      // Chặn cứng: ở chế độ auto, "ask" của hook có thể được tự quyết mà không tới QA → không dùng "ask" cho file bảo vệ.
      return {
        hookSpecificOutput: {
          hookEventName: 'PreToolUse',
          permissionDecision: 'deny',
          permissionDecisionReason: `CHẶN: lệnh shell có thể ghi / xóa file bảo vệ (${hit}; ${reasons.join('; ')}). Sửa file bảo vệ chỉ bằng công cụ Edit (QA xác nhận), hoặc QA tự chạy lệnh.`,
        },
      };
    }
    return {
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: 'ask',
        permissionDecisionReason: `Lệnh có thể ghi / xóa file (${reasons.join('; ')}). Nếu chạm file bảo vệ (chốt chặn, logic kết quả, quyền Linear, bộ test kiểm chứng) cần QA xác nhận.`,
      },
    };
  }
  // post (lệnh thành công) / post sau lệnh lỗi (nếu Claude Code gọi PostToolUseFailure)
  saveMark(root, now);
  if (!mark) return null;
  const changes = unexpectedChanges(mark, now, cmd);
  if (!changes.length) return null;
  const msg = `File bảo vệ thay đổi sau lệnh shell: ${changes.join(', ')}. Dừng việc đang làm và báo QA (có thể do lệnh vừa chạy hoặc phiên khác đang sửa song song).`;
  logChanges(root, tool, cmd, changes);
  return { decision: 'block', reason: msg, systemMessage: `⚠️ ${msg}` };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const mode = process.argv[2];
  let raw = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (d) => (raw += d));
  process.stdin.on('end', () => {
    try {
      const input = JSON.parse(raw || '{}');
      const root = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
      const out = runHook(mode, input, root);
      if (out) emit(out);
    } catch (e) {
      // Lỗi trong hook → không im lặng cho qua: lệnh pre được chuyển sang hỏi QA.
      if (mode === 'pre') {
        emit({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'ask', permissionDecisionReason: `Hook bảo vệ file lỗi (${String(e.message).slice(0, 120)}) — cần QA xác nhận lệnh này.` } });
      } else process.stderr.write(`protect-files hook lỗi: ${e.message}\n`);
    }
    process.exit(0);
  });
}
