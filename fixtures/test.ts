/**
 * Điểm import DUY NHẤT cho mọi spec: `import { test, expect } from '../../fixtures/test';`
 *
 * "Hệ thống" = host của môi trường + `environments.<env>.apiHosts` (project.json) — vd. SAT DEV: app
 * dev.fastboysocial.dev, API sys.dev.social.fastboy.dev.
 *
 * PRD (CLAUDE.md 3.1) — chỉ đọc tuyệt đối:
 * 1. Trình duyệt: mọi request ghi (POST/PUT/PATCH/DELETE…) bị CHẶN trước khi ra mạng.
 *    - Tới hệ thống → test FAIL kèm danh sách. Ra bên thứ ba → chặn, ghi chú (annotation `prd-guard`).
 *    - WebSocket (mọi host) → chặn, ghi chú.
 * 2. Phạm vi: `scopeUrlPatterns` (project.json) → request tới client/salon ngoài `prdScopes` (kể cả GET) bị chặn, test FAIL.
 * 3. Khóa các đường vòng: page.route / context.route / unroute / routeFromHAR / routeWebSocket,
 *    page.request / context.request, browser.newContext / newPage, CDP session, service worker.
 * 4. Fixture `request` và `fetch` của Node: chỉ GET/HEAD/OPTIONS (+ kiểm tra phạm vi).
 * Ngoại lệ: request ĐỌC nhưng dùng POST — QA xác nhận rồi khai báo PRD_READONLY_POST_PATHS trong
 *   projects/<project>/.env.prd (regex KHỚP TOÀN BỘ đường dẫn). Body có chữ `mutation` (GraphQL ghi) luôn bị chặn.
 *
 * DEV (CLAUDE.md 3.2) — chỉ ghi trong phạm vi client/salon QA cho phép (`devWriteScopes`):
 *   request ghi tới hệ thống có ID client/salon (URL hoặc body) ngoài danh sách → CHẶN, test FAIL. Đọc không giới hạn.
 *
 * Fixture `testData`: tạo dữ liệu test (chỉ DEV, chỉ loại QA cho phép trong `devTestData.kinds`) và tự dọn ĐÚNG bản ghi đã tạo.
 * Tự kiểm tra offline: `npm run qa:selftest -- <project>` (scripts/selftest/).
 *
 * Môi trường, biến phạm vi và cấu hình project được CHỤP lúc nạp module (utils/env.ts) — code test đổi process.env
 * hay project.json sau đó không làm đổi chế độ chốt chặn.
 * PRD: chỉ chạy test trong file đã qua scripts/check-prd-safe.mjs (danh sách + dấu vân tay do run-env.mjs truyền qua
 * QA_PRD_CHECKED) — file khác / file đã đổi sau khi kiểm tra → test FAIL trước khi mở trình duyệt.
 */
import {
  test as base,
  expect,
  type APIRequestContext,
  type Browser,
  type BrowserContext,
  type Page,
  type TestInfo,
} from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { envAtLoad, getPrdScopeIds, getTestEnv, projectAtLoadOrThrow, type TestEnv } from '../utils/env';
import { fingerprintText } from '../utils/guard-config';
import { REPO_ROOT } from '../utils/project';

/** Môi trường của lần chạy — cố định từ lúc nạp (không đọc lại process.env). */
const RUN_ENV: TestEnv = getTestEnv();

export const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

export interface ScopePattern {
  kind: string;
  /** url: đường dẫn + query · body: nội dung request ghi */
  in: 'url' | 'body';
  re: RegExp;
}

export interface GuardOptions {
  mode: TestEnv;
  /** Host của hệ thống (app + API) — tên miền con của từng host cũng tính. */
  appHosts: string[];
  /** PRD: đường dẫn POST chỉ đọc đã được QA xác nhận (khớp toàn bộ pathname). */
  readonlyPostPaths: RegExp[];
  /** Mẫu chứa ID phạm vi: nhóm 1 = ID. */
  scopePatterns: ScopePattern[];
  /** ID được phép theo loại phạm vi (PRD: prdScopes; DEV: devWriteScopes). */
  allowedIds: (kind: string) => string[];
}

