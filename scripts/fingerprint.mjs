// In "dấu vân tay" (sha256, 16 ký tự đầu) của file — để biết requirement / test case / kết quả có đổi không.
// Cách dùng: node scripts/fingerprint.mjs <file> [file...]
// Kết quả mỗi dòng: <dấu vân tay>  <file>   (file không tồn tại → "MISSING  <file>", thoát mã 1)
// Bỏ qua khác biệt xuống dòng Windows/Unix và khoảng trắng cuối dòng.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';

const files = process.argv.slice(2);
if (files.length === 0) {
  console.error('Cách dùng: node scripts/fingerprint.mjs <file> [file...]');
  process.exit(2);
}
let missing = false;
for (const file of files) {
  if (!existsSync(file)) {
    console.log(`MISSING  ${file}`);
    missing = true;
    continue;
  }
  const text = readFileSync(file, 'utf8').replace(/\r\n/g, '\n').replace(/[ \t]+$/gm, '').trim();
  console.log(`${createHash('sha256').update(text).digest('hex').slice(0, 16)}  ${file}`);
}
process.exit(missing ? 1 : 0);
