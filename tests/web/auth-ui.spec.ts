import { randomBytes } from 'node:crypto';
import { test as base, expect, type Page } from '@playwright/test';
import { AuthClient, NEW_TEST_PASSWORD, TEST_PASSWORD } from '../../src/api/authClient';
import { ChangePasswordPage } from '../../src/pages/ChangePasswordPage';
import { LoginPage } from '../../src/pages/LoginPage';
import { ProfilePage } from '../../src/pages/ProfilePage';
import { RegisterPage, type RegisterForm } from '../../src/pages/RegisterPage';
import { getPrefix } from '../../src/utils/env';
import { knownBug, specChanged } from '../../src/utils/known-bug';

interface User {
  name: string;
  email: string;
  password: string;
  phone?: string;
  address?: string;
}

/** Sinh dữ liệu mang prefix riêng của test, và tạo sẵn tài khoản qua API khi cần. */
interface Data {
  user(label: string, extra?: Partial<User>): User;
  createUser(label: string, extra?: Partial<User>): Promise<User>;
}

interface Pages {
  data: Data;
  loginPage: LoginPage;
  registerPage: RegisterPage;
  profilePage: ProfilePage;
  passwordPage: ChangePasswordPage;
}

const test = base.extend<Pages>({
  // Mỗi test có prefix riêng nên dọn được ngay sau test mà không đụng dữ liệu của test chạy song song.
  data: async ({}, use) => {
    const prefix = `${getPrefix()}ui${randomBytes(4).toString('hex')}_`;
    const auth = new AuthClient();
    const user = (label: string, extra: Partial<User> = {}): User => ({
      name: `${prefix}${label}`,
      email: `${prefix}${label}@auto.test`.toLowerCase(),
      password: TEST_PASSWORD,
      ...extra,
    });
    await use({
      user,
      createUser: async (label, extra) => {
        const created = user(label, extra);
        const result = await auth.register({ ...created });
        expect(result.status, `setup: đăng ký ${created.email} → ${JSON.stringify(result.body)}`).toBe(201);
        return created;
      },
    });
    // Teardown của fixture chạy cả khi test fail.
    const { errors } = await auth.deleteUsersByPrefix(prefix);
    expect(errors, 'dọn dữ liệu sau test').toEqual([]);
    expect(await auth.findUsers(prefix), 'không còn tài khoản sót').toEqual([]);
  },
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  registerPage: async ({ page }, use) => use(new RegisterPage(page)),
  profilePage: async ({ page }, use) => use(new ProfilePage(page)),
  passwordPage: async ({ page }, use) => use(new ChangePasswordPage(page)),
});

test.describe.configure({ mode: 'parallel' });

const form = (user: User): RegisterForm => ({
  name: user.name,
  email: user.email,
  password: user.password,
  confirmation: user.password,
});

const welcome = (page: Page) => page.getByTestId('home-welcome-link');
const mixedCase = (email: string) => email.replace(/[a-z]+/g, (w) => w.charAt(0).toUpperCase() + w.slice(1));

/** Ghi lại các request POST/PATCH tới một endpoint. */
function recordRequests(page: Page, path: string): string[] {
  const seen: string[] = [];
  page.on('request', (request) => {
    if (['POST', 'PATCH'].includes(request.method()) && request.url().endsWith(path)) seen.push(request.method());
  });
  return seen;
}

const tag = (...extra: string[]) => ({ tag: ['@Web', ...extra] });

