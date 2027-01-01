import attacks from '../../../../test-data/auth/attack-strings.json';
import invalidEmails from '../../../../test-data/auth/invalid-emails.json';
import { FieldErrorSchema, MeSchema, MessageSchema, TokenSchema } from '../../../api/models/auth.model';
import type { ApiResult } from '../../../api/models/http.model';
import { expect, test } from '../../../fixtures/base.fixture';
import { deleteTestUser } from '../../../setup/cleanup';
import { cookiesOf, expectFieldError, expectResponse } from '../../../utils/apiAssert';
import { deviation, knownBug } from '../../../utils/knownBug';
import { act, arrange, assert } from '../../../utils/step';
import { tc } from '../../../utils/tcCatalog';
import { TestDataGenerator } from '../../../utils/TestDataGenerator';

/** Câu app trả hiện nay cho email sai và mật khẩu sai, lệch với TC gốc. */
const REJECTED = 'Invalid email or password.';

test.describe('API - Đăng nhập', () => {
  test(...tc('BK_AUTH_TC_069', 'Đăng nhập thành công trả đủ msg, accessToken, exp'), async ({ auth, data }) => {
    const { email, password } = await arrange('Tạo tài khoản', () => data.createUser('a'));
    const result = await act('Đăng nhập', () => auth.login({ email, password }));
    await assert('200, đúng schema token', () => {
      expectResponse(result, 200, TokenSchema);
      expect(result.body.msg).toContain('Login successfully');
    });
  });

  for (const encoding of ['json', 'multipart', 'form'] as const) {
    test(...tc('BK_AUTH_TC_070', `Đăng nhập nhận content-type ${encoding}`), async ({ auth, data }) => {
      const { email, password } = await arrange('Tạo tài khoản', () => data.createUser('a'));
      const result = await act(`Đăng nhập bằng ${encoding}`, () => auth.login({ email, password }, { encoding }));
      await assert('200, có token', () => expectResponse(result, 200, TokenSchema));
    });
  }

  test(...tc('BK_AUTH_TC_071', 'Access token trỏ đúng tài khoản, không lẫn giữa Account A và B'), async ({ auth, data }) => {
    const users = await arrange('Tạo Account A và Account B', async () => [await data.createUser('a'), await data.createUser('b', { account: 'B' })]);
    for (const user of users) {
      const me = await act(`Đăng nhập và đọc hồ sơ ${user.email}`, async () => auth.me({ token: (await data.login(user)).accessToken }));
      await assert('Trả đúng chủ của token', () => {
        expectResponse(me, 200, MeSchema);
        expect(me.body.email).toBe(user.email);
      });
    }
  });

  test(...tc('BK_AUTH_TC_071', 'Phiên của A và B tách biệt khi đăng xuất và làm mới token'), async ({ auth, data }) => {
    const [userA, userB] = await arrange('Tạo Account A và Account B', async () => [await data.createUser('a'), await data.createUser('b', { account: 'B' })]);
    const [sessionA, sessionB] = await arrange('Đăng nhập cả hai', async () => [await data.login(userA!), await data.login(userB!)]);
    const refreshed = await act('Làm mới bằng refresh token của A, kèm Bearer của B', () => auth.refresh(sessionA!.refreshToken, { token: sessionB!.accessToken }));
    await assert('Token mới thuộc về A', async () => {
      expectResponse(refreshed, 200, TokenSchema);
      expect((await auth.me({ token: refreshed.body.accessToken })).body.email).toBe(userA!.email);
    });
    await act('A đăng xuất', () => auth.logout({ token: sessionA!.accessToken }));
    await assert('Phiên của B vẫn sống', async () => {
      expect((await auth.me({ token: sessionB!.accessToken })).status).toBe(200);
      expect((await auth.refresh(sessionB!.refreshToken)).status).toBe(200);
    });
  });

  test(...tc('BK_AUTH_TC_072', 'Email đăng nhập không phân biệt hoa thường'), async ({ auth, data }) => {
    const user = await arrange('Tạo tài khoản email chữ thường', () => data.createUser('a'));
    for (const email of [user.email.toUpperCase(), TestDataGenerator.mixedCase(user.email)]) {
      const session = await act(`Đăng nhập bằng ${email}`, () => auth.login({ email, password: user.password }));
      await assert('200, hồ sơ trả email chữ thường', async () => {
        expectResponse(session, 200, TokenSchema);
        expect((await auth.me({ token: session.accessToken })).body.email).toBe(user.email);
      });
    }
  });

  for (const [label, change] of [
    ['sai hẳn', () => 'Sai@00000'],
    ['khác hoa thường', (password: string) => password.toLowerCase()],
    ['thừa dấu cách cuối', (password: string) => `${password} `],
  ] as const) {
    test(...tc('BK_AUTH_TC_073', `Sai mật khẩu bị từ chối: ${label}`), async ({ auth, data }) => {
      const { email, password } = await arrange('Tạo tài khoản', () => data.createUser('a'));
      const result = await act(`Đăng nhập với mật khẩu ${label}`, () => auth.login({ email, password: change(password) }));
      await assert('Không mở phiên', () => expect(result.setCookies).toEqual([]));
      await deviation(result.status === 401 && result.body.msg === REJECTED);
      await assert('400 Invalid password. đúng nguyên văn', () => {
        expect(result.status).toBe(400);
        expect(result.body).toEqual({ msg: 'Invalid password.', fields: { password: ['Invalid password, please try again.'] } });
      });
    });
  }

  test(...tc('BK_AUTH_TC_074', 'Email chưa đăng ký hoặc tài khoản đã xoá bị từ chối'), async ({ auth, data }) => {
    const variants = await arrange('Chuẩn bị email chưa đăng ký và tài khoản vừa xoá', async () => {
      const user = await data.createUser('c');
      expect(await deleteTestUser(user)).toBe(true);
      return [data.newUser('none'), user];
    });
    const results: ApiResult[] = [];
    for (const { email, password } of variants) results.push(await act(`Đăng nhập ${email}`, () => auth.login({ email, password })));
    await assert('Không mở phiên', () => results.forEach((result) => expect(result.setCookies).toEqual([])));
    await deviation(results.every((result) => result.status === 401 && result.body.msg === REJECTED));
    await assert('404 User not found. đúng nguyên văn', () => {
      for (const result of results) {
        expect(result.status).toBe(404);
        expect(result.body).toEqual({ msg: 'User not found.', fields: { email: ['Email not found, please register.'] } });
      }
    });
  });

  // F-19: thiếu `email` thì server đăng nhập bằng user@example.com thay vì báo thiếu field.
  // DEMO-AMB-2509 chốt AMB-BK-AUTH-03 là lỗi cần báo → @KnownBug, kỳ vọng của TC gốc giữ nguyên.
  // Chỉ gửi đúng 1 request mỗi lượt: khi còn lỗi, đó là một lần đăng nhập sai vào tài khoản không do QA sở hữu.
  test(...tc('BK_AUTH_TC_075', 'Thiếu email khi đăng nhập bị từ chối với lỗi thiếu field'), async ({ auth }) => {
    const body = await arrange('Chuẩn bị body chỉ có password', () => ({ password: 'Sai@00000' }));
    const result = await act('Đăng nhập không có email', () => auth.login(body));
    await knownBug('F19', [400, 401].includes(result.status));
    await assert('422 báo thiếu email', () => {
      expectResponse(result, 422, FieldErrorSchema);
      expect(result.body.fields.email).toEqual([expect.stringContaining("Expected property 'email'")]);
    });
  });

  test(...tc('BK_AUTH_TC_076', 'Thiếu password khi đăng nhập bị từ chối'), async ({ auth, data }) => {
    const { email } = await arrange('Tạo tài khoản', () => data.createUser('a'));
    const result = await act('Đăng nhập không có password', () => auth.login({ email }));
    await assert('422 ở field password, không mở phiên', () => {
      expectFieldError(result, 'password', "Expected property 'password' to be string but found: undefined");
      expect(result.setCookies).toEqual([]);
    });
  });

  for (const email of invalidEmails.login) {
    test(...tc('BK_AUTH_TC_077', `Email sai định dạng khi đăng nhập bị từ chối: ${email}`), async ({ auth }) => {
      const body = await arrange('Chuẩn bị body', () => ({ email, password: 'Sai@00000' }));
      const result = await act(`Đăng nhập với "${email}"`, () => auth.login(body));
      await assert('422 báo sai định dạng email', () => expectFieldError(result, 'email', "Property 'email' should be email"));
    });
  }

  test(...tc('BK_AUTH_TC_078', 'Cookie refetchToken có đủ cờ bảo mật'), async ({ auth, data }) => {
    const { email, password } = await arrange('Tạo tài khoản', () => data.createUser('a'));
    const result = await act('Đăng nhập', () => auth.login({ email, password }));
    await assert('Đăng nhập thành công', () => expect(result.status).toBe(200));
    const cookies = cookiesOf(result, 'refetchToken');
    await assert('Một cookie, đủ HttpOnly, Secure, SameSite=Strict, Path, Max-Age', () => {
      expect(cookies).toHaveLength(1);
      expect(cookies[0]!.value).not.toBe('');
      expect(cookies[0]!.attributes).toMatchObject({ httponly: '', secure: '', samesite: 'Strict', path: '/' });
      expect(cookies[0]!.attributes).toHaveProperty('max-age');
    });
  });

  test(...tc('BK_AUTH_TC_079', 'Cookie accessToken trùng giá trị với accessToken trong body'), async ({ auth, data }) => {
    const { email, password } = await arrange('Tạo tài khoản', () => data.createUser('a'));
    const result = await act('Đăng nhập', () => auth.login({ email, password }));
    await assert('Đăng nhập thành công', () => expect(result.status).toBe(200));
    await assert('Hai giá trị bằng nhau', () => {
      const same = cookiesOf(result, 'accessToken').map(({ value }) => value === result.accessToken);
      expect(same).toEqual([true]);
    });
  });

  test(...tc('BK_AUTH_TC_080', 'Cookie accessToken có cờ HttpOnly, Secure, SameSite'), async ({ auth, data }) => {
    const { email, password } = await arrange('Tạo tài khoản', () => data.createUser('a'));
    const result = await act('Đăng nhập', () => auth.login({ email, password }));
    await assert('Đăng nhập thành công', () => expect(result.status).toBe(200));
    const attributes = cookiesOf(result, 'accessToken')[0]?.attributes;
    await knownBug('F03', attributes !== undefined && !('httponly' in attributes));
    await assert('Đủ ba cờ', () => {
      expect(attributes).toMatchObject({ httponly: '', secure: '', samesite: expect.stringMatching(/^(Strict|Lax)$/i) });
    });
  });

  for (const { label, value, repeat = 1 } of attacks.loginPasswords as { label: string; value: unknown; repeat?: number }[]) {
    test(...tc('BK_AUTH_TC_081', `Chuỗi tấn công ở password không vượt được đăng nhập: ${label}`), async ({ auth, data }) => {
      const { email } = await arrange('Tạo tài khoản', () => data.createUser('a'));
      const password = typeof value === 'string' ? value.repeat(repeat) : value;
      const result = await act('Đăng nhập với chuỗi tấn công', () => auth.login({ email, password }));
      await assert('Không có token, không lộ chi tiết nội bộ', () => {
        expect(result.accessToken).toBe('');
        expect(JSON.stringify(result.body)).not.toMatch(/prisma|stack|node_modules/i);
      });
      await deviation(result.status === 401 && result.body.msg === REJECTED);
      await assert('400 Invalid password. hoặc 422 Invalid data.', () => {
        expect([
          [400, 'Invalid password.'],
          [422, 'Invalid data.'],
        ]).toContainEqual([result.status, result.body.msg]);
      });
    });
  }

  test(...tc('BK_AUTH_TC_106', 'Tài khoản vừa đăng ký đăng nhập được ngay'), async ({ auth, data }) => {
    const user = await arrange('Sinh người dùng mới', () => data.newUser('new'));
    const registered = await act('Đăng ký', () => auth.register({ ...user }));
    const session = await act('Đăng nhập ngay sau đó', () => auth.login({ email: user.email, password: user.password }));
    await assert('201 rồi 200, có token', () => {
      expectResponse(registered, 201, MessageSchema);
      expectResponse(session, 200, TokenSchema);
    });
  });

  for (const [label, authorization] of [['không gửi', undefined], ['token rác', 'Bearer abc.def.ghi']] as const) {
    test(...tc('BK_AUTH_TC_107', `Đăng nhập không phụ thuộc header Authorization: ${label}`), async ({ auth, data }) => {
      const { email, password } = await arrange('Tạo tài khoản', () => data.createUser('a'));
      const result = await act('Đăng nhập', () => auth.login({ email, password }, { authorization }));
      await assert('200, có token', () => expectResponse(result, 200, TokenSchema));
    });
  }
});
