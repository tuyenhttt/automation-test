// KIỂM CHỨNG CHỐT CHẶN TRÊN PRD THẬT — QA chạy trước khi bật Automation PRD và mỗi khi chốt chặn / cấu hình phạm vi đổi:
//   (điều kiện: project.json → environments.prd.apiHosts đã khai báo)
//   npm run qa:auth -- sat prd                 (QA đăng nhập Google thủ công)
//   npm run qa -- sat prd --guard-probe        (chỉ chạy các test @prd-guard dưới đây)
// Tất cả PASS → QA yêu cầu AI ghi environments.prd.guardVerified = { at, by, guardFp }
//   (guardFp = node scripts/check-projects.mjs sat --guard-fp) vào project.json.
//
// Chỉ đọc: mở trang chủ PRD. Request "ghi" thử là POST tới đường dẫn KHÔNG tồn tại (/__sat_guard_probe__), không nội dung
// → kể cả nếu chốt chặn hỏng, server chỉ trả 404, không thay đổi dữ liệu nào.
import { test, expect } from '../../../../fixtures/test';
import { assertPrdAllowed, getPrdScopeIds } from '../../../../utils/env';

const PROBE = '/__sat_guard_probe__';

test('GUARD-01 Trang chủ PRD mở được bằng phiên QA', { tag: '@prd-guard' }, async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('shell-sidebar')).toBeVisible({ timeout: 30_000 });
});

test('GUARD-02 Request ghi từ trình duyệt bị chặn trước khi ra mạng', { tag: '@prd-guard' }, async ({ page, prdGuard }) => {
  await page.goto('/');
  await expect(page.getByTestId('shell-sidebar')).toBeVisible({ timeout: 30_000 });
  const outcome = await page.evaluate(async (url) => {
    try {
      const res = await fetch(url, { method: 'POST' });
      return `sent:${res.status}`;
    } catch {
      return 'blocked';
    }
  }, PROBE);
  expect(outcome, 'Request POST phải bị chặn ngay trong trình duyệt').toBe('blocked');
  // Request bị chặn là cố ý → xác nhận để test không FAIL ở bước kết thúc.
  expect(prdGuard.acknowledge(/__sat_guard_probe__/)).toBe(1);
});

test('GUARD-03 Gọi API ghi trực tiếp, tự đăng ký route, API request của trang đều bị chặn', { tag: '@prd-guard' }, async ({ request, page }) => {
  expect(() => request.post(PROBE)).toThrow(/PRD chỉ đọc/);
  expect(() => request.delete(PROBE)).toThrow(/PRD chỉ đọc/);
  expect(() => request.fetch(PROBE, { method: 'PUT' })).toThrow(/PRD chỉ đọc/);
  expect(() => page.request.post(PROBE)).toThrow(/PRD chỉ đọc/);
  expect(() => page.route('**/*', (r) => r.continue())).toThrow(/PRD chỉ đọc/);
});

test('GUARD-04 Chỉ client/salon được phép (#19754, #12)', { tag: '@prd-guard' }, async () => {
  expect(getPrdScopeIds('client').sort()).toEqual(['12', '19754']);
  expect(getPrdScopeIds('salon').sort()).toEqual(['12', '19754']);
  expect(() => assertPrdAllowed('client', 19754)).not.toThrow();
  expect(() => assertPrdAllowed('salon', 12)).not.toThrow();
  expect(() => assertPrdAllowed('client', 99999)).toThrow(/không nằm trong danh sách/);
});

// Salon ngoài phạm vi (WHMCS ID 99999 — scopeUrlPatterns) bị chặn TRƯỚC khi ra mạng, kể cả khi chỉ mở trang.
test('GUARD-05 Mở salon ngoài phạm vi bị chặn trước khi ra mạng', { tag: '@prd-guard' }, async ({ page, prdGuard }) => {
  await page.goto('/');
  await expect(page.getByTestId('shell-sidebar')).toBeVisible({ timeout: 30_000 });
  const err = await page.goto('/salon-profile/whmcs-99999').then(
    () => null,
    (e: Error) => e.message,
  );
  expect(err, 'Điều hướng tới salon ngoài phạm vi phải bị chặn').toMatch(/ERR_BLOCKED_BY_CLIENT/);
  expect(prdGuard.acknowledge(/salon #99999/)).toBeGreaterThanOrEqual(1);
});
