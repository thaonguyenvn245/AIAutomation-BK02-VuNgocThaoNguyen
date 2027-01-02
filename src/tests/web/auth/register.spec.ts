import address from '../../../../test-data/auth/address.json';
import invalidEmails from '../../../../test-data/auth/invalid-emails.json';
import nameLength from '../../../../test-data/auth/name-length.json';
import requiredFields from '../../../../test-data/auth/register-required.json';
import { expect, test } from '../../../fixtures/web.fixture';
import { RegisterPage } from '../../../pages/RegisterPage';
import { deviation, knownBug } from '../../../utils/knownBug';
import { act, arrange, assert } from '../../../utils/step';
import { tc } from '../../../utils/tcCatalog';

const { requiredForm } = RegisterPage;

test.describe('Web - Đăng ký', () => {
  test(...tc('BK_AUTH_TC_141', 'Trang Sign up hiển thị đủ nhóm, ô và nút theo đúng thứ tự'), async ({ registerPage }) => {
    await arrange('Khách mở trang Sign up', () => registerPage.open());
    const order = await act('Đọc thứ tự các ô', () => registerPage.fieldOrder());
    await assert('Đủ ô, đúng thứ tự, đều trống', async () => {
      await expect(registerPage.heading).toBeVisible();
      await expect(registerPage.signInLink).toBeVisible();
      expect(order).toEqual([
        'register-name', 'register-phone', 'register-address-division', 'register-address-ward',
        'register-address-detail', 'register-email', 'register-password', 'register-password-confirmation',
      ]);
      for (const field of ['name', 'phone', 'division', 'ward', 'address', 'email', 'password', 'confirmation'] as const) {
        await expect(registerPage[field]).toHaveValue('');
      }
      await expect(registerPage.ward).toBeDisabled();
      await expect(registerPage.address).toBeDisabled();
      await expect(registerPage.submitButton).toBeVisible();
    });
  });

  test(...tc('BK_AUTH_TC_144', 'Đăng ký thành công chỉ với các ô bắt buộc'), async ({ page, data, registerPage }) => {
    const user = data.newUser('web');
    await arrange('Mở trang Sign up', () => registerPage.open());
    await act('Đăng ký', () => registerPage.register(requiredForm(user)));
    await assert('Báo thành công và về Sign in', async () => {
      await expect(registerPage.toast('Register successfully.')).toBeVisible();
      await expect(page).toHaveURL(/\/sign-in/);
    });
  });

  test(...tc('BK_AUTH_TC_145', 'Đăng ký đầy đủ mọi ô, địa chỉ tách lại đúng ở My Profile'), async ({ data, registerPage, loginPage, profilePage }) => {
    // TC gốc chọn Division `Cao Bằng`. Danh sách hiện nay là `Tỉnh Cao Bằng`: chạy hết luồng với tên đang có,
    // rồi mới so tên với Expected gốc ở cuối test.
    const division = await arrange('Mở Sign up và đọc tên Division của Cao Bằng', async () => {
      await registerPage.open();
      await registerPage.type(registerPage.division, 'Cao Bằng', { name: 'ô "Division"' });
      return registerPage.getText(registerPage.divisionOption(/Cao Bằng/), { name: 'lựa chọn Division' });
    });

    const user = data.newUser('full', { phone: address.phone });
    await arrange('Mở Sign up và điền đủ mọi ô', async () => {
      await registerPage.open();
      await registerPage.fill({ ...requiredForm(user), phone: address.phone, division, ward: address.ward, address: address.street });
    });
    const response = await act('Bấm Register', () => registerPage.waitForApi('POST', '/api/register', () => registerPage.submit()));
    await assert('Địa chỉ gửi đi là chuỗi ghép 3 ô', () => {
      const body = response.request().postDataJSON();
      expect(body.address).toBe(`${address.street}, ${address.ward}, ${division}`);
      expect(body).not.toHaveProperty('password_confirmation');
    });
    await act('Đăng nhập và mở My Profile', async () => {
      await loginPage.loginAs(user);
      await profilePage.open();
    });
    await assert('Địa chỉ và điện thoại đúng như đã nhập', async () => {
      await expect(profilePage.division).toHaveValue(division);
      await expect(profilePage.ward).toHaveValue(address.ward);
      await expect(profilePage.address).toHaveValue(address.street);
      await expect(profilePage.phone).toHaveValue(address.phone);
    });
    await deviation(division === 'Tỉnh Cao Bằng');
    await assert('Division là Cao Bằng', () => expect(division).toBe('Cao Bằng'));
  });

  test(...tc('BK_AUTH_TC_146', 'Tài khoản vừa đăng ký đăng nhập được ngay'), async ({ page, data, registerPage, loginPage, dashboardPage }) => {
    const user = data.newUser('reg');
    await arrange('Đăng ký trên giao diện', async () => {
      await registerPage.open();
      await registerPage.register(requiredForm(user));
      await page.waitForURL(/\/sign-in/);
    });
    await act('Đăng nhập ngay ở trang Sign in vừa chuyển tới', () => loginPage.submit(user.email, user.password));
    await assert('Vào Dashboard của đúng tài khoản', async () => {
      await expect(loginPage.toast('Login successfully.')).toBeVisible();
      await expect(dashboardPage.welcomeHeading(user.name)).toBeVisible();
    });
  });

  for (const { tcId, field, label, variants } of requiredFields) {
    for (const { value, message } of variants) {
      test(...tc(tcId, `Sign up: ${label} ${value ? 'chỉ có khoảng trắng' : 'bỏ trống'} bị chặn`), async ({ page, data, registerPage }) => {
        const requests = registerPage.recordRequests('/api/register');
        const form = { ...requiredForm(data.newUser('blank')), [field]: value };
        await arrange('Mở trang Sign up', () => registerPage.open());
        await act('Đăng ký', () => registerPage.register(form));
        const error = registerPage[`${field}Error` as 'nameError'];
        const shown = await registerPage.getText(error, { name: 'lỗi dưới ô' });
        await assert('Vẫn ở Sign up, không gửi request', async () => {
          await expect(page).toHaveURL(/\/sign-up/);
          expect(requests).toHaveLength(0);
        });
        if (value) await deviation(shown === 'Name must not be blank.');
        await assert(`Lỗi dưới ô là ${message}`, () => expect(shown).toBe(message));
      });
    }
  }

  for (const length of nameLength.accepted) {
    test(...tc('BK_AUTH_TC_153', `Name dài ${length} ký tự được chấp nhận`), async ({ data, registerPage }) => {
      // Theo TC gốc: cố ý dùng email đã tồn tại để không tạo tài khoản rác.
      const existing = await arrange('Tạo sẵn tài khoản qua API', () => data.createUser('web'));
      await arrange('Mở trang Sign up', () => registerPage.open());
      await act('Đăng ký', () => registerPage.register({ ...requiredForm(existing), name: 'A'.repeat(length) }));
      await assert('Name qua được kiểm tra: chỉ báo trùng email', async () => {
        await expect(registerPage.toast('Email already exists.')).toBeVisible();
        await expect(registerPage.nameError).toHaveCount(0);
      });
    });
  }

  for (const length of nameLength.rejected) {
    test(...tc('BK_AUTH_TC_154', `Name dài ${length} ký tự bị chặn, ô không tự cắt`), async ({ data, registerPage }) => {
      const requests = registerPage.recordRequests('/api/register');
      const name = 'A'.repeat(length);
      await arrange('Mở trang Sign up', () => registerPage.open());
      await act('Đăng ký', () => registerPage.register({ ...requiredForm(data.newUser(`len${length}`)), name }));
      const blocked = await registerPage.isVisible(registerPage.nameError, { name: 'lỗi dưới ô Name' });
      await knownBug('AMB33', length <= 250 && !blocked && requests.length > 0);
      await assert('Báo lỗi dưới ô, giữ đủ ký tự, không gửi request', async () => {
        await expect(registerPage.nameError).toBeVisible();
        await expect(registerPage.name).toHaveValue(name);
        expect(requests).toHaveLength(0);
      });
    });
  }

  for (const email of invalidEmails.webForm) {
    test(...tc('BK_AUTH_TC_155', `Sign up: Email sai định dạng bị chặn: ${email}`), async ({ data, registerPage }) => {
      const requests = registerPage.recordRequests('/api/register');
      await arrange('Mở trang Sign up', () => registerPage.open());
      await act(`Đăng ký với "${email}"`, () => registerPage.register({ ...requiredForm(data.newUser('bademail')), email }));
      await assert('Báo sai định dạng, không gửi request', async () => {
        await expect(registerPage.emailError).toHaveText('Invalid email address');
        expect(requests).toHaveLength(0);
      });
    });
  }

  for (const [label, change] of [
    ['khác hẳn', () => 'khac-hoan-toan'],
    ['khác hoa thường', (password: string) => password.toLowerCase()],
    ['thừa khoảng trắng', (password: string) => `${password} `],
  ] as const) {
    test(...tc('BK_AUTH_TC_156', `Mật khẩu xác nhận phải khớp chính xác: ${label}`), async ({ data, registerPage }) => {
      const form = requiredForm(data.newUser('mismatch'));
      await arrange('Mở trang Sign up', () => registerPage.open());
      await act('Đăng ký với mật khẩu xác nhận lệch', () => registerPage.register({ ...form, confirmation: change(form.password) }));
      await assert('Báo không khớp', () => expect(registerPage.confirmationError).toHaveText('Password confirmation does not match.'));
    });
  }

  for (const [id, label, change] of [
    ['BK_AUTH_TC_157', 'trùng email', (email: string) => email],
    ['BK_AUTH_TC_158', 'trùng email viết hoa toàn bộ', (email: string) => email.toUpperCase()],
  ] as const) {
    test(...tc(id, `Đăng ký ${label} bị từ chối, dữ liệu đã nhập giữ nguyên`), async ({ page, data, registerPage }) => {
      const existing = await arrange('Tạo sẵn tài khoản qua API', () => data.createUser('web'));
      const form = { ...requiredForm(data.newUser('dup')), email: change(existing.email) };
      await arrange('Mở trang Sign up', () => registerPage.open());
      await act('Đăng ký', () => registerPage.register(form));
      await assert('Lỗi ở thông báo nổi và dưới ô Email, form giữ nguyên', async () => {
        await expect(registerPage.toast('Email already exists.')).toBeVisible();
        await expect(registerPage.emailError).toHaveText('Email already exists.');
        await expect(page).toHaveURL(/\/sign-up/);
        await expect(registerPage.name).toHaveValue(form.name);
        await expect(registerPage.email).toHaveValue(form.email);
        await expect(registerPage.password).toHaveValue(form.password);
      });
    });
  }

  test(...tc('BK_AUTH_TC_171', 'Luồng đăng ký, đăng nhập, đăng xuất, đăng nhập lại'), async ({ data, registerPage, loginPage, dashboardPage }) => {
    const user = data.newUser('flow');
    await arrange('Đăng ký trên giao diện', async () => {
      await registerPage.open();
      await registerPage.register(requiredForm(user));
      await registerPage.toast('Register successfully.').waitFor();
    });
    await act('Đăng nhập rồi đăng xuất', async () => {
      await loginPage.loginAs(user);
      await dashboardPage.logout();
    });
    await assert('Hai ô ở Sign in trống', async () => {
      await expect(loginPage.email).toHaveValue('');
      await expect(loginPage.password).toHaveValue('');
    });
    await act('Đăng nhập lại', () => loginPage.loginAs(user));
    await assert('Chào đúng tên', () => expect(dashboardPage.welcomeHeading(user.name)).toBeVisible());
  });
});
