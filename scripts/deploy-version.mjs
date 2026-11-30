// Đọc phiên bản đang deploy của 1 môi trường (chỉ GET, không đăng nhập) — để chống duyệt kết quả cũ (CLAUDE.md 2.2).
//   node scripts/deploy-version.mjs <project> <dev|prd>
// In 1 dòng JSON: {"project","env","supported","version","error"}. Luôn thoát mã 0 (không chặn luồng).
//
// Cấu hình: projects/<project>/project.json → environments.<env>.version (null = hệ thống chưa hỗ trợ):
//   { "path": "/version.json", "type": "json",   "field": "commit" }      ← trường trong JSON (vd. "build.sha")
//   { "path": "/",             "type": "header", "header": "x-app-version" }
//   { "path": "/",             "type": "meta",   "name": "app-version" }   ← <meta name="app-version" content="…">
//   { "path": "/version.txt",  "type": "text" }
//   { "path": "/login",        "type": "regex",  "pattern": "/assets/index-([\\w-]+)\\.js", "scope": "frontend" }
//        ← nhóm 1 của regex trên trang. SPA không có endpoint phiên bản: mã hash bundle đổi mỗi lần build FRONTEND
//          (không phát hiện được deploy chỉ có backend → vẫn áp dụng giới hạn 24 giờ — CLAUDE.md 2.2).
// "scope" (frontend | backend | full, mặc định full) cho biết phiên bản này phản ánh phần nào của hệ thống.
import { pathToFileURL } from 'node:url';
import { KEY_RE, loadProjectJson, readProjectEnv, resolveBaseUrl } from './lib.mjs';

export async function getDeployVersion(key, env) {
  const out = { project: key, env, supported: false, scope: null, version: null, error: null };
  try {
    const project = loadProjectJson(key);
    const cfg = project.environments?.[env]?.version;
    if (!cfg) return out;
    out.supported = true;
    out.scope = cfg.scope ?? 'full';
    const base = new URL(resolveBaseUrl(project, env, readProjectEnv(key, env)));
    if (typeof cfg.path !== 'string' || !cfg.path.startsWith('/') || cfg.path.startsWith('//')) {
      throw new Error('version.path phải là đường dẫn tương đối bắt đầu bằng "/"');
    }
    const url = new URL(cfg.path, base);
    if (url.host !== base.host) throw new Error('version.path trỏ ra host khác');
    const res = await fetch(url, { method: 'GET', redirect: 'manual', signal: AbortSignal.timeout(10_000) });
    if (cfg.type === 'header') {
      out.version = res.headers.get(cfg.header) ?? null;
    } else {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const body = await res.text();
      if (cfg.type === 'json') {
        out.version = String(cfg.field.split('.').reduce((o, k) => o?.[k], JSON.parse(body)) ?? '') || null;
      } else if (cfg.type === 'regex') {
        out.version = body.match(new RegExp(cfg.pattern))?.[1] ?? null;
      } else if (cfg.type === 'meta') {
        const re = new RegExp(`<meta[^>]+name=["']${cfg.name}["'][^>]*content=["']([^"']+)["']`, 'i');
        out.version = body.match(re)?.[1] ?? null;
      } else {
        out.version = body.trim().slice(0, 100) || null;
      }
    }
    if (!out.version) out.error = 'không đọc được phiên bản';
  } catch (err) {
    out.error = String(err.message ?? err).slice(0, 200);
  }
  return out;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [key, env] = process.argv.slice(2);
  if (!key || !KEY_RE.test(key) || (env !== 'dev' && env !== 'prd')) {
    console.error('Cách dùng: node scripts/deploy-version.mjs <project> <dev|prd>');
    process.exit(2);
  }
  console.log(JSON.stringify(await getDeployVersion(key, env)));
}
