import { spawn, type ChildProcess } from 'node:child_process';
import path from 'node:path';
import { expect as baseExpect } from '@playwright/test';
import { remote } from 'webdriverio';
import capabilities from '../../capabilities.json';
import { APP_ID, type Driver } from '../screens/BaseScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { UserDialog } from '../screens/UserDialog';
import { UserListScreen } from '../screens/UserListScreen';
import { config, ROOT_DIR } from '../utils/env.config';
import { logger } from '../utils/logger';
import { step } from '../utils/step';
import { attachFinalScreenshot, expect, test as base } from './base.fixture';

interface MobileFixtures {
  driver: Driver;
  loginScreen: LoginScreen;
  userListScreen: UserListScreen;
  userDialog: UserDialog;
}

const SERVER = { hostname: '127.0.0.1', port: config.appiumPort };

function serverReady(): Promise<boolean> {
  return fetch(`http://${SERVER.hostname}:${SERVER.port}/status`).then(({ ok }) => ok, () => false);
}

/**
 * Xoá dữ liệu rồi mở app. Phải chờ màn hình cũ đóng hẳn trước khi xoá: nếu không, khoảng 1 giây sau Android
 * mới dọn màn hình cũ và giết nhầm tiến trình vừa mở, app kẹt ở màn hình khởi động.
 */
async function resetApp(driver: Driver): Promise<void> {
  await driver.execute('mobile: terminateApp', { appId: APP_ID });
  await driver.waitUntil(async () => (await driver.getCurrentPackage()) !== APP_ID, { timeout: 10_000, interval: 100, timeoutMsg: 'App chưa đóng hẳn' });
  await driver.execute('mobile: clearApp', { appId: APP_ID });
  await driver.execute('mobile: activateApp', { appId: APP_ID });
}

export const test = base.extend<MobileFixtures, { appiumServer: void }>({
  /** Dùng lại server Appium đang chạy, nếu chưa có thì tự khởi động bản cài trong project. */
  appiumServer: [
    async ({}, use) => {
      let server: ChildProcess | undefined;
      if (!(await serverReady())) {
        server = spawn(path.join(ROOT_DIR, 'node_modules/.bin/appium'), ['--port', `${SERVER.port}`, '--log-level', 'error'], { cwd: ROOT_DIR, stdio: 'ignore' });
        await baseExpect.poll(serverReady, { message: 'Appium server khởi động', timeout: 60_000 }).toBe(true);
        logger.info(`Đã khởi động Appium ở cổng ${SERVER.port}`);
      }
      await use();
      server?.kill();
    },
    { scope: 'worker', timeout: 90_000 },
  ],

  /** Mỗi test một phiên Appium riêng, dữ liệu app được xoá nên luôn bắt đầu ở vai trò khách. */
  driver: async ({ appiumServer: _server }, use, testInfo) => {
    const driver = await step('Mở phiên Appium và đưa app về trạng thái khách', async () => {
      const session = await remote({
        ...SERVER,
        logLevel: 'error',
        capabilities: { ...capabilities.android, ...(config.androidUdid && { 'appium:udid': config.androidUdid }) } as WebdriverIO.Capabilities,
      });
      await resetApp(session);
      return session;
    });
    try {
      await use(driver);
      await attachFinalScreenshot(Buffer.from(await driver.takeScreenshot(), 'base64'), testInfo, 'android');
    } finally {
      await driver.deleteSession();
    }
  },

  loginScreen: async ({ driver }, use) => use(new LoginScreen(driver)),
  userListScreen: async ({ driver }, use) => use(new UserListScreen(driver)),
  userDialog: async ({ driver }, use) => use(new UserDialog(driver)),
});

export { expect };
