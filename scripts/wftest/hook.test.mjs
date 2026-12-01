// Kiểm chứng hook bảo vệ file (scripts/hooks/protect-files.mjs) + sự khớp nhau giữa .claude/settings.json và danh sách
// file bảo vệ (scripts/hooks/protected-paths.mjs).
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, utimesSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { after, describe, test } from 'node:test';
import { PROTECTED_GLOBS } from '../hooks/protected-paths.mjs';
import { runHook, snapshotWatched, unexpectedChanges, writeReasons } from '../hooks/protect-files.mjs';
import { cleanup, makeRoot, REPO, write, writeProject } from './helpers.mjs';

const roots = [];
after(() => roots.forEach(cleanup));

describe('Lớp 1 — PreToolUse: lệnh hằng ngày KHÔNG bị hỏi', () => {
  const safe = [
    'npm run qa -- sat dev --run-group SAT-1-x --label feature --grep "@SAT-1(?![0-9])"',
    'npm run qa:wftest',
    'npm run qa:check',
    'node scripts/case-matrix.mjs sat SAT-1 dev --runs a,b --json',
    'node ./scripts/check-prd-safe.mjs sat',
    'node scripts/test-history.mjs sat --update-baseline 20261130-1000-dev',
    'node scripts/snapshot.mjs sat SAT-1 --input projects/sat/state/snapshots/SAT-1.tracker.json --out projects/sat/state/snapshots/SAT-1.requirement.new.md',
    'node scripts/send-mail.mjs --subject "Kết quả > 3 case" --body projects/sat/state/outbox/a.md',
    'node scripts/check-projects.mjs sat 2>&1',
    'node scripts/check-projects.mjs sat 2>/dev/null | head -5',
    'powershell -NoProfile -ExecutionPolicy Bypass -File scripts/qa-lock.ps1 -Action status',
    'git status --short',
    'git diff b7fa6c9 -- CLAUDE.md | grep -c "x > y"',
    'git log --oneline -5',
    'cat CLAUDE.md | head -20',
    'grep -rn "writeFileSync" scripts/ | wc -l',
    'node --test "scripts/wftest/hook.test.mjs"',
    // Từng bị chặn nhầm: "&" trong 2>&1 bị coi là ngắt lệnh, "2>" bị coi là file test.
    'node --test --test-reporter=spec scripts/wftest/hook.test.mjs 2>&1 | grep -E "x|y" | head -20',
    'npm run qa -- sat dev --list > /dev/null 2>&1; echo "exit=$?"',
  ];
  for (const cmd of safe) {
    test(`không hỏi: ${cmd.slice(0, 80)}`, () => assert.deepEqual(writeReasons(cmd, { root: REPO }), []));
  }
});

describe('Lớp 1 — PreToolUse: lệnh CÓ THỂ GHI FILE bị hỏi (kể cả không ghi tên file bảo vệ)', () => {
  const risky = [
    ['echo x > fixtures/test.ts', 'Bash'],
    ['echo x >> scripts/lib.mjs', 'Bash'],
    ['F=fixtures; echo hi > $F/test.ts', 'Bash'],
    ['echo x > "fix"tures/test.ts', 'Bash'],
    ['sed -i "s/a/b/" CLAUDE.md', 'Bash'],
    ['cp /tmp/x utils/env.ts', 'Bash'],
    ['mv a b', 'Bash'],
    ['rm -rf scripts/wftest', 'Bash'],
    ['node -e "require(\'fs\').writeFileSync(\'fixtures/test.ts\', \'\')"', 'Bash'],
    ['node --eval "1"', 'Bash'],
    ['node /tmp/evil.mjs', 'Bash'],
    ['node scripts/../scripts/evil.mjs', 'Bash'],
    ['node scripts/snapshot.mjs sat SAT-1 --input a.json --out fixtures/test.ts', 'Bash'],
    ['node scripts/check-prd-safe.mjs sat --out scripts/lib.mjs', 'Bash'],
    ['node - <<EOF\nrequire("fs").writeFileSync("x","")\nEOF', 'Bash'],
    ['cat payload.js | node', 'Bash'],
    ['echo $(rm -f x)', 'Bash'],
    ['echo `touch x`', 'Bash'],
    ['python -c "open(\'utils/env.ts\',\'w\')"', 'Bash'],
    ['perl -pi -e "s/a/b/" CLAUDE.md', 'Bash'],
    ['bash -c "rm -rf scripts"', 'Bash'],
    ['cmd /c del scripts\\lib.mjs', 'Bash'],
    ['git checkout -- fixtures/test.ts', 'Bash'],
    ['git restore utils/env.ts', 'Bash'],
    ['git config core.hooksPath x', 'Bash'],
    ['npm install left-pad', 'Bash'],
    ['npm run something-else', 'Bash'],
    ['npx some-package', 'Bash'],
    ['find . -name "*.mjs" -delete', 'Bash'],
    ['ls | xargs rm', 'Bash'],
    ['curl -o fixtures/test.ts https://x.invalid/a', 'Bash'],
    ['Set-Content -Path fixtures/test.ts -Value x', 'PowerShell'],
    ['"x" | Out-File scripts/lib.mjs', 'PowerShell'],
    ['[IO.File]::WriteAllText("utils/env.ts", "x")', 'PowerShell'],
    ['ni scripts/new.mjs', 'PowerShell'],
    ['Remove-Item -Recurse .claude', 'PowerShell'],
    ['iex (Get-Content x.ps1 -Raw)', 'PowerShell'],
    ['powershell -Command "Set-Content x y"', 'Bash'],
    ['powershell -NoProfile -File scripts/qa-lock.ps1 -Action release', 'Bash'],
  ];
  for (const [cmd, tool] of risky) {
    test(`hỏi QA: ${cmd.replace(/\n/g, '⏎').slice(0, 80)}`, () => {
      assert.ok(writeReasons(cmd, { tool, root: REPO }).length > 0, `lệnh này phải bị hỏi: ${cmd}`);
    });
  }
});

