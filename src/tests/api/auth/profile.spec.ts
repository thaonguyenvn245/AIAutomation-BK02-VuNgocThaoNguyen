import invalidEmails from '../../../../test-data/auth/invalid-emails.json';
import { MessageSchema, ProfileUpdatedSchema, TokenSchema } from '../../../api/models/auth.model';
import type { ApiResult } from '../../../api/models/http.model';
import { expect, test } from '../../../fixtures/base.fixture';
import { expectFieldError, expectResponse } from '../../../utils/apiAssert';
import { config } from '../../../utils/env.config';
import { deviation, knownBug } from '../../../utils/knownBug';
import { act, arrange, assert } from '../../../utils/step';
import { tc } from '../../../utils/tcCatalog';

/** Dấu hiệu của F-16: mọi body một phần bị 422 kèm lỗi ở khoá lạ `fields.fields`. */
const hasF16 = (result: ApiResult) => result.status === 422 && result.body.fields?.fields !== undefined;

test.describe('API - Hồ sơ và đổi mật khẩu', () => {
  test(...tc('BK_AUTH_TC_098', 'Cập nhật tên hiển thị qua hồ sơ'), async ({ auth, data }) => {
    const user = await arrange('Tạo tài khoản', () => data.createUser('rename'));
    const { accessToken: token } = await arrange('Đăng nhập', () => data.login(user));
    const result = await act('Cập nhật name', () => auth.updateProfile({ name: `${user.name} P` }, { token }));
    await knownBug('F16', hasF16(result));
    await assert('200, có msg', () => expectResponse(result, 200, ProfileUpdatedSchema));
  });

  test(...tc('BK_AUTH_TC_099', 'Thông tin người dùng phản ánh tên vừa cập nhật'), async ({ auth, data }) => {
    const user = await arrange('Tạo tài khoản', () => data.createUser('rename'));
    const { accessToken: token } = await arrange('Đăng nhập', () => data.login(user));
    const result = await act('Cập nhật name', () => auth.updateProfile({ name: `${user.name} P` }, { token }));
    await knownBug('F16', hasF16(result));
    await assert('GET /api/me trả tên mới', async () => expect((await auth.me({ token })).body.name).toBe(`${user.name} P`));
  });

  test(...tc('BK_AUTH_TC_100', 'Cập nhật hồ sơ khi không có token bị từ chối'), async ({ auth }) => {
    const body = await arrange('Chuẩn bị body', () => ({ name: 'Hacker' }));
    const result = await act('Cập nhật không gửi token', () => auth.updateProfile(body));
    await assert('401', () => {
      expectResponse(result, 401, MessageSchema);
      expect(result.body.msg).toBe('Missing or invalid Authorization header');
    });
  });

  for (const email of invalidEmails.profile) {
    test(...tc('BK_AUTH_TC_101', `Cập nhật hồ sơ với email sai định dạng bị từ chối: ${email}`), async ({ auth, data }) => {
      const user = await arrange('Tạo tài khoản', () => data.createUser('a'));
      const { accessToken: token } = await arrange('Đăng nhập', () => data.login(user));
      const result = await act(`Đổi email thành "${email}"`, () => auth.updateProfile({ email }, { token }));
      await assert('422 và email không đổi', async () => {
        expectFieldError(result, 'email', "Property 'email' should be email");
        expect((await auth.me({ token })).body.email).toBe(user.email);
      });
    });
  }

  test(...tc('BK_AUTH_TC_102', 'Đổi mật khẩu qua hồ sơ'), async ({ auth, data }) => {
    const user = await arrange('Tạo tài khoản', () => data.createUser('e'));
    const { accessToken } = await arrange('Đăng nhập', () => data.login(user));
    const result = await act('Đổi mật khẩu', () => auth.changePassword(accessToken, user.password, config.newUserPassword));
    await knownBug('F16', hasF16(result));
    await assert('200, có msg', () => expectResponse(result, 200, ProfileUpdatedSchema));
  });

  test(...tc('BK_AUTH_TC_103', 'Đăng nhập được bằng mật khẩu mới sau khi đổi'), async ({ auth, data }) => {
    const user = await arrange('Tạo tài khoản', () => data.createUser('e'));
    const { accessToken } = await arrange('Đăng nhập', () => data.login(user));
    await knownBug('F16', hasF16(await act('Đổi mật khẩu', () => auth.changePassword(accessToken, user.password, config.newUserPassword))));
    const result = await act('Đăng nhập bằng mật khẩu mới', () => auth.login({ email: user.email, password: config.newUserPassword }));
    await assert('200, có token', () => expectResponse(result, 200, TokenSchema));
  });

  test(...tc('BK_AUTH_TC_104', 'Mật khẩu cũ bị từ chối sau khi đổi'), async ({ auth, data }) => {
    const user = await arrange('Tạo tài khoản', () => data.createUser('e'));
    const { accessToken } = await arrange('Đăng nhập', () => data.login(user));
    await knownBug('F16', hasF16(await act('Đổi mật khẩu', () => auth.changePassword(accessToken, user.password, config.newUserPassword))));
    const result = await act('Đăng nhập bằng mật khẩu cũ', () => auth.login({ email: user.email, password: user.password }));
    await assert('Mật khẩu cũ không mở được phiên', () => expect(result.accessToken).toBe(''));
    await deviation(result.status === 401 && result.body.msg === 'Invalid email or password.');
    await assert('400 Invalid password.', () => {
      expect(result.status).toBe(400);
      expect(result.body.msg).toBe('Invalid password.');
    });
  });

  test(...tc('BK_AUTH_TC_105', 'Body lỗi có msg và fields, khoá của fields là tên field vi phạm'), async ({ auth, data }) => {
    const user = await arrange('Tạo tài khoản', () => data.createUser('envelope'));
    const { accessToken: token } = await arrange('Đăng nhập', () => data.login(user));
    const { name, email, password } = data.newUser('envelope_new');
    const variants: [string, string, () => Promise<ApiResult>][] = [
      ['đăng ký thiếu name', 'name', () => auth.register({ email, password })],
      ['đăng ký thiếu password', 'password', () => auth.register({ name, email })],
      ['đăng nhập thiếu password', 'password', () => auth.login({ email: user.email })],
      ['đăng nhập email sai định dạng', 'email', () => auth.login({ email: 'khong-phai-email', password })],
      ['làm mới không cookie', 'refetchToken', () => auth.refresh()],
      ['hồ sơ email sai định dạng', 'email', () => auth.updateProfile({ email: 'khong-phai-email' }, { token })],
    ];
    for (const [label, field, send] of variants) {
      const result = await act(`Gửi ${label}`, send);
      await assert(`422, chỉ báo lỗi ở "${field}"`, () => {
        expectFieldError(result, field);
        expect(Object.keys(result.body.fields)).toEqual([field]);
      });
    }
  });
});
