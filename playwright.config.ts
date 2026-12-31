import { defineConfig, devices } from '@playwright/test';
import { config } from './src/utils/env.config';

export default defineConfig({
  forbidOnly: !!process.env.CI,
  // Đổi số luồng ở một chỗ duy nhất: biến WORKERS trong .env.
  fullyParallel: true,
  workers: config.workers,
  // Không retry: retry che flaky, và BK_AUTH_TC_075 chỉ được chạy đúng một lần mỗi lượt.
  retries: 0,
  timeout: 60_000,
  // Server production có lúc phản hồi đăng nhập mất hơn 5 giây.
  expect: { timeout: 15_000 },
  outputDir: './reports/test-artifacts',
  globalSetup: './src/setup/global-setup.ts',
  globalTeardown: './src/setup/global-teardown.ts',
  reporter: [
    ['list'],
    ['html', { outputFolder: 'reports/html', open: 'never' }],
    ['json', { outputFile: 'reports/results.json' }],
    // detail: false bỏ các step nội bộ của Playwright, vốn in cả giá trị nhập vào ô mật khẩu.
    ['allure-playwright', { resultsDir: 'reports/allure-results', detail: false }],
  ],
  use: {
    baseURL: config.baseURL,
    // Ảnh cuối mỗi test do base.fixture.ts chụp, kể cả khi PASS.
    screenshot: 'off',
    trace: 'retain-on-failure',
  },
  projects: [
    // API không vượt quá 3 luồng, kể cả khi WORKERS lớn hơn.
    { name: 'api', testDir: './src/tests/api', workers: Math.min(config.workers, 3) },
    { name: 'web', testDir: './src/tests/web', use: { ...devices['Desktop Chrome'], viewport: { width: 1920, height: 1080 } } },
    { name: 'e2e', testDir: './src/tests/e2e', testIgnore: '**/*.android.spec.ts', use: { ...devices['Desktop Chrome'], viewport: { width: 1920, height: 1080 } } },
    // Cần emulator hoặc máy thật. Một thiết bị chỉ chạy được một luồng.
    {
      name: 'mobile',
      testDir: './src/tests',
      testMatch: ['mobile/**/*.spec.ts', 'e2e/**/*.android.spec.ts'],
      workers: 1,
      timeout: 240_000,
      use: { ...devices['Desktop Chrome'], viewport: { width: 1920, height: 1080 } },
    },
  ],
});
