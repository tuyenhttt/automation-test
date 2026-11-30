// Kiểm tra tĩnh trước khi chạy PRD (scripts/run-env.mjs tự gọi; chạy tay: node scripts/check-prd-safe.mjs <project>).
// Quét mọi spec có tag @prd-safe VÀ mọi file chúng import (Page Object, helper… — trừ fixtures/test.ts).
// Vi phạm → in danh sách, thoát mã 1 → không chạy PRD. Chốt chặn runtime nằm ở fixtures/test.ts; file này chặn
// sớm các đường vòng dễ thấy để lỗi hiện ra trước khi mở trình duyệt.
//
//   node scripts/check-prd-safe.mjs <project> [--out <file.json>]
//     --out: ghi danh sách file test đã kiểm tra + dấu vân tay → playwright.config.ts CHỈ nạp các file này khi chạy PRD,
//            fixtures/test.ts kiểm tra lại dấu vân tay lúc chạy (file đổi sau khi kiểm tra → test FAIL).
// Luôn kiểm tra bước setup PRD (tests/auth.prd.setup.ts) — chạy trên PRD trước mọi test.
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fingerprintText } from './lib.mjs';

const argv = process.argv.slice(2);
const optVal = (name) => {
  const i = argv.indexOf(name);
  return i >= 0 ? argv[i + 1] : undefined;
};
const repo = path.resolve(optVal('--root') ?? path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
const outFile = optVal('--out');
const project = argv.find((a, i) => !a.startsWith('--') && !['--root', '--out'].includes(argv[i - 1]));
if (!project || !/^[a-z0-9-]+$/.test(project)) {
  console.error('Cách dùng: node scripts/check-prd-safe.mjs <project> [--out <file.json>]');
  process.exit(2);
}
const testsDir = path.join(repo, 'projects', project, 'tests');
const prdSetup = path.join(testsDir, 'auth.prd.setup.ts');
const guardFixture = path.join(repo, 'fixtures', 'test.ts');
const GUARD_SPEC_DIR = `${path.sep}_guard${path.sep}`;

function listSpecs(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    // _explore: spec tạm khi dò locator — playwright.config.ts KHÔNG chạy thư mục này trên PRD.
    if (statSync(full).isDirectory()) return name === '_explore' ? [] : listSpecs(full);
    return name.endsWith('.spec.ts') ? [full] : [];
  });
}

/** Bỏ comment (giữ chuỗi có "://" như URL). */
function stripComments(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');
}

const IMPORT_RE = [
  /\bimport\s+(type\s+)?([\s\S]*?)\s+from\s*['"]([^'"]+)['"]/g,
  /\bexport\s+(type\s+)?([\s\S]*?)\s+from\s*['"]([^'"]+)['"]/g,
];
const BARE_IMPORT_RE = /\bimport\s*['"]([^'"]+)['"]/g;
const DYNAMIC_RE = /\b(?:import|require)\s*\(\s*([^)]*)\)/g;

function resolveLocal(fromFile, spec) {
  const base = path.resolve(path.dirname(fromFile), spec);
  for (const c of [base, `${base}.ts`, `${base}.tsx`, `${base}.js`, `${base}.mjs`, path.join(base, 'index.ts')]) {
    if (existsSync(c) && statSync(c).isFile()) return c;
  }
  return null;
}

/** Import có phải chỉ lấy kiểu (import type / mọi tên đều có "type ")? */
function isTypeOnly(typeKw, clause) {
  if (typeKw) return true;
  const m = clause.match(/^\{([\s\S]*)\}$/);
  if (!m) return false;
  const names = m[1].split(',').map((s) => s.trim()).filter(Boolean);
  return names.length > 0 && names.every((n) => n.startsWith('type '));
}

const PW_MODULE = /^(@playwright\/|playwright(-core)?$|playwright(-core)?\/)/;
const NET_MODULE =
  /^(node:)?(http|https|http2|net|tls|dgram|child_process|worker_threads|cluster)$|^(axios|node-fetch|undici|got|superagent|ws|socket\.io-client)$/;

