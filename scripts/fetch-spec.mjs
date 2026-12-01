// Lấy spec của project từ trang spec (chỉ đọc, không đăng nhập) về projects/<key>/spec/ dạng Markdown,
// so với lần lấy trước để biết mục nào thay đổi.
//
// Cách dùng:  node scripts/fetch-spec.mjs <key> [--dry-run]
//   --dry-run   chỉ lấy và so sánh, không ghi file.
//   --accept-removal   cho phép ghi khi nhiều mục spec "biến mất" (vượt ngưỡng an toàn) — chỉ khi QA xác nhận spec thật sự bỏ mục.
//
// Cấu hình: projects/<key>/project.json → "spec": { "type": "aisocial-hub", "url": "...", "platformScope": "desktop" }
//
// Kết quả ghi vào projects/<key>/spec/:
//   sections/<id>-<slug>.md   mỗi mục spec một file (nguyên văn, chuyển sang Markdown)
//   screens.md                danh sách màn hình theo module + nhóm vai trò / nền tảng (DESKTOP / SOCIAL APP)
//   INDEX.md                  mục lục cho người đọc
//   manifest.json             phiên bản, dấu vân tay từng file (để so lần sau)
//   history/<yyyyMMdd-HHmmss>/  bản cũ của các file đã thay đổi
//
// Dòng cuối stdout: "SPEC_RESULT {json}" — { changed, added, removed, unchanged, specVersion, previousSpecVersion }.
// Mã thoát: 0 thành công (kể cả có thay đổi) · 1 lỗi (trang không mở được, không đọc được mục nào) · 2 sai cách dùng.
//
// Script chỉ ĐỌC trang spec (GET qua trình duyệt), không gửi dữ liệu nào lên trang.
import { chromium } from '@playwright/test';
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { KEY_RE, fingerprintText, listProjectKeys, loadProjectJson, projectDir, stamp } from './lib.mjs';
import { removalGuard } from './spec-guard.mjs';

const args = process.argv.slice(2);
const key = args.find((a) => !a.startsWith('--'));
const dryRun = args.includes('--dry-run');
if (!key || !KEY_RE.test(key) || !listProjectKeys().includes(key)) {
  console.error('Cách dùng: node scripts/fetch-spec.mjs <key> [--dry-run]');
  process.exit(2);
}
const project = loadProjectJson(key);
const spec = project.spec;
if (!spec?.url || spec.type !== 'aisocial-hub') {
  console.error(`Project ${key}: thiếu "spec" (type "aisocial-hub" + url) trong project.json.`);
  process.exit(2);
}
const base = new URL(spec.url);
const origin = base.origin;
const outDir = path.join(projectDir(key), 'spec');
const today = new Date().toISOString().slice(0, 10);

