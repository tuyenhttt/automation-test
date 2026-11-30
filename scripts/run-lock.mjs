// Khóa CHẠY TEST theo project: logs/run-<project>.lock — chỉ 1 lệnh `npm run qa` / project tại một thời điểm
// (phiên chat của QA và lượt tự động dùng chung tài khoản, test-results/<project>, .last-run.json, phiên đăng nhập).
// Tạo nguyên tử (flag "wx"); ghi PID + tên + thời điểm khởi động tiến trình. Khóa sót chỉ được nhận lại khi XÁC NHẬN
// tiến trình chủ đã dừng (PID không còn, hoặc PID bị tiến trình khác dùng lại) — không bao giờ theo tuổi khóa (CLAUDE.md 13).
import { spawnSync } from 'node:child_process';
import { existsSync, linkSync, mkdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { stamp } from './lib.mjs';

const START_TOLERANCE_MS = 3000;

/** Thời điểm khởi động của tiến trình này (ISO). */
export function selfStartTime() {
  return new Date(Date.now() - process.uptime() * 1000).toISOString();
}

/** { name, startTime } của 1 PID đang chạy, hoặc null nếu không còn. */
export function processInfo(pid) {
  try {
    process.kill(pid, 0);
  } catch (e) {
    if (e.code !== 'EPERM') return null;
  }
  if (process.platform !== 'win32') return { name: null, startTime: null };
  const r = spawnSync(
    'powershell',
    ['-NoProfile', '-Command', `$p = Get-Process -Id ${Number(pid)} -ErrorAction SilentlyContinue; if ($p) { $p.ProcessName + '|' + $p.StartTime.ToUniversalTime().ToString('o') }`],
    // stdin = ignore: powershell chờ đọc stdin khi bị gọi từ tiến trình con có stdin là pipe → treo.
    { encoding: 'utf8', windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], timeout: 15000 },
  );
  const out = (r.stdout ?? '').trim();
  if (!out) return null;
  const [name, startTime] = out.split('|');
  return { name, startTime };
}

export function ownerAlive(owner, info = processInfo) {
  if (!owner?.pid) return false;
  const cur = info(owner.pid);
  if (!cur) return false;
  if (owner.name && cur.name && cur.name.toLowerCase() !== owner.name.toLowerCase()) return false;
  if (owner.startTime && cur.startTime) {
    if (Math.abs(Date.parse(owner.startTime) - Date.parse(cur.startTime)) > START_TOLERANCE_MS) return false;
  }
  return true;
}

export function lockPath(root, key) {
  return path.join(root, 'logs', `run-${key}.lock`);
}

export function readLock(file) {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
}

/**
 * Tạo khóa NGUYÊN TỬ CÙNG NỘI DUNG: ghi file tạm rồi linkSync (thất bại nếu khóa đã có) — tiến trình khác không bao giờ
 * đọc thấy khóa rỗng / ghi dở.
 */
function tryCreate(file, data) {
  mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
  writeFileSync(tmp, JSON.stringify(data));
  try {
    linkSync(tmp, file);
    return true;
  } catch (e) {
    if (e.code === 'EEXIST') return false;
    throw e;
  } finally {
    rmSync(tmp, { force: true });
  }
}

/** Khóa không đọc được: mới tạo (< 30 giây) → coi như còn chủ; cũ hơn → khóa hỏng. */
function unreadableIsFresh(file) {
  try {
    return Date.now() - statSync(file).mtimeMs < 30_000;
  } catch {
    return false;
  }
}

/**
 * Lấy khóa. Đang có tiến trình khác giữ → chờ (kiểm tra mỗi pollMs) tối đa waitMs.
 * Trả về { ok, message, release() }.
 */
export async function acquireRunLock({ root, key, label = '', waitMs = 20 * 60 * 1000, pollMs = 5000, info = processInfo }) {
  const file = lockPath(root, key);
  const me = { pid: process.pid, name: 'node', startTime: selfStartTime(), createdAt: new Date().toISOString(), label };
  const deadline = Date.now() + waitMs;
  let waited = false;
  let staleTakeovers = 0;
  for (;;) {
    if (tryCreate(file, me)) {
      return {
        ok: true,
        message: waited ? 'đã lấy khóa sau khi chờ lượt chạy khác' : 'đã lấy khóa',
        release: () => {
          const cur = readLock(file);
          if (cur?.pid === me.pid && cur?.startTime === me.startTime) rmSync(file, { force: true });
        },
      };
    }
    const cur = readLock(file);
    const alive = cur ? ownerAlive(cur, info) : unreadableIsFresh(file);
    if (!alive && existsSync(file)) {
      if (++staleTakeovers > 20) return { ok: false, message: `Không lấy được khóa ${file} (khóa sót bị tạo lại liên tục).`, release: () => {} };
      // Khóa sót: chủ đã dừng (hoặc file khóa hỏng) → giữ bản cũ để đối chiếu, rồi thử lấy lại.
      const dest = `${file}.stale-${stamp()}-${process.pid}`;
      try {
        renameSync(file, dest);
        // Giữa lúc đọc và lúc đổi tên, tiến trình khác có thể đã thay khóa sót bằng khóa MỚI còn sống → trả lại khóa đó.
        if (JSON.stringify(readLock(dest)) !== JSON.stringify(cur)) {
          try {
            linkSync(dest, file);
            rmSync(dest, { force: true });
          } catch {
            /* đã có khóa khác — vòng sau đánh giá lại */
          }
        }
      } catch {
        /* tiến trình khác vừa xử lý — thử lại vòng sau */
      }
      continue;
    }
    if (!existsSync(file)) continue;
    if (Date.now() >= deadline) {
      return {
        ok: false,
        message: `Project ${key} đang có lượt chạy test khác (PID ${cur?.pid ?? '?'}${cur?.label ? `, ${cur.label}` : ''}, từ ${cur?.createdAt ?? '?'}) — chờ quá ${Math.round(waitMs / 60000)} phút.`,
        release: () => {},
      };
    }
    if (!waited) console.log(`⏳ Project ${key} đang có lượt chạy test khác (PID ${cur?.pid ?? '?'}) — chờ tới khi xong…`);
    waited = true;
    await new Promise((r) => setTimeout(r, pollMs));
  }
}

export function lockStatus(root, key, info = processInfo) {
  const file = lockPath(root, key);
  if (!existsSync(file)) return { state: 'free' };
  const cur = readLock(file);
  return ownerAlive(cur, info) ? { state: 'alive', ...cur } : { state: 'stale', ...(cur ?? {}) };
}
