// Xuất test case + câu hỏi ra Excel (.xlsx) theo mẫu của QA, để đính kèm email / mở bằng Excel, Google Sheets.
//
// Cách dùng:
//   node scripts/export-xlsx.mjs <key> <TASK>      → projects/<key>/test-cases/<TASK>.xlsx
//        sheet "Test cases" (theo mẫu QA) + sheet "Câu hỏi" (câu hỏi cần QA xác nhận, khác biệt Spec ↔ Tracker,
//        Expected lấy từ comment). Cột kết quả CHỈ lấy từ projects/<key>/state/results/<TASK>-<env>-<runId>.matrix.json
//        (kết quả case do scripts/case-matrix.mjs tính) — không suy từ kết quả test thô.
//   node scripts/export-xlsx.mjs <key> --context   → projects/<key>/context/OPEN_QUESTIONS.xlsx
//        câu hỏi còn mở của Project Context (OPEN_QUESTIONS.md + mục "Điểm cần QA xác nhận" từng module).
//
// Nguồn gốc vẫn là file .md (AI đọc / sửa / lấy dấu vân tay). File .xlsx chỉ là bản xuất — sửa trong Excel KHÔNG
// được đọc lại; QA trả lời / góp ý trong phiên chat (/qa-revise, /qa-approve, /qa-manual).
// Dòng cuối stdout: "XLSX <đường dẫn file>". Mã thoát: 0 ok · 1 lỗi đọc/ghi · 2 sai cách dùng.
import ExcelJS from 'exceljs';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { KEY_RE, listProjectKeys, loadProjectJson, projectDir } from './lib.mjs';

const args = process.argv.slice(2);
const key = args[0];
const target = args[1];
if (!key || !KEY_RE.test(key) || !listProjectKeys().includes(key) || !target) {
  console.error('Cách dùng: node scripts/export-xlsx.mjs <key> <TASK> | node scripts/export-xlsx.mjs <key> --context');
  process.exit(2);
}
const pdir = projectDir(key);
const prefix = loadProjectJson(key).tracker?.issuePrefix;
if (target !== '--context' && !(prefix && new RegExp(`^${prefix}-(\\d+|SMOKE)$`).test(target))) {
  console.error(`Mã task không hợp lệ cho project "${key}": ${target} (cần ${prefix}-<số> hoặc ${prefix}-SMOKE)`);
  process.exit(2);
}

// ---------------- Kiểu dáng (theo ảnh mẫu QA) ----------------
const C = {
  headerBlue: 'FF9FC5E8', labelBlue: 'FF6FA8DC', valueOrange: 'FFF9CB9C', groupGreen: 'FFB6D7A8',
  legendHead: 'FFEA9999', dev: 'FFC27BA0', stg: 'FFFFD966', prd: 'FFB7B7B7',
  pass: 'FFB7E1CD', passText: 'FF137333', fail: 'FFCC0000', failText: 'FFFFFFFF',
  blocked: 'FFF6B26B', untested: 'FFE8EAED', na: 'FFD9D9D9', border: 'FF999999', white: 'FFFFFFFF',
};
const RESULTS = ['Pass', 'Fail', 'Blocked', 'Untested', 'N/A'];
const font = (o = {}) => ({ name: 'Arial', size: 10, ...o });
const fill = (argb) => ({ type: 'pattern', pattern: 'solid', fgColor: { argb } });
const thin = { style: 'thin', color: { argb: C.border } };
const box = { top: thin, left: thin, bottom: thin, right: thin };
function style(cell, { bg, bold, color, align = 'left', valign = 'middle', wrap = true, size } = {}) {
  cell.font = font({ bold, color: color ? { argb: color } : undefined, size: size || 10 });
  if (bg) cell.fill = fill(bg);
  cell.alignment = { horizontal: align, vertical: valign, wrapText: wrap };
  cell.border = box;
}
function resultRules(ref) {
  const rule = (v, bg, color) => ({
    type: 'cellIs', operator: 'equal', formulae: [`"${v}"`],
    style: { fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: bg } }, font: { color: { argb: color }, bold: true } },
  });
  return { ref, rules: [rule('Pass', C.pass, C.passText), rule('Fail', C.fail, C.failText), rule('Blocked', C.blocked, 'FF000000'), rule('Untested', C.untested, 'FF5F6368'), rule('N/A', C.na, 'FF5F6368')] };
}
const listValidation = (values) => ({ type: 'list', allowBlank: true, formulae: [`"${values.join(',')}"`] });