// ---------- Chuyển khung spec (DOM) sang Markdown — chạy trong trình duyệt ----------
function domToMarkdown(root) {
  const clean = (s) => s.replace(/\s+/g, ' ').trim();
  const cellText = (el) => {
    // ul/li bên trong 1 ô → nối bằng " · "
    const parts = [];
    const walk = (n) => {
      for (const c of n.childNodes) {
        if (c.nodeType === 3) parts.push(c.textContent);
        else if (c.nodeType === 1) {
          if (c.tagName === 'SVG' || c.tagName === 'svg') continue;
          if (c.tagName === 'LI') { parts.push(' · '); walk(c); }
          else if (c.tagName === 'BR') parts.push(' ');
          else walk(c);
        }
      }
    };
    walk(el);
    return clean(parts.join('').replace(/^\s*·\s*/, '').replace(/:\s*·/g, ':')).replace(/\|/g, '\\|');
  };
  const isRow = (el) => {
    const kids = [...el.children];
    return el.tagName === 'DIV' && kids.length >= 2 && kids.every((k) => k.tagName === 'SPAN');
  };
  const isLeafText = (el) => [...el.children].every((k) => ['SPAN', 'A', 'B', 'STRONG', 'EM', 'CODE', 'I'].includes(k.tagName));
  const ID_RE = /^(BR|EC|AC|AI|R|T|W|Q|P|A|CP|E|O|S|ST|D)-?\d/;
  const lines = [];
  let table = null; // { cols, rows }
  const flush = () => {
    if (!table) return;
    let { rows } = table;
    if (rows.every((r) => !r[0])) { // cột đầu trống hết (vd. Change Log) → danh sách
      lines.push('', ...rows.map((r) => `- ${r.slice(1).filter(Boolean).join(' — ')}`), '');
      table = null;
      return;
    }
    let header;
    if (rows.length > 1 && !ID_RE.test(rows[0][0]) && rows[0].every((c) => c.length < 60)) header = rows.shift();
    else header = rows[0].map((_, i) => (i === 0 ? 'Mã / mục' : 'Nội dung'));
    const n = Math.max(header.length, ...rows.map((r) => r.length));
    const pad = (r) => [...r, ...Array(n - r.length).fill('')];
    lines.push('', `| ${pad(header).join(' | ')} |`, `|${' --- |'.repeat(n)}`);
    for (const r of rows) lines.push(`| ${pad(r).join(' | ')} |`);
    lines.push('');
    table = null;
  };
  const walk = (el) => {
    if (el.nodeType !== 1) return;
    const tag = el.tagName;
    if (tag === 'NAV' || tag === 'BUTTON' || tag === 'svg' || tag === 'SVG') return;
    if (/^H[1-6]$/.test(tag)) {
      flush();
      const level = Math.min(6, Number(tag[1]) + 1);
      lines.push('', `${'#'.repeat(level)} ${clean(el.innerText).replace(/^(\d+)\.\s*/, '$1. ')}`, '');
      return;
    }
    if (tag === 'TABLE') {
      flush();
      const rows = [...el.querySelectorAll('tr')].map((tr) => [...tr.children].map(cellText));
      if (rows.length) { table = { rows }; flush(); }
      return;
    }
    if (tag === 'UL' || tag === 'OL') {
      flush();
      for (const li of el.children) lines.push(`- ${cellText(li)}`);
      lines.push('');
      return;
    }
    if (isRow(el)) {
      const cells = [...el.children].map(cellText);
      if (table && table.parent !== el.parentElement) flush(); // khối khác → bảng khác
      if (!table) table = { rows: [], parent: el.parentElement };
      table.rows.push(cells);
      return;
    }
    if (tag === 'P' || (el.children.length === 0 || isLeafText(el))) {
      const t = clean(el.innerText || '');
      if (!t) return;
      flush();
      lines.push(tag === 'P' ? t : `**${t}**`, '');
      return;
    }
    for (const c of el.children) walk(c);
  };
  walk(root);
  flush();
  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

// ---------- Đọc 1 mục spec ----------
async function readSection(page, id) {
  await page.goto(`${origin}${base.pathname}?doc=${encodeURIComponent(id)}`, { waitUntil: 'load' });
  // Khung spec là <aside> có <header> chứa tiêu đề mục
  await page.waitForFunction(() => {
    const a = [...document.querySelectorAll('aside')].find((x) => x.querySelector('header h2'));
    return a && a.innerText.length > 50;
  }, null, { timeout: 30000 });
  return page.evaluate((fnSrc) => {
    const toMd = new Function(`return (${fnSrc})`)();
    const aside = [...document.querySelectorAll('aside')].find((x) => x.querySelector('header h2'));
    const header = aside.querySelector('header');
    const hdrTexts = [...header.querySelectorAll('div,h2')].filter((e) => e.children.length === 0).map((e) => e.innerText.trim());
    const title = header.querySelector('h2').innerText.trim();
    const sectionLabel = hdrTexts.find((t) => /^section\s/i.test(t)) || hdrTexts.find((t) => /spec\s*·/i.test(t)) || '';
    const version = hdrTexts.find((t) => t !== title && t !== sectionLabel) || '';
    const content = header.parentElement; // cột nội dung (header + thân + "On this page")
    const body = [...content.children].filter((c) => c !== header);
    const md = body.map((c) => toMd(c)).filter(Boolean).join('\n\n');
    return { title, sectionLabel, version, md, inProgress: /still being built/i.test(content.innerText) };
  }, domToMarkdown.toString());
}

// ---------- Danh sách mục từ mục lục ----------
async function readToc(page) {
  await page.goto(`${origin}${base.pathname}?doc=changelog`, { waitUntil: 'load' });
  await page.waitForFunction(() => [...document.querySelectorAll('aside nav button')].length > 5, null, { timeout: 30000 });
  return page.evaluate(() => {
    const aside = [...document.querySelectorAll('aside')].find((x) => x.querySelector('header h2'));
    const nav = aside.querySelector('nav');
    const out = [];
    let group = '';
    for (const el of nav.querySelectorAll('*')) {
      if (el.tagName === 'BUTTON') {
        const t = el.innerText.replace(/\s+/g, ' ').trim();
        const m = t.match(/^(\d+)\.\s*(.+)$/);
        if (m) out.push({ id: 's' + m[1].padStart(2, '0'), num: Number(m[1]), title: m[2], group });
        else if (/^status$/i.test(t)) out.push({ id: 'status', num: -1, title: 'Status', group });
        else if (/^change log$/i.test(t)) out.push({ id: 'changelog', num: 999, title: 'Change Log', group });
      } else if (el.children.length === 0 && el.closest('button') === null) {
        const t = (el.textContent || '').trim();
        if (t && t === t.toUpperCase() && t.length < 40 && !/^\d/.test(t) && !/^SPEC/.test(t)) group = t;
      }
    }
    return out;
  });
}

// ---------- Danh sách module + màn hình (nhóm vai trò / nền tảng) ----------
async function readModulesAndScreens(page) {
  await page.goto(`${origin}${base.pathname}`, { waitUntil: 'load' });
  await page.waitForFunction(() => document.querySelectorAll('a[href^="/docs/"]').length > 5, null, { timeout: 30000 });
  const modules = await page.evaluate(() => {
    const seen = new Map();
    for (const a of document.querySelectorAll('nav a[href^="/docs/"]')) {
      const href = a.getAttribute('href');
      const m = a.innerText.replace(/\s+/g, ' ').trim().match(/^(\d+)\s+(.+?)(\s+\d+)?$/);
      if (m && !seen.has(href)) seen.set(href, { num: Number(m[1]), name: m[2], href });
    }
    return [...seen.values()];
  });
  for (const mod of modules) {
    await page.goto(origin + mod.href, { waitUntil: 'load' });
    try {
      await page.waitForFunction(() => /Screens/.test(document.querySelector('main')?.innerText || ''), null, { timeout: 15000 });
    } catch { mod.screens = []; continue; }
    mod.screens = await page.evaluate(() => {
      const main = document.querySelector('main');
      // Ô "Screens": tiêu đề đúng chữ "Screens" → leo lên tới khối có nhiều nút màn hình
      const head = [...main.querySelectorAll('*')].find((e) => e.children.length === 0 && e.textContent.trim() === 'Screens');
      if (!head) return [];
      let box = head.parentElement;
      while (box && box !== main && box.querySelectorAll('button').length < 2) box = box.parentElement;
      const out = [];
      let group = '';
      const seen = new Set();
      for (const el of box.querySelectorAll('*')) {
        if (el.tagName === 'BUTTON') {
          const spans = [...el.querySelectorAll('span')].map((s) => s.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean);
          const code = spans[0] || '';
          if (!code || code.length > 6 || /^\d+\s*\/\s*\d+$/.test(code)) continue;
          const k = group + '|' + code + '|' + (spans[1] || '');
          if (seen.has(k)) continue;
          seen.add(k);
          el.setAttribute('data-spec-screen', String(out.length)); // đánh dấu (chỉ trong trình duyệt) để bấm khi cần
          out.push({ group, code, name: spans[1] || '' });
        } else if (!el.closest('button')) {
          // Nhãn nhóm, vd. "AE · Desktop", "Customer · Social App" (chữ hoa do CSS, có icon kèm) — nằm ngoài nút màn hình
          const t = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
          if (/·/.test(t) && t.length < 60 && /desktop|app|mobile|phone/i.test(t)) group = t.toUpperCase();
        }
      }
      return out;
    });
    // Module không có nhãn nhóm (vd. Onboarding) → bấm từng màn hình, đọc nhãn "vai trò · nền tảng" ở khung xem
    if (mod.screens.length && mod.screens.every((s) => !s.group)) {
      for (let i = 0; i < mod.screens.length; i++) {
        const sc = mod.screens[i];
        try {
          await page.locator(`[data-spec-screen="${i}"]`).click({ timeout: 5000 });
          const tag = await page.waitForFunction(({ code, name }) => {
            for (const d of document.querySelectorAll('main div')) {
              if (d.closest('button')) continue;
              const sp = [...d.children].filter((c) => c.tagName === 'SPAN').map((c) => c.textContent.trim());
              if (sp.length >= 3 && sp[0] === code && sp[1] === name && /·/.test(sp[2])) return sp[2];
            }
            return null;
          }, { code: sc.code, name: sc.name }, { timeout: 5000 });
          sc.group = String(await tag.jsonValue()).toUpperCase() + ' (nhãn màn hình)';
        } catch { /* không đọc được → để trống */ }
      }
    }
  }
  return modules;
}

const slugify = (s) => s.normalize('NFKD').replace(/[^\w\s-]/g, '').trim().toLowerCase().replace(/[\s_]+/g, '-').replace(/-+/g, '-').slice(0, 50);
const platformOf = (group) => (/DESKTOP/i.test(group) ? 'desktop' : /APP|MOBILE|PHONE/i.test(group) ? 'mobile' : '');

// ---------- Chạy ----------
const browser = await chromium.launch();
let toc, modules;
const sections = [];
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, locale: 'en-US' });
  toc = await readToc(page);
  if (!toc.length) throw new Error('Không đọc được mục lục spec.');
  for (const item of toc) {
    try {
      const s = await readSection(page, item.id);
      sections.push({ ...item, ...s });
      console.log(`  ✓ ${item.id.padEnd(10)} ${s.title}${s.inProgress ? '  (đang xây dựng)' : ''}`);
    } catch (e) {
      console.log(`  ✗ ${item.id.padEnd(10)} ${item.title}: ${String(e.message).split('\n')[0]}`);
    }
  }
  // Mục có trên trang nhưng không nằm trong mục lục (vd. mục mới thêm) → dò thêm tới số lớn nhất + 5
  const maxNum = Math.max(...toc.filter((t) => t.num >= 0 && t.num < 999).map((t) => t.num));
  for (let n = 0; n <= maxNum + 5; n++) {
    const id = 's' + String(n).padStart(2, '0');
    if (toc.some((t) => t.id === id)) continue;
    try {
      const s = await readSection(page, id);
      if (!new RegExp(`^section\\s+${n}\\b`, 'i').test(s.sectionLabel)) continue;
      sections.push({ id, num: n, title: s.title, group: '(không có trong mục lục)', ...s });
      console.log(`  ✓ ${id.padEnd(10)} ${s.title}  (không có trong mục lục)`);
    } catch { /* không có mục này */ }
  }
  sections.sort((a, b) => a.num - b.num);
  modules = await readModulesAndScreens(page);
} catch (e) {
  console.error(`Lỗi khi đọc trang spec: ${String(e.message).split('\n')[0]}`);
  await browser.close();
  process.exit(1);
}
await browser.close();
if (!sections.length) {
  console.error('Không đọc được mục spec nào.');
  process.exit(1);
}