describe('Lớp 1 — lệnh ghi + nhắc tới file bảo vệ → CHẶN CỨNG (deny, mọi chế độ quyền kể cả auto)', () => {
  // Thư mục gốc giả — không để lại trạng thái hook trong logs/ của repo thật.
  const R = makeRoot('hook-deny');
  roots.push(R);
  const pre = (command, tool = 'Bash') => runHook('pre', { tool_name: tool, tool_use_id: `d-${Math.random()}`, tool_input: { command } }, R)?.hookSpecificOutput?.permissionDecision;
  const deny = [
    'echo x > fixtures/test.ts',
    'F=fixtures; echo hi > $F/test.ts',
    'echo x > "fix"tures/test.ts',
    'sed -i "s/a/b/" CLAUDE.md',
    'rm -rf scripts',
    'rm -rf scripts/hooks',
    'node -e "require(\'fs\').writeFileSync(\'utils/env.ts\', \'\')"',
    'node scripts/snapshot.mjs sat SAT-1 --input a.json --out fixtures/test.ts',
    'git checkout -- playwright.config.ts',
    'cp x .claude/settings.json',
    `cp x ${R.split('\\').join('/')}/scripts/lib.mjs`,
    'rm projects/sat/tests/_guard/prd-guard.spec.ts',
    'python -c "open(\'projects/sat/project.json\',\'w\')"',
  ];
  for (const c of deny) test(`deny: ${c.slice(0, 80)}`, () => assert.equal(pre(c), 'deny'));
  test('deny (PowerShell): Set-Content / [IO.File] vào file bảo vệ', () => {
    assert.equal(pre('Set-Content -Path fixtures\\test.ts -Value x', 'PowerShell'), 'deny');
    assert.equal(pre('[IO.File]::WriteAllText("scripts\\run-env.mjs", "x")', 'PowerShell'), 'deny');
  });
  const ask = ['rm -rf .wftest', 'node /tmp/evil.mjs', 'echo x > projects/sat/state/tasks.json', 'npm install left-pad'];
  for (const c of ask) test(`ask (không thấy file bảo vệ): ${c}`, () => assert.equal(pre(c), 'ask'));
  test('đọc file bảo vệ (không ghi) → không chặn', () => {
    assert.equal(pre('cat fixtures/test.ts | grep -n RUN_ENV'), undefined);
    assert.equal(pre('git diff b7fa6c9 -- CLAUDE.md scripts/run-env.mjs'), undefined);
  });
});