// ---------------- Đọc Markdown ----------------
const clean = (s) => s
  .replace(/\*\*/g, '').replace(/`/g, '').replace(/(^|\s)_\(/g, '$1(').replace(/\)_(\s|$)/g, ')$1')
  .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').trim();
function sections(md) { // "## Tiêu đề" → nội dung
  const out = {};
  let cur = null;
  for (const line of md.split('\n')) {
    const m = line.match(/^## (.+?)\s*$/);
    if (m) { cur = m[1]; out[cur] = []; continue; }
    if (cur) out[cur].push(line);
  }
  return out;
}
const findSection = (secs, re) => Object.entries(secs).find(([k]) => re.test(k))?.[1] || [];
function numberedItems(lines) { // "1. ..." + dòng tiếp theo thụt vào
  const items = [];
  for (const l of lines) {
    const m = l.match(/^\s{0,3}(\d+)\.\s+(.*)$/);
    if (m && !/^\s{4,}/.test(l)) items.push({ n: Number(m[1]), text: m[2] });
    else if (items.length && l.trim() && !/^\s*$/.test(l) && !/^#/.test(l) && !/^\|/.test(l)) items[items.length - 1].text += ' ' + l.trim();
  }
  return items.map((i) => ({ ...i, text: clean(i.text) }));
}
function tableRows(lines) {
  return lines.filter((l) => /^\|/.test(l) && !/^\|[\s:|-]+\|$/.test(l))
    .map((l) => l.replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => clean(c.replace(/\\\|/g, '|'))));
}

function parseTestCaseFile(md, task) {
  md = md.replace(/\r\n/g, '\n');
  const title = (md.match(/^# (.+)$/m)?.[1] || task).trim();
  const version = md.match(/Phiên bản:\s*(v\d+)/)?.[1] || '';
  const secs = sections(md);
  const tcLines = findSection(secs, /^Test case$/);
  const rows = []; // { group } | { tc }
  let cur = null, field = null;
  const tcRe = new RegExp(`^### (${task.replace(/[-]/g, '\\-')}-TC\\d+)\\s*[—–-]\\s*(.+)$`);
  for (const line of tcLines) {
    const h = line.match(/^###\s+(.+)$/);
    if (h) {
      const m = line.match(tcRe);
      if (m) { cur = { id: m[1], name: clean(m[2]), f: {} }; rows.push({ tc: cur }); field = null; }
      else { rows.push({ group: clean(h[1]) }); cur = null; }
      continue;
    }
    if (!cur) continue;
    const fm = line.match(/^- \*\*(.+?):\*\*\s*(.*)$/);
    if (fm) {
      // có thể nhiều trường trên 1 dòng: **A:** x · **B:** y
      const parts = line.replace(/^- /, '').split(/\s+·\s+(?=\*\*)/);
      for (const p of parts) {
        const pm = p.match(/^\*\*(.+?):\*\*\s*(.*)$/);
        if (pm) { field = pm[1].trim(); cur.f[field] = pm[2].trim(); }
      }
      continue;
    }
    if (field && line.trim()) cur.f[field] = (cur.f[field] ? cur.f[field] + '\n' : '') + line.trim();
  }
  const questions = [];
  for (const q of numberedItems(findSection(secs, /^Câu hỏi cần QA/))) {
    const cases = q.text.match(/→\s*(.+)$/)?.[1] || '';
    questions.push({ no: String(q.n), type: 'Câu hỏi', text: q.text.replace(/\s*→\s*[^→]+$/, ''), cases });
  }
  const diff = tableRows(findSection(secs, /^Khác biệt Spec/));
  diff.slice(1).forEach((r, i) => {
    if (r.length >= 4 && r.some(Boolean)) questions.push({ no: `S${i + 1}`, type: 'Khác spec', text: `${r[1]}: Tracker nói "${r[2]}" — Spec (${r[3].split(' ')[0]}) nói "${r[3]}"`, cases: r[4] || '' });
  });
  findSection(secs, /^Expected lấy từ comment/).filter((l) => /^- /.test(l)).forEach((l, i) => {
    const t = clean(l.replace(/^- /, ''));
    questions.push({ no: `E${i + 1}`, type: 'Expected từ comment', text: t, cases: t.match(/^(\S+-TC\d+|TC\d+)/)?.[1] || '' });
  });
  return { title, version, rows, questions };
}

// ---------------- Kết quả chạy ----------------
// Ưu tiên kết quả chính thức của case-matrix.mjs (gộp test tay, phân loại lỗi):
// state/results/<TASK>-<env>-<runId>.matrix.json → { cases: [{ id, result, reason }] }
const MATRIX_MAP = { PASS: 'Pass', FAIL: 'Fail', BLOCKED: 'Blocked', 'NOT APPLICABLE': 'N/A' }; // còn lại → Untested
function stampDate(runId) {
  const m = String(runId).match(/(\d{4})(\d{2})(\d{2})-(\d{2})(\d{2})(\d{2})/);
  return m ? new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]) : new Date(0);
}
function loadMatrices(task) {
  const dir = path.join(pdir, 'state', 'results');
  if (!existsSync(dir)) return [];
  const out = [];
  for (const f of readdirSync(dir).filter((f) => f.startsWith(`${task}-`) && f.endsWith('.matrix.json'))) {
    let m;
    try { m = JSON.parse(readFileSync(path.join(dir, f), 'utf8')); } catch { continue; }
    const env = (f.slice(task.length + 1).match(/^(dev|prd)-/i)?.[1] || m.env || '').toUpperCase();
    const runId = f.slice(task.length + 1).replace(/^(dev|prd)-/i, '').replace(/\.matrix\.json$/, '');
    const res = {}, reasons = {};
    for (const c of m.cases || []) {
      if (!c.id) continue;
      res[c.id] = MATRIX_MAP[c.result] || 'Untested';
      if (c.result && c.result !== 'PASS') reasons[c.id] = `${c.result}${c.reason ? `: ${c.reason}` : ''}`;
    }
    if (Object.keys(res).length) out.push({ runId, env, at: stampDate(runId), res, reasons, official: true });
  }
  return out;
}
// CHỈ lấy kết quả case đã tính bằng case-matrix.mjs. Không suy kết quả case từ state/runs/*.json (kết quả test thô ≠
// kết quả case: Hybrid, test tay, flaky, skip, test.fail… → dễ hiện "Pass" giả). Chưa có .matrix.json → "Untested".
function loadRuns(task) {
  return loadMatrices(task).sort((a, b) => a.at - b.at).slice(-6);
}