const specVersion = (sections.map((s) => s.sectionLabel.match(/V\d+(\.\d+)*/i)?.[0]).find(Boolean) || '').toUpperCase();

// ---------- Soạn file ----------
const files = {}; // đường dẫn tương đối trong spec/ → nội dung (phần thân, dùng để tính dấu vân tay)
const meta = {};
for (const s of sections) {
  const rel = `sections/${s.id}-${slugify(s.title)}.md`;
  const bodyMd = [
    `# ${s.title}`,
    '',
    `- Mục: ${s.sectionLabel || s.id}${s.version ? ` · Phiên bản mục: ${s.version}` : ''}${s.group ? ` · Nhóm: ${s.group}` : ''}`,
    `- Nguồn: ${origin}${base.pathname}?doc=${s.id}`,
    s.inProgress ? '- ⚠️ Trang ghi "This module is still being built" — **chưa có nội dung spec**.' : '',
    '',
    s.md,
  ].filter((l, i, a) => !(l === '' && a[i - 1] === '')).join('\n');
  files[rel] = bodyMd;
  meta[rel] = { id: s.id, title: s.title, version: s.version, group: s.group, inProgress: s.inProgress };
}

// screens.md
{
  const L = ['# Màn hình theo module', '', `Nguồn: ${spec.url} (trang từng module → khối "Screens"). Nền tảng suy từ nhãn nhóm: \`… · DESKTOP\` → desktop, \`… · SOCIAL APP\` → mobile (app của khách hàng). Không có nhãn nhóm → xem spec của module.`, ''];
  if (spec.platformScope) L.push(`Phạm vi test của project: **${spec.platformScope}**. ${spec.platformNote || ''}`, '');
  for (const m of modules) {
    L.push(`## ${m.num}. ${m.name}`, '', `Trang: ${origin}${m.href}`, '');
    if (!m.screens?.length) { L.push('_(chưa có màn hình)_', ''); continue; }
    L.push('| Mã | Màn hình | Nhóm (vai trò · nền tảng) | Nền tảng |', '| --- | --- | --- | --- |');
    for (const sc of m.screens) L.push(`| ${sc.code} | ${sc.name.replace(/\|/g, '\\|')} | ${sc.group || '—'} | ${platformOf(sc.group) || '?'} |`);
    L.push('');
  }
  files['screens.md'] = L.join('\n');
}

