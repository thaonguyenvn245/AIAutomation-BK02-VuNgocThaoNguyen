import path from 'node:path';
import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(__dirname, '.env'), quiet: true });

export default defineConfig({
  forbidOnly: !!process.env.CI,
  // Không retry: vài TC (VD BK_AUTH_TC_075) chỉ được chạy đúng một lần mỗi lượt.
  retries: 0,
  // Server production có lúc phản hồi đăng nhập mất hơn 5 giây (mức chờ mặc định).
  timeout: 60_000,
  expect: { timeout: 15_000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  // Chạy một lần sau toàn bộ test, kể cả khi có test fail.
  globalTeardown: './src/utils/cleanup.ts',
  use: {
    baseURL: process.env.BK02_API_URL || 'https://book.anhtester.com',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'api',
      testDir: './tests/api',
      workers: 3,
    },
    {
      name: 'web',
      testDir: './tests/web',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'e2e',
      testDir: './tests/e2e',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