// ---------------- Sheet "Câu hỏi" (dùng chung) ----------------
function questionSheet(wb, name, title, cols, rows) {
  const ws = wb.addWorksheet(name, { views: [{ state: 'frozen', ySplit: 4 }] });
  ws.getColumn(1).width = 2;
  cols.forEach((c, i) => { ws.getColumn(i + 2).width = c.width; });
  ws.mergeCells(2, 2, 2, cols.length + 1);
  const t = ws.getCell(2, 2);
  t.value = title;
  style(t, { bg: C.labelBlue, bold: true, size: 11 });
  cols.forEach((c, i) => { const cell = ws.getCell(4, i + 2); cell.value = c.name; style(cell, { bg: C.headerBlue, bold: true, align: 'center' }); });
  ws.getRow(4).height = 22;
  rows.forEach((r, ri) => {
    cols.forEach((c, ci) => {
      const cell = ws.getCell(5 + ri, ci + 2);
      cell.value = r[c.key] ?? '';
      style(cell, { valign: 'top', align: c.align || 'left' });
      if (c.key === 'status') { cell.dataValidation = listValidation(['Open', 'Answered']); cell.alignment = { horizontal: 'center', vertical: 'top' }; }
    });
  });
  const statusCol = cols.findIndex((c) => c.key === 'status');
  if (statusCol >= 0 && rows.length) {
    const col = ws.getColumn(statusCol + 2).letter;
    ws.addConditionalFormatting({
      ref: `${col}5:${col}${4 + rows.length}`,
      rules: [
        { type: 'cellIs', operator: 'equal', formulae: ['"Open"'], style: { fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: 'FFFCE8B2' } } } },
        { type: 'cellIs', operator: 'equal', formulae: ['"Answered"'], style: { fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: C.pass } } } },
      ],
    });
  }
  if (!rows.length) { const cell = ws.getCell(5, 2); cell.value = 'Không có câu hỏi.'; }
  return ws;
}

