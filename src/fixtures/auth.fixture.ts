import { test as base, type APIRequestContext, type Browser, type Page } from '@playwright/test';
import { getAccount } from '../utils/env';
import { login, newApiContext, type Session } from '../utils/session';

interface AuthFixtures {
  apiA: APIRequestContext;
  apiB: APIRequestContext;
  pageA: Page;
  pageB: Page;
}

interface AuthWorkerFixtures {
  sessionA: Session;
  sessionB: Session;
}

async function useApi(session: Session, use: (api: APIRequestContext) => Promise<void>) {
  const api = await newApiContext(session);
  try {
    await use(api);
  } finally {
    await api.dispose();
  }
}

async function usePage(browser: Browser, session: Session, use: (page: Page) => Promise<void>) {
  const context = await browser.newContext({ storageState: session.storageState });
  try {
    await use(await context.newPage());
  } finally {
    await context.close();
  }
}

/**
 * Mỗi worker đăng nhập một lần cho mỗi tài khoản, chỉ khi có test cần tới.
 * Mỗi test vẫn nhận context riêng.
 *
 * TC đăng xuất hoặc làm mới token phải tự gọi login(), vì các fixture này dùng chung một phiên.
 */
export const test = base.extend<AuthFixtures, AuthWorkerFixtures>({
  sessionA: [async ({}, use) => use(await login(getAccount('A'))), { scope: 'worker' }],
  sessionB: [async ({}, use) => use(await login(getAccount('B'))), { scope: 'worker' }],

  apiA: async ({ sessionA }, use) => useApi(sessionA, use),
  apiB: async ({ sessionB }, use) => useApi(sessionB, use),

  pageA: async ({ browser, sessionA }, use) => usePage(browser, sessionA, use),
  pageB: async ({ browser, sessionB }, use) => usePage(browser, sessionB, use),
});

export { expect } from '@playwright/test';