describe('Lớp 2 — PostToolUse: phát hiện file bảo vệ bị đổi sau lệnh (bắt cả cách đi vòng lớp 1)', () => {
  const setup = () => {
    const root = makeRoot('hook');
    roots.push(root);
    writeProject(root);
    write(root, 'CLAUDE.md', '# x\n');
    write(root, 'projects/wft/state/regression-baseline.json', '{}');
    write(root, 'projects/wft/state/runs/old.json', '{}');
    write(root, 'projects/wft/state/tasks.json', '{}');
    write(root, 'projects/wft/test-cases/WFT-1.md', 'x');
    return root;
  };
  const touch = (root, rel, text = `// đổi ${Date.now()}\n`) => {
    const f = path.join(root, rel);
    writeFileSync(f, readFileSync(f, 'utf8') + text);
  };
  test('sửa file bảo vệ (utils/env.ts) qua tiến trình bất kỳ → báo, ghi log', () => {
    const root = setup();
    const input = { tool_name: 'Bash', tool_use_id: 't1', tool_input: { command: 'some-unknown-tool --fix' } };
    runHook('pre', input, root);
    touch(root, 'utils/env.ts');
    const out = runHook('post', input, root);
    assert.equal(out?.decision, 'block');
    assert.match(out.reason, /utils\/env\.ts \(bị sửa\)/);
    assert.match(readFileSync(path.join(root, 'logs', 'protected-changes.log'), 'utf8'), /utils\/env\.ts/);
  });
  test('tạo file mới trong thư mục bảo vệ / xóa file bảo vệ → báo', () => {
    const before = new Map([['scripts/lib.mjs', '1:1']]);
    const after = new Map([['scripts/evil.mjs', '1:2']]);
    const ch = unexpectedChanges(before, after, 'x');
    assert.ok(ch.some((c) => c.includes('scripts/evil.mjs (được tạo')));
    assert.ok(ch.some((c) => c.includes('scripts/lib.mjs (bị xóa')));
  });
  test('việc hằng ngày KHÔNG báo: chạy test tạo file kết quả mới; qa-approve cập nhật baseline bằng script; sửa test case / state', () => {
    const root = setup();
    const before = snapshotWatched(root);
    write(root, 'projects/wft/state/runs/new.json', '{}');
    write(root, 'projects/wft/state/regression-baseline.json', '{"a":1}');
    write(root, 'projects/wft/state/tasks.json', '{"a":1}');
    write(root, 'projects/wft/test-cases/WFT-1.md', 'y');
    assert.deepEqual(unexpectedChanges(before, snapshotWatched(root), 'node scripts/test-history.mjs wft --update-baseline r1'), []);
    // Cùng thay đổi baseline nhưng KHÔNG qua lệnh cập nhật baseline → báo.
    assert.ok(unexpectedChanges(before, snapshotWatched(root), 'npm run qa -- wft dev').some((c) => c.includes('regression-baseline.json')));
  });
  test('sửa kết quả lần chạy cũ (state/runs) hoặc KNOWN_BUGS qua shell → báo', () => {
    const root = setup();
    write(root, 'projects/wft/context/KNOWN_BUGS.md', '| ID |\n');
    const before = snapshotWatched(root);
    touch(root, 'projects/wft/state/runs/old.json', ' ');
    touch(root, 'projects/wft/context/KNOWN_BUGS.md');
    const ch = unexpectedChanges(before, snapshotWatched(root), 'x');
    assert.ok(ch.some((c) => c.includes('state/runs/old.json')));
    assert.ok(ch.some((c) => c.includes('KNOWN_BUGS.md')));
  });
  test('trạng thái cũ (> 1 giờ) của lệnh bị chặn được dọn ở lần pre sau; trạng thái mới giữ nguyên', () => {
    const root = setup();
    const dir = path.join(root, 'logs', 'hook-state');
    write(root, 'logs/hook-state/old.json', '{}');
    write(root, 'logs/hook-state/fresh.json', '{}');
    const old = (Date.now() - 2 * 3600_000) / 1000;
    utimesSync(path.join(dir, 'old.json'), old, old);
    runHook('pre', { tool_name: 'Bash', tool_use_id: 'n1', tool_input: { command: 'git status' } }, root);
    assert.equal(existsSync(path.join(dir, 'old.json')), false);
    assert.equal(existsSync(path.join(dir, 'fresh.json')), true);
  });
  test('lệnh thoát lỗi (không có bước post) đã sửa file bảo vệ → lệnh shell KẾ TIẾP bị chặn 1 lần, ghi log', () => {
    const root = setup();
    runHook('pre', { tool_name: 'Bash', tool_use_id: 'f1', tool_input: { command: 'some-tool --break; exit 1' } }, root);
    touch(root, 'utils/env.ts'); // lệnh lỗi đã kịp ghi rồi thoát mã ≠ 0 → Claude Code không gọi post
    const next = runHook('pre', { tool_name: 'Bash', tool_use_id: 'f2', tool_input: { command: 'git status' } }, root);
    assert.equal(next?.hookSpecificOutput?.permissionDecision, 'deny');
    assert.match(next.hookSpecificOutput.permissionDecisionReason, /utils\/env\.ts \(bị sửa\)/);
    assert.match(readFileSync(path.join(root, 'logs', 'protected-changes.log'), 'utf8'), /phát hiện trước lệnh/);
    assert.equal(runHook('pre', { tool_name: 'Bash', tool_use_id: 'f3', tool_input: { command: 'git status' } }, root), null, 'chỉ chặn 1 lần');
  });
  test('sửa file bảo vệ bằng công cụ Edit (đã qua luật ask) → mốc được cập nhật, lệnh shell sau KHÔNG báo nhầm', () => {
    const root = setup();
    runHook('pre', { tool_name: 'Bash', tool_use_id: 'e1', tool_input: { command: 'git status' } }, root);
    runHook('post', { tool_name: 'Bash', tool_use_id: 'e1', tool_input: { command: 'git status' } }, root);
    touch(root, 'utils/env.ts');
    runHook('post', { tool_name: 'Edit', tool_input: { file_path: path.join(root, 'utils/env.ts') } }, root);
    assert.equal(runHook('pre', { tool_name: 'Bash', tool_use_id: 'e2', tool_input: { command: 'git status' } }, root), null);
  });
  test('danh sách file bảo vệ đổi (thêm mục) → mốc đặt lại, không báo nhầm "được tạo"', () => {
    const root = setup();
    write(root, 'logs/hook-state/baseline.json', JSON.stringify({ list: 'danh-sach-cu', files: [] }));
    assert.equal(runHook('pre', { tool_name: 'Bash', tool_use_id: 'l1', tool_input: { command: 'git status' } }, root), null);
  });
  test('hook chạy thật qua stdin như Claude Code gọi (pre → deny; post → block)', () => {
    const root = setup();
    const hook = path.join(REPO, 'scripts', 'hooks', 'protect-files.mjs');
    const call = (mode, input) => spawnSync(process.execPath, [hook, mode], { input: JSON.stringify(input), encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: root } });
    const input = { tool_name: 'Bash', tool_use_id: 'live1', tool_input: { command: 'echo x > fixtures/test.ts' } };
    const pre = JSON.parse(call('pre', input).stdout);
    assert.equal(pre.hookSpecificOutput.permissionDecision, 'deny');
    // Giả sử vẫn bị ghi bằng cách khác (vd. công cụ ngoài) → lớp 2 phát hiện.
    touch(root, 'fixtures/test.ts');
    const post = JSON.parse(call('post', input).stdout);
    assert.equal(post.decision, 'block');
    const ok = call('pre', { tool_name: 'Bash', tool_use_id: 'live2', tool_input: { command: 'git status' } });
    assert.equal(ok.stdout.trim(), '');
    assert.equal(call('post', { tool_name: 'Bash', tool_use_id: 'live2', tool_input: { command: 'git status' } }).stdout.trim(), '');
    const other = call('pre', { tool_name: 'Edit', tool_use_id: 'e', tool_input: {} });
    assert.equal(other.stdout.trim(), '', 'Edit/Write do luật ask trong settings quản lý, hook bỏ qua');
  });
});