// ---------------- Xuất test case ----------------
async function exportTask(task) {
  const mdFile = path.join(pdir, 'test-cases', `${task}.md`);
  if (!existsSync(mdFile)) { console.error(`Không thấy ${mdFile}`); process.exit(1); }
  const { title, version, rows, questions } = parseTestCaseFile(readFileSync(mdFile, 'utf8'), task);
  const tcs = rows.filter((r) => r.tc).map((r) => r.tc);
  const runs = loadRuns(task);
  const wb = new ExcelJS.Workbook();
  wb.creator = 'QA automation';
  const ws = wb.addWorksheet('Test cases');

  // Cột: A trống · B ID · C mô tả · D tiền điều kiện · E dữ liệu · F bước · G expected · H người viết
  //      · I.. mỗi lần chạy 1 cột · Final Result · Executed by · Bug ID · Note
  const runCols = Math.max(runs.length, 1);
  const col = { id: 2, desc: 3, pre: 4, data: 5, steps: 6, exp: 7, designer: 8, run0: 9 };
  col.final = col.run0 + runCols; col.exec = col.final + 1; col.bug = col.exec + 1; col.note = col.bug + 1;
  const widths = { 1: 2, [col.id]: 16, [col.desc]: 24, [col.pre]: 26, [col.data]: 24, [col.steps]: 36, [col.exp]: 46, [col.designer]: 12, [col.final]: 12, [col.exec]: 12, [col.bug]: 10, [col.note]: 40 };
  for (let c = 1; c <= col.note; c++) ws.getColumn(c).width = widths[c] || 12;

  // Khối tổng hợp (B2:C8)
  const first = 13;
  const fl = ws.getColumn(col.final).letter;
  const summary = [
    ['Module / Feature', `${title}${version ? ` (${version})` : ''}`],
    ['Total Test case', tcs.length], // công thức đặt ở cuối, khi biết dòng cuối
    ...RESULTS.map((r) => [r, 0]),
  ];
  summary.forEach(([k, v], i) => {
    const a = ws.getCell(2 + i, 2), b = ws.getCell(2 + i, 3);
    a.value = k; b.value = v;
    style(a, { bg: C.labelBlue, bold: true, wrap: false });
    style(b, { bg: C.valueOrange, bold: true, align: i === 0 ? 'left' : 'center', wrap: i === 0 });
  });
  ws.mergeCells(2, 3, 2, col.data); // tên module dài
  ws.getRow(2).height = 30;
  ws.pageSetup = { orientation: 'landscape', paperSize: 9, fitToPage: true, fitToWidth: 1, fitToHeight: 0, margins: { left: 0.3, right: 0.3, top: 0.4, bottom: 0.4, header: 0.2, footer: 0.2 } };

  // Chú thích môi trường & kết quả (bên phải)
  const legend = (startCol, head, items) => {
    head.forEach((h, i) => { const c = ws.getCell(2, startCol + i); c.value = h; style(c, { bg: C.legendHead, bold: true, align: 'center' }); });
    items.forEach(([label, bg, color], i) => {
      const a = ws.getCell(3 + i, startCol), b = ws.getCell(3 + i, startCol + 1);
      a.value = label; style(a, { bold: true, align: 'center' });
      b.value = label; style(b, { bg, color, bold: true, align: 'center' });
    });
  };
  legend(col.exp + 1 < col.final ? col.final - 1 : col.designer, ['Test Environment', 'Description'], [['DEV', C.dev, C.white], ['PRD', C.prd]]);
  legend(col.exec, ['Result', 'Description'], [['Pass', C.pass, C.passText], ['Fail', C.fail, C.failText], ['Blocked', C.blocked], ['Untested', C.untested], ['N/A', C.na]]);

  // Tiêu đề bảng (hàng 10–12)
  const H1 = 10, H3 = 12;
  const head = (c, text) => { ws.mergeCells(H1, c, H3, c); const cell = ws.getCell(H1, c); cell.value = text; style(cell, { bg: C.headerBlue, bold: true, align: 'center' }); };
  head(col.id, 'Test case ID'); head(col.desc, 'Test case description'); head(col.pre, 'Precondition'); head(col.data, 'Test data');
  head(col.steps, 'Steps'); head(col.exp, 'Expected Result'); head(col.designer, 'Test Designed');
  head(col.final, 'Final Result'); head(col.exec, 'Executed by'); head(col.bug, 'Bug ID'); head(col.note, 'Note');
  if (runCols > 1) ws.mergeCells(H1, col.run0, H1, col.run0 + runCols - 1);
  const nt = ws.getCell(H1, col.run0); nt.value = 'Number of Tests'; style(nt, { bg: C.headerBlue, bold: true, align: 'center' });
  for (let i = 0; i < runCols; i++) {
    const r = runs[i];
    const d = ws.getCell(H1 + 1, col.run0 + i), e = ws.getCell(H3, col.run0 + i);
    d.value = r ? `${r.at.getMonth() + 1}/${r.at.getDate()}/${r.at.getFullYear()}` : '';
    style(d, { bg: C.headerBlue, bold: true, align: 'center' });
    e.value = r ? r.env : 'DEV';
    style(e, { bg: (r?.env || 'DEV') === 'PRD' ? C.prd : C.dev, color: (r?.env || 'DEV') === 'PRD' ? undefined : C.white, bold: true, align: 'center' });
  }
  [H1, H1 + 1, H3].forEach((r) => { ws.getRow(r).height = 18; });

  // Dòng dữ liệu
  let r = first;
  for (const row of rows) {
    if (row.group) {
      ws.mergeCells(r, col.id, r, col.note);
      const g = ws.getCell(r, col.id); g.value = row.group;
      style(g, { bg: C.groupGreen, bold: true });
      r++; continue;
    }
    const t = row.tc, f = t.f;
    const exp = f['Expected Result'] || '';
    // Nguồn của Expected ("_(Nguồn: …)_" ở cuối) → chuyển sang cột Note
    const srcAt = exp.lastIndexOf('_(Nguồn') >= 0 ? exp.lastIndexOf('_(Nguồn') : exp.lastIndexOf('(Nguồn');
    const src = srcAt >= 0 ? exp.slice(srcAt) : '';
    const steps = (f['Các bước'] || '').split('\n').map((s) => s.trim()).filter(Boolean).join('\n');
    const pre = [f['Mục tiêu'] ? `Mục tiêu: ${f['Mục tiêu']}` : '', f['Điều kiện tiên quyết'] || ''].filter(Boolean).join('\n');
    const runVals = runs.map((x) => x.res[t.id] || '');
    const lastVal = [...runVals].reverse().find(Boolean) || '';
    const notApplicable = /^Không/i.test(clean(f['Chạy trên DEV'] || '')) && /^Không/i.test(clean(f['Chạy trên PRD'] || ''));
    const final = lastVal || (notApplicable ? 'N/A' : 'Untested');
    const note = [
      [f['Priority'], f['Test Method'] && `${clean(f['Test Method'])}${f['Automation Status'] ? ` (${clean(f['Automation Status'])})` : ''}`, f['Test Type']].filter(Boolean).map(clean).join(' · '),
      src && clean(src).replace(/^_?\(\s*/, '').replace(/\)_?\s*$/, ''),
      f['Requirement Reference'] && `Ref: ${clean(f['Requirement Reference'])}`,
      f['Tác động dữ liệu'] && `Dữ liệu: ${clean(f['Tác động dữ liệu'])}`,
      f['Chạy trên DEV'] && `DEV: ${clean(f['Chạy trên DEV'])}`,
      f['Chạy trên PRD'] && `PRD: ${clean(f['Chạy trên PRD'])}`,
      runs.length && runs[runs.length - 1].reasons?.[t.id] && `Lần chạy cuối (${runs[runs.length - 1].env} ${runs[runs.length - 1].runId}): ${runs[runs.length - 1].reasons[t.id]}`,
    ].filter(Boolean).join('\n');
    const vals = {
      [col.id]: t.id, [col.desc]: t.name, [col.pre]: clean(pre), [col.data]: clean(f['Test Data'] || ''),
      [col.steps]: clean(steps), [col.exp]: clean(src ? exp.slice(0, srcAt) : exp), [col.designer]: 'AI (Claude)',
      [col.final]: final, [col.exec]: !lastVal || lastVal === 'N/A' ? '' : /^Manual/i.test(clean(f['Test Method'] || '')) ? 'QA (test tay)' : /^Hybrid/i.test(clean(f['Test Method'] || '')) ? 'Automation + QA' : 'Automation', [col.bug]: '', [col.note]: note,
    };
    runVals.forEach((v, i) => { vals[col.run0 + i] = v; });
    for (let c = col.id; c <= col.note; c++) {
      const cell = ws.getCell(r, c);
      cell.value = vals[c] ?? '';
      const isResult = c >= col.run0 && c <= col.final;
      style(cell, { valign: isResult || c === col.id || c === col.designer || c === col.exec ? 'middle' : 'top', align: isResult || c === col.designer || c === col.exec ? 'center' : 'left' });
      if (isResult) cell.dataValidation = listValidation(RESULTS);
    }
    // Ước lượng chiều cao dòng (Excel không tự giãn dòng của file tạo bằng thư viện)
    let lines = 1;
    for (let c = col.id; c <= col.note; c++) {
      const w = ws.getColumn(c).width || 12;
      const n = String(vals[c] ?? '').split('\n').reduce((s, l) => s + Math.max(1, Math.ceil(l.length / (w * 1.05))), 0);
      lines = Math.max(lines, n);
    }
    ws.getRow(r).height = Math.min(409, lines * 13 + 6);
    r++;
  }
  if (r > first) ws.addConditionalFormatting(resultRules(`${ws.getColumn(col.run0).letter}${first}:${fl}${r - 1}`));
  // cập nhật số liệu tổng hợp đã tính sẵn (Excel tự tính lại công thức khi mở)
  const finals = [];
  for (let i = first; i < r; i++) { const v = ws.getCell(i, col.final).value; if (v && ws.getCell(i, col.id).value && !ws.getCell(i, col.id).isMerged) finals.push(v); }
  ws.getCell(3, 3).value = { formula: `COUNTA(${fl}${first}:${fl}${Math.max(r - 1, first)})`, result: finals.length };
  RESULTS.forEach((res, i) => { ws.getCell(4 + i, 3).value = { formula: `COUNTIF(${fl}${first}:${fl}${Math.max(r - 1, first)},"${res}")`, result: finals.filter((v) => v === res).length }; });
  ws.views = [{ state: 'frozen', xSplit: 2, ySplit: H3 }];

  questionSheet(wb, 'Câu hỏi', `${task} — câu hỏi cần QA xác nhận (trả lời trong phiên chat: /qa-revise ${task} <số câu>: <trả lời>)`, [
    { key: 'no', name: '#', width: 6, align: 'center' }, { key: 'type', name: 'Loại', width: 16 },
    { key: 'text', name: 'Nội dung', width: 90 }, { key: 'cases', name: 'Case liên quan', width: 22 },
    { key: 'answer', name: 'Trả lời của QA (ghi chú)', width: 40 }, { key: 'status', name: 'Trạng thái', width: 12, align: 'center' },
  ], questions.map((q) => ({ ...q, status: 'Open' })));

  const out = path.join(pdir, 'test-cases', `${task}.xlsx`);
  await wb.xlsx.writeFile(out);
  console.log(`${tcs.length} case · ${rows.filter((x) => x.group).length} nhóm · ${questions.length} câu hỏi · ${runs.length} lần chạy`);
  console.log(`XLSX ${path.relative(process.cwd(), out)}`);
}

