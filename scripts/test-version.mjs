// Phiên bản của 1 file test = dấu vân tay file test (specFp) + dấu vân tay các file nó import trong repo (depsFp:
// Page Object, helper, fixtures, utils — đi hết chuỗi import tương đối). Dùng để:
//   - reporter ghi vào mỗi lần chạy (scripts/reporters/run-summary.mjs),
//   - phân loại không ổn định theo phiên bản sau khi QA xác nhận đã sửa (CLAUDE.md 11, scripts/history-lib.mjs).
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fingerprintText } from './lib.mjs';

const IMPORT_RE = /\b(?:import|export)\s+(?:type\s+)?(?:[\s\S]*?\s+from\s*)?['"](\.{1,2}\/[^'"]+)['"]/g;

function resolveLocal(fromFile, spec) {
  const base = path.resolve(path.dirname(fromFile), spec);
  for (const c of [base, `${base}.ts`, `${base}.tsx`, `${base}.js`, `${base}.mjs`, path.join(base, 'index.ts')]) {
    if (existsSync(c) && statSync(c).isFile()) return c;
  }
  return null;
}

/** Các file trong repo mà file test import (trực tiếp hoặc gián tiếp), không gồm chính nó. */
export function localDeps(file, root) {
  const seen = new Set([file]);
  const queue = [file];
  while (queue.length) {
    const f = queue.shift();
    let src;
    try {
      src = readFileSync(f, 'utf8');
    } catch {
      continue;
    }
    for (const m of src.matchAll(IMPORT_RE)) {
      const dep = resolveLocal(f, m[1]);
      if (!dep || seen.has(dep) || !dep.startsWith(root + path.sep) || dep.includes(`${path.sep}node_modules${path.sep}`)) continue;
      seen.add(dep);
      queue.push(dep);
    }
  }
  seen.delete(file);
  return [...seen].sort();
}

export function testVersion(file, root) {
  const rel = (f) => path.relative(root, f).split(path.sep).join('/');
  let specFp = null;
  try {
    specFp = fingerprintText(readFileSync(file, 'utf8'));
  } catch {
    return { specFp: null, depsFp: null };
  }
  const lines = localDeps(file, root).map((d) => `${rel(d)}:${fingerprintText(readFileSync(d, 'utf8'))}`);
  return { specFp, depsFp: fingerprintText(lines.join('\n')) };
}
