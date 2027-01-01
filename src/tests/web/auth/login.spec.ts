import attacks from '../../../../test-data/auth/attack-strings.json';
import invalidEmails from '../../../../test-data/auth/invalid-emails.json';
import { expect, test } from '../../../fixtures/web.fixture';
import { deviation, knownBug } from '../../../utils/knownBug';
import { act, arrange, assert } from '../../../utils/step';
import { tc } from '../../../utils/tcCatalog';
import { TestDataGenerator } from '../../../utils/TestDataGenerator';

const PROTECTED_URL = '/book-management/handle?name=Create-new-book';
/** Câu app trả hiện nay, lệch với TC gốc. */
const REJECTED = 'Invalid email or password.';
const LOGIN_ERRORS = /Invalid password\.|User not found\.|Invalid email or password\./;

test.describe('Web - Đăng nhập', () => {
  test(...tc('BK_AUTH_TC_109', 'Trang Sign in hiển thị đủ thành phần và đúng trạng thái mặc định'), async ({ loginPage }) => {
    await arrange('Mở trang Sign in', () => loginPage.open());
    await assert('Đủ tiêu đề, liên kết, hai ô trống, không có menu trái', async () => {
      await expect(loginPage.heading).toBeVisible();
      await expect(loginPage.helpLink).toBeVisible();
      await expect(loginPage.signUpLink).toBeVisible();
      await expect(loginPage.email).toHaveValue('');
      await expect(loginPage.password).toHaveValue('');
      await expect(loginPage.showPasswordButton).toBeVisible();
      await expect(loginPage.sidebar).toHaveCount(0);
    });
    await act('Nhập mật khẩu', () => loginPage.type(loginPage.password, 'Wrong@123', { name: 'ô "Password"', secret: true }));
    await assert('Mật khẩu bị che', () => expect(loginPage.password).toHaveAttribute('type', 'password'));
  });

  for (const path of ['/user-management', '/book-management', '/']) {
    test(...tc('BK_AUTH_TC_110', `Khách bấm avatar thì tới Sign in, từ ${path}`), async ({ page, loginPage }) => {
      await arrange(`Khách mở ${path}`, () => loginPage.navigate(path));
      await act('Bấm avatar', () => loginPage.click(loginPage.accountButton, { name: 'nút avatar' }));
      await assert('Tới trang Sign in', async () => {
        await expect(page).toHaveURL(/\/sign-in$/);
        await expect(loginPage.heading).toBeVisible();
      });
    });
  }

  test(...tc('BK_AUTH_TC_112', 'Đăng nhập thành công bằng email và mật khẩu đúng'), async ({ page, data, loginPage }) => {
    const user = await arrange('Tạo tài khoản qua API và mở Sign in', async () => {
      const created = await data.createUser('web');
      await loginPage.open();
      return created;
    });
    await act('Đăng nhập', () => loginPage.submit(user.email, user.password));
    await assert('Báo thành công và vào Dashboard', async () => {
      await expect(loginPage.toast('Login successfully.')).toBeVisible();
      await expect(page).toHaveURL('/');
      await expect(loginPage.sidebarLink('Dashboard')).toBeVisible();
    });
  });

  test(...tc('BK_AUTH_TC_113', 'Dashboard chào đúng tên và avatar mang chữ cái đầu'), async ({ data, loginPage, dashboardPage }) => {
    const user = await arrange('Tạo tài khoản qua API', () => data.createUser('web'));
    await act('Đăng nhập', () => loginPage.loginAs(user));
    await assert('Thẻ chào và avatar đúng tài khoản', async () => {
      await expect(dashboardPage.welcomeHeading(user.name)).toBeVisible();
      await expect(dashboardPage.accountButton).toHaveText(user.name.charAt(0).toUpperCase());
    });
  });

  test(...tc('BK_AUTH_TC_114', 'Menu tài khoản hiện đúng tài khoản và đủ mục'), async ({ data, loginPage, dashboardPage }) => {
    const user = await arrange('Tạo tài khoản và đăng nhập', async () => {
      const created = await data.createUser('web');
      await loginPage.loginAs(created);
      return created;
    });
    await act('Mở menu tài khoản', () => dashboardPage.openAccountMenu());
    await assert('Đúng tên, email, nút Logout, không có Exit app', async () => {
      await expect(dashboardPage.accountText(user.name)).toBeVisible();
      await expect(dashboardPage.accountText(user.email)).toBeVisible();
      await expect(dashboardPage.logoutButton).toBeVisible();
      await expect(dashboardPage.accountText('Exit app')).toHaveCount(0);
    });
    await deviation((await dashboardPage.menuItems.allInnerTexts()).join('|') === 'Home|Profile|My orders|Settings');
    await assert('Đúng ba mục Home, Profile, Settings', () => expect(dashboardPage.menuItems).toHaveText(['Home', 'Profile', 'Settings'], { timeout: 3_000 }));
  });

  for (const [id, missing] of [['BK_AUTH_TC_116', 'Email'], ['BK_AUTH_TC_117', 'Password']] as const) {
    test(...tc(id, `Bỏ trống ${missing} thì bị chặn ngay trên trang`), async ({ data, loginPage }) => {
      const user = data.newUser('blank');
      const requests = loginPage.recordRequests('/api/login');
      await arrange('Mở trang Sign in', () => loginPage.open());
      await act(`Đăng nhập bỏ trống ${missing}`, () => loginPage.submit(missing === 'Email' ? '' : user.email, missing === 'Password' ? '' : user.password));
      const [error, other] = missing === 'Email' ? [loginPage.emailError, loginPage.passwordError] : [loginPage.passwordError, loginPage.emailError];
      await assert(`Chỉ báo lỗi ở ô ${missing}, không gửi request`, async () => {
        await expect(error).toHaveText(`${missing} is required.`);
        await expect(other).toHaveCount(0);
        expect(requests).toHaveLength(0);
      });
    });
  }

  for (const email of invalidEmails.webForm) {
    test(...tc('BK_AUTH_TC_119', `Email sai định dạng bị chặn, không gửi lên máy chủ: ${email}`), async ({ loginPage }) => {
      const requests = loginPage.recordRequests('/api/login');
      await arrange('Mở trang Sign in', () => loginPage.open());
      await act(`Đăng nhập với "${email}"`, () => loginPage.submit(email, 'Sai@00000'));
      await assert('Báo sai định dạng, không gửi request', async () => {
        await expect(loginPage.emailError).toHaveText('Invalid email address');
        expect(requests).toHaveLength(0);
      });
    });
  }

  for (const [label, change] of [
    ['sai hẳn', () => 'Wrong@123'],
    ['khác hoa thường', (password: string) => password.toLowerCase()],
    ['thừa khoảng trắng cuối', (password: string) => `${password} `],
  ] as const) {
    test(...tc('BK_AUTH_TC_122', `Sai mật khẩu bị từ chối: ${label}`), async ({ page, data, loginPage }) => {
      const user = await arrange('Tạo tài khoản qua API', () => data.createUser('web'));
      await arrange('Mở trang Sign in', () => loginPage.open());
      await act('Đăng nhập với mật khẩu sai', () => loginPage.submit(user.email, change(user.password)));
      const message = await loginPage.getText(loginPage.toast(LOGIN_ERRORS), { name: 'thông báo lỗi' });
      await assert('Vẫn ở Sign in, không có lỗi dưới ô', async () => {
        await expect(page).toHaveURL(/\/sign-in/);
        await expect(loginPage.passwordError).toHaveCount(0);
      });
      await deviation(message === REJECTED);
      await assert('Thông báo là Invalid password.', () => expect(message).toBe('Invalid password.'));
    });
  }

  test(...tc('BK_AUTH_TC_123', 'Email chưa đăng ký bị từ chối'), async ({ page, data, loginPage }) => {
    const user = data.newUser('notfound');
    await arrange('Mở trang Sign in', () => loginPage.open());
    await act('Đăng nhập bằng email chưa đăng ký', () => loginPage.submit(user.email, user.password));
    const message = await loginPage.getText(loginPage.toast(LOGIN_ERRORS), { name: 'thông báo lỗi' });
    await assert('Vẫn ở Sign in', () => expect(page).toHaveURL(/\/sign-in/));
    await deviation(message === REJECTED);
    await assert('Thông báo là User not found.', () => expect(message).toBe('User not found.'));
  });

  for (const [label, change] of [['viết hoa toàn bộ', (email: string) => email.toUpperCase()], ['hoa lẫn thường', TestDataGenerator.mixedCase]] as const) {
    test(...tc('BK_AUTH_TC_126', `Email đăng nhập không phân biệt hoa thường: ${label}`), async ({ data, loginPage, dashboardPage }) => {
      const user = await arrange('Tạo tài khoản email chữ thường', () => data.createUser('web'));
      await act(`Đăng nhập với email ${label}`, () => loginPage.loginAs({ email: change(user.email), password: user.password }));
      await assert('Vào Dashboard của đúng tài khoản', () => expect(dashboardPage.welcomeHeading(user.name)).toBeVisible());
    });
  }

  for (const [index, password] of attacks.webPasswords.entries()) {
    test(...tc('BK_AUTH_TC_139', `Chuỗi tấn công ở Password không mở được phiên: ${index === 0 ? 'SQLi' : 'XSS'}`), async ({ page, data, loginPage }) => {
      const dialogs: string[] = [];
      page.on('dialog', async (dialog) => {
        dialogs.push(dialog.message());
        await dialog.dismiss();
      });
      const user = await arrange('Tạo tài khoản qua API', () => data.createUser('web'));
      await arrange('Mở trang Sign in', () => loginPage.open());
      await act('Đăng nhập với chuỗi tấn công', () => loginPage.submit(user.email, password));
      const message = await loginPage.getText(loginPage.toast(LOGIN_ERRORS), { name: 'thông báo lỗi' });
      await assert('Vẫn ở Sign in, không có hộp thoại alert', async () => {
        await expect(page).toHaveURL(/\/sign-in/);
        expect(dialogs).toEqual([]);
      });
      await deviation(message === REJECTED);
      await assert('Thông báo là Invalid password.', () => expect(message).toBe('Invalid password.'));
    });
  }
});