// ---------------- Xuất câu hỏi Project Context ----------------
async function exportContext() {
  const ctx = path.join(pdir, 'context');
  const rows = [];
  const oq = path.join(ctx, 'OPEN_QUESTIONS.md');
  if (existsSync(oq)) {
    for (const r of tableRows(findSection(sections(readFileSync(oq, 'utf8').replace(/\r\n/g, '\n')), /^Câu hỏi chung/))) {
      if (/^C\d+$/.test(r[0])) rows.push({ no: r[0], module: 'Chung', text: r[1], scope: r[2] || '', status: 'Open' });
    }
  }
  const files = [['PROJECT_CONTEXT.md', 'Tổng quan'], ['PERMISSIONS.md', 'Phân quyền'], ['BUSINESS_RULES.md', 'Quy tắc chung'],
    ...(existsSync(path.join(ctx, 'modules')) ? readdirSync(path.join(ctx, 'modules')).filter((f) => f.endsWith('.md')).map((f) => [`modules/${f}`, f.replace(/\.md$/, '')]) : [])];
  for (const [f, mod] of files) {
    const file = path.join(ctx, f);
    if (!existsSync(file)) continue;
    const items = numberedItems(findSection(sections(readFileSync(file, 'utf8').replace(/\r\n/g, '\n')), /^Điểm cần QA xác nhận/));
    for (const q of items) rows.push({ no: `${mod} #${q.n}`, module: mod, text: q.text, scope: f, status: 'Open' });
  }
  const wb = new ExcelJS.Workbook();
  wb.creator = 'QA automation';
  questionSheet(wb, 'Câu hỏi', `Project Context ${key.toUpperCase()} — câu hỏi còn mở (trả lời trong phiên chat, vd. "C1: …", "WORK_QUEUE #5: …")`, [
    { key: 'no', name: '#', width: 20 }, { key: 'module', name: 'Module', width: 18 },
    { key: 'text', name: 'Câu hỏi', width: 90 }, { key: 'scope', name: 'Ảnh hưởng / file', width: 30 },
    { key: 'answer', name: 'Trả lời của QA (ghi chú)', width: 40 }, { key: 'status', name: 'Trạng thái', width: 12, align: 'center' },
  ], rows);
  const out = path.join(ctx, 'OPEN_QUESTIONS.xlsx');
  await wb.xlsx.writeFile(out);
  console.log(`${rows.length} câu hỏi`);
  console.log(`XLSX ${path.relative(process.cwd(), out)}`);
}

try {
  if (target === '--context') await exportContext();
  else await exportTask(target);
} catch (e) {
  console.error(`Lỗi xuất Excel: ${String(e.message).split('\n')[0]}`);
  process.exit(1);
}
