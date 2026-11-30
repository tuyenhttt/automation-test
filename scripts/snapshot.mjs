// Bản chụp requirement TẤT ĐỊNH của 1 task (CLAUDE.md 5.2) — cùng nội dung requirement luôn ra cùng file, cùng dấu vân tay.
//
//   node scripts/snapshot.mjs <project> <TASK> --input <raw.json> [--spec <id,id> | --spec-from <snapshot cũ>] [--out <file>]
//
// <raw.json> do AI ghi từ dữ liệu tracker (CHỈ ĐỌC) — giữ nguyên nội dung, không tóm tắt:
//   { "issue":    { "identifier": "SAT-913", "title": "...", "description": "..." },
//     "children": [ { "identifier": "SAT-914", "title": "...", "description": "..." } ],
//     "comments": [ { "body": "...", "createdAt": "2026-11-30T03:00:00Z", "author": "Tên" } ] }   (comment của task cha)
// Chỉ lấy: tiêu đề + mô tả task cha, tiêu đề + mô tả task con, comment KHÔNG bắt đầu bằng 🤖 (theo thời gian) và các mục
// spec đã dùng (id · tiêu đề · phiên bản · fp lấy từ projects/<p>/spec/manifest.json).
// KHÔNG lấy: trạng thái, độ ưu tiên, nhãn, người làm, ngày chụp… → đổi trạng thái tracker không làm "requirement đổi".
//
// Mặc định ghi projects/<p>/state/snapshots/<TASK>.requirement.md. In "<fp>  <file>" và dòng "SNAPSHOT_FP=<fp>".
// Mã thoát: 0 OK · 2 sai cách dùng / dữ liệu thiếu.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fingerprintText, KEY_RE } from './lib.mjs';

const norm = (s) =>
  String(s ?? '')
    .normalize('NFC')
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

const authorOf = (c) => {
  const a = c.author ?? c.user ?? c.createdBy;
  if (!a) return 'không rõ';
  if (typeof a === 'string') return a;
  return a.name ?? a.displayName ?? a.email?.replace(/@.*/, '') ?? 'không rõ';
};

const idNum = (id) => Number(String(id).match(/-(\d+)$/)?.[1] ?? Number.MAX_SAFE_INTEGER);

/** Đọc danh sách id mục spec trong mục "## Spec đã dùng" của bản chụp cũ. */
export function specIdsFromSnapshot(text) {
  const m = text.replace(/\r\n/g, '\n').match(/^## Spec đã dùng\n([\s\S]*?)(?=^## |$(?![\s\S]))/m);
  if (!m) return [];
  return m[1]
    .split('\n')
    .map((l) => l.match(/^-\s*([^\s·]+)\s*·/)?.[1])
    .filter(Boolean);
}

export function renderSnapshot({ task, raw, specIds = [], manifest = null }) {
  const issue = raw.issue ?? {};
  if (!issue.title) throw new Error('raw.issue.title trống — cần dữ liệu task cha từ tracker');
  if ((issue.identifier ?? task) !== task) throw new Error(`raw.issue.identifier (${issue.identifier}) khác ${task}`);
  const L = [`# ${task} — requirement snapshot`, '', `## Task cha: ${norm(issue.title)}`, '', norm(issue.description) || '(không có mô tả)', ''];

  L.push('## Task con', '');
  const children = [...(raw.children ?? [])].sort((a, b) => idNum(a.identifier) - idNum(b.identifier) || String(a.identifier).localeCompare(String(b.identifier)));
  if (!children.length) L.push('(không có)', '');
  for (const c of children) L.push(`### ${c.identifier ?? '?'} — ${norm(c.title)}`, '', norm(c.description) || '(không có mô tả)', '');

  L.push('## Comment (không gồm comment 🤖, theo thời gian)', '');
  const comments = (raw.comments ?? [])
    .map((c) => ({ at: String(c.createdAt ?? ''), who: authorOf(c), body: norm(c.body) }))
    .filter((c) => c.body && !c.body.startsWith('🤖'))
    .sort((a, b) => a.at.localeCompare(b.at) || a.body.localeCompare(b.body));
  if (!comments.length) L.push('(không có)', '');
  for (const c of comments) L.push(`### ${c.at} — ${c.who}`, '', c.body, '');

  L.push('## Spec đã dùng', '');
  const ids = [...new Set(specIds)];
  if (!ids.length) L.push('(không dùng mục spec nào)');
  for (const id of ids) {
    const entry = Object.values(manifest?.files ?? {}).find((f) => f.id === id);
    if (!entry) throw new Error(`Mục spec "${id}" không có trong spec/manifest.json`);
    L.push(`- ${id} · ${entry.title} · ${entry.version || '-'} · fp ${entry.fp}`);
  }
  const text = `${L.join('\n').trim()}\n`;
  return { text, fp: fingerprintText(text) };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const args = process.argv.slice(2);
  const opt = {};
  const pos = [];
  for (let i = 0; i < args.length; i += 1) {
    const a = args[i];
    if (['--input', '--spec', '--spec-from', '--out', '--root'].includes(a)) opt[a.slice(2)] = args[++i];
    else pos.push(a);
  }
  const [key, task] = pos;
  if (!key || !KEY_RE.test(key) || !task || !opt.input) {
    console.error('Cách dùng: node scripts/snapshot.mjs <project> <TASK> --input <raw.json> [--spec <id,id> | --spec-from <file>] [--out <file>]');
    process.exit(2);
  }
  try {
    const root = path.resolve(opt.root ?? path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
    const p = path.join(root, 'projects', key);
    const prefix = JSON.parse(readFileSync(path.join(p, 'project.json'), 'utf8')).tracker?.issuePrefix;
    if (!new RegExp(`^${prefix}-\\d+$`).test(task)) throw new Error(`Task ${task} không thuộc project ${key} (tiền tố ${prefix})`);
    const raw = JSON.parse(readFileSync(opt.input, 'utf8'));
    let specIds = [];
    if (opt.spec) specIds = opt.spec.split(',').map((s) => s.trim()).filter(Boolean);
    else if (opt['spec-from']) {
      if (!existsSync(opt['spec-from'])) throw new Error(`Không thấy ${opt['spec-from']}`);
      specIds = specIdsFromSnapshot(readFileSync(opt['spec-from'], 'utf8'));
    }
    const mf = path.join(p, 'spec', 'manifest.json');
    const manifest = existsSync(mf) ? JSON.parse(readFileSync(mf, 'utf8')) : null;
    const { text, fp } = renderSnapshot({ task, raw, specIds, manifest });
    const out = opt.out ?? path.join(p, 'state', 'snapshots', `${task}.requirement.md`);
    mkdirSync(path.dirname(out), { recursive: true });
    writeFileSync(out, text, 'utf8');
    console.log(`${fp}  ${path.relative(process.cwd(), out).replace(/\\/g, '/')}`);
    console.log(`SNAPSHOT_FP=${fp}`);
  } catch (e) {
    console.error(`❌ ${e.message}`);
    process.exit(2);
  }
}
