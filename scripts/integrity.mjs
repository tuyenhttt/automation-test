// Toàn vẹn FILE BẢO VỆ khi chạy test: chụp dấu vân tay trước và sau `npm run qa` — code test (chạy bằng Node, không bị
// quyền của Claude giới hạn) mà sửa / xóa các file này → lần chạy bị đánh dấu `integrity.violations`, kết quả không dùng
// để duyệt (case-matrix.mjs → NOT TESTED) và run-env.mjs thoát mã lỗi.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

function walk(dir, out) {
  if (!existsSync(dir)) return;
  for (const n of readdirSync(dir)) {
    if (n === 'node_modules') continue;
    const f = path.join(dir, n);
    if (statSync(f).isDirectory()) walk(f, out);
    else out.push(f);
  }
}

/** Danh sách file bảo vệ (đường dẫn tuyệt đối) của 1 project. */
export function protectedFiles(root, key) {
  const files = [];
  for (const d of ['fixtures', 'utils', 'scripts']) walk(path.join(root, d), files);
  for (const f of ['playwright.config.ts', 'package.json', path.join('.claude', 'settings.json')]) files.push(path.join(root, f));
  const p = path.join(root, 'projects', key);
  files.push(path.join(p, 'project.json'), path.join(p, 'state', 'regression-baseline.json'), path.join(p, 'context', 'KNOWN_BUGS.md'));
  walk(path.join(p, 'tests', '_guard'), files);
  // Kết quả các lần chạy TRƯỚC (lần chạy hiện tại tự ghi file của nó).
  const runs = path.join(p, 'state', 'runs');
  if (existsSync(runs)) for (const n of readdirSync(runs)) if (n.endsWith('.json')) files.push(path.join(runs, n));
  return files;
}

export function snapshotFiles(files) {
  const m = new Map();
  for (const f of files) {
    m.set(f, existsSync(f) ? createHash('sha256').update(readFileSync(f)).digest('hex') : null);
  }
  return m;
}

/** So 2 lần chụp → danh sách vi phạm (đường dẫn tương đối + kiểu thay đổi). */
export function diffSnapshots(before, after, root) {
  const out = [];
  for (const [f, h] of before) {
    const now = after.get(f);
    if (h === now) continue;
    const rel = path.relative(root, f).replace(/\\/g, '/');
    out.push(`${rel} (${h === null ? 'được tạo' : now === null ? 'bị xóa' : 'bị sửa'})`);
  }
  return out;
}