test.describe('Web - Phiên đăng nhập', () => {
  test(...tc('BK_AUTH_TC_115', 'Đăng xuất đưa về Sign in, có thông báo và hai ô trống'), async ({ data, loginPage, dashboardPage }) => {
    await arrange('Tạo tài khoản và đăng nhập', async () => loginPage.loginAs(await data.createUser('web')));
    await act('Đăng xuất', () => dashboardPage.logout());
    await assert('Có thông báo, hai ô trống', async () => {
      await expect(loginPage.toast('Logout successfully.')).toBeVisible();
      await expect(loginPage.email).toHaveValue('');
      await expect(loginPage.password).toHaveValue('');
    });
  });

  test(...tc('BK_AUTH_TC_129', 'Phiên được giữ khi tải lại hoặc mở thẳng URL'), async ({ data, loginPage, managementPage }) => {
    await arrange('Tạo tài khoản và đăng nhập', async () => loginPage.loginAs(await data.createUser('web')));
    await act('Mở thẳng trang User', () => managementPage.openUsers());
    await assert('Vẫn đăng nhập: có nút New user', () => expect(managementPage.newUserButton).toBeVisible());
    await act('Mở trang Book rồi tải lại', async () => {
      await managementPage.openBooks();
      await managementPage.reload();
    });
    await assert('Vẫn đăng nhập: có nút New book', () => expect(managementPage.newBookButton).toBeVisible());
  });

  test(...tc('BK_AUTH_TC_130', 'Khách mở thẳng URL trang cần đăng nhập bị đưa về Sign in'), async ({ page, loginPage }) => {
    const url = await arrange('Trình duyệt chưa đăng nhập', () => PROTECTED_URL);
    await act('Mở URL cần đăng nhập', () => loginPage.navigate(url));
    await assert('Về Sign in có redirect và thông báo', async () => {
      await expect(loginPage.toast('Please login first')).toBeVisible();
      await expect(page).toHaveURL(/\/sign-in\?redirect=(\/|%2F)book-management/);
      await expect(loginPage.heading).toBeVisible();
    });
  });

  test(...tc('BK_AUTH_TC_131', 'Đăng nhập từ Sign in có redirect quay về đúng URL gốc, giữ cả query'), async ({ page, data, loginPage }) => {
    const user = await arrange('Tạo tài khoản, khách mở URL cần đăng nhập', async () => {
      const created = await data.createUser('web');
      await loginPage.navigate(PROTECTED_URL);
      await page.waitForURL(/\/sign-in\?redirect=/);
      return created;
    });
    await act('Đăng nhập', async () => {
      await loginPage.submit(user.email, user.password);
      await page.waitForURL(/\/book-management\/handle/);
    });
    await knownBug('AMB25', !page.url().includes('name=Create-new-book'));
    await assert('Đúng URL gốc, còn query', () => expect(page).toHaveURL(PROTECTED_URL, { timeout: 3_000 }));
  });

  test(...tc('BK_AUTH_TC_137', 'Sau đăng xuất, trình duyệt không còn phiên'), async ({ page, data, loginPage, dashboardPage, managementPage }) => {
    await arrange('Tạo tài khoản và đăng nhập', async () => loginPage.loginAs(await data.createUser('web')));
    await assert('Đang có accessToken', async () => expect(await dashboardPage.storageKeys()).toContain('accessToken'));
    await act('Đăng xuất', () => dashboardPage.logout());
    await assert('Không còn accessToken ở localStorage và cookie', async () => expect(await loginPage.storageKeys()).not.toContain('accessToken'));
    await act('Mở lại URL cần đăng nhập', () => loginPage.navigate(PROTECTED_URL));
    await assert('Bị đưa về Sign in', async () => {
      await expect(loginPage.toast('Please login first')).toBeVisible();
      await expect(page).toHaveURL(/\/sign-in/);
    });
    await act('Mở trang User', () => managementPage.openUsers());
    await assert('Ở vai trò khách: avatar không có chữ cái, không có New user', async () => {
      await expect(managementPage.accountButton).toBeVisible();
      await expect(managementPage.accountButton).toHaveText('');
      await expect(managementPage.newUserButton).toHaveCount(0);
    });
  });

  for (const path of ['/user-management/my-profile', '/user-management/setting-account']) {
    test(...tc('BK_AUTH_TC_193', `Khách mở thẳng ${path} bị đưa về Sign in`), async ({ page, loginPage, profilePage }) => {
      const url = await arrange('Trình duyệt chưa đăng nhập', () => path);
      await act('Mở URL', () => loginPage.navigate(url));
      await assert('Về Sign in, không thấy dữ liệu hồ sơ', async () => {
        await expect(loginPage.toast('Please login first')).toBeVisible();
        await expect(page).toHaveURL(/\/sign-in/);
        await expect(profilePage.heading).toHaveCount(0);
      });
    });
  }
});
