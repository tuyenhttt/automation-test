// Gửi email thông báo cho QA qua SendGrid (không cần Gmail).
//
// Cách dùng:
//   node scripts/send-mail.mjs --subject "<tiêu đề>" --body <file nội dung .md>
//   node scripts/send-mail.mjs --subject "Thử" --body <file> --sandbox   ← giả lập: SendGrid chỉ kiểm tra, KHÔNG gửi thật
//   node scripts/send-mail.mjs --subject "..." --body <file> --attach projects/sat/test-cases/SAT-913.xlsx [--attach ...]
//        (chỉ nhận .xlsx do export-xlsx.mjs xuất)
//
// Cấu hình trong .env.notify (KHÔNG commit, KHÔNG in ra):
//   SENDGRID_API_KEY=...        key chỉ cần quyền "Mail Send"
//   NOTIFY_FROM=...             địa chỉ gửi đã xác thực trên SendGrid
//   NOTIFY_EMAIL=...            người nhận (nhiều người: cách nhau dấu phẩy)
//   SENDGRID_SANDBOX=true       (không bắt buộc) luôn chạy giả lập
//
// Mã thoát: 0 = thành công; khác 0 = lỗi → skill qa-notify giữ email trong projects/<key>/state/outbox/ để lượt sau gửi lại.
//
// Chống gửi trùng: gửi thật thành công → ghi dấu <file nội dung>.sent.json. File đã có dấu → KHÔNG gửi lại
// (in "ĐÃ GỬI TRƯỚC ĐÓ", mã 0) — kể cả khi tiến trình bị ngắt trước lúc qa-notify kịp cập nhật state.
// Gửi lại có chủ đích (QA yêu cầu): thêm --force.
import { readFileSync, existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const envFile = path.join(repo, '.env.notify');

function fail(message, code = 1) {
  console.error(`❌ ${message}`);
  process.exit(code);
}

const { values } = parseArgs({
  options: {
    subject: { type: 'string' },
    body: { type: 'string' },
    sandbox: { type: 'boolean', default: false },
    force: { type: 'boolean', default: false },
    attach: { type: 'string', multiple: true, default: [] },
  },
});
// Đính kèm: --attach <file> (lặp lại cho nhiều file). CHỈ nhận file Excel do scripts/export-xlsx.mjs xuất:
// projects/<key>/test-cases/<TASK>.xlsx và projects/<key>/context/OPEN_QUESTIONS.xlsx — không bao giờ report, trace,
// video, playwright/.auth, .env, state.
const XLSX_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const ATTACH_RE = /^projects\/[a-z0-9-]+\/(test-cases\/[A-Z][A-Z0-9]*-(\d+|SMOKE)|context\/OPEN_QUESTIONS)\.xlsx$/;
const attachments = values.attach.map((f) => {
  const rel = path.relative(repo, path.resolve(f)).split(path.sep).join('/');
  if (!ATTACH_RE.test(rel)) fail(`Chỉ đính kèm file Excel do export-xlsx.mjs xuất (projects/<key>/test-cases/<TASK>.xlsx, projects/<key>/context/OPEN_QUESTIONS.xlsx): ${f}`, 2);
  if (!existsSync(path.join(repo, rel))) fail(`Không thấy file đính kèm: ${f}`, 2);
  return { content: readFileSync(path.join(repo, rel)).toString('base64'), filename: path.basename(rel), type: XLSX_TYPE, disposition: 'attachment' };
});
if (!values.subject || !values.body) {
  fail('Thiếu --subject hoặc --body. Xem hướng dẫn ở đầu file scripts/send-mail.mjs.', 2);
}
if (!existsSync(values.body)) fail(`Không thấy file nội dung: ${values.body}`, 2);
const sentMarker = `${values.body}.sent.json`;
if (existsSync(sentMarker) && !values.force && !values.sandbox) {
  const prev = JSON.parse(readFileSync(sentMarker, 'utf8'));
  console.log(`✅ ĐÃ GỬI TRƯỚC ĐÓ lúc ${prev.at} — không gửi lại (thêm --force nếu thật sự cần gửi lại).`);
  process.exit(0);
}
// Chế độ GHI LẠI — chỉ cho bộ kiểm thử workflow: QA_MAIL_CAPTURE_DIR=<thư mục> → không gọi mạng, không cần .env.notify,
// ghi email ra file JSON + ghi dấu đã gửi như gửi thật. Chỉ chạy được khi repo nằm trong thư mục .wftest/
// (bản sao dựng bởi scripts/wftest) → repo thật không thể vô tình "nuốt" email.
if (process.env.QA_MAIL_CAPTURE_DIR) {
  if (!repo.split(path.sep).includes('.wftest')) fail('QA_MAIL_CAPTURE_DIR chỉ dùng trong bộ kiểm thử workflow (.wftest/).', 2);
  const dir = path.resolve(process.env.QA_MAIL_CAPTURE_DIR);
  mkdirSync(dir, { recursive: true });
  const at = new Date().toISOString();
  const rec = { at, subject: values.subject, body: path.relative(repo, path.resolve(values.body)).split(path.sep).join('/'), text: readFileSync(values.body, 'utf8'), attachments: attachments.map((a) => a.filename), sandbox: values.sandbox };
  writeFileSync(path.join(dir, `${at.replace(/[:.]/g, '-')}-${process.pid}.json`), `${JSON.stringify(rec, null, 2)}\n`, 'utf8');
  if (!values.sandbox) writeFileSync(sentMarker, `${JSON.stringify({ at, subject: values.subject, status: 'captured', recipients: 0 })}\n`, 'utf8');
  console.log(`✅ [GHI LẠI] email "${values.subject}" (${attachments.length} file đính kèm) — không gửi qua mạng.`);
  process.exit(0);
}
if (!existsSync(envFile)) fail('Thiếu file .env.notify', 2);

process.loadEnvFile(envFile);
const apiKey = process.env.SENDGRID_API_KEY;
const from = process.env.NOTIFY_FROM;
const to = (process.env.NOTIFY_EMAIL ?? '').split(',').map((s) => s.trim()).filter(Boolean);
const missing = [
  !apiKey && 'SENDGRID_API_KEY',
  !from && 'NOTIFY_FROM',
  to.length === 0 && 'NOTIFY_EMAIL',
].filter(Boolean);
if (missing.length) fail(`Thiếu biến trong .env.notify: ${missing.join(', ')}`, 2);

const sandbox = values.sandbox || process.env.SENDGRID_SANDBOX === 'true';
const text = readFileSync(values.body, 'utf8');
const escaped = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const html =
  '<pre style="white-space:pre-wrap;font-family:Segoe UI,Arial,sans-serif;font-size:14px;line-height:1.5">' +
  escaped +
  '</pre>';

const payload = {
  personalizations: [{ to: to.map((email) => ({ email })) }],
  from: { email: from, name: 'QA automation' },
  subject: values.subject,
  content: [
    { type: 'text/plain', value: text },
    { type: 'text/html', value: html },
  ],
  ...(attachments.length ? { attachments } : {}),
  mail_settings: { sandbox_mode: { enable: sandbox } },
  tracking_settings: { click_tracking: { enable: false } },
};

let res;
try {
  res = await fetch('https://api.sendgrid.com/v3/mail/send', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(30_000),
  });
} catch (err) {
  fail(`Không kết nối được SendGrid: ${err.message}`);
}

if (res.ok) {
  if (!sandbox) {
    writeFileSync(
      sentMarker,
      `${JSON.stringify({ at: new Date().toISOString(), subject: values.subject, status: res.status, recipients: to.length })}\n`,
      'utf8',
    );
  }
  console.log(
    sandbox
      ? `✅ [GIẢ LẬP] SendGrid đã kiểm tra email hợp lệ (HTTP ${res.status}) — không gửi thật.`
      : `✅ Đã gửi email tới ${to.length} người nhận (HTTP ${res.status}).`,
  );
} else {
  // Chỉ in thông báo lỗi của SendGrid, không in key / nội dung yêu cầu.
  let detail = '';
  try {
    const data = await res.json();
    detail = (data.errors ?? []).map((e) => e.message).join('; ');
  } catch {
    /* bỏ qua */
  }
  fail(`SendGrid từ chối (HTTP ${res.status})${detail ? `: ${detail}` : ''}`);
}
