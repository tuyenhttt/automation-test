// Kiểm tra tĩnh MỌI file test / Page Object của 1 project (DEV và PRD) — run-env.mjs tự chạy trước mỗi `npm run qa`.
//   node scripts/script-lint.mjs <project> [--json]
// ERROR → không chạy test (in danh sách). WARN → chỉ báo.
// Bổ sung cho scripts/check-prd-safe.mjs (luật riêng PRD): ở đây là luật chung CLAUDE.md 7 + chống PASS giả + chống
// code test làm hỏng chốt an toàn (đổi biến môi trường, ghi file, chạy tiến trình, gọi mạng ngoài Playwright).
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { KEY_RE } from './lib.mjs';

const NET_MODULE =
  /^(node:)?(http|https|http2|net|tls|dgram|child_process|worker_threads|cluster|vm|inspector)$|^(axios|node-fetch|undici|got|superagent|ws|socket\.io-client|execa|shelljs)$/;
const FS_WRITE =
  /\b(writeFile|writeFileSync|appendFile|appendFileSync|rm|rmSync|rmdir|rmdirSync|unlink|unlinkSync|rename|renameSync|copyFile|copyFileSync|cp|cpSync|mkdir|mkdirSync|createWriteStream|symlink|symlinkSync|truncate|truncateSync|chmod|chmodSync|utimes|utimesSync)\s*\(/;
const EMAIL = /[\w.+-]+@[\w-]+\.[a-z]{2,}(?:\.[a-z]{2,})?/i;

function stripComments(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');
}

function listFiles(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((n) => {
    const f = path.join(dir, n);
    if (statSync(f).isDirectory()) return listFiles(f);
    return /\.(ts|tsx|js|mjs)$/.test(n) ? [f] : [];
  });
}

/** Vị trí '}' khớp với '{' tại `open` (bỏ qua chuỗi, template, comment). */
function matchBrace(src, open) {
  let depth = 0;
  for (let i = open; i < src.length; i += 1) {
    const ch = src[i];
    if (ch === '"' || ch === "'" || ch === '`') {
      const q = ch;
      for (i += 1; i < src.length && src[i] !== q; i += 1) if (src[i] === '\\') i += 1;
      continue;
    }
    if (ch === '{') depth += 1;
    else if (ch === '}') {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

const tagsIn = (text) => [...text.matchAll(/['"`](@[\w-]+)['"`]/g)].map((m) => m[1]);

/** Các lời gọi test('<tên>', [{ tag }], async (...) => { … }) — không gồm test.step / test.describe / test.use… */
export function findTests(src) {
  const out = [];
  const re = /\btest\s*\(\s*(['"`])((?:\\.|(?!\1)[^\\])*)\1/g;
  for (const m of src.matchAll(re)) {
    const after = m.index + m[0].length;
    const arrow = src.indexOf('=>', after);
    const fn = src.indexOf('function', after);
    const start = [arrow, fn].filter((x) => x >= 0).sort((a, b) => a - b)[0];
    if (start === undefined) continue;
    const open = src.indexOf('{', start);
    const close = open >= 0 ? matchBrace(src, open) : -1;
    const options = src.slice(after, start);
    out.push({ title: m[2], index: m.index, options, tags: tagsIn(options), body: close > open ? src.slice(open, close + 1) : '' });
  }
  return out;
}

export function lintProject(root, key) {
  const p = path.join(root, 'projects', key);
  const project = JSON.parse(readFileSync(path.join(p, 'project.json'), 'utf8'));
  const prefix = project.tracker?.issuePrefix ?? '';
  const testsDir = path.join(p, 'tests');
  const pagesDir = path.join(p, 'pages');
  const files = [...listFiles(testsDir), ...listFiles(pagesDir)];
  const problems = [];
  const add = (level, file, msg) => problems.push({ level, file: path.relative(root, file).replace(/\\/g, '/'), msg });
  const seenIds = new Map();

  for (const file of files) {
    const rel = path.relative(testsDir, file).replace(/\\/g, '/');
    const inTests = !rel.startsWith('..');
    const explore = inTests && rel.startsWith('_explore/');
    const isTestFile = /\.(spec|setup)\.ts$/.test(file);
    const src = stripComments(readFileSync(file, 'utf8'));

    // 1. Mạng / tiến trình / eval / import động / đổi biến môi trường — mọi file.
    for (const m of src.matchAll(/\b(?:import|export)\s+(?:type\s+)?[\s\S]*?\s+from\s*['"]([^'"]+)['"]|\bimport\s*['"]([^'"]+)['"]|\brequire\s*\(\s*['"]([^'"]+)['"]\s*\)/g)) {
      const spec = m[1] ?? m[2] ?? m[3];
      if (NET_MODULE.test(spec)) add('ERROR', file, `dùng thư viện mạng / tiến trình '${spec}'`);
    }
    for (const m of src.matchAll(/\b(?:import|require)\s*\(\s*([^)]*)\)/g)) {
      if (!/^['"][^'"]+['"]$/.test(m[1].trim())) add('ERROR', file, 'import/require động không phải chuỗi cố định');
    }
    if (/\beval\s*\(|\bnew\s+Function\s*\(/.test(src)) add('ERROR', file, 'dùng eval / new Function');
    if (/\bprocess\.env(?:\.\w+|\[[^\]]+\])\s*(?:=(?!=)|\+=|\?\?=|\|\|=)|\bdelete\s+process\.env|Object\.assign\(\s*process\.env|\bprocess\.env\s*=(?!=)/.test(src)) {
      add('ERROR', file, 'đổi biến môi trường lúc chạy (có thể vô hiệu chốt an toàn DEV/PRD)');
    }
    if (FS_WRITE.test(src) && /\bfrom\s*['"](node:)?fs(\/promises)?['"]|require\(\s*['"](node:)?fs/.test(src)) {
      add(explore ? 'WARN' : 'ERROR', file, 'ghi / xóa file bằng fs (test không được sửa file trong repo)');
    }
    // 2. Chỉ import type từ Playwright (test/expect lấy từ fixtures/test).
    for (const m of src.matchAll(/\bimport\s+(type\s+)?([\s\S]*?)\s+from\s*['"](@playwright\/test|playwright(?:-core)?)['"]/g)) {
      const typeOnly = !!m[1] || /^\{[\s\S]*\}$/.test(m[2].trim()) && m[2].replace(/[{}]/g, '').split(',').map((s) => s.trim()).filter(Boolean).every((n) => n.startsWith('type '));
      if (!typeOnly) add('ERROR', file, `import giá trị từ '${m[3]}' — chỉ được \`import type\`; test/expect lấy từ fixtures/test`);
    }
    if (!inTests) continue;

    // 3. File test.
    if (isTestFile && !/import\s*\{[^}]*\btest\b[^}]*\}\s*from\s*['"](\.\.?\/)+fixtures\/test['"]/.test(src)) {
      add('ERROR', file, 'không import `test` từ fixtures/test (CLAUDE.md 7)');
    }
    if (/\b(?:test|describe)(?:\.describe)?\.only\s*\(/.test(src)) add('ERROR', file, 'còn test.only / describe.only');
    if (/\.fail\s*\(/.test(src) && /\btest(?:\.describe)?\.fail\s*\(/.test(src)) add('ERROR', file, 'dùng test.fail() — Playwright sẽ tính PASS khi test FAIL (PASS giả)');
    if (/\bwaitForTimeout\s*\(/.test(src)) add(explore ? 'WARN' : 'ERROR', file, 'dùng waitForTimeout (chờ cố định — CLAUDE.md 7)');
    if (/networkidle/.test(src)) add(explore ? 'WARN' : 'ERROR', file, "dùng waitForLoadState('networkidle') (CLAUDE.md 7)");
    if (/\bconfigure\s*\(\s*\{[^}]*\bretries\b/.test(src)) add('ERROR', file, 'bật retries (test không ổn định phải lộ ra — CLAUDE.md 11)');
    for (const m of src.matchAll(/\btest\.(skip|fixme)\s*\(([^)]*)\)/g)) {
      const args = m[2].trim();
      if (!/['"`]/.test(args) && !/=>/.test(args)) add('ERROR', file, `test.${m[1]}() không ghi lý do`);
    }
    const emails = src.match(EMAIL);
    if (emails) add('ERROR', file, 'có địa chỉ email viết cứng (dùng biến trong .env — CLAUDE.md 4)');

    // 4. Test feature / smoke: ID, tag, assertion.
    const dir = rel.split('/')[0];
    const featureTask = new RegExp(`^${prefix}-\\d+$`).test(dir) ? dir : dir === 'smoke' ? `${prefix}-SMOKE` : null;
    if (!featureTask || !isTestFile) continue;
    const describeTags = [...src.matchAll(/\btest\.describe(?:\.\w+)?\s*\(\s*(['"`])(?:\\.|(?!\1)[^\\])*\1\s*,\s*(\{[^}]*\})/g)].flatMap((m) => tagsIn(m[2]));
    for (const t of findTests(src)) {
      const id = t.title.match(new RegExp(`^(${featureTask}-TC\\d+)(?![0-9])`))?.[1];
      if (!id) {
        add('ERROR', file, `test "${t.title.slice(0, 60)}" không bắt đầu bằng ID ${featureTask}-TCxx`);
        continue;
      }
      if (seenIds.has(id)) add('ERROR', file, `trùng ID ${id} (đã có ở ${seenIds.get(id)})`);
      else seenIds.set(id, path.relative(root, file).replace(/\\/g, '/'));
      const tags = new Set([...t.tags, ...describeTags]);
      const need = [dir === 'smoke' ? '@smoke' : `@${featureTask}`];
      for (const tg of need) if (!tags.has(tg)) add('ERROR', file, `${id}: thiếu tag ${tg}`);
      if (![...tags].some((g) => /^@P[0-3]$/.test(g))) add('ERROR', file, `${id}: thiếu tag @P0..@P3`);
      if (![...tags].some((g) => g.startsWith('@mod-'))) add('ERROR', file, `${id}: thiếu tag @mod-<module>`);
      const skipped = /\btest\.(skip|fixme)\s*\(/.test(t.body);
      if (!skipped && !/\b(expect|assert\w*|verify\w*|toHave\w*|toBe\w*)\b/.test(t.body)) {
        add('ERROR', file, `${id}: không có assertion (expect / verify…) — test luôn PASS`);
      }
    }
  }
  return problems;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const args = process.argv.slice(2);
  const rootIdx = args.indexOf('--root');
  const root = path.resolve(rootIdx >= 0 ? args[rootIdx + 1] : path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
  const key = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--root');
  if (!key || !KEY_RE.test(key) || !existsSync(path.join(root, 'projects', key, 'project.json'))) {
    console.error('Cách dùng: node scripts/script-lint.mjs <project> [--json]');
    process.exit(2);
  }
  const problems = lintProject(root, key);
  const errors = problems.filter((x) => x.level === 'ERROR');
  if (args.includes('--json')) console.log(JSON.stringify(problems, null, 2));
  else {
    for (const x of problems) console[x.level === 'ERROR' ? 'error' : 'log'](`${x.level} ${x.file}: ${x.msg}`);
    console.log(errors.length ? `❌ Kiểm tra script (${key}): ${errors.length} lỗi — không chạy test.` : `✅ Kiểm tra script (${key}): không có lỗi${problems.length ? ` (${problems.length} cảnh báo)` : ''}.`);
  }
  process.exit(errors.length ? 1 : 0);
}
