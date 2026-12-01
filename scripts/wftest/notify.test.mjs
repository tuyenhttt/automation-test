// Kiểm chứng email ngắn + Excel đính kèm: export-xlsx chỉ lấy kết quả case từ case-matrix (không suy từ kết quả test
// thô), send-mail chỉ đính kèm .xlsx do export-xlsx xuất, chế độ ghi lại (không mạng) chỉ chạy trong .wftest/.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, describe, test } from 'node:test';
import ExcelJS from 'exceljs';
import { cleanup, makeRoot, REPO, write, writeProject } from './helpers.mjs';

const roots = [];
after(() => roots.forEach(cleanup));
const newRoot = (n) => {
  const r = makeRoot(n);
  roots.push(r);
  writeProject(r);
  return r;
};
const node = (root, args, env = {}) => {
  const e = { ...process.env, ...env };
  if (!('QA_MAIL_CAPTURE_DIR' in env)) delete e.QA_MAIL_CAPTURE_DIR;
  return spawnSync(process.execPath, args, { cwd: root, encoding: 'utf8', env: e });
};

const TC = `# WFT-1 — Tính năng

- Phiên bản: v2

## Test case

### Nhóm A
### WFT-1-TC01 — case một
- **Mục tiêu:** a
- **Các bước:**
  1. mở trang
- **Expected Result:** hiển thị _(Nguồn: WFT-1 mô tả)_
- **Test Method:** Automation · **Automation Status:** Automated
- **Priority:** P1 · **Test Type:** Functional
- **Chạy trên DEV:** Có
- **Chạy trên PRD:** Không

### WFT-1-TC02 — case hai
- **Expected Result:** [CẦN XÁC NHẬN]
- **Test Method:** Hybrid · **Automation Status:** Pending
- **Priority:** P2 · **Test Type:** UI
- **Chạy trên DEV:** Có
- **Chạy trên PRD:** Không

## Câu hỏi cần QA xác nhận
1. Màu nút là gì? → TC02
`;

async function readSheet(file) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(file);
  const ws = wb.getWorksheet('Test cases');
  const rows = {};
  ws.eachRow((row) => {
    const id = row.getCell(2).value;
    if (typeof id === 'string' && /^WFT-1-TC\d+$/.test(id)) rows[id] = row.values.map((v) => (v && typeof v === 'object' && 'result' in v ? v.result : v));
  });
  const head = ws.getRow(10).values;
  return { wb, rows, finalCol: head.indexOf('Final Result') };
}

describe('Xuất Excel (export-xlsx.mjs)', () => {
  test('WF-X1 chỉ có kết quả test thô (state/runs) → Final Result = Untested, không suy ra Pass', async () => {
    const root = newRoot('xlsx1');
    write(root, 'projects/wft/test-cases/WFT-1.md', TC);
    write(root, 'projects/wft/state/runs/20261201-090000-aaaa.json', JSON.stringify({ runId: '20261201-090000-aaaa', env: 'dev', startedAt: '2026-12-01T09:00:00Z', tests: [{ title: 'WFT-1-TC01 - a', status: 'passed' }, { title: 'WFT-1-TC02 - b', status: 'passed' }] }));
    const r = node(root, ['scripts/export-xlsx.mjs', 'wft', 'WFT-1']);
    assert.equal(r.status, 0, r.stderr);
    const { rows, finalCol } = await readSheet(path.join(root, 'projects/wft/test-cases/WFT-1.xlsx'));
    assert.equal(rows['WFT-1-TC01'][finalCol], 'Untested');
    assert.equal(rows['WFT-1-TC02'][finalCol], 'Untested');
  });

  test('WF-X2 có .matrix.json → dùng đúng kết quả case-matrix; NOT TESTED / NEED … → Untested kèm lý do; câu hỏi sang sheet "Câu hỏi"', async () => {
    const root = newRoot('xlsx2');
    write(root, 'projects/wft/test-cases/WFT-1.md', TC);
    write(root, 'projects/wft/state/results/WFT-1-dev-20261201-100000-bbbb.matrix.json', JSON.stringify({ cases: [{ id: 'WFT-1-TC01', result: 'PASS', reason: '' }, { id: 'WFT-1-TC02', result: 'NEED MANUAL TEST', reason: 'chưa có kết quả test tay' }] }));
    const r = node(root, ['scripts/export-xlsx.mjs', 'wft', 'WFT-1']);
    assert.equal(r.status, 0, r.stderr);
    const { wb, rows, finalCol } = await readSheet(path.join(root, 'projects/wft/test-cases/WFT-1.xlsx'));
    assert.equal(rows['WFT-1-TC01'][finalCol], 'Pass');
    assert.equal(rows['WFT-1-TC02'][finalCol], 'Untested');
    assert.match(rows['WFT-1-TC02'].at(-1), /NEED MANUAL TEST: chưa có kết quả test tay/);
    const q = [];
    wb.getWorksheet('Câu hỏi').eachRow((row) => q.push(String(row.getCell(4).value ?? '')));
    assert.ok(q.some((t) => /Màu nút/.test(t)));
  });

  test('WF-X3 mã task sai project / dạng đường dẫn → từ chối, không ghi file', () => {
    const root = newRoot('xlsx3');
    for (const bad of ['SAT-913', '../../x', 'WFT-1/../../a']) {
      const r = node(root, ['scripts/export-xlsx.mjs', 'wft', bad]);
      assert.equal(r.status, 2, `${bad}: ${r.stdout}`);
    }
  });
});