// INDEX.md
{
  const L = [
    `# Spec — ${project.name} (${key})`,
    '',
    `- Nguồn: ${spec.url} · Phiên bản spec: **${specVersion || '?'}**`,
    `- Lấy bằng: \`node scripts/fetch-spec.mjs ${key}\` — **không sửa tay** các file trong thư mục này (lần lấy sau sẽ ghi đè).`,
    '- Spec + task Linear là nguồn requirement. Hai bên khác nhau → `[CẦN XÁC NHẬN]`, báo QA quyết định (không bên nào mặc định đúng).',
    spec.platformScope ? `- Phạm vi nền tảng: **${spec.platformScope}** — ${spec.platformNote || ''} Xem [screens.md](screens.md).` : '',
    '- Ngày lấy & dấu vân tay từng file: [manifest.json](manifest.json).',
    '',
    '| Mục | Tiêu đề | Phiên bản mục | Nhóm | Ghi chú | File |',
    '| --- | --- | --- | --- | --- | --- |',
  ];
  for (const [rel, m] of Object.entries(meta)) {
    L.push(`| ${m.id} | ${m.title} | ${m.version || ''} | ${m.group || ''} | ${m.inProgress ? 'Chưa có nội dung' : ''} | [${path.basename(rel)}](${rel}) |`);
  }
  files['INDEX.md'] = L.filter((l, i, a) => !(l === '' && a[i - 1] === '')).join('\n');
}

