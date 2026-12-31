import { ChangePasswordPage } from '../pages/ChangePasswordPage';
import { DashboardPage } from '../pages/DashboardPage';
import { LoginPage } from '../pages/LoginPage';
import { ManagementPage } from '../pages/ManagementPage';
import { ProfilePage } from '../pages/ProfilePage';
import { RegisterPage } from '../pages/RegisterPage';
import { SettingPage } from '../pages/SettingPage';
import { attachFinalScreenshot, expect, test as base } from './base.fixture';

interface WebFixtures {
  lightLoad: void;
  finalScreenshot: void;
  loginPage: LoginPage;
  registerPage: RegisterPage;
  dashboardPage: DashboardPage;
  profilePage: ProfilePage;
  passwordPage: ChangePasswordPage;
  settingPage: SettingPage;
  managementPage: ManagementPage;
}

/** Mỗi test một browser context riêng do Playwright tạo và đóng. */
export const test = base.extend<WebFixtures>({
  /**
   * Giảm tải cho demo dùng chung: thẻ thống kê ở Dashboard đếm toàn bộ sách, người dùng, danh mục, khuyến mãi
   * sau mỗi lần đăng nhập và làm server trả lỗi khi chạy song song. Module AUTH không kiểm các số này,
   * nên trả danh sách rỗng, và bỏ tải ảnh bìa sách. Mọi request AUTH vẫn tới server thật.
   */
  lightLoad: [
    async ({ page }, use) => {
      const empty = { list: [], pagination: { total: 0, totalPage: 0, currentPage: 1, lengthData: 0 } };
      await page.route(/\/api\/((user|book|promotion-book)\?limit=1$|category-book$)/, (route) => route.fulfill({ json: empty }));
      await page.route(/\/api\/file\?/, (route) => route.abort());
      await use();
    },
    { auto: true },
  ],
  finalScreenshot: [
    async ({ page }, use, testInfo) => {
      await use();
      await attachFinalScreenshot(await page.screenshot(), testInfo);
    },
    { auto: true },
  ],
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  registerPage: async ({ page }, use) => use(new RegisterPage(page)),
  dashboardPage: async ({ page }, use) => use(new DashboardPage(page)),
  profilePage: async ({ page }, use) => use(new ProfilePage(page)),
  passwordPage: async ({ page }, use) => use(new ChangePasswordPage(page)),
  settingPage: async ({ page }, use) => use(new SettingPage(page)),
  managementPage: async ({ page }, use) => use(new ManagementPage(page)),
});

export { expect };
