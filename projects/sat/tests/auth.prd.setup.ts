import { test as setup, expect } from '@playwright/test';
import fs from 'node:fs';
import { authFile } from '../../../utils/project';

// SAT — PRD đăng nhập bằng Google → không tự động hóa được (Google chặn trình duyệt tự động, có 2FA).
// QA đăng nhập thủ công 1 lần bằng `npm run qa:auth -- sat prd`, phiên được lưu vào authFile('prd').
// Bước setup này chỉ KIỂM TRA phiên còn hiệu lực, không đăng nhập, không thao tác ghi.
setup('Kiểm tra phiên đăng nhập PRD còn hiệu lực', async ({ browser }) => {
  const file = authFile('prd');
  if (!fs.existsSync(file)) {
    throw new Error('Chưa có phiên PRD. Chạy `npm run qa:auth -- sat prd` để đăng nhập Google thủ công.');
  }
  const context = await browser.newContext({ storageState: file });
  const page = await context.newPage();
  await page.goto('/');
  await expect(
    page.getByTestId('shell-sidebar'),
    'Phiên PRD đã hết hạn. Chạy lại `npm run qa:auth -- sat prd`.',
  ).toBeVisible({ timeout: 30_000 });
  await context.close();
});