// ---------- So với lần trước ----------
const manifestFile = path.join(outDir, 'manifest.json');
const prev = existsSync(manifestFile) ? JSON.parse(readFileSync(manifestFile, 'utf8')) : { files: {} };
const changed = [], added = [], removed = [], unchanged = [];
const nextFiles = {};
for (const [rel, content] of Object.entries(files)) {
  const fp = fingerprintText(content);
  const old = prev.files?.[rel];
  if (!old) added.push(rel);
  else if (old.fp !== fp) changed.push(rel);
  else unchanged.push(rel);
  nextFiles[rel] = { fp, fetchedAt: old && old.fp === fp ? old.fetchedAt : today, ...(meta[rel] || {}) };
}
for (const rel of Object.keys(prev.files || {})) if (!files[rel]) removed.push(rel);
// INDEX.md / screens.md thay đổi chỉ vì mục khác đổi → vẫn liệt kê, QA dễ thấy

// Ngưỡng an toàn (C8): đọc thiếu một phần (trang lỗi giữa chừng, timeout) sẽ trông như "mục bị xóa" → KHÔNG ghi gì,
// báo lỗi để lượt sau thử lại. Spec thật sự bỏ nhiều mục → QA xác nhận trong phiên chat rồi chạy với --accept-removal.
const guard = removalGuard(prev, Object.keys(files), { acceptRemoval: args.includes('--accept-removal') });
if (!guard.ok) {
  console.error(`Đọc được ${guard.readSections}/${guard.prevSections} mục, ${guard.removedSections.length} mục "biến mất" (ngưỡng ${guard.limit}) — nghi đọc thiếu. KHÔNG ghi file. Spec thật sự bỏ các mục này → QA xác nhận rồi chạy lại với --accept-removal.`);
  console.log('SPEC_RESULT ' + JSON.stringify({ error: 'partial-read', specVersion, previousSpecVersion: prev.specVersion || null, removed: guard.removedSections }));
  process.exit(1);
}

