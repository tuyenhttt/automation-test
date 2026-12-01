// Đối soát email (E1): file trong projects/<key>/state/outbox/ đã gửi chưa (dấu <file>.sent.json do send-mail.mjs ghi)
// và state có trỏ tới email chưa gửi không.
//   node scripts/outbox-status.mjs <key>
// In 1 dòng JSON { unsent: [file], sent: n, problems: [{ task?, file, problem }] }. Luôn mã 0 (chỉ đọc), trừ sai cách dùng (2).
// qa-notify chạy đầu mỗi lượt: gửi lại `unsent` (send-mail không gửi trùng), báo `problems` trong email.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { KEY_RE, repo } from './lib.mjs';

export function outboxStatus(root, key) {
  const p = path.join(root, 'projects', key);
  const dir = path.join(p, 'state', 'outbox');
  const rel = (f) => path.relative(root, f).split(path.sep).join('/');
  const files = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.md')).sort().map((f) => path.join(dir, f)) : [];
  const isSent = (abs) => existsSync(`${abs}.sent.json`);
  const unsent = files.filter((f) => !isSent(f)).map(rel);
  const problems = [];
  let state = {};
  try {
    state = JSON.parse(readFileSync(path.join(p, 'state', 'tasks.json'), 'utf8'));
  } catch {
    problems.push({ file: rel(path.join(p, 'state', 'tasks.json')), problem: 'không đọc được state' });
  }
  const check = (file, task, what) => {
    if (!file) return;
    const abs = path.resolve(root, file);
    if (!existsSync(abs)) problems.push({ task, file, problem: `${what} trỏ tới email không còn trong outbox` });
    else if (!isSent(abs)) problems.push({ task, file, problem: `${what} nhưng email CHƯA gửi được (không có dấu .sent.json)` });
  };
  if (state.lastNotify?.sent) check(state.lastNotify.file, undefined, 'lastNotify ghi "đã gửi"');
  for (const [task, t] of Object.entries(state.tasks ?? {})) {
    if (t.pendingReview?.emailFile) check(t.pendingReview.emailFile, task, 'đang chờ QA duyệt theo email');
  }
  return { unsent, sent: files.length - unsent.length, problems };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const key = process.argv[2];
  if (!key || !KEY_RE.test(key) || !existsSync(path.join(repo, 'projects', key, 'project.json'))) {
    console.error('Cách dùng: node scripts/outbox-status.mjs <key>');
    process.exit(2);
  }
  console.log(JSON.stringify(outboxStatus(repo, key)));
}