const rules = [
  { re: /\.request\b(?!\s*\()/, msg: 'dùng .request (page.request / context.request / APIRequestContext riêng)' },
  { re: /\bnewContext\s*\(/, msg: 'tự mở context mới (newContext)' },
  { re: /\bbrowser\s*\(\s*\)|\bbrowser\.(newPage|newBrowserCDPSession)\b/, msg: 'dùng browser trực tiếp' },
  { re: /\b(chromium|firefox|webkit|_electron|_android)\s*\.|\bconnectOverCDP\b|\blaunchPersistentContext\b/, msg: 'tự khởi chạy trình duyệt' },
  { re: /\.(route|routeFromHAR|routeWebSocket|unroute|unrouteAll)\s*\(/, msg: 'tự đăng ký / gỡ route (đi vòng chốt chặn)' },
  { re: /\bnew(CDPSession|BrowserCDPSession)\b/, msg: 'dùng CDP session' },
  { re: /\bserviceWorkers\b/, msg: 'đổi cấu hình serviceWorkers' },
  { re: /\.extend\s*(<[^>]*>)?\s*\(/, msg: 'test.extend trong spec (chỉ được mở rộng fixture ở fixtures/test.ts)' },
  {
    re: /\.use\s*\(\s*\{[\s\S]*?\b(prdGuard|context|page|request|browser|baseURL|storageState|serviceWorkers|playwright|extraHTTPHeaders|httpCredentials|proxy)\b[\s\S]*?\}\s*\)/,
    msg: 'test.use ghi đè fixture/tùy chọn liên quan chốt chặn (baseURL, storageState, context…)',
  },
  { re: /(?<![@\w/.-])playwright\s*[.,}]/, msg: 'dùng fixture `playwright` (tạo request/trình duyệt ngoài chốt chặn)' },
  { re: /\beval\s*\(|\bnew\s+Function\s*\(/, msg: 'dùng eval / new Function' },
  { re: /\btestData\b/, msg: 'dùng testData (tạo dữ liệu) — PRD không bao giờ tạo dữ liệu' },
  { re: /\bbrowserType\b/, msg: 'dùng browserType (tự khởi chạy / kết nối trình duyệt ngoài chốt chặn)' },
  { re: /\.(launch|launchPersistentContext|launchServer|connectOverCDP)\s*\(|\.connect\s*\(\s*['"`]?wss?:/, msg: 'tự khởi chạy / kết nối trình duyệt' },
  {
    re: /\bprocess\.env(?:\.\w+|\[[^\]]+\])\s*(?:=(?!=)|\+=|\?\?=|\|\|=)|\bdelete\s+process\.env|Object\.assign\(\s*process\.env|\bprocess\.env\s*=(?!=)/,
    msg: 'đổi biến môi trường lúc chạy (có thể vô hiệu chốt an toàn)',
  },
  { re: /\btest(?:\.describe)?\.fail\s*\(/, msg: 'dùng test.fail() (PASS giả)' },
];

const problems = [];
const visited = new Set();
let specCount = 0;

function check(file, isSpec) {
  if (visited.has(file) || file === guardFixture) return;
  visited.add(file);
  const rel = path.relative(repo, file);
  const raw = readFileSync(file, 'utf8');
  let src = stripComments(raw);
  // tests/_guard/: được gọi hàm bị khóa CHỈ bên trong `expect(() => …).toThrow(…)` (kiểm chứng chốt chặn ném lỗi).
  if (file.includes(GUARD_SPEC_DIR)) src = src.replace(/expect\(\s*\(\)\s*=>[^;]*?\)\.toThrow\([^;]*?\);/g, '');

  if (isSpec) {
    if (!/import\s*\{[^}]*\btest\b[^}]*\}\s*from\s*['"](\.\.?\/)+fixtures\/test['"]/.test(src)) {
      problems.push(`${rel}: không import \`test\` từ fixtures/test`);
    }
  }
  for (const rule of rules) if (rule.re.test(src)) problems.push(`${rel}: ${rule.msg}`);
  if (/\.acknowledge\s*\(/.test(src) && !file.includes(GUARD_SPEC_DIR)) {
    problems.push(`${rel}: prdGuard.acknowledge chỉ được dùng trong tests/_guard/`);
  }

  const deps = [];
  for (const re of IMPORT_RE) {
    for (const m of src.matchAll(re)) {
      const [, typeKw, clause, spec] = m;
      if (PW_MODULE.test(spec) && !isTypeOnly(typeKw, clause.trim())) {
        problems.push(`${rel}: import giá trị từ '${spec}' (chỉ được \`import type\`; test/expect lấy từ fixtures/test)`);
      }
      deps.push(spec);
    }
  }
  for (const m of src.matchAll(BARE_IMPORT_RE)) deps.push(m[1]);
  for (const m of src.matchAll(DYNAMIC_RE)) {
    const arg = m[1].trim();
    const lit = arg.match(/^['"]([^'"]+)['"]$/);
    if (!lit) {
      problems.push(`${rel}: import/require động không phải chuỗi cố định`);
      continue;
    }
    deps.push(lit[1]);
  }
  for (const spec of deps) {
    if (NET_MODULE.test(spec)) problems.push(`${rel}: dùng thư viện mạng / tiến trình '${spec}'`);
    if (spec.startsWith('.')) {
      const target = resolveLocal(file, spec);
      if (target) check(target, false);
      else problems.push(`${rel}: không tìm thấy file import '${spec}'`);
    }
  }
}

const checkedSpecs = [];
// Bước setup PRD luôn chạy trên PRD trước mọi test → luôn kiểm tra.
if (existsSync(prdSetup)) {
  check(prdSetup, true);
  checkedSpecs.push(prdSetup);
}
for (const file of listSpecs(testsDir)) {
  const src = readFileSync(file, 'utf8');
  // @prd-guard: spec kiểm chứng chốt chặn (tests/_guard/, chạy bằng --guard-probe) — cũng chạy trên PRD.
  // Chỉ file có tag VIẾT NGUYÊN VĂN mới được kiểm tra và được nạp trên PRD (playwright.config.ts) — tag ghép chuỗi /
  // lấy từ file khác → file không được nạp, test không chạy trên PRD.
  if (!src.includes('@prd-safe') && !src.includes('@prd-guard')) continue;
  specCount += 1;
  check(file, true);
  checkedSpecs.push(file);
}

if (problems.length) {
  console.error('❌ Kiểm tra an toàn PRD thất bại — KHÔNG chạy PRD:');
  for (const p of [...new Set(problems)]) console.error(`   - ${p}`);
  process.exit(1);
}
if (outFile) {
  const files = checkedSpecs.map((f) => ({
    path: path.relative(repo, f).split(path.sep).join('/'),
    fp: fingerprintText(readFileSync(f, 'utf8')),
  }));
  mkdirSync(path.dirname(path.resolve(outFile)), { recursive: true });
  writeFileSync(outFile, `${JSON.stringify({ project, createdAt: new Date().toISOString(), files }, null, 2)}\n`, 'utf8');
}
console.log(`✅ Kiểm tra an toàn PRD (${project}): ${specCount} file test @prd-safe/@prd-guard + setup PRD, ${visited.size} file (kể cả file import) hợp lệ.`);