if (!dryRun) {
  const hist = path.join(outDir, 'history', stamp());
  for (const rel of [...changed, ...removed]) {
    const src = path.join(outDir, rel);
    if (existsSync(src)) {
      mkdirSync(path.dirname(path.join(hist, rel)), { recursive: true });
      copyFileSync(src, path.join(hist, rel));
    }
  }
  for (const rel of removed) rmSync(path.join(outDir, rel), { force: true });
  for (const rel of [...added, ...changed]) {
    mkdirSync(path.dirname(path.join(outDir, rel)), { recursive: true });
    writeFileSync(path.join(outDir, rel), files[rel] + '\n');
  }
  const manifest = {
    _note: 'Do scripts/fetch-spec.mjs tạo — không sửa tay.',
    source: spec.url,
    specVersion,
    previousSpecVersion: prev.specVersion && prev.specVersion !== specVersion ? prev.specVersion : prev.previousSpecVersion || null,
    lastCheckedAt: new Date().toISOString(),
    lastChangedAt: added.length || changed.length || removed.length ? new Date().toISOString() : prev.lastChangedAt || null,
    lastChange: added.length || changed.length || removed.length ? { added, changed, removed, history: changed.length || removed.length ? path.relative(outDir, hist).replace(/\\/g, '/') : null } : prev.lastChange || null,
    files: nextFiles,
  };
  mkdirSync(outDir, { recursive: true });
  writeFileSync(manifestFile, JSON.stringify(manifest, null, 2) + '\n');
}

console.log(`\nSpec ${specVersion} (trước: ${prev.specVersion || 'chưa có'}) — mới ${added.length} · đổi ${changed.length} · bỏ ${removed.length} · giữ nguyên ${unchanged.length}${dryRun ? '  [dry-run, không ghi file]' : ''}`);
for (const r of added) console.log(`  + ${r}`);
for (const r of changed) console.log(`  ~ ${r}`);
for (const r of removed) console.log(`  - ${r}`);
console.log('SPEC_RESULT ' + JSON.stringify({ specVersion, previousSpecVersion: prev.specVersion || null, added, changed, removed, unchanged: unchanged.length }));
