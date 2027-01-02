import address from '../../../../test-data/auth/address.json';
import invalidEmails from '../../../../test-data/auth/invalid-emails.json';
import type { TestUser } from '../../../api/models/user.model';
import type { TestData } from '../../../fixtures/base.fixture';
import { expect, test } from '../../../fixtures/web.fixture';
import type { ChangePasswordPage } from '../../../pages/ChangePasswordPage';
import type { LoginPage } from '../../../pages/LoginPage';
import type { ProfilePage } from '../../../pages/ProfilePage';
import { config } from '../../../utils/env.config';
import { deviation, knownBug } from '../../../utils/knownBug';
import { act, arrange, assert } from '../../../utils/step';
import { tc } from '../../../utils/tcCatalog';

/** Tạo tài khoản qua API, đăng nhập trên web và mở My Profile. */
function openProfile(data: TestData, loginPage: LoginPage, profilePage: ProfilePage, extra: Partial<TestUser> = {}): Promise<TestUser> {
  return arrange('Tạo tài khoản, đăng nhập và mở My Profile', async () => {
    const user = await data.createUser('web', extra);
    await loginPage.loginAs(user);
    await profilePage.open();
    return user;
  });
}

test.describe('Web - My Profile', () => {
  test(...tc('BK_AUTH_TC_172', 'My Profile hiển thị đủ thành phần và điền sẵn dữ liệu'), async ({ data, loginPage, passwordPage }) => {
    const user = await arrange('Tạo tài khoản đủ dữ liệu và đăng nhập', async () => {
      const created = await data.createUser('full', { phone: address.phone, address: `${address.street}, ${address.ward}, ${address.division}` });
      await loginPage.loginAs(created);
      return created;
    });
    await act('Mở My Profile qua menu', () => passwordPage.open());
    await assert('Dữ liệu điền sẵn đúng', async () => {
      await expect(passwordPage.breadcrumb).toBeVisible();
      await expect(passwordPage.uploadPhoto).toBeVisible();
      await expect(passwordPage.name).toHaveValue(user.name);
      await expect(passwordPage.phone).toHaveValue(address.phone);
      await expect(passwordPage.division).toHaveValue(address.division);
      await expect(passwordPage.ward).toHaveValue(address.ward);
      await expect(passwordPage.address).toHaveValue(address.street);
      await expect(passwordPage.email).toHaveValue(user.email);
      await expect(passwordPage.email).toBeEditable();
    });
    await assert('Ô mật khẩu trống, hai nút mờ', async () => {
      for (const field of ['oldPassword', 'newPassword', 'confirmation'] as const) await expect(passwordPage[field]).toHaveValue('');
      await expect(passwordPage.resetButton).toBeDisabled();
      await expect(passwordPage.saveButton).toBeDisabled();
    });
  });

  test(...tc('BK_AUTH_TC_174', 'Cập nhật tên hồ sơ thành công'), async ({ data, loginPage, profilePage }) => {
    const user = await openProfile(data, loginPage, profilePage);
    await act('Sửa Name và lưu', () => profilePage.updateName(`${user.name} P`));
    await assert('Báo thành công, tên mới còn trên form, hai nút mờ lại', async () => {
      await expect(profilePage.toast('Updated profile successfully.')).toBeVisible();
      await expect(profilePage.name).toHaveValue(`${user.name} P`);
      await expect(profilePage.saveButton).toBeDisabled();
      await expect(profilePage.resetButton).toBeDisabled();
    });
  });

  test(...tc('BK_AUTH_TC_175', 'Tên mới hiển thị ở Dashboard và giữ khi mở lại hồ sơ'), async ({ data, loginPage, profilePage, dashboardPage }) => {
    const user = await openProfile(data, loginPage, profilePage);
    await act('Đổi tên rồi về Dashboard', async () => {
      await profilePage.updateName(`${user.name} P`);
      await profilePage.toast('Updated profile successfully.').waitFor();
      await dashboardPage.openFromSidebar();
    });
    await assert('Dashboard chào tên mới', () => expect(dashboardPage.welcomeHeading(`${user.name} P`)).toBeVisible());
    await act('Mở lại My Profile', () => profilePage.open());
    await assert('Name là tên mới', () => expect(profilePage.name).toHaveValue(`${user.name} P`));
  });

  for (const how of ['mở thẳng URL', 'tải lại trang'] as const) {
    test(...tc('BK_AUTH_TC_176', `Đã đăng nhập, ${how} My Profile vẫn hiển thị hồ sơ`), async ({ data, loginPage, profilePage }) => {
      const user = await openProfile(data, loginPage, profilePage);
      await act(how, () => (how === 'mở thẳng URL' ? profilePage.openDirectly() : profilePage.reload()));
      const shown = await profilePage.isVisible(profilePage.heading, { name: 'tiêu đề My Profile' }, 15_000);
      await knownBug('AMB29', !shown && (await loginPage.heading.isVisible()));
      await assert('My Profile hiện dữ liệu của tài khoản', async () => {
        await expect(profilePage.heading).toBeVisible();
        await expect(profilePage.email).toHaveValue(user.email);
      });
    });
  }

  for (const [label, value] of [['bỏ trống', ''], ['chỉ có khoảng trắng', '   ']] as const) {
    test(...tc('BK_AUTH_TC_178', `My Profile: Name ${label} bị chặn`), async ({ data, loginPage, profilePage }) => {
      await openProfile(data, loginPage, profilePage);
      const requests = profilePage.recordRequests('/api/profile');
      await act(`Lưu với Name ${label}`, () => profilePage.updateName(value));
      const shown = await profilePage.getText(profilePage.nameError, { name: 'lỗi dưới ô Name' });
      await assert('Không gửi request', () => expect(requests).toHaveLength(0));
      if (value) await deviation(shown === 'Name must not be blank.');
      await assert('Lỗi dưới ô là Name is required.', () => expect(shown).toBe('Name is required.'));
    });
  }

  for (const email of invalidEmails.profile) {
    test(...tc('BK_AUTH_TC_179', `My Profile: Email sai định dạng bị chặn: ${email}`), async ({ data, loginPage, profilePage }) => {
      await openProfile(data, loginPage, profilePage);
      const requests = profilePage.recordRequests('/api/profile');
      await act(`Lưu với email "${email}"`, () => profilePage.updateEmail(email));
      await assert('Báo sai định dạng, không gửi request', async () => {
        await expect(profilePage.emailError).toHaveText('Invalid email address');
        expect(requests).toHaveLength(0);
      });
    });
  }

  test(...tc('BK_AUTH_TC_188', 'Đổi Email sang email của tài khoản khác bị từ chối'), async ({ page, data, loginPage, profilePage, dashboardPage }) => {
    const other = await arrange('Tạo Account B', () => data.createUser('web2', { account: 'B' }));
    const mine = await openProfile(data, loginPage, profilePage);
    const response = await act('Đổi email thành email của B', () => profilePage.waitForApi('PATCH', '/api/profile', () => profilePage.updateEmail(other.email)));
    // TC gốc chưa chốt vị trí thông báo (dưới ô hay nổi), nên đọc ở cả hai chỗ.
    const message = await profilePage.getText(profilePage.emailError.or(profilePage.toast(/already/)).first(), { name: 'thông báo trùng email' });
    await assert('Bị từ chối, vẫn ở My Profile', async () => {
      expect(response.status()).toBe(422);
      await expect(page).toHaveURL(/my-profile/);
    });
    await act('Về Dashboard và mở menu tài khoản', async () => {
      await dashboardPage.openFromSidebar();
      await dashboardPage.openAccountMenu();
    });
    await assert('Menu vẫn hiện email cũ', () => expect(dashboardPage.accountText(mine.email)).toBeVisible());
    await knownBug('REQ120', message === 'Email is already in use.');
    await assert('Thông báo là Email already exists.', () => expect(message).toBe('Email already exists.'));
  });

  test(...tc('BK_AUTH_TC_192', 'My Profile chỉ hiển thị dữ liệu của tài khoản đang đăng nhập'), async ({ data, loginPage, profilePage }) => {
    const users = await arrange('Tạo Account A và Account B', async () => [await data.createUser('web'), await data.createUser('web2', { account: 'B' })]);
    for (const user of users) {
      await act(`Đăng nhập ${user.email} và mở My Profile`, async () => {
        await loginPage.loginAs(user);
        await profilePage.open();
      });
      await assert('Đúng Name và Email của tài khoản này', async () => {
        await expect(profilePage.name).toHaveValue(user.name);
        await expect(profilePage.email).toHaveValue(user.email);
      });
      await act('Đăng xuất', () => profilePage.logout());
    }
  });
});