describe('Gửi email (send-mail.mjs)', () => {
  const setup = (n) => {
    const root = newRoot(n);
    write(root, 'projects/wft/state/outbox/20261201-100000-daily.md', 'Chào QA');
    write(root, 'projects/wft/test-cases/WFT-1.xlsx', 'x');
    write(root, 'projects/wft/test-cases/WFT-1.md', TC);
    write(root, 'projects/wft/.env.dev', 'A=1');
    write(root, 'projects/wft/state/tasks.json', '{}');
    return root;
  };
  const send = (root, extra, env) => node(root, ['scripts/send-mail.mjs', '--subject', 'S', '--body', 'projects/wft/state/outbox/20261201-100000-daily.md', ...extra], env);

  test('WF-M1 đính kèm không phải Excel do export-xlsx xuất → từ chối (mã 2), không gửi', () => {
    const root = setup('mail1');
    const cap = path.join(root, 'cap');
    for (const f of ['projects/wft/.env.dev', 'projects/wft/test-cases/WFT-1.md', 'projects/wft/state/tasks.json', path.join(REPO, 'package.json'), 'projects/wft/test-cases/../.env.xlsx']) {
      const r = send(root, ['--attach', f], { QA_MAIL_CAPTURE_DIR: cap });
      assert.equal(r.status, 2, `${f}: ${r.stdout}${r.stderr}`);
    }
    assert.ok(!existsSync(cap));
  });

  test('WF-M2 chế độ ghi lại: ghi email + tên file đính kèm, ghi dấu đã gửi; lần 2 không gửi lại', () => {
    const root = setup('mail2');
    const cap = path.join(root, 'cap');
    const r = send(root, ['--attach', 'projects/wft/test-cases/WFT-1.xlsx'], { QA_MAIL_CAPTURE_DIR: cap });
    assert.equal(r.status, 0, r.stderr);
    const files = readdirSync(cap);
    assert.equal(files.length, 1);
    const rec = JSON.parse(readFileSync(path.join(cap, files[0]), 'utf8'));
    assert.deepEqual(rec.attachments, ['WFT-1.xlsx']);
    assert.ok(existsSync(path.join(root, 'projects/wft/state/outbox/20261201-100000-daily.md.sent.json')));
    const again = send(root, [], { QA_MAIL_CAPTURE_DIR: cap });
    assert.match(again.stdout, /ĐÃ GỬI TRƯỚC ĐÓ/);
    assert.equal(readdirSync(cap).length, 1);
  });

  test('WF-M3 chế độ ghi lại bị từ chối ở repo thật (ngoài .wftest/)', () => {
    const outside = mkdtempSync(path.join(os.tmpdir(), 'qa-mail-'));
    try {
      mkdirSync(path.join(outside, 'scripts'));
      copyFileSync(path.join(REPO, 'scripts/send-mail.mjs'), path.join(outside, 'scripts/send-mail.mjs'));
      writeFileSync(path.join(outside, 'body.md'), 'x');
      const r = spawnSync(process.execPath, ['scripts/send-mail.mjs', '--subject', 'S', '--body', 'body.md'], { cwd: outside, encoding: 'utf8', env: { ...process.env, QA_MAIL_CAPTURE_DIR: path.join(outside, 'cap') } });
      assert.equal(r.status, 2);
      assert.match(r.stderr, /chỉ dùng trong bộ kiểm thử workflow/);
      assert.ok(!existsSync(path.join(outside, 'cap')) && !existsSync(path.join(outside, 'body.md.sent.json')));
    } finally {
      rmSync(outside, { recursive: true, force: true });
    }
  });
});
