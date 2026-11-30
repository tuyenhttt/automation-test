import { test as setup, expect } from '../../../fixtures/test';
import { getTestUser } from '../../../utils/env';
import { authFile } from '../../../utils/project';

// SAT — DEV: đăng nhập 1 lần bằng email/mật khẩu, lưu phiên cho các test khác dùng lại.
// Chạy trong chốt chặn DEV (fixtures/test.ts): chỉ chặn request ghi tới salon/client ngoài devWriteScopes.
setup('Đăng nhập và lưu phiên', async ({ page }) => {
  const user = getTestUser();
  await page.goto('/login');
  await page.getByTestId('auth-login-email-input').fill(user.email);
  await page.getByTestId('auth-login-password-input').fill(user.password);
  await page.getByTestId('auth-login-submit-button').click();
  await expect(page.getByTestId('shell-sidebar')).toBeVisible({ timeout: 30_000 });
  await page.context().storageState({ path: authFile('dev') });
});
