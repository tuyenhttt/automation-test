// Hạ tầng cho bộ test kiểm chứng workflow (npm run qa:wftest) — dựng 1 bản sao tối thiểu của repo + project giả `wft`
// trong <repo>/.wftest/<tên>/ (gitignore). Không đụng projects/ thật, không gửi request ra mạng ngoài 127.0.0.1.
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

export function makeRoot(name) {
  const root = path.join(REPO, '.wftest', `${name}-${process.pid}-${Date.now()}`);
  mkdirSync(root, { recursive: true });
  for (const d of ['fixtures', 'utils']) cpSync(path.join(REPO, d), path.join(root, d), { recursive: true });
  cpSync(path.join(REPO, 'scripts'), path.join(root, 'scripts'), { recursive: true, filter: (src) => !src.includes(`${path.sep}wftest`) });
  cpSync(path.join(REPO, 'playwright.config.ts'), path.join(root, 'playwright.config.ts'));
  // KHÔNG chép package.json: npx / Node tìm @playwright/test ở node_modules của repo (thư mục cha).
  return root;
}

export function cleanup(root) {
  if (!root || !root.includes(`${path.sep}.wftest${path.sep}`)) return;
  try {
    // Windows: trình duyệt / antivirus có thể giữ file thêm một lúc → thử lại.
    rmSync(root, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
  } catch (e) {
    console.warn(`⚠️  Không dọn được ${root}: ${e.code} (thư mục .wftest/ đã gitignore, có thể xóa tay)`);
  }
}

export function write(root, rel, content) {
  const f = path.join(root, rel);
  mkdirSync(path.dirname(f), { recursive: true });
  writeFileSync(f, typeof content === 'string' ? content : `${JSON.stringify(content, null, 2)}\n`, 'utf8');
  return f;
}

export function projectJson({ devUrl = 'http://127.0.0.1:9', version = null, prd = {} } = {}) {
  return {
    key: 'wft',
    name: 'Workflow test',
    enabled: false,
    tracker: {
      type: 'linear',
      team: 'WFT',
      issuePrefix: 'WFT',
      projectFilter: null,
      startDate: null,
      statuses: { inProgress: 'In Progress', inReviewDev: 'In Review Dev', readyForPrd: 'Ready for PRD', inReviewPrd: 'In Review PRD', done: 'Done', stopped: ['Canceled'], paused: ['Backlog'] },
    },
    environments: {
      dev: { url: devUrl, hostMustStartWith: '127.', loginPath: '/login', login: 'password', version, apiHosts: [] },
      prd: { url: 'https://prd.wft.invalid', readOnly: true, loginPath: '/login', login: 'manual-google', version: null, accountReadOnly: null, guardVerified: null, apiHosts: [], ...prd },
    },
    prdScopes: { salon: 'PRD_SALON_IDS' },
    scopeUrlPatterns: [],
    devWriteScopes: { salon: ['1'] },
    devTestData: { kinds: [] },
  };
}

export function writeProject(root, opts = {}, tasks = {}) {
  write(root, 'projects/wft/project.json', projectJson(opts));
  write(root, 'projects/wft/state/tasks.json', { git: { commit: false, push: false }, tasks });
  mkdirSync(path.join(root, 'projects/wft/state/runs'), { recursive: true });
}

/** App DEV giả ở tiến trình riêng (scripts/wftest/fake-app.mjs). Trả về { url, close }. */
export async function startFakeApp() {
  const child = spawn(process.execPath, [path.join(REPO, 'scripts', 'wftest', 'fake-app.mjs')], { stdio: ['ignore', 'pipe', 'inherit'] });
  const port = await new Promise((resolve, reject) => {
    let buf = '';
    child.stdout.on('data', (d) => {
      buf += d;
      const m = buf.match(/PORT=([0-9]+)/);
      if (m) resolve(Number(m[1]));
    });
    child.on('exit', () => reject(new Error('fake-app dừng sớm')));
  });
  return { url: `http://127.0.0.1:${port}`, close: () => child.kill() };
}

export const exists = (root, rel) => existsSync(path.join(root, rel));