export type Verdict =
  | { action: 'allow' }
  | { action: 'block'; reason: 'write-app' | 'write-third-party' | 'scope'; detail: string };

export function prdReadOnlyError(what: string): Error {
  return new Error(`PRD chỉ đọc: đã CHẶN thao tác ghi dữ liệu — ${what}`);
}

function scopeError(mode: TestEnv, what: string): Error {
  return new Error(
    mode === 'prd'
      ? `PRD ngoài phạm vi được phép: đã CHẶN — ${what}`
      : `DEV ngoài phạm vi dữ liệu được phép ghi (devWriteScopes): đã CHẶN — ${what}`,
  );
}

export function isAppHost(url: URL, appHosts: string[]): boolean {
  return appHosts.some((h) => url.hostname === h || url.hostname.endsWith(`.${h}`));
}

/** "a,b" → [/^(?:a)$/, /^(?:b)$/] — neo 2 đầu để "/search" không khớp "/search/delete". */
export function parseReadonlyPostPaths(value: string | undefined): RegExp[] {
  return (value ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((p) => new RegExp(`^(?:${p})$`));
}

function idsIn(text: string, re: RegExp): string[] {
  const flags = re.flags.includes('g') ? re.flags : `${re.flags}g`;
  return [...text.matchAll(new RegExp(re.source, flags))].map((m) => (m[1] ?? '').replace(/^#/, '')).filter(Boolean);
}

/**
 * Request có chạm ID phạm vi ngoài danh sách được phép không. Trả về mô tả vi phạm hoặc null.
 * PRD: kiểm tra URL mọi request + body request ghi. DEV: chỉ request ghi (URL + body).
 */
export function findScopeViolation(method: string, url: URL, body: string | null, opts: GuardOptions): string | null {
  if (!isAppHost(url, opts.appHosts)) return null;
  const write = !SAFE_METHODS.has(method.toUpperCase());
  if (opts.mode === 'dev' && !write) return null;
  const target = `${url.pathname}${url.search}`;
  for (const p of opts.scopePatterns) {
    const text = p.in === 'url' ? target : write ? (body ?? '') : '';
    for (const id of idsIn(text, p.re)) {
      if (!opts.allowedIds(p.kind).includes(id)) return `${p.kind} #${id} (${url.hostname}${url.pathname}${p.in === 'body' ? ', trong body' : ''})`;
    }
  }
  return null;
}

/** Quyết định cho 1 request (hàm thuần — được tự kiểm tra trong scripts/selftest). */
export function judgeRequest(method: string, url: URL, body: string | null, opts: GuardOptions): Verdict {
  const m = method.toUpperCase();
  const scope = findScopeViolation(m, url, body, opts);
  if (scope) return { action: 'block', reason: 'scope', detail: `${m} ${scope}` };
  if (opts.mode === 'dev' || SAFE_METHODS.has(m)) return { action: 'allow' };
  const app = isAppHost(url, opts.appHosts);
  if (
    m === 'POST' &&
    app &&
    opts.readonlyPostPaths.some((re) => re.test(url.pathname)) &&
    !/\bmutation\b/i.test(body ?? '')
  ) {
    return { action: 'allow' };
  }
  return {
    action: 'block',
    reason: app ? 'write-app' : 'write-third-party',
    detail: `${m} ${url.hostname}${url.pathname}`,
  };
}

interface ProjectGuardFields {
  scopeUrlPatterns?: { kind: string; in?: 'url' | 'body'; pattern: string }[];
  devWriteScopes?: Record<string, string[] | string>;
  devTestData?: { kinds?: string[] };
  environments: { dev: { apiHosts?: string[] | null; urlEnvVar?: string; url: string }; prd: { apiHosts?: string[] | null; url: string } };
}

/** Cấu hình chốt chặn của project đang chạy, theo môi trường. */
export function defaultGuardOptions(mode: TestEnv = RUN_ENV, baseURL?: string): GuardOptions {
  const project = projectAtLoadOrThrow() as unknown as ProjectGuardFields;
  const env = project.environments[mode];
  const url =
    mode === 'prd'
      ? project.environments.prd.url
      : (baseURL ?? (project.environments.dev.urlEnvVar && envAtLoad(project.environments.dev.urlEnvVar)) ?? project.environments.dev.url);
  const devScopes = project.devWriteScopes ?? {};
  return {
    mode,
    appHosts: [new URL(url).hostname, ...(env.apiHosts ?? [])],
    readonlyPostPaths: mode === 'prd' ? parseReadonlyPostPaths(envAtLoad('PRD_READONLY_POST_PATHS')) : [],
    scopePatterns: (project.scopeUrlPatterns ?? []).map((p) => ({ kind: p.kind, in: p.in ?? 'url', re: new RegExp(p.pattern) })),
    allowedIds:
      mode === 'prd'
        ? (kind) => getPrdScopeIds(kind)
        : (kind) => {
            const v = devScopes[kind];
            return (Array.isArray(v) ? v : []).map((x) => String(x).replace(/^#/, ''));
          },
  };
}

export interface GuardReport {
  blockedApp: Set<string>;
  blockedScope: Set<string>;
  blockedThirdParty: Set<string>;
  blockedWebSocket: Set<string>;
}

/** Gắn chốt chặn vào 1 context (fixture dùng; selftest gọi trực tiếp). */
export async function installGuard(context: BrowserContext, opts: GuardOptions): Promise<GuardReport> {
  const report: GuardReport = {
    blockedApp: new Set(),
    blockedScope: new Set(),
    blockedThirdParty: new Set(),
    blockedWebSocket: new Set(),
  };
  await context.route('**/*', async (route) => {
    const req = route.request();
    const verdict = judgeRequest(req.method(), new URL(req.url()), req.postData(), opts);
    if (verdict.action === 'allow') {
      await route.fallback();
      return;
    }
    const bucket =
      verdict.reason === 'scope'
        ? report.blockedScope
        : verdict.reason === 'write-app'
          ? report.blockedApp
          : report.blockedThirdParty;
    bucket.add(verdict.detail);
    await route.abort('blockedbyclient');
  });
  if (opts.mode === 'prd') {
    // WebSocket có thể gửi lệnh ghi → chặn mọi WebSocket trên PRD.
    await context.routeWebSocket(/.*/, (ws) => {
      report.blockedWebSocket.add(ws.url());
      void ws.close({ code: 1008, reason: 'PRD read-only guard' }).catch(() => {});
    });
  }
  return report;
}
/** Tên cũ — giữ để tương thích. */
export const installPrdGuard = installGuard;

function lockMethods(target: object, names: string[], label: string): () => void {
  const restore: (() => void)[] = [];
  for (const name of names) {
    const had = Object.prototype.hasOwnProperty.call(target, name);
    const prev = Object.getOwnPropertyDescriptor(target, name);
    Object.defineProperty(target, name, {
      configurable: true,
      get() {
        throw prdReadOnlyError(`${label}.${name} bị khóa trên PRD`);
      },
    });
    restore.push(() => {
      if (had && prev) Object.defineProperty(target, name, prev);
      else delete (target as Record<string, unknown>)[name];
    });
  }
  return () => restore.forEach((r) => r());
}

const ROUTE_METHODS = ['route', 'routeFromHAR', 'routeWebSocket', 'unroute', 'unrouteAll'];
// page.request và context.request là CÙNG 1 đối tượng (Playwright tự đọc context.request khi tạo trang → không khóa
// thuộc tính được) → khóa các hàm gửi request của chính đối tượng đó.
const API_METHODS = ['get', 'head', 'post', 'put', 'patch', 'delete', 'fetch'];

export function lockPage(page: Page): void {
  lockMethods(page, ROUTE_METHODS, 'page');
}

export function lockContext(context: BrowserContext): () => void {
  context.pages().forEach(lockPage);
  context.on('page', lockPage);
  const unlockApi = lockMethods(context.request, API_METHODS, 'page.request/context.request');
  const unlockCtx = lockMethods(context, [...ROUTE_METHODS, 'newCDPSession'], 'context');
  return () => {
    unlockCtx();
    unlockApi();
  };
}

export function lockBrowser(browser: Browser): () => void {
  // browser.browserType() trả về BrowserType → khóa cả việc tự khởi chạy / kết nối trình duyệt mới (đi vòng chốt chặn).
  const unlockType = lockMethods(
    browser.browserType(),
    ['launch', 'launchPersistentContext', 'launchServer', 'connect', 'connectOverCDP'],
    'browserType',
  );
  const unlockBrowser = lockMethods(browser, ['newContext', 'newPage', 'newBrowserCDPSession'], 'browser');
  return () => {
    unlockBrowser();
    unlockType();
  };
}

interface PrdCheckedList {
  project: string;
  files: { path: string; fp: string }[];
}

/** PRD: file test đang chạy phải nằm trong danh sách đã qua check-prd-safe và chưa đổi từ lúc kiểm tra. */
export function assertPrdFileChecked(file: string, listFile: string | undefined, project: string): void {
  if (!listFile) throw prdReadOnlyError('thiếu danh sách file đã qua kiểm tra an toàn PRD — chạy qua npm run qa -- <project> prd');
  const list = JSON.parse(fs.readFileSync(listFile, 'utf8')) as PrdCheckedList;
  if (list.project !== project) throw prdReadOnlyError(`danh sách kiểm tra an toàn là của project ${list.project}`);
  const rel = path.relative(REPO_ROOT, file).split(path.sep).join('/');
  const entry = list.files.find((x) => x.path === rel);
  if (!entry) throw prdReadOnlyError(`file ${rel} chưa qua kiểm tra an toàn PRD (scripts/check-prd-safe.mjs)`);
  if (fingerprintText(fs.readFileSync(file, 'utf8')) !== entry.fp) {
    throw prdReadOnlyError(`file ${rel} đã đổi sau khi kiểm tra an toàn PRD`);
  }
}

const guards = new WeakMap<BrowserContext, GuardReport>();

function finishGuard(report: GuardReport, testInfo: TestInfo, mode: TestEnv): void {
  for (const item of report.blockedThirdParty) {
    testInfo.annotations.push({ type: 'prd-guard', description: `Đã chặn (bên thứ ba): ${item}` });
  }
  for (const item of report.blockedWebSocket) {
    testInfo.annotations.push({ type: 'prd-guard', description: `Đã chặn WebSocket: ${item}` });
  }
  const errors: string[] = [];
  if (report.blockedScope.size > 0) errors.push(scopeError(mode, [...report.blockedScope].join(' | ')).message);
  if (report.blockedApp.size > 0) {
    errors.push(prdReadOnlyError(`${report.blockedApp.size} request: ${[...report.blockedApp].join(' | ')}`).message);
  }
  if (errors.length) throw new Error(errors.join('\n'));
}

/** Nội dung request ghi của APIRequestContext (để kiểm tra phạm vi trong body). */
function optionsBody(options: unknown): string | null {
  if (!options || typeof options !== 'object') return null;
  const o = options as { data?: unknown; form?: unknown; multipart?: unknown };
  const parts = [o.data, o.form, o.multipart].filter((x) => x !== undefined);
  if (!parts.length) return null;
  return parts
    .map((x) => {
      if (typeof x === 'string') return x;
      if (Buffer.isBuffer(x)) return x.toString('utf8');
      if (x && typeof x === 'object' && !(x instanceof URLSearchParams)) {
        // multipart/form: { whmcsId: 12 } → cả dạng JSON lẫn dạng form "name=\"whmcsId\"\n12"
        const entries = Object.entries(x as Record<string, unknown>).filter(([, v]) => ['string', 'number'].includes(typeof v));
        return `${JSON.stringify(x)}\n${entries.map(([k, v]) => `name="${k}"\r\n\r\n${String(v)}`).join('\n')}`;
      }
      return String(x);
    })
    .join('\n');
}

/** Bọc APIRequestContext. PRD: chỉ phương thức đọc + phạm vi. DEV: request ghi phải trong phạm vi được phép. */
function guardRequest(request: APIRequestContext, opts: GuardOptions, baseURL?: string): APIRequestContext {
  const writeMethods = new Set(['post', 'put', 'patch', 'delete']);
  const check = (method: string, url: string, options?: unknown) => {
    const v = findScopeViolation(method, new URL(url, baseURL), optionsBody(options), opts);
    if (v) throw scopeError(opts.mode, `request ${method} ${v}`);
  };
  return new Proxy(request, {
    get(target, prop, receiver) {
      const name = String(prop);
      if (writeMethods.has(name)) {
        return (url: string, options?: object) => {
          if (opts.mode === 'prd') throw prdReadOnlyError(`request.${name}(${url})`);
          check(name.toUpperCase(), url, options);
          return (target[name as 'post'] as (u: string, o?: object) => unknown).call(target, url, options);
        };
      }
      if (name === 'fetch') {
        return (urlOrRequest: Parameters<APIRequestContext['fetch']>[0], options?: { method?: string }) => {
          const isString = typeof urlOrRequest === 'string';
          const method = (options?.method ?? (isString ? 'GET' : urlOrRequest.method())).toUpperCase();
          if (opts.mode === 'prd' && !SAFE_METHODS.has(method)) throw prdReadOnlyError(`request.fetch ${method}`);
          check(method, isString ? urlOrRequest : urlOrRequest.url(), options);
          return target.fetch(urlOrRequest, options);
        };
      }
      if (name === 'get' || name === 'head') {
        return (url: string, options?: object) => {
          check(name.toUpperCase(), url);
          return (target[name] as (u: string, o?: object) => unknown).call(target, url, options);
        };
      }
      const value = Reflect.get(target, prop, receiver);
      return typeof value === 'function' ? value.bind(target) : value;
    },
  });
}

/** Node `fetch` (gọi thẳng từ code test, không qua trình duyệt). PRD: chỉ đọc + phạm vi. DEV: ghi trong phạm vi. */
function guardGlobalFetch(mode: TestEnv): void {
  const current = globalThis.fetch as typeof fetch & { __qaGuarded?: boolean };
  if (!current || current.__qaGuarded) return;
  const guarded = (async (input: Parameters<typeof fetch>[0], init?: RequestInit) => {
    const method = (init?.method ?? (input instanceof Request ? input.method : 'GET')).toUpperCase();
    if (mode === 'prd' && !SAFE_METHODS.has(method)) throw prdReadOnlyError(`fetch ${method} (Node)`);
    const url = input instanceof Request ? input.url : String(input);
    const body = typeof init?.body === 'string' ? init.body : null;
    const v = findScopeViolation(method, new URL(url), body, defaultGuardOptions(mode));
    if (v) throw scopeError(mode, `fetch ${v}`);
    return current(input, init);
  }) as typeof fetch & { __qaGuarded?: boolean };
  guarded.__qaGuarded = true;
  globalThis.fetch = guarded;
}
guardGlobalFetch(RUN_ENV);

export interface PrdGuard {
  /** Request ghi tới hệ thống / ngoài phạm vi đã bị chặn trong test này. */
  blockedApp(): string[];
  /**
   * CHỈ dùng trong spec kiểm chứng chốt chặn (`tests/_guard/`): xác nhận các request bị chặn khớp `re`
   * là cố ý → không làm test FAIL. scripts/check-prd-safe.mjs cấm dùng ở nơi khác.
   */
  acknowledge(re: RegExp): number;
}

const NOOP_GUARD: PrdGuard = { blockedApp: () => [], acknowledge: () => 0 };

/**
 * Dữ liệu test (CLAUDE.md 3.2) — CHỈ DEV, chỉ loại dữ liệu QA cho phép tạo + xóa (`project.json` → `devTestData.kinds`):
 *   const asset = await testData.create('asset', '[AUTO-TEST] ảnh 1', async () => {
 *     const id = await assetPage.upload(...);              // tạo trong salon được phép (devWriteScopes)
 *     return { id, remove: () => assetPage.delete(id) };   // xóa ĐÚNG bản ghi vừa tạo
 *   });
 * Kiểm tra quyền TRƯỚC khi tạo. Dọn ở cuối test kể cả khi FAIL, theo thứ tự ngược. Dọn lỗi → annotation
 * `cleanup-failed` (qa-run báo QA "dữ liệu chưa dọn"); không đổi kết quả case. PRD: luôn báo lỗi.
 */
export interface TestData {
  create<T extends { id: string | number; remove: () => Promise<unknown> }>(
    kind: string,
    label: string,
    fn: () => Promise<T>,
  ): Promise<T>;
}

export const test = base.extend<{ prdGuard: PrdGuard; testData: TestData; prdFileCheck: void; guardedContext: void }>({
  // PRD: chạy trước MỌI test (kể cả setup) — file phải đúng là file đã qua kiểm tra an toàn.
  prdFileCheck: [
    async ({}, use, testInfo) => {
      if (RUN_ENV === 'prd' && envAtLoad('QA_PRD_SELFTEST') !== '1') {
        assertPrdFileChecked(testInfo.file, envAtLoad('QA_PRD_CHECKED'), projectAtLoadOrThrow().key);
      }
      await use();
    },
    { auto: true },
  ],
  // MỌI test đều đi qua fixture `context` có chốt chặn — test chỉ khai báo `{ browser }` (không dùng page/context)
  // cũng bị khóa browser.newContext / newPage / browserType().launch… trên PRD.
  guardedContext: [
    async ({ context }, use) => {
      void context;
      await use();
    },
    { auto: true },
  ],

  testData: async ({}, use, testInfo) => {
    const items: { label: string; remove: () => Promise<unknown> }[] = [];
    await use({
      create: async (kind, label, fn) => {
        if (RUN_ENV === 'prd') throw prdReadOnlyError(`tạo dữ liệu test trên PRD (${kind}: ${label})`);
        const allowed = (projectAtLoadOrThrow() as unknown as ProjectGuardFields).devTestData?.kinds ?? [];
        if (!allowed.includes(kind)) {
          throw new Error(
            `Loại dữ liệu "${kind}" chưa được QA cho phép tạo/xóa trên DEV (project.json → devTestData.kinds). Không tạo.`,
          );
        }
        const created = await fn();
        items.push({ label: `${kind} ${created.id} — ${label}`, remove: created.remove });
        return created;
      },
    });
    for (const { label, remove } of items.reverse()) {
      try {
        await remove();
      } catch (e) {
        testInfo.annotations.push({
          type: 'cleanup-failed',
          description: `Chưa dọn được: ${label} — ${String((e as Error)?.message ?? e).split('\n')[0].slice(0, 150)}`,
        });
      }
    }
  },

  // PRD: chặn service worker — request đi qua service worker không bị route() bắt.
  serviceWorkers: async ({}, use) => {
    await use(RUN_ENV === 'prd' ? 'block' : 'allow');
  },

  context: async ({ context, browser, serviceWorkers, baseURL }, use, testInfo) => {
    const mode = RUN_ENV;
    const opts = defaultGuardOptions(mode, baseURL);
    if (mode === 'dev') {
      // DEV: chỉ chặn ghi dữ liệu ngoài phạm vi client/salon được phép.
      const report = await installGuard(context, opts);
      guards.set(context, report);
      await use(context);
      finishGuard(report, testInfo, mode);
      return;
    }
    if (serviceWorkers !== 'block') throw prdReadOnlyError('serviceWorkers phải là "block" trên PRD');
    if (!baseURL || !isAppHost(new URL(baseURL), [opts.appHosts[0]])) {
      throw prdReadOnlyError(`baseURL ${baseURL ?? '(trống)'} không phải PRD của project`);
    }
    const report = await installGuard(context, opts);
    guards.set(context, report);
    const unlockContext = lockContext(context);
    const unlockBrowser = lockBrowser(browser);
    try {
      await use(context);
    } finally {
      unlockBrowser();
      unlockContext();
    }
    finishGuard(report, testInfo, mode);
  },

  prdGuard: async ({ context }, use) => {
    const report = guards.get(context);
    if (!report || RUN_ENV !== 'prd') {
      await use(NOOP_GUARD);
      return;
    }
    await use({
      blockedApp: () => [...report.blockedApp, ...report.blockedScope],
      acknowledge: (re) => {
        let n = 0;
        for (const set of [report.blockedApp, report.blockedScope]) {
          for (const item of [...set]) {
            if (re.test(item)) {
              set.delete(item);
              n += 1;
            }
          }
        }
        return n;
      },
    });
  },

  request: async ({ request, baseURL }, use) => {
    await use(guardRequest(request, defaultGuardOptions(RUN_ENV, baseURL), baseURL));
  },
});

export { expect };
