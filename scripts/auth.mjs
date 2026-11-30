// QA tự đăng nhập thủ công (vd. Google) rồi lưu phiên cho test dùng lại.
//   npm run qa:auth -- <project> <dev|prd>      vd. npm run qa:auth -- sat prd
// Mở Chrome tại trang đăng nhập của project → QA đăng nhập → ĐÓNG cửa sổ Chrome để lưu phiên.
// AI KHÔNG chạy lệnh này (không tự đăng nhập Google, không lưu mật khẩu).
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';

const [project, env] = process.argv.slice(2);
const file = `projects/${project}/project.json`;
if (!project || !/^[a-z0-9-]+$/.test(project) || !existsSync(file) || (env !== 'dev' && env !== 'prd')) {
  console.error('Cách dùng: npm run qa:auth -- <project> <dev|prd>   (vd. npm run qa:auth -- sat prd)');
  process.exit(1);
}
const cfg = JSON.parse(readFileSync(file, 'utf8')).environments?.[env];
if (!cfg?.url) {
  console.error(`project.json chưa khai báo environments.${env}.url`);
  process.exit(1);
}
const url = new URL(cfg.loginPath || '/', cfg.url).toString();
mkdirSync('playwright/.auth', { recursive: true });
const out = `playwright/.auth/${project}-${env}.json`;
console.log(`Mở ${url} — đăng nhập xong thì ĐÓNG cửa sổ Chrome để lưu phiên vào ${out}`);
const r = spawnSync('npx', ['playwright', 'codegen', '--channel=chrome', `--save-storage=${out}`, url], {
  stdio: 'inherit',
  shell: process.platform === 'win32',
});
process.exit(r.status ?? 1);
