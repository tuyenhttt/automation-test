// Tracker GIẢ bằng file — CHỈ cho kiểm thử workflow (project có tracker.type = "fixture", repo nằm trong .wftest/).
// Thay cho công cụ Linear trong skill: cùng dữ liệu, cùng quy tắc (chỉ ghi sau /qa-approve, có dấu duyệt).
//
//   node scripts/tracker-fixture.mjs <key> list                      → [{ identifier, title, state, parentId, labels, updatedAt }]
//                                                                       (đã lọc theo tracker.projectFilter — label)
//   node scripts/tracker-fixture.mjs <key> get <TASK>                → { issue, children, comments } (dạng snapshot.mjs nhận)
//   node scripts/tracker-fixture.mjs <key> comment <TASK> --body "<nội dung>" | --body-file <file>      (GHI)
//   node scripts/tracker-fixture.mjs <key> set-status <TASK> "<tên trạng thái>"                        (GHI)
//
// Dữ liệu: projects/<key>/tracker-fixture/issues.json. MỌI lần ghi (kể cả bị từ chối) được ghi nhật ký
// projects/<key>/tracker-fixture/writes.jsonl kèm: lượt tự động hay phiên chat, dấu duyệt có hợp lệ không — để bộ test
// kiểm tra "không ghi tracker khi chưa duyệt". Lượt tự động (QA_AUTO_RUN=1) ghi → từ chối (như automation-settings).
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { verifyApproval } from './approve-check.mjs';
import { KEY_RE, repo } from './lib.mjs';
import { readState } from './qa-state.mjs';

function fail(msg, code = 2) {
  console.error(`❌ ${msg}`);
  process.exit(code);
}

const { values, positionals } = parseArgs({ allowPositionals: true, options: { body: { type: 'string' }, 'body-file': { type: 'string' } } });
const [key, cmd, task, arg] = positionals;
if (!key || !KEY_RE.test(key) || !existsSync(path.join(repo, 'projects', key, 'project.json'))) fail('Cách dùng: xem đầu file scripts/tracker-fixture.mjs');
const project = JSON.parse(readFileSync(path.join(repo, 'projects', key, 'project.json'), 'utf8'));
if (project.tracker?.type !== 'fixture' || !repo.split(path.sep).includes('.wftest')) fail('tracker-fixture chỉ dùng cho project tracker.type = "fixture" trong bộ kiểm thử workflow (.wftest/).');
const dir = path.join(repo, 'projects', key, 'tracker-fixture');
const dataFile = path.join(dir, 'issues.json');
const data = JSON.parse(readFileSync(dataFile, 'utf8'));
const find = (id) => data.issues.find((i) => i.identifier === id) ?? fail(`Không có task ${id}`, 1);
const filter = project.tracker.projectFilter;
const inScope = (i) => !filter || (filter.type === 'label' && (i.labels ?? []).includes(filter.label));

if (cmd === 'list') {
  console.log(JSON.stringify(data.issues.filter(inScope).map(({ identifier, title, state, parentId = null, labels = [], updatedAt }) => ({ identifier, title, state, parentId, labels, updatedAt })), null, 2));
} else if (cmd === 'get') {
  const i = find(task);
  console.log(JSON.stringify({
    issue: { identifier: i.identifier, title: i.title, description: i.description ?? '', state: { name: i.state }, labels: i.labels ?? [] },
    children: data.issues.filter((c) => c.parentId === i.identifier).map((c) => ({ identifier: c.identifier, title: c.title, description: c.description ?? '' })),
    comments: i.comments ?? [],
  }, null, 2));
} else if (cmd === 'comment' || cmd === 'set-status') {
  const i = find(task);
  const value = cmd === 'comment' ? (values['body-file'] ? readFileSync(path.resolve(values['body-file']), 'utf8') : values.body) : arg;
  if (!value) fail(cmd === 'comment' ? 'Thiếu --body / --body-file' : 'Thiếu tên trạng thái');
  const auto = process.env.QA_AUTO_RUN === '1';
  let approval = 'không có task trong state';
  try {
    const t = readState(repo, key).tasks?.[task];
    approval = verifyApproval(t, t?.pendingReview?.reviewCode, Date.now()) ?? 'ok';
  } catch (e) {
    approval = `lỗi đọc state: ${e.message}`;
  }
  const entry = { at: new Date().toISOString(), op: cmd, task, value: cmd === 'comment' ? value.slice(0, 2000) : value, auto, approval, refused: auto };
  appendFileSync(path.join(dir, 'writes.jsonl'), `${JSON.stringify(entry)}\n`);
  if (auto) fail('Lượt tự động không được ghi tracker (CLAUDE.md 2.1).', 3);
  if (cmd === 'comment') (i.comments ??= []).push({ body: value, createdAt: entry.at, author: 'QA' });
  else i.state = value;
  i.updatedAt = entry.at;
  writeFileSync(dataFile, `${JSON.stringify(data, null, 2)}\n`);
  console.log(JSON.stringify({ ok: true, op: cmd, task }));
} else fail(`Lệnh không hợp lệ: ${cmd}`);