test.describe('Web - Đổi mật khẩu', () => {
  const changePassword = (page: ChangePasswordPage, user: TestUser) =>
    act('Đổi mật khẩu', async () => {
      await page.change(user.password, config.newUserPassword);
      await page.page.waitForURL(/\/sign-in/);
    });

  test(...tc('BK_AUTH_TC_180', 'Muốn đổi mật khẩu phải nhập Old Password'), async ({ data, loginPage, passwordPage }) => {
    await openProfile(data, loginPage, passwordPage);
    const requests = passwordPage.recordRequests('/api/profile');
    await act('Lưu khi bỏ trống Old Password', () => passwordPage.change('', config.newUserPassword));
    await assert('Báo lỗi dưới ô, không gửi request', async () => {
      await expect(passwordPage.oldPasswordError).toHaveText('Old Password is required.');
      expect(requests).toHaveLength(0);
    });
  });

  test(...tc('BK_AUTH_TC_181', 'My Profile: mật khẩu xác nhận phải khớp'), async ({ data, loginPage, passwordPage }) => {
    const user = await openProfile(data, loginPage, passwordPage);
    const requests = passwordPage.recordRequests('/api/profile');
    await act('Lưu với mật khẩu xác nhận lệch', () => passwordPage.change(user.password, 'a', 'b'));
    await assert('Báo không khớp, không gửi request', async () => {
      await expect(passwordPage.confirmationError).toHaveText('Password confirmation does not match.');
      expect(requests).toHaveLength(0);
    });
  });

  test(...tc('BK_AUTH_TC_182', 'Old Password sai thì không đổi được mật khẩu'), async ({ page, data, loginPage, passwordPage, dashboardPage }) => {
    const user = await openProfile(data, loginPage, passwordPage);
    await act('Đổi mật khẩu với Old Password sai', () => passwordPage.change('Sai@00000', config.newUserPassword));
    const message = await passwordPage.getText(passwordPage.toast(/Invalid data\.|Old password is incorrect\./), { name: 'thông báo lỗi' });
    await assert('Vẫn ở My Profile', () => expect(page).toHaveURL(/my-profile/));
    await act('Đăng xuất, đăng nhập lại bằng mật khẩu cũ', async () => {
      await passwordPage.logout();
      await loginPage.loginAs(user);
    });
    await assert('Mật khẩu cũ còn dùng được', () => expect(dashboardPage.welcomeHeading(user.name)).toBeVisible());
    await deviation(message === 'Old password is incorrect.');
    await assert('Thông báo là Invalid data.', () => expect(message).toBe('Invalid data.'));
  });

  test(...tc('BK_AUTH_TC_183', 'Sau một lần bị từ chối, sửa lại rồi Save Profile vẫn gửi được'), async ({ page, data, loginPage, passwordPage }) => {
    const user = await openProfile(data, loginPage, passwordPage);
    await arrange('Bị từ chối một lần vì Old Password sai', async () => {
      const response = await passwordPage.waitForApi('PATCH', '/api/profile', () => passwordPage.change('Sai@00000', config.newUserPassword));
      expect(response.status()).toBe(400);
    });
    const requests = passwordPage.recordRequests('/api/profile');
    await act('Sửa Old Password cho đúng rồi lưu lại', () => passwordPage.retryWithOldPassword(user.password));
    const signedOut = await passwordPage.isVisible(loginPage.heading, { name: 'trang Sign in' }, 15_000);
    await knownBug('AMB28', !signedOut && requests.length === 0);
    await assert('Đổi được mật khẩu và tự đăng xuất', () => expect(page).toHaveURL(/\/sign-in/));
  });

  test(...tc('BK_AUTH_TC_184', 'Đổi mật khẩu thành công thì tự đăng xuất'), async ({ data, loginPage, passwordPage }) => {
    const user = await openProfile(data, loginPage, passwordPage);
    await changePassword(passwordPage, user);
    await assert('Về Sign in, có thông báo, hai ô trống', async () => {
      await expect(loginPage.toast('Please login first')).toBeVisible();
      await expect(loginPage.email).toHaveValue('');
      await expect(loginPage.password).toHaveValue('');
    });
  });

  test(...tc('BK_AUTH_TC_185', 'Sau khi đổi, mật khẩu cũ bị từ chối'), async ({ page, data, loginPage, passwordPage }) => {
    const user = await openProfile(data, loginPage, passwordPage);
    await changePassword(passwordPage, user);
    await act('Đăng nhập bằng mật khẩu cũ', async () => {
      await loginPage.open();
      await loginPage.submit(user.email, user.password);
    });
    const message = await loginPage.getText(loginPage.toast(/Invalid password\.|Invalid email or password\./), { name: 'thông báo lỗi' });
    await assert('Vẫn ở Sign in', () => expect(page).toHaveURL(/\/sign-in/));
    await deviation(message === 'Invalid email or password.');
    await assert('Thông báo là Invalid password.', () => expect(message).toBe('Invalid password.'));
  });

  test(...tc('BK_AUTH_TC_186', 'Sau khi đổi, mật khẩu mới đăng nhập được'), async ({ data, loginPage, passwordPage, dashboardPage }) => {
    const user = await openProfile(data, loginPage, passwordPage);
    await changePassword(passwordPage, user);
    await act('Đăng nhập bằng mật khẩu mới', () => loginPage.loginAs({ email: user.email, password: config.newUserPassword }));
    await assert('Vào Dashboard', () => expect(dashboardPage.welcomeHeading(user.name)).toBeVisible());
  });
});

test.describe('Web - Setting account', () => {
  test(...tc('BK_AUTH_TC_190', 'Save lưu cấu hình giao diện lên tài khoản'), async ({ data, loginPage, settingPage }) => {
    await arrange('Tạo tài khoản, đăng nhập và mở Setting account', async () => {
      await loginPage.loginAs(await data.createUser('web'));
      await settingPage.open();
    });
    const response = await act('Chọn Dark, một màu và lưu', () => settingPage.save('Dark', 'blue-500'));
    await knownBug('AMB30', response.status() === 422);
    await assert('200 và báo thành công', async () => {
      expect(response.status()).toBe(200);
      await expect(settingPage.toast(/success/i)).toBeVisible();
    });
  });
});