test.describe('Sign in và phiên', () => {
  test('[BK_AUTH_TC_109] Trang Sign in hiển thị đủ thành phần', tag('@Smoke'), async ({ page, loginPage }) => {
    await loginPage.goto();
    await expect(loginPage.heading).toBeVisible();
    await expect(page.getByRole('link', { name: 'Need help?' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Get started' })).toBeVisible();
    await expect(loginPage.email).toHaveValue('');
    await expect(loginPage.password).toHaveValue('');
    await expect(page.getByRole('button', { name: 'Show password' })).toBeVisible();
    await loginPage.password.fill('Wrong@123');
    await expect(loginPage.password).toHaveAttribute('type', 'password');
    await expect(loginPage.sidebar).toHaveCount(0);
  });

  test('[BK_AUTH_TC_110] Khách bấm avatar thì tới Sign in', tag('@Smoke'), async ({ page, loginPage }) => {
    for (const path of ['/user-management', '/book-management', '/']) {
      await test.step(path, async () => {
        await page.goto(path);
        await loginPage.accountButton.click();
        await expect(page).toHaveURL(/\/sign-in$/);
        await expect(loginPage.heading).toBeVisible();
      });
    }
  });

  test('[BK_AUTH_TC_112] Đăng nhập thành công', tag('@Smoke', '@CriticalPath'), async ({ page, data, loginPage }) => {
    const user = await data.createUser('a');
    await loginPage.goto();
    await loginPage.submit(user.email, user.password);
    await expect(loginPage.toast('Login successfully.')).toBeVisible();
    await expect(page).toHaveURL('/');
    await expect(loginPage.sidebar.getByRole('link', { name: 'Dashboard' })).toBeVisible();
  });

  test('[BK_AUTH_TC_113] Dashboard chào đúng tên, avatar mang chữ cái đầu', tag('@Smoke'), async ({ page, data, loginPage }) => {
    const user = await data.createUser('a');
    await loginPage.loginAs(user);
    await expect(page.getByRole('heading', { name: `Welcome ${user.name}` })).toBeVisible();
    await expect(loginPage.accountButton).toHaveText(user.name.charAt(0).toUpperCase());
  });

  test('[BK_AUTH_TC_114] Menu tài khoản đúng tài khoản và đủ mục', tag('@Smoke'), async ({ page, data, loginPage }) => {
    specChanged('menu `Home` · `Profile` · `Settings`', 'có thêm `My orders` (chức năng đặt hàng)');
    const user = await data.createUser('a');
    await loginPage.loginAs(user);
    await loginPage.openAccountMenu();
    await expect(page.getByRole('heading', { name: user.name })).toBeVisible();
    await expect(page.getByText(user.email)).toBeVisible();
    await expect(page.getByRole('menuitem')).toHaveText(['Home', 'Profile', 'My orders', 'Settings']);
    await expect(page.getByRole('button', { name: 'Logout' })).toBeVisible();
    await expect(page.getByText('Exit app')).toHaveCount(0);
  });

  test('[BK_AUTH_TC_115] Đăng xuất về Sign in, hai ô trống', tag('@Smoke', '@CriticalPath'), async ({ data, loginPage }) => {
    await loginPage.loginAs(await data.createUser('a'));
    await loginPage.logout();
    await expect(loginPage.toast('Logout successfully.')).toBeVisible();
    await expect(loginPage.email).toHaveValue('');
    await expect(loginPage.password).toHaveValue('');
  });

  for (const [id, missing] of [
    ['116', 'Email'],
    ['117', 'Password'],
  ] as const) {
    test(`[BK_AUTH_TC_${id}] Bỏ trống ${missing} bị chặn trên trang`, tag('@Regression'), async ({ page, data, loginPage }) => {
      const user = data.user('a');
      const requests = recordRequests(page, '/api/login');
      await loginPage.goto();
      await loginPage.submit(missing === 'Email' ? '' : user.email, missing === 'Password' ? '' : user.password);
      const [error, other] = missing === 'Email'
        ? [loginPage.emailError, loginPage.passwordError]
        : [loginPage.passwordError, loginPage.emailError];
      await expect(error).toHaveText(`${missing} is required.`);
      await expect(other).toHaveCount(0);
      expect(requests).toEqual([]);
    });
  }

  test('[BK_AUTH_TC_119] Email sai định dạng bị chặn, không gửi lên máy chủ', tag('@Regression'), async ({ page, loginPage }) => {
    const requests = recordRequests(page, '/api/login');
    for (const email of ['khong-phai-email', 'auto_auth@', '@auto.test', 'a@b@auto.test', 'auto auth@auto.test']) {
      await test.step(email, async () => {
        await loginPage.goto();
        await loginPage.submit(email, TEST_PASSWORD);
        await expect(loginPage.emailError).toHaveText('Invalid email address');
      });
    }
    expect(requests).toEqual([]);
  });

  test('[BK_AUTH_TC_122] Sai mật khẩu bị từ chối', tag('@Regression'), async ({ page, data, loginPage }) => {
    specChanged('toast `Invalid password.`', 'toast `Invalid email or password.`');
    const user = await data.createUser('a');
    for (const password of ['Wrong@123', 'auto@12345', 'Auto@12345 ']) {
      await test.step(JSON.stringify(password), async () => {
        await loginPage.goto();
        await loginPage.submit(user.email, password);
        await expect(loginPage.toast('Invalid email or password.')).toBeVisible();
        await expect(page).toHaveURL(/\/sign-in/);
        await expect(loginPage.passwordError).toHaveCount(0);
      });
    }
  });

  test('[BK_AUTH_TC_123] Email chưa đăng ký bị từ chối', tag('@Regression'), async ({ page, data, loginPage }) => {
    specChanged('toast `User not found.`', 'toast `Invalid email or password.`');
    await loginPage.goto();
    await loginPage.submit(data.user('notfound').email, 'Wrong@123');
    await expect(loginPage.toast('Invalid email or password.')).toBeVisible();
    await expect(page).toHaveURL(/\/sign-in/);
  });

  test('[BK_AUTH_TC_126] Email đăng nhập không phân biệt hoa thường', tag('@Regression'), async ({ page, data, loginPage }) => {
    const user = await data.createUser('a');
    for (const email of [user.email.toUpperCase(), mixedCase(user.email)]) {
      await test.step(email, async () => {
        await loginPage.loginAs({ email, password: user.password });
        await expect(page.getByRole('heading', { name: `Welcome ${user.name}` })).toBeVisible();
        await loginPage.logout();
      });
    }
  });

  test('[BK_AUTH_TC_129] Phiên được giữ khi tải lại hoặc mở thẳng URL', tag('@Regression'), async ({ page, data, loginPage }) => {
    const user = await data.createUser('a');
    await loginPage.loginAs(user);
    const initial = user.name.charAt(0).toUpperCase();

    await page.goto('/user-management');
    await expect(page.getByRole('button', { name: 'New user' }).or(page.getByRole('link', { name: 'New user' }))).toBeVisible();
    await expect(loginPage.accountButton).toHaveText(initial);

    await page.goto('/book-management');
    await page.reload();
    await expect(page.getByRole('button', { name: 'New book' }).or(page.getByRole('link', { name: 'New book' }))).toBeVisible();
    await expect(loginPage.accountButton).toHaveText(initial);
  });

  const PROTECTED = '/book-management/handle?name=Create-new-book';

  test('[BK_AUTH_TC_130] Khách mở thẳng URL cần đăng nhập bị đưa về Sign in', tag('@Smoke', '@Security'), async ({ page, loginPage }) => {
    await page.goto(PROTECTED);
    await expect(loginPage.toast('Please login first')).toBeVisible();
    await expect(page).toHaveURL(/\/sign-in\?redirect=(\/|%2F)book-management/);
    await expect(loginPage.heading).toBeVisible();
  });

  test('[BK_AUTH_TC_131] Đăng nhập có redirect quay về đúng URL gốc, giữ cả query', tag('@Regression', '@KnownBug'), async ({ page, data, loginPage }) => {
    const user = await data.createUser('a');
    await page.goto(PROTECTED);
    await expect(page).toHaveURL(/\/sign-in\?redirect=/);
    await loginPage.submit(user.email, user.password);
    await page.waitForURL(/\/book-management\/handle/);
    knownBug('AMB-BK-AUTH-25: mất query khi quay về', !page.url().includes('name=Create-new-book'));

    await expect(page).toHaveURL(PROTECTED);
  });

  test('[BK_AUTH_TC_137] Sau đăng xuất, trình duyệt không còn phiên', tag('@Security', '@Regression'), async ({ page, data, loginPage }) => {
    const stored = () => page.evaluate(() => ({ keys: Object.keys(localStorage), cookie: document.cookie }));
    await loginPage.loginAs(await data.createUser('a'));
    expect((await stored()).keys).toContain('accessToken');

    await loginPage.logout();
    const after = await stored();
    expect(after.keys).not.toContain('accessToken');
    expect(after.cookie).not.toContain('accessToken');

    await page.goto(PROTECTED);
    await expect(loginPage.toast('Please login first')).toBeVisible();
    await expect(page).toHaveURL(/\/sign-in/);
    await page.goto('/user-management');
    await expect(page.getByRole('heading', { name: 'User Management' })).toBeVisible();
    await expect(page.getByText('New user', { exact: true })).toHaveCount(0);
  });

  test('[BK_AUTH_TC_139] Chuỗi tấn công ở Password không mở được phiên', tag('@Security', '@Regression'), async ({ page, data, loginPage }) => {
    specChanged('toast `Invalid password.`', 'toast `Invalid email or password.`');
    const user = await data.createUser('a');
    const dialogs: string[] = [];
    page.on('dialog', (dialog) => {
      dialogs.push(dialog.message());
      void dialog.dismiss();
    });
    for (const password of ["' OR '1'='1", '<script>alert(1)</script>']) {
      await test.step(password, async () => {
        await loginPage.goto();
        await loginPage.submit(user.email, password);
        await expect(loginPage.toast('Invalid email or password.')).toBeVisible();
        await expect(page).toHaveURL(/\/sign-in/);
      });
    }
    expect(dialogs).toEqual([]);
  });
});

test.describe('Sign up', () => {
  test('[BK_AUTH_TC_141] Trang Sign up đủ nhóm, ô và nút theo thứ tự', tag('@Smoke'), async ({ page, registerPage }) => {
    await registerPage.goto();
    await expect(registerPage.heading).toBeVisible();
    await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible();
    const fields = [
      registerPage.name, registerPage.phone, registerPage.division, registerPage.ward, registerPage.address,
      registerPage.email, registerPage.password, registerPage.confirmation,
    ];
    for (const field of fields) await expect(field).toHaveValue('');
    await expect(registerPage.ward).toBeDisabled();
    await expect(registerPage.address).toBeDisabled();
    const order = await page.locator('input[data-testid^="register-"], textarea[data-testid^="register-"]')
      .evaluateAll((elements) => elements.map((element) => element.getAttribute('data-testid')));
    expect(order).toEqual([
      'register-name', 'register-phone', 'register-address-division', 'register-address-ward',
      'register-address-detail', 'register-email', 'register-password', 'register-password-confirmation',
    ]);
    await expect(registerPage.submitButton).toBeVisible();
  });

  test('[BK_AUTH_TC_144] Đăng ký chỉ với các ô bắt buộc', tag('@Smoke', '@CriticalPath'), async ({ page, data, registerPage }) => {
    await registerPage.goto();
    await registerPage.register(form(data.user('web')));
    await expect(registerPage.toast('Register successfully.')).toBeVisible();
    await expect(page).toHaveURL(/\/sign-in/);
  });

  test('[BK_AUTH_TC_145] Đăng ký đầy đủ, địa chỉ tách lại đúng 3 ô ở My Profile', tag('@Smoke'), async ({ page, data, registerPage, loginPage, profilePage }) => {
    specChanged('Division `Cao Bằng`', '`Tỉnh Cao Bằng`');
    const user = data.user('full', { phone: '0912345678' });
    await registerPage.goto();
    await registerPage.fill({ ...form(user), phone: user.phone, division: 'Tỉnh Cao Bằng', ward: 'Phường Thục Phán', address: '123 Auto Street' });
    const [request] = await Promise.all([
      page.waitForRequest((r) => r.url().endsWith('/api/register') && r.method() === 'POST'),
      registerPage.submitButton.click(),
    ]);
    expect(request.postDataJSON()).toMatchObject({ address: '123 Auto Street, Phường Thục Phán, Tỉnh Cao Bằng' });
    expect(request.postDataJSON()).not.toHaveProperty('password_confirmation');
    await expect(registerPage.toast('Register successfully.')).toBeVisible();

    await loginPage.loginAs(user);
    await profilePage.open();
    await expect(profilePage.division).toHaveValue('Tỉnh Cao Bằng');
    await expect(profilePage.ward).toHaveValue('Phường Thục Phán');
    await expect(profilePage.address).toHaveValue('123 Auto Street');
    await expect(profilePage.phone).toHaveValue('0912345678');
  });

  test('[BK_AUTH_TC_146] Tài khoản vừa đăng ký đăng nhập được ngay', tag('@Smoke', '@CriticalPath'), async ({ page, data, registerPage, loginPage }) => {
    const user = data.user('reg');
    await registerPage.goto();
    await registerPage.register(form(user));
    await expect(page).toHaveURL(/\/sign-in/);
    await loginPage.submit(user.email, user.password);
    await expect(loginPage.toast('Login successfully.')).toBeVisible();
    await expect(page.getByRole('heading', { name: `Welcome ${user.name}` })).toBeVisible();
  });

  for (const [id, field, message] of [
    ['148', 'name', 'Name is required.'],
    ['149', 'email', 'Email is required.'],
    ['150', 'password', 'Password is required.'],
    ['151', 'confirmation', 'Password confirmation is required.'],
  ] as const) {
    test(`[BK_AUTH_TC_${id}] Sign up bỏ trống ${field} bị chặn`, tag('@Regression'), async ({ page, data, registerPage }) => {
      const requests = recordRequests(page, '/api/register');
      const values = field === 'name' ? ['', '   '] : [''];
      for (const value of values) {
        await registerPage.goto();
        await registerPage.register({ ...form(data.user('x')), [field]: value });
        if (value.length > 0) specChanged('`Name is required.` khi chỉ có khoảng trắng', '`Name must not be blank.`');
        await expect(registerPage[`${field}Error`]).toHaveText(value.length > 0 ? 'Name must not be blank.' : message);
        await expect(page).toHaveURL(/\/sign-up/);
      }
      expect(requests).toEqual([]);
    });
  }

  test('[BK_AUTH_TC_153] Name dài tới 191 ký tự được chấp nhận', tag('@Regression', '@Boundary'), async ({ data, registerPage }) => {
    // Theo TC gốc: cố ý dùng email đã tồn tại để không tạo tài khoản rác.
    const existing = await data.createUser('a');
    for (const length of [1, 190, 191]) {
      await test.step(`${length} ký tự`, async () => {
        await registerPage.goto();
        await registerPage.register({ ...form(existing), name: 'A'.repeat(length) });
        await expect(registerPage.toast('Email already exists.')).toBeVisible();
        await expect(registerPage.nameError).toHaveCount(0);
      });
    }
  });

  for (const length of [192, 250, 251, 300]) {
    test(`[BK_AUTH_TC_154] Name ${length} ký tự bị chặn, ô không tự cắt`, tag('@Regression', '@Boundary', '@KnownBug'), async ({ page, data, registerPage }) => {
      const user = data.user(`len${length}`);
      const requests = recordRequests(page, '/api/register');
      await registerPage.goto();
      await registerPage.register({ ...form(user), name: 'A'.repeat(length) });
      await expect(async () => expect(requests.length + (await registerPage.nameError.count())).toBeGreaterThan(0)).toPass();
      knownBug('AMB-BK-AUTH-33: web chỉ chặn Name từ 251 ký tự', length <= 250 && requests.length > 0);

      await expect(registerPage.nameError).toBeVisible();
      await expect(registerPage.name).toHaveValue('A'.repeat(length));
      expect(requests).toEqual([]);
    });
  }

  test('[BK_AUTH_TC_155] Sign up email sai định dạng bị chặn', tag('@Regression'), async ({ page, data, registerPage }) => {
    const requests = recordRequests(page, '/api/register');
    for (const email of ['khong-phai-email', 'auto_auth@', '@auto.test', 'a@b@auto.test', 'auto auth@auto.test']) {
      await test.step(email, async () => {
        await registerPage.goto();
        await registerPage.register({ ...form(data.user('x')), email });
        await expect(registerPage.emailError).toHaveText('Invalid email address');
      });
    }
    expect(requests).toEqual([]);
  });

  test('[BK_AUTH_TC_156] Mật khẩu xác nhận phải khớp chính xác', tag('@Regression'), async ({ data, registerPage }) => {
    for (const [password, confirmation] of [['a', 'b'], ['Auto@12345', 'auto@12345'], ['Auto@12345', 'Auto@12345 ']] as const) {
      await test.step(JSON.stringify([password, confirmation]), async () => {
        await registerPage.goto();
        await registerPage.register({ ...form(data.user('x')), password, confirmation });
        await expect(registerPage.confirmationError).toHaveText('Password confirmation does not match.');
      });
    }
  });

  for (const [id, upper] of [['157', false], ['158', true]] as const) {
    test(`[BK_AUTH_TC_${id}] Đăng ký trùng email${upper ? ' viết hoa' : ''} bị từ chối`, tag('@Regression'), async ({ page, data, registerPage }) => {
      const existing = await data.createUser('a');
      const duplicate = { ...form(data.user('dup')), email: upper ? existing.email.toUpperCase() : existing.email };
      await registerPage.goto();
      await registerPage.register(duplicate);
      await expect(registerPage.toast('Email already exists.')).toBeVisible();
      await expect(registerPage.emailError).toHaveText('Email already exists.');
      await expect(page).toHaveURL(/\/sign-up/);
      await expect(registerPage.name).toHaveValue(duplicate.name!);
      await expect(registerPage.email).toHaveValue(duplicate.email);
      await expect(registerPage.password).toHaveValue(duplicate.password!);
    });
  }

  test('[BK_AUTH_TC_171] Đăng ký → đăng nhập → đăng xuất → đăng nhập lại', tag('@Regression', '@CriticalPath'), async ({ page, data, registerPage, loginPage }) => {
    const user = data.user('flow');
    await registerPage.goto();
    await registerPage.register(form(user));
    await expect(registerPage.toast('Register successfully.')).toBeVisible();
    await loginPage.loginAs(user);
    await loginPage.logout();
    await expect(loginPage.email).toHaveValue('');
    await loginPage.loginAs(user);
    await expect(page.getByRole('heading', { name: `Welcome ${user.name}` })).toBeVisible();
  });
});

test.describe('My Profile và Setting account', () => {
  test('[BK_AUTH_TC_172] My Profile đủ thành phần và điền sẵn dữ liệu', tag('@Smoke'), async ({ page, data, loginPage, passwordPage }) => {
    const user = await data.createUser('full', { phone: '0912345678', address: '123 Auto Street, Phường Thục Phán, Cao Bằng' });
    await loginPage.loginAs(user);
    await passwordPage.open();
    await expect(page.getByText('Change my profile')).toBeVisible();
    await expect(page.getByText('Upload photo')).toBeVisible();
    await expect(passwordPage.name).toHaveValue(user.name);
    await expect(passwordPage.phone).toHaveValue('0912345678');
    await expect(passwordPage.division).toHaveValue('Cao Bằng');
    await expect(passwordPage.ward).toHaveValue('Phường Thục Phán');
    await expect(passwordPage.address).toHaveValue('123 Auto Street');
    await expect(passwordPage.email).toHaveValue(user.email);
    await expect(passwordPage.email).toBeEditable();
    for (const field of [passwordPage.oldPassword, passwordPage.newPassword, passwordPage.confirmation]) {
      await expect(field).toHaveValue('');
    }
    await expect(passwordPage.resetButton).toBeDisabled();
    await expect(passwordPage.saveButton).toBeDisabled();
  });

  test('[BK_AUTH_TC_174] Cập nhật tên hồ sơ thành công', tag('@Smoke', '@CriticalPath'), async ({ data, loginPage, profilePage }) => {
    const user = await data.createUser('a');
    await loginPage.loginAs(user);
    await profilePage.open();
    await profilePage.name.fill(`${user.name} P`);
    await profilePage.saveButton.click();
    await expect(profilePage.toast('Updated profile successfully.')).toBeVisible();
    await expect(profilePage.name).toHaveValue(`${user.name} P`);
    await expect(profilePage.saveButton).toBeDisabled();
    await expect(profilePage.resetButton).toBeDisabled();
  });

  test('[BK_AUTH_TC_175] Tên mới hiển thị ở Dashboard và giữ khi mở lại hồ sơ', tag('@Smoke'), async ({ page, data, loginPage, profilePage }) => {
    const user = await data.createUser('a');
    await loginPage.loginAs(user);
    await profilePage.open();
    await profilePage.name.fill(`${user.name} P`);
    await profilePage.saveButton.click();
    await expect(profilePage.toast('Updated profile successfully.')).toBeVisible();
    await profilePage.sidebar.getByRole('link', { name: 'Dashboard' }).click();
    await expect(page.getByRole('heading', { name: `Welcome ${user.name} P` })).toBeVisible();
    await profilePage.open();
    await expect(profilePage.name).toHaveValue(`${user.name} P`);
  });

  test('[BK_AUTH_TC_176] Mở thẳng hoặc tải lại URL My Profile vẫn hiển thị', tag('@Regression', '@KnownBug'), async ({ page, data, loginPage, profilePage }) => {
    await loginPage.loginAs(await data.createUser('a'));
    await page.goto('/user-management/my-profile');
    await expect(profilePage.heading.or(loginPage.heading)).toBeVisible();
    knownBug('AMB-BK-AUTH-29: mở thẳng My Profile bị đẩy về Sign in', page.url().includes('/sign-in'));

    await profilePage.waitUntilLoaded();
    await page.reload();
    await profilePage.waitUntilLoaded();
  });

  test('[BK_AUTH_TC_178] My Profile bỏ trống Name bị chặn', tag('@Regression'), async ({ page, data, loginPage, profilePage }) => {
    await loginPage.loginAs(await data.createUser('a'));
    await profilePage.open();
    const requests = recordRequests(page, '/api/profile');
    specChanged('`Name is required.` khi chỉ có khoảng trắng', '`Name must not be blank.`');
    for (const [value, message] of [['', 'Name is required.'], ['   ', 'Name must not be blank.']] as const) {
      await profilePage.name.fill(value);
      await profilePage.saveButton.click();
      await expect(profilePage.nameError).toHaveText(message);
    }
    expect(requests).toEqual([]);
  });

  test('[BK_AUTH_TC_179] My Profile email sai định dạng bị chặn', tag('@Regression'), async ({ page, data, loginPage, profilePage }) => {
    await loginPage.loginAs(await data.createUser('a'));
    await profilePage.open();
    const requests = recordRequests(page, '/api/profile');
    for (const value of ['khong-phai-email', 'auto_auth@']) {
      await profilePage.email.fill(value);
      await profilePage.saveButton.click();
      await expect(profilePage.emailError).toHaveText('Invalid email address');
    }
    expect(requests).toEqual([]);
  });

  test('[BK_AUTH_TC_180] Đổi mật khẩu phải nhập Old Password', tag('@Regression', '@Security'), async ({ page, data, loginPage, passwordPage }) => {
    await loginPage.loginAs(await data.createUser('a'));
    await passwordPage.open();
    const requests = recordRequests(page, '/api/profile');
    await passwordPage.change('', NEW_TEST_PASSWORD);
    await expect(passwordPage.oldPasswordError).toHaveText('Old Password is required.');
    expect(requests).toEqual([]);
  });

  test('[BK_AUTH_TC_181] My Profile mật khẩu xác nhận phải khớp', tag('@Regression'), async ({ page, data, loginPage, passwordPage }) => {
    await loginPage.loginAs(await data.createUser('a'));
    await passwordPage.open();
    const requests = recordRequests(page, '/api/profile');
    await passwordPage.change(TEST_PASSWORD, 'a', 'b');
    await expect(passwordPage.confirmationError).toHaveText('Password confirmation does not match.');
    expect(requests).toEqual([]);
  });

  /** Gửi Old Password sai và trả về status của PATCH. */
  async function submitWrongOldPassword(page: Page, passwordPage: ChangePasswordPage): Promise<number> {
    const [response] = await Promise.all([
      page.waitForResponse((r) => r.url().endsWith('/api/profile') && r.request().method() === 'PATCH'),
      passwordPage.change('Sai@00000', NEW_TEST_PASSWORD),
    ]);
    return response.status();
  }

  test('[BK_AUTH_TC_182] Old Password sai thì không đổi được mật khẩu', tag('@Regression', '@Security'), async ({ page, data, loginPage, passwordPage }) => {
    specChanged('toast `Invalid data.`', 'toast `Old password is incorrect.` (400)');
    const user = await data.createUser('pw2');
    await loginPage.loginAs(user);
    await passwordPage.open();
    expect(await submitWrongOldPassword(page, passwordPage)).toBeGreaterThanOrEqual(400);
    await expect(passwordPage.toast('Old password is incorrect.')).toBeVisible();
    await expect(page).toHaveURL(/my-profile/);
    await passwordPage.logout();
    await loginPage.loginAs(user);
  });

  test('[BK_AUTH_TC_183] Sau một lần bị từ chối, sửa lại rồi Save vẫn gửi được', tag('@Regression', '@KnownBug'), async ({ page, data, loginPage, passwordPage }) => {
    await loginPage.loginAs(await data.createUser('pw2'));
    await passwordPage.open();
    expect(await submitWrongOldPassword(page, passwordPage)).toBeGreaterThanOrEqual(400);

    const requests = recordRequests(page, '/api/profile');
    await passwordPage.oldPassword.fill(TEST_PASSWORD);
    await passwordPage.saveButton.click();
    const sent = await page.waitForURL(/\/sign-in/, { timeout: 8_000 }).then(() => true, () => false);
    knownBug('AMB-BK-AUTH-28: Save Profile không gửi lại sau lần bị từ chối', !sent && requests.length === 0);

    await expect(page).toHaveURL(/\/sign-in/);
  });

  async function changePassword(loginPage: LoginPage, passwordPage: ChangePasswordPage, user: User): Promise<void> {
    await loginPage.loginAs(user);
    await passwordPage.open();
    await passwordPage.change(user.password, NEW_TEST_PASSWORD);
    await passwordPage.page.waitForURL(/\/sign-in/);
  }

  test('[BK_AUTH_TC_184] Đổi mật khẩu thành công thì tự đăng xuất', tag('@Security', '@CriticalPath'), async ({ data, loginPage, passwordPage }) => {
    await changePassword(loginPage, passwordPage, await data.createUser('pw'));
    await expect(loginPage.toast('Please login first')).toBeVisible();
    await expect(loginPage.email).toHaveValue('');
    await expect(loginPage.password).toHaveValue('');
  });

  test('[BK_AUTH_TC_185] Sau khi đổi, mật khẩu cũ bị từ chối', tag('@Regression', '@Security'), async ({ page, data, loginPage, passwordPage }) => {
    specChanged('toast `Invalid password.`', 'toast `Invalid email or password.`');
    const user = await data.createUser('pw');
    await changePassword(loginPage, passwordPage, user);
    await loginPage.goto();
    await loginPage.submit(user.email, user.password);
    await expect(loginPage.toast('Invalid email or password.')).toBeVisible();
    await expect(page).toHaveURL(/\/sign-in/);
  });

  test('[BK_AUTH_TC_186] Sau khi đổi, mật khẩu mới đăng nhập được', tag('@Regression'), async ({ data, loginPage, passwordPage }) => {
    const user = await data.createUser('pw');
    await changePassword(loginPage, passwordPage, user);
    await loginPage.loginAs({ email: user.email, password: NEW_TEST_PASSWORD });
  });

  test('[BK_AUTH_TC_188] Đổi email sang email của tài khoản khác bị từ chối', tag('@Regression', '@Security'), async ({ page, data, loginPage, profilePage }) => {
    const [mine, other] = [await data.createUser('web'), await data.createUser('web2')];
    await loginPage.loginAs(mine);
    await profilePage.open();
    await profilePage.email.fill(other.email);
    await profilePage.saveButton.click();
    await expect(profilePage.toast(/already exists/i).or(profilePage.emailError).first()).toBeVisible();
    await expect(page).toHaveURL(/my-profile/);
    await profilePage.sidebar.getByRole('link', { name: 'Dashboard' }).click();
    await profilePage.openAccountMenu();
    await expect(page.getByText(mine.email)).toBeVisible();
  });

  test('[BK_AUTH_TC_190] Save lưu cấu hình giao diện lên tài khoản', tag('@Regression', '@KnownBug'), async ({ page, data, loginPage }) => {
    await loginPage.loginAs(await data.createUser('a'));
    await loginPage.openFromMenu('Settings');
    await page.getByRole('tab', { name: 'Dark' }).click();
    await page.getByTestId('setting-color-blue-500').click();
    const [response] = await Promise.all([
      page.waitForResponse((r) => r.url().endsWith('/api/profile') && r.request().method() === 'PATCH'),
      page.getByRole('button', { name: 'Save', exact: true }).click(),
    ]);
    knownBug('AMB-BK-AUTH-30: Save cấu hình báo Invalid data.', response.status() === 422);

    expect(response.status()).toBe(200);
    await expect(loginPage.toast(/success/i)).toBeVisible();
  });

  test('[BK_AUTH_TC_192] My Profile chỉ hiển thị dữ liệu của tài khoản đang đăng nhập', tag('@Regression', '@Security'), async ({ data, loginPage, profilePage }) => {
    const users = [await data.createUser('web'), await data.createUser('web2')];
    for (const user of users) {
      await loginPage.loginAs(user);
      await profilePage.open();
      await expect(profilePage.name).toHaveValue(user.name);
      await expect(profilePage.email).toHaveValue(user.email);
      await profilePage.logout();
    }
  });

  test('[BK_AUTH_TC_193] Khách mở thẳng My Profile hoặc Setting account bị đưa về Sign in', tag('@Regression', '@Security'), async ({ page, loginPage }) => {
    for (const path of ['/user-management/my-profile', '/user-management/setting-account']) {
      await test.step(path, async () => {
        await page.goto(path);
        await expect(loginPage.toast('Please login first').first()).toBeVisible();
        await expect(page).toHaveURL(/\/sign-in/);
      });
    }
  });
});
