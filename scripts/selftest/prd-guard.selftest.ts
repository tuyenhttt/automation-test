// Tự kiểm tra chốt chặn PRD (fixtures/test.ts) — OFFLINE, không cần đăng nhập, không gửi request ra mạng:
// trình duyệt bị chặn phân giải tên miền (playwright.config.ts cùng thư mục); Node fetch chỉ thử phương thức ghi
// (bị chặn trước khi gửi). Chạy: npm run qa:selftest -- <project>  (run-env.mjs tự chạy trước mỗi lần chạy PRD).
import {
  test,
  expect,
  findScopeViolation,
  installGuard,
  judgeRequest,
  parseReadonlyPostPaths,
  type GuardOptions,
} from '../../fixtures/test';

const APP = 'app.selftest.invalid';
const API = 'sys.api-selftest.invalid';
const opts = (over: Partial<GuardOptions> = {}): GuardOptions => ({
  mode: 'prd',
  appHosts: [APP, API],
  readonlyPostPaths: parseReadonlyPostPaths('/api/search,/api/report/\\d+/view'),
  scopePatterns: [
    { kind: 'salon', in: 'url', re: /\/salons\/(\d+)/ },
    { kind: 'salon', in: 'url', re: /[?&]salonId=(\d+)/ },
    { kind: 'salon', in: 'body', re: /"whmcsId"\s*:\s*"?(\d+)/ },
  ],
  allowedIds: (kind) => (kind === 'salon' ? ['12', '19754'] : []),
  ...over,
});
const devOpts = () => opts({ mode: 'dev', readonlyPostPaths: [], allowedIds: (k) => (k === 'salon' ? ['12', '3', '19754'] : []) });
const u = (s: string) => new URL(s);

test.describe('Quyết định chặn (hàm thuần)', () => {
  test('API host khai báo riêng được tính là hệ thống (ghi → FAIL, có kiểm tra phạm vi)', () => {
    expect(judgeRequest('POST', u(`https://${API}/v1/x`), null, opts())).toMatchObject({ reason: 'write-app' });
    expect(judgeRequest('GET', u(`https://${API}/v1/salons/99`), null, opts())).toMatchObject({ reason: 'scope' });
    expect(judgeRequest('GET', u(`https://${API}/v1/salons/12`), null, opts()).action).toBe('allow');
  });

  test('Phạm vi trong body của request ghi', () => {
    expect(findScopeViolation('POST', u(`https://${API}/x`), '{"whmcsId":99}', opts())).toContain('#99');
    expect(findScopeViolation('POST', u(`https://${API}/x`), '{"whmcsId":"12"}', opts())).toBeNull();
    // body của request ĐỌC không được xét
    expect(findScopeViolation('GET', u(`https://${API}/x`), '{"whmcsId":99}', opts())).toBeNull();
  });

  test('DEV: đọc tự do; ghi chỉ trong salon được phép (URL + body)', () => {
    expect(judgeRequest('GET', u(`https://${APP}/salons/99`), null, devOpts()).action).toBe('allow');
    expect(judgeRequest('POST', u(`https://${API}/salons/3/notes`), null, devOpts()).action).toBe('allow');
    expect(judgeRequest('POST', u(`https://${API}/requests`), '{"whmcsId":12}', devOpts()).action).toBe('allow');
    expect(judgeRequest('POST', u(`https://${API}/salons/99/notes`), null, devOpts())).toMatchObject({ reason: 'scope' });
    expect(judgeRequest('DELETE', u(`https://${API}/x?salonId=5`), null, devOpts())).toMatchObject({ reason: 'scope' });
    expect(judgeRequest('POST', u(`https://${API}/requests`), '{"whmcsId":99}', devOpts())).toMatchObject({ reason: 'scope' });
    // Request ghi không chứa ID salon (vd. đăng nhập) → không chặn
    expect(judgeRequest('POST', u(`https://${API}/auth/login`), '{"email":"x"}', devOpts()).action).toBe('allow');
  });

  test('Đọc được phép, ghi bị chặn', () => {
    expect(judgeRequest('GET', u(`https://${APP}/salons/12`), null, opts()).action).toBe('allow');
    expect(judgeRequest('HEAD', u(`https://${APP}/`), null, opts()).action).toBe('allow');
    for (const m of ['POST', 'PUT', 'PATCH', 'DELETE', 'post', 'PROPFIND']) {
      expect(judgeRequest(m, u(`https://${APP}/api/x`), null, opts())).toMatchObject({ action: 'block', reason: 'write-app' });
    }
  });

  test('Tên miền con là hệ thống; tên miền giống tên không phải', () => {
    expect(judgeRequest('POST', u(`https://api.${APP}/x`), null, opts())).toMatchObject({ reason: 'write-app' });
    expect(judgeRequest('POST', u(`https://evil${APP}/x`), null, opts())).toMatchObject({ reason: 'write-third-party' });
    expect(judgeRequest('POST', u('https://www.google-analytics.com/g/collect'), null, opts())).toMatchObject({
      action: 'block',
      reason: 'write-third-party',
    });
  });

  test('PRD_READONLY_POST_PATHS khớp TOÀN BỘ đường dẫn, không cho GraphQL mutation', () => {
    expect(judgeRequest('POST', u(`https://${APP}/api/search`), '{"q":"a"}', opts()).action).toBe('allow');
    expect(judgeRequest('POST', u(`https://${APP}/api/report/5/view`), null, opts()).action).toBe('allow');
    expect(judgeRequest('POST', u(`https://${APP}/api/search/delete`), null, opts()).action).toBe('block');
    expect(judgeRequest('POST', u(`https://${APP}/x/api/search`), null, opts()).action).toBe('block');
    expect(judgeRequest('PUT', u(`https://${APP}/api/search`), null, opts()).action).toBe('block');
    expect(judgeRequest('POST', u(`https://${APP}/api/search`), '{"query":"mutation { del }"}', opts()).action).toBe('block');
    // Đường dẫn chỉ đọc chỉ áp dụng cho hệ thống, không cho bên thứ ba
    expect(judgeRequest('POST', u('https://other.invalid/api/search'), null, opts()).action).toBe('block');
  });

  test('Phạm vi: ID ngoài danh sách bị chặn cả khi chỉ đọc', () => {
    expect(findScopeViolation('GET', u(`https://${APP}/salons/12/posts`), null, opts())).toBeNull();
    expect(findScopeViolation('GET', u(`https://${APP}/api?salonId=19754`), null, opts())).toBeNull();
    expect(judgeRequest('GET', u(`https://${APP}/salons/99/posts`), null, opts())).toMatchObject({ reason: 'scope' });
    expect(judgeRequest('GET', u(`https://${APP}/api?x=1&salonId=7`), null, opts())).toMatchObject({ reason: 'scope' });
    expect(judgeRequest('GET', u(`https://${APP}/salons/12?salonId=7`), null, opts())).toMatchObject({ reason: 'scope' });
    // Host khác → không áp phạm vi (không phải dữ liệu hệ thống)
    expect(findScopeViolation('GET', u('https://cdn.other.invalid/salons/99'), null, opts())).toBeNull();
  });
});

test.describe('Trình duyệt (context có chốt chặn)', () => {
  test('POST bị chặn trước khi ra mạng, GET đi qua chốt chặn, WebSocket bị chặn', async ({ browser }) => {
    const ctx = await browser.newContext();
    const report = await installGuard(ctx, opts());
    const page = await ctx.newPage();
    const failures: Record<string, string> = {};
    page.on('requestfailed', (r) => {
      failures[`${r.method()} ${new URL(r.url()).pathname}`] = r.failure()?.errorText ?? '';
    });
    await page.evaluate(async (app) => {
      await fetch(`https://${app}/api/write`, { method: 'POST', body: 'x' }).catch(() => {});
      await fetch(`https://${app}/api/read`).catch(() => {});
      await fetch('https://third.invalid/collect', { method: 'POST', body: 'x' }).catch(() => {});
    }, APP);
    const ws = await page.evaluate(
      (app) =>
        new Promise<string>((resolve) => {
          const s = new WebSocket(`wss://${app}/socket`);
          s.onclose = (e) => resolve(`closed:${e.code}`);
          setTimeout(() => resolve('timeout'), 5000);
        }),
      APP,
    );
    expect(failures['POST /api/write']).toContain('ERR_BLOCKED_BY_CLIENT');
    expect(failures['POST /collect']).toContain('ERR_BLOCKED_BY_CLIENT');
    // GET không bị chốt chặn chặn — chỉ lỗi vì selftest offline (không phân giải tên miền)
    expect(failures['GET /api/read']).toContain('ERR_NAME_NOT_RESOLVED');
    expect([...report.blockedApp]).toEqual([`POST ${APP}/api/write`]);
    expect([...report.blockedThirdParty]).toEqual(['POST third.invalid/collect']);
    expect(ws).toBe('closed:1008');
    expect([...report.blockedWebSocket]).toEqual([`wss://${APP}/socket`]);
    await ctx.close();
  });

  test('Form submit (POST điều hướng) bị chặn', async ({ browser }) => {
    const ctx = await browser.newContext();
    const report = await installGuard(ctx, opts());
    const page = await ctx.newPage();
    await page.setContent(`<form method="post" action="https://${APP}/api/form"><input name="a" value="1"></form>`);
    await page.evaluate(() => document.querySelector('form')!.submit());
    await expect.poll(() => [...report.blockedApp]).toEqual([`POST ${APP}/api/form`]);
    await ctx.close();
  });
});

test.describe('Fixture trên PRD: khóa các đường vòng', () => {
  test('page/context: route, request, CDP, browser.newContext đều bị khóa', async ({ page, context, browser }) => {
    expect(() => page.route('**/*', (r) => r.continue())).toThrow(/PRD chỉ đọc/);
    expect(() => page.unrouteAll()).toThrow(/PRD chỉ đọc/);
    expect(() => page.routeWebSocket(/.*/, () => {})).toThrow(/PRD chỉ đọc/);
    expect(() => page.request.get('/x')).toThrow(/PRD chỉ đọc/);
    expect(() => page.request.post('/x')).toThrow(/PRD chỉ đọc/);
    expect(() => page.request.fetch('/x')).toThrow(/PRD chỉ đọc/);
    expect(() => context.route('**/*', (r) => r.continue())).toThrow(/PRD chỉ đọc/);
    expect(() => context.unroute('**/*')).toThrow(/PRD chỉ đọc/);
    expect(() => context.request.delete('/x')).toThrow(/PRD chỉ đọc/);
    expect(() => context.newCDPSession(page)).toThrow(/PRD chỉ đọc/);
    expect(() => browser.newContext()).toThrow(/PRD chỉ đọc/);
    expect(() => context.browser()!.newPage()).toThrow(/PRD chỉ đọc/);
    const popup = await context.newPage();
    expect(() => popup.route('**/*', (r) => r.continue())).toThrow(/PRD chỉ đọc/);
    expect(() => popup.request.post('/x')).toThrow(/PRD chỉ đọc/);
  });

  test('Fixture request và Node fetch: chỉ phương thức đọc', async ({ request }) => {
    expect(() => request.post('/x')).toThrow(/PRD chỉ đọc/);
    expect(() => request.put('/x')).toThrow(/PRD chỉ đọc/);
    expect(() => request.patch('/x')).toThrow(/PRD chỉ đọc/);
    expect(() => request.delete('/x')).toThrow(/PRD chỉ đọc/);
    expect(() => request.fetch('/x', { method: 'POST' })).toThrow(/PRD chỉ đọc/);
    await expect(fetch('https://selftest.invalid/x', { method: 'POST' })).rejects.toThrow(/PRD chỉ đọc/);
    await expect(fetch(new Request('https://selftest.invalid/x', { method: 'DELETE' }))).rejects.toThrow(/PRD chỉ đọc/);
  });

  test('testData.create bị cấm trên PRD (PRD không được tạo dữ liệu test) — kiểm tra TRƯỚC khi tạo', async ({ testData }) => {
    let created = false;
    await expect(
      testData.create('asset', 'x', async () => {
        created = true;
        return { id: 1, remove: async () => {} };
      }),
    ).rejects.toThrow(/PRD chỉ đọc/);
    expect(created).toBe(false);
  });

  test('browser được mở khóa lại sau test (test sau vẫn tạo context bình thường)', async ({ page }) => {
    expect(page.url()).toBe('about:blank');
  });

  test('Request ghi tới hệ thống → test FAIL ở bước kết thúc', async ({ page, baseURL }) => {
    test.fail(true, 'Mong đợi FAIL: chốt chặn phải làm test thất bại khi có request ghi tới hệ thống');
    await page.evaluate((url) => fetch(url, { method: 'POST', body: 'x' }).catch(() => {}), new URL('/__selftest_probe__', baseURL).href);
  });

  test('prdGuard.acknowledge: xác nhận request bị chặn là cố ý', async ({ page, baseURL, prdGuard }) => {
    await page.evaluate((url) => fetch(url, { method: 'POST', body: 'x' }).catch(() => {}), new URL('/__selftest_probe__', baseURL).href);
    await expect.poll(() => prdGuard.blockedApp().length).toBe(1);
    expect(prdGuard.acknowledge(/__selftest_probe__/)).toBe(1);
  });
});
