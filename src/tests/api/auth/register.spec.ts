import attacks from '../../../../test-data/auth/attack-strings.json';
import invalidEmails from '../../../../test-data/auth/invalid-emails.json';
import { FieldErrorSchema, MeSchema, MessageSchema } from '../../../api/models/auth.model';
import { expect, test } from '../../../fixtures/base.fixture';
import { expectFieldError, expectResponse } from '../../../utils/apiAssert';
import { knownBug } from '../../../utils/knownBug';
import { act, arrange, assert } from '../../../utils/step';
import { tc } from '../../../utils/tcCatalog';
import { TestDataGenerator } from '../../../utils/TestDataGenerator';

test.describe('API - Đăng ký', () => {
  test(...tc('BK_AUTH_TC_059', 'Đăng ký thành công với body đủ trường, không cần token'), async ({ auth, data }) => {
    const user = await arrange('Sinh người dùng mới đủ trường', () => data.newUser('reg', { phone: '0912345678', address: '12 Tràng Tiền' }));
    const result = await act('Đăng ký không gửi token', () => auth.register({ ...user }));
    await assert('201, báo thành công và không mở phiên', () => {
      expectResponse(result, 201, MessageSchema);
      expect(result.body.msg).toContain('Register successfully');
      expect(result.setCookies).toEqual([]);
    });
  });

  for (const encoding of ['json', 'form', 'multipart'] as const) {
    test(...tc('BK_AUTH_TC_060', `Đăng ký nhận content-type ${encoding}`), async ({ auth, data }) => {
      const user = await arrange('Sinh người dùng mới', () => data.newUser(`ct_${encoding}`));
      const result = await act(`Đăng ký bằng ${encoding}`, () => auth.register({ ...user }, { encoding }));
      await assert('201 và báo thành công', () => {
        expectResponse(result, 201, MessageSchema);
        expect(result.body.msg).toContain('Register successfully');
      });
    });
  }

  test(...tc('BK_AUTH_TC_061', 'Thiếu hoặc sai kiểu name bị từ chối'), async ({ auth, data }) => {
    const { email, password, name } = await arrange('Sinh người dùng mới', () => data.newUser('noname'));
    const missing = await act('Đăng ký không có name', () => auth.register({ email, password }));
    const wrongType = await act('Đăng ký với name là số', () => auth.register({ name: 123, email, password }));
    await assert('Cả hai bị 422 ở field name', () => {
      expectFieldError(missing, 'name');
      expectFieldError(wrongType, 'name');
    });
    await assert('Chưa tạo tài khoản: email vẫn đăng ký được', async () => {
      expectResponse(await auth.register({ name, email, password }), 201, MessageSchema);
    });
  });

  // F-19: thiếu `email` thì server dùng giá trị mặc định user@example.com thay vì báo thiếu field.
  // DEMO-AMB-2509 chốt AMB-BK-AUTH-03 là lỗi cần báo → @KnownBug, kỳ vọng của TC gốc giữ nguyên.
  test(...tc('BK_AUTH_TC_062', 'Thiếu email bị từ chối với lỗi thiếu field'), async ({ auth, users, data }) => {
    const { name, password } = await arrange('Sinh tên riêng', () => data.newUser('noemail', { name: `${TestDataGenerator.username()}_noemail` }));
    const result = await act('Đăng ký không có email', () => auth.register({ name, password }));
    await knownBug('F19', result.body.msg === 'Email already exists.');
    await assert('422 báo thiếu email và không tạo tài khoản', async () => {
      expectResponse(result, 422, FieldErrorSchema);
      expect(result.body.fields.email).toEqual([expect.stringContaining("Expected property 'email'")]);
      expect(await users.search(name)).toEqual([]);
    });
  });

  test(...tc('BK_AUTH_TC_063', 'Thiếu password bị từ chối'), async ({ auth, users, data }) => {
    const { name, email } = await arrange('Sinh người dùng mới', () => data.newUser('nopass'));
    const result = await act('Đăng ký không có password', () => auth.register({ name, email }));
    await assert('422 ở field password và không tạo tài khoản', async () => {
      expectFieldError(result, 'password', "Expected property 'password' to be string but found: undefined");
      expect(await users.search(email)).toEqual([]);
    });
  });

  for (const email of invalidEmails.register) {
    test(...tc('BK_AUTH_TC_064', `Email sai định dạng bị từ chối: ${email}`), async ({ auth, data }) => {
      const { name, password } = await arrange('Sinh người dùng mới', () => data.newUser('bademail'));
      const result = await act(`Đăng ký với email "${email}"`, () => auth.register({ name, email, password }));
      await assert('422 báo sai định dạng email', () => expectFieldError(result, 'email', "Property 'email' should be email"));
    });
  }

  test(...tc('BK_AUTH_TC_065', 'Đăng ký trùng email bị từ chối, mật khẩu cũ không đổi'), async ({ auth, data }) => {
    const user = await arrange('Tạo sẵn một tài khoản', () => data.createUser('a'));
    const result = await act('Đăng ký lại cùng email, mật khẩu khác', () => auth.register({ name: user.name, email: user.email, password: `Khac${user.password}` }));
    await assert('422 Email already exists.', () => {
      expectResponse(result, 422, FieldErrorSchema);
      expect(result.body).toEqual({ msg: 'Email already exists.', fields: { email: ['Email already exists.'] } });
    });
    await assert('Đăng nhập được bằng mật khẩu cũ', () => data.login(user));
  });

  test(...tc('BK_AUTH_TC_066', 'Kiểm trùng email không phân biệt hoa thường'), async ({ auth, users, data }) => {
    const user = await arrange('Tạo sẵn một tài khoản email chữ thường', () => data.createUser('a'));
    for (const email of [user.email.toUpperCase(), TestDataGenerator.mixedCase(user.email)]) {
      const result = await act(`Đăng ký với ${email}`, () => auth.register({ ...user, email }));
      await assert('422 Email already exists.', () => {
        expectResponse(result, 422, FieldErrorSchema);
        expect(result.body.msg).toBe('Email already exists.');
      });
    }
    await assert('Chỉ có một tài khoản', async () => expect(await users.search(user.email)).toHaveLength(1));
  });

  test(...tc('BK_AUTH_TC_067', 'Trường đặc quyền gửi kèm khi đăng ký không có tác dụng'), async ({ auth, data }) => {
    const user = await arrange('Sinh người dùng mới', () => data.newUser('mass'));
    const customId = `custom-id-${TestDataGenerator.id()}`;
    const result = await act('Đăng ký kèm role, isAdmin, isActive, id, config', () =>
      auth.register({ ...user, role: 'admin', isAdmin: true, isActive: false, id: customId, config: { theme: 'hacked' } }),
    );
    await assert('201 hoặc 422', () => expect([201, 422]).toContain(result.status));
    if (result.status === 422) return;
    await assert('Tài khoản dùng được, không nhận id hay quyền gửi kèm', async () => {
      const me = await auth.me({ token: (await data.login(user)).accessToken });
      expectResponse(me, 200, MeSchema);
      expect(me.body.id).not.toBe(customId);
    });
  });

  for (const { label, value, repeat = 1 } of attacks.names as { label: string; value: string; repeat?: number }[]) {
    test(...tc('BK_AUTH_TC_068', `Chuỗi tấn công ở name không gây lỗi máy chủ: ${label}`), async ({ auth, data }) => {
      const user = await arrange('Sinh người dùng có tên bất thường', () => data.newUser(label, { name: value.repeat(repeat) }));
      const result = await act('Đăng ký', () => auth.register({ ...user }));
      await assert('201 hoặc 422, không lộ chi tiết nội bộ', () => {
        expect([201, 422]).toContain(result.status);
        expect(JSON.stringify(result.body)).not.toMatch(/prisma|stack|node_modules| at \//i);
      });
      await assert('Bị từ chối đúng field, hoặc tên lưu nguyên văn', async () => {
        if (result.status === 422) return expectFieldError(result, 'name');
        const me = await auth.me({ token: (await data.login(user)).accessToken });
        expect(me.body.name).toBe(user.name);
      });
    });
  }
});
