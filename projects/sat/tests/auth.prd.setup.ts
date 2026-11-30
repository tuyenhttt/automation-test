import { test as setup, expect } from '../../../fixtures/test';

// SAT — PRD đăng nhập bằng Google → không tự động hóa được (Google chặn trình duyệt tự động, có 2FA).
// QA đăng nhập thủ công 1 lần bằng `npm run qa:auth -- sat prd`, phiên được lưu vào playwright/.auth/sat-prd.json
// (playwright.config.ts nạp phiên này cho bước setup PRD nếu file tồn tại).
// Bước setup này chỉ KIỂM TRA phiên còn hiệu lực — chạy BÊN TRONG chốt chặn PRD (fixtures/test.ts): mọi request ghi /
// WebSocket mà trang tự gửi khi tải bị chặn trước khi ra mạng; request ghi tới hệ thống → setup FAIL kèm danh sách.
setup('Kiểm tra phiên đăng nhập PRD còn hiệu lực', async ({ page }) => {
  await page.goto('/');
  await expect(
    page.getByTestId('shell-sidebar'),
    'Chưa có phiên PRD hoặc phiên đã hết hạn. Chạy `npm run qa:auth -- sat prd` để đăng nhập Google thủ công.',
  ).toBeVisible({ timeout: 30_000 });
});