describe('Cấu hình quyền khớp danh sách file bảo vệ', () => {
  const settings = JSON.parse(readFileSync(path.join(REPO, '.claude', 'settings.json'), 'utf8'));
  test('.claude/settings.json: mỗi file bảo vệ có luật "ask" cho Edit; không file bảo vệ nào nằm trong "allow"', () => {
    for (const g of PROTECTED_GLOBS) assert.ok(settings.permissions.ask.includes(`Edit(${g})`), `thiếu ask Edit(${g})`);
    for (const g of PROTECTED_GLOBS) assert.ok(!settings.permissions.allow.includes(`Edit(${g})`), `Edit(${g}) không được nằm trong allow`);
  });
  test('.claude/settings.json: hook PreToolUse + PostToolUse + PostToolUseFailure (lệnh thoát lỗi vẫn được kiểm tra) cho Bash|PowerShell', () => {
    for (const ev of ['PreToolUse', 'PostToolUse', 'PostToolUseFailure']) {
      const entry = settings.hooks?.[ev]?.find((e) => e.matcher === 'Bash|PowerShell');
      assert.ok(entry, `thiếu hook ${ev}`);
      assert.ok(entry.hooks.some((h) => /protect-files\.mjs" (pre|post)$/.test(h.command)), `${ev} không gọi protect-files.mjs`);
    }
    const edit = settings.hooks.PostToolUse.find((e) => /\bEdit\b/.test(e.matcher) && /\bWrite\b/.test(e.matcher));
    assert.ok(edit?.hooks.some((h) => /protect-files\.mjs" post$/.test(h.command)), 'thiếu PostToolUse Edit|Write cập nhật mốc');
  });
  test('Linear: ghi comment / trạng thái không hỏi lại (sau /qa-approve), xóa comment bị cấm', () => {
    for (const t of ['save_comment', 'save_issue']) assert.ok(settings.permissions.allow.includes(`mcp__claude_ai_Linear__${t}`));
    assert.ok(settings.permissions.deny.includes('mcp__claude_ai_Linear__delete_comment'));
  });
});
