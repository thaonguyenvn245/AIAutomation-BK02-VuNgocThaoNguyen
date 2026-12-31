import { randomBytes } from 'node:crypto';
import { test as base, expect } from '@playwright/test';
import { AuthClient, NEW_TEST_PASSWORD, TEST_PASSWORD, type ApiResult } from '../../src/api/authClient';
import { getPrefix } from '../../src/utils/env';
import { knownBug, specChanged } from '../../src/utils/known-bug';

interface TestUser {
  id: string;
  name: string;
  email: string;
  password: string;
}

const ME_KEYS = ['address', 'avatarUrl', 'config', 'email', 'id', 'name', 'phone'];
const JWT = /^[\w-]+\.[\w-]+\.[\w-]+$/;
const INVALID_AUTH_HEADER = 'Missing or invalid Authorization header';
const JUNK_BEARER = 'Bearer abc.def.ghi';

/** Email riêng cho mỗi lần gọi, bắt đầu bằng prefix để bước dọn dẹp tìm ra. */
function newEmail(label: string): string {
  return `${getPrefix()}${label}_${Date.now()}${randomBytes(3).toString('hex')}@auto.test`.toLowerCase();
}

function newName(label: string): string {
  return `${getPrefix()}${label} ${randomBytes(4).toString('hex')}`;
}

async function createUser(auth: AuthClient, label: string): Promise<TestUser> {
  const user = { name: newName(label), email: newEmail(label), password: TEST_PASSWORD };
  const registered = await auth.register(user);
  expect(registered.status, `setup: đăng ký ${user.email} → ${JSON.stringify(registered.body)}`).toBe(201);
  const { accessToken } = await loginAs(auth, user);
  const me = await auth.me({ token: accessToken });
  expect(me.status, 'setup: đọc id').toBe(200);
  return { ...user, id: me.body.id };
}

async function loginAs(auth: AuthClient, user: Pick<TestUser, 'email' | 'password'>) {
  const result = await auth.login({ email: user.email, password: user.password });
  expect(result.status, `đăng nhập ${user.email} → ${JSON.stringify(result.body)}`).toBe(200);
  expect(result.accessToken).not.toBe('');
  expect(result.refreshToken).not.toBe('');
  return result;
}

/** Sửa một đoạn của JWT. Đổi ký tự đầu vì ký tự cuối của base64url có thể giải mã ra cùng giá trị. */
function tamperJwt(token: string, segment: 1 | 2): string {
  const parts = token.split('.');
  const part = parts[segment] ?? '';
  parts[segment] = (part[0] === 'A' ? 'B' : 'A') + part.slice(1);
  return parts.join('.');
}

function mixedCase(email: string): string {
  return email.replace(/[a-z]+/g, (word) => word.charAt(0).toUpperCase() + word.slice(1));
}

function cookieOf(result: ApiResult, name: string) {
  return result.setCookies.filter((cookie) => cookie.name === name);
}

/** Lỗi kiểm tra dữ liệu: 422, `Invalid data.` và `fields.<field>` là mảng chuỗi không rỗng. */
function expectFieldError(result: ApiResult, field: string, message: string | RegExp = /./) {
  expect(result.status, JSON.stringify(result.body)).toBe(422);
  expect(result.body.msg).toBe('Invalid data.');
  expect(result.body.fields?.[field]).toEqual(expect.arrayContaining([expect.stringMatching(message)]));
}

const test = base.extend<{ auth: AuthClient }, { userA: TestUser; userB: TestUser }>({
  auth: async ({}, use) => use(new AuthClient()),
  // Dùng chung trong một worker. TC đổi hồ sơ, đổi mật khẩu hoặc xoá phải tự tạo tài khoản riêng.
  userA: [async ({}, use) => use(await createUser(new AuthClient(), 'a')), { scope: 'worker' }],
  userB: [async ({}, use) => use(await createUser(new AuthClient(), 'b')), { scope: 'worker' }],
});

// Mỗi TC tự đăng nhập và không dùng lại token của TC khác, nên chạy song song được.
test.describe.configure({ mode: 'parallel' });

/** Email sai và mật khẩu sai trả cùng một lỗi, để không lộ email nào đã đăng ký. */
const LOGIN_REJECTED = {
  msg: 'Invalid email or password.',
  fields: { email: ['Invalid email or password.'], password: ['Invalid email or password.'] },
};

test.describe('POST /api/register', () => {
  test('[BK_AUTH_TC_059] Đăng ký thành công với body JSON đủ trường, không cần token', { tag: ['@API', '@Smoke', '@CriticalPath'] }, async ({ auth }) => {
    const result = await auth.register({
      name: newName('reg'),
      email: newEmail('reg'),
      password: TEST_PASSWORD,
      phone: '0912345678',
      address: '12 Tràng Tiền',
    });
    expect(result.status).toBe(201);
    expect(result.body.msg).toContain('Register successfully');
    expect(result.setCookies).toEqual([]);
  });

  for (const encoding of ['json', 'form', 'multipart'] as const) {
    test(`[BK_AUTH_TC_060] Đăng ký nhận content-type ${encoding}`, { tag: ['@API', '@Regression', '@NeedsVerify'] }, async ({ auth }) => {
      const data = { name: newName('ct'), email: newEmail(`ct_${encoding}`), password: TEST_PASSWORD };
      const result = await auth.register(data, { encoding });
      expect(result.status, JSON.stringify(result.body)).toBe(201);
      expect(result.body.msg).toContain('Register successfully');
    });
  }

  test('[BK_AUTH_TC_061] Thiếu hoặc sai kiểu name bị từ chối', { tag: ['@API', '@Regression', '@NeedsVerify'] }, async ({ auth }) => {
    const email = newEmail('noname');
    expectFieldError(await auth.register({ email, password: TEST_PASSWORD }), 'name');
    expectFieldError(await auth.register({ name: 123, email, password: TEST_PASSWORD }), 'name');
    // Email vẫn đăng ký được: hai lần trên không tạo tài khoản.
    expect((await auth.register({ name: newName('noname'), email, password: TEST_PASSWORD })).status).toBe(201);
  });

  // F-19: thiếu `email` thì server dùng giá trị mặc định user@example.com thay vì báo thiếu field.
  // DEMO-AMB-2509 chốt AMB-BK-AUTH-03 là lỗi cần báo → @KnownBug, kỳ vọng của TC gốc giữ nguyên.
  test('[BK_AUTH_TC_062] Thiếu email bị từ chối với lỗi thiếu field', { tag: ['@API', '@Regression', '@KnownBug'] }, async ({ auth }) => {
    const name = newName('noemail');
    const result = await auth.register({ name, password: TEST_PASSWORD });

    knownBug('F-19 (DEMO-AMB-2509, AMB-BK-AUTH-03)', result.body.msg === 'Email already exists.');

    expect(result.status).toBe(422);
    expect(result.body.fields.email).toEqual([expect.stringContaining("Expected property 'email'")]);
    expect(await auth.findUsers(name)).toEqual([]);
  });

  test('[BK_AUTH_TC_063] Thiếu password bị từ chối', { tag: ['@API', '@Regression'] }, async ({ auth }) => {
    const email = newEmail('nopass');
    const result = await auth.register({ name: newName('nopass'), email });
    expectFieldError(result, 'password', "Expected property 'password' to be string but found: undefined");
    expect(await auth.findUsers(email)).toEqual([]);
  });

  test('[BK_AUTH_TC_064] email sai định dạng bị từ chối', { tag: ['@API', '@Regression', '@Security', '@NeedsVerify'] }, async ({ auth }) => {
    const name = newName('bademail');
    for (const email of ['khong-phai-email', 'auto_auth@', '@auto.test', 'auto@auth@auto.test', 'auto auth@auto.test', "' OR 1=1--"]) {
      await test.step(email, async () => {
        const result = await auth.register({ name, email, password: TEST_PASSWORD });
        expectFieldError(result, 'email', "Property 'email' should be email");
      });
    }
    expect(await auth.findUsers(name)).toEqual([]);
  });

  test('[BK_AUTH_TC_065] Đăng ký trùng email bị từ chối', { tag: ['@API', '@Regression'] }, async ({ auth, userA }) => {
    const result = await auth.register({ name: newName('dup'), email: userA.email, password: 'Khac@12345' });
    expect(result.status).toBe(422);
    expect(result.body).toEqual({ msg: 'Email already exists.', fields: { email: ['Email already exists.'] } });
    await loginAs(auth, userA);
  });

  test('[BK_AUTH_TC_066] Kiểm trùng email không phân biệt hoa thường', { tag: ['@API', '@Regression', '@NeedsVerify'] }, async ({ auth, userA }) => {
    for (const email of [userA.email.toUpperCase(), mixedCase(userA.email)]) {
      await test.step(email, async () => {
        const result = await auth.register({ name: newName('dupcase'), email, password: TEST_PASSWORD });
        expect(result.status).toBe(422);
        expect(result.body.msg).toBe('Email already exists.');
      });
    }
    expect(await auth.findUsers(userA.email)).toHaveLength(1);
  });

  test('[BK_AUTH_TC_067] Trường đặc quyền gửi kèm khi đăng ký không có tác dụng', { tag: ['@API', '@Security', '@NeedsVerify'] }, async ({ auth }) => {
    const user = { name: newName('mass'), email: newEmail('mass'), password: TEST_PASSWORD };
    const customId = `custom-id-${Date.now()}`;
    const result = await auth.register({ ...user, role: 'admin', isAdmin: true, isActive: false, id: customId, config: { theme: 'hacked' } });
    expect([201, 422]).toContain(result.status);
    test.info().annotations.push({ type: 'observed', description: `status ${result.status}` });

    if (result.status === 422) {
      expect(await auth.findUsers(user.email)).toEqual([]);
      return;
    }
    const { accessToken } = await loginAs(auth, user);
    const me = await auth.me({ token: accessToken });
    expect(Object.keys(me.body).sort()).toEqual(ME_KEYS);
    expect(me.body.id).not.toBe(customId);
  });

  for (const [label, name] of [
    ['xss', '<script>alert(1)</script>'],
    ['sqli', "Robert'); DROP TABLE users;--"],
    ['nosql', '{"$gt":""}'],
    ['long', 'A'.repeat(10_000)],
  ] as const) {
    test(`[BK_AUTH_TC_068] Chuỗi tấn công ở name không gây lỗi máy chủ (${label})`, { tag: ['@API', '@Security', '@Boundary', '@NeedsVerify'] }, async ({ auth }) => {
      const user = { name, email: newEmail(label), password: TEST_PASSWORD };
      const result = await auth.register(user);
      expect([201, 422]).toContain(result.status);
      if (result.status === 422) {
        expect(result.body.fields.name).toEqual(expect.arrayContaining([expect.any(String)]));
        expect(JSON.stringify(result.body)).not.toMatch(/prisma|stack|node_modules| at \//i);
        return;
      }
      const { accessToken } = await loginAs(auth, user);
      expect((await auth.me({ token: accessToken })).body.name).toBe(name);
    });
  }
});

test.describe('POST /api/login', () => {
  test('[BK_AUTH_TC_069] Đăng nhập thành công trả đủ msg, accessToken, exp', { tag: ['@API', '@Smoke', '@CriticalPath'] }, async ({ auth, userA }) => {
    const { status, body } = await auth.login({ email: userA.email, password: userA.password });
    expect(status).toBe(200);
    expect(body.msg).toContain('Login successfully');
    expect(body.accessToken).toMatch(JWT);
    expect(body.exp).toEqual(expect.stringMatching(/./));
  });

  for (const encoding of ['json', 'multipart', 'form'] as const) {
    test(`[BK_AUTH_TC_070] Đăng nhập nhận content-type ${encoding}`, { tag: ['@API', '@Regression', '@NeedsVerify'] }, async ({ auth, userA }) => {
      const result = await auth.login({ email: userA.email, password: userA.password }, { encoding });
      expect(result.status, JSON.stringify(result.body)).toBe(200);
      expect(result.body.msg).toContain('Login successfully');
      expect(result.accessToken).toMatch(JWT);
    });
  }

  test('[BK_AUTH_TC_071] Access token dùng được và trỏ đúng tài khoản', { tag: ['@API', '@Smoke', '@Security'] }, async ({ auth, userA, userB }) => {
    for (const user of [userA, userB]) {
      const { accessToken } = await loginAs(auth, user);
      const me = await auth.me({ token: accessToken });
      expect(me.status).toBe(200);
      expect(me.body.email).toBe(user.email);
    }
  });

  test('[BK_AUTH_TC_072] Email đăng nhập không phân biệt hoa thường', { tag: ['@API', '@Regression', '@NeedsVerify'] }, async ({ auth, userA }) => {
    for (const email of [userA.email.toUpperCase(), mixedCase(userA.email)]) {
      await test.step(email, async () => {
        const { accessToken } = await loginAs(auth, { email, password: userA.password });
        expect((await auth.me({ token: accessToken })).body.email).toBe(userA.email);
      });
    }
  });

  test('[BK_AUTH_TC_073] Sai mật khẩu bị từ chối, không mở phiên', { tag: ['@API', '@Regression', '@NeedsVerify'] }, async ({ auth, userA }) => {
    specChanged('400 `Invalid password.`', '401 `Invalid email or password.`');
    for (const password of ['Sai@12345', 'auto@12345', 'Auto@12345 ']) {
      await test.step(JSON.stringify(password), async () => {
        const result = await auth.login({ email: userA.email, password });
        expect(result.status).toBe(401);
        expect(result.body).toEqual(LOGIN_REJECTED);
        expect(result.setCookies).toEqual([]);
      });
    }
  });

  test('[BK_AUTH_TC_074] Email chưa đăng ký hoặc tài khoản đã xoá bị từ chối', { tag: ['@API', '@Regression'] }, async ({ auth }) => {
    specChanged('404 `User not found.`', '401 `Invalid email or password.`');
    const deletedUser = await createUser(auth, 'c');
    const { accessToken } = await loginAs(auth, deletedUser);
    expect((await auth.deleteUser(deletedUser.id, { token: accessToken })).status).toBe(200);

    for (const email of [newEmail('none'), deletedUser.email]) {
      await test.step(email, async () => {
        const result = await auth.login({ email, password: TEST_PASSWORD });
        expect(result.status).toBe(401);
        expect(result.body).toEqual(LOGIN_REJECTED);
        expect(result.setCookies).toEqual([]);
      });
    }
  });

  // F-19: thiếu `email` thì server đăng nhập bằng user@example.com thay vì báo thiếu field.
  // DEMO-AMB-2509 chốt AMB-BK-AUTH-03 là lỗi cần báo → @KnownBug, kỳ vọng của TC gốc giữ nguyên.
  // Chỉ gửi đúng 1 request mỗi lượt: khi còn lỗi, đó là một lần đăng nhập sai vào tài khoản không do QA sở hữu.
  test('[BK_AUTH_TC_075] Thiếu email khi đăng nhập bị từ chối với lỗi thiếu field', { tag: ['@API', '@Regression', '@KnownBug'] }, async ({ auth }) => {
    const result = await auth.login({ password: TEST_PASSWORD });

    knownBug('F-19 (DEMO-AMB-2509, AMB-BK-AUTH-03)', [400, 401].includes(result.status));

    expect(result.status).toBe(422);
    expect(result.body.fields.email).toEqual([expect.stringContaining("Expected property 'email'")]);
  });

  test('[BK_AUTH_TC_076] Thiếu password khi đăng nhập bị từ chối', { tag: ['@API', '@Regression'] }, async ({ auth, userA }) => {
    const result = await auth.login({ email: userA.email });
    expectFieldError(result, 'password', "Expected property 'password' to be string but found: undefined");
    expect(result.setCookies).toEqual([]);
  });

  test('[BK_AUTH_TC_077] email sai định dạng khi đăng nhập bị từ chối', { tag: ['@API', '@Regression', '@NeedsVerify'] }, async ({ auth }) => {
    for (const email of ['khong-phai-email', 'auto_auth@', '@auto.test', 'auto@auth@auto.test']) {
      await test.step(email, async () => {
        expectFieldError(await auth.login({ email, password: TEST_PASSWORD }), 'email', "Property 'email' should be email");
      });
    }
  });

  test('[BK_AUTH_TC_078] Cookie refetchToken có đủ cờ bảo mật', { tag: ['@API', '@Security', '@Regression'] }, async ({ auth, userA }) => {
    const cookies = cookieOf(await loginAs(auth, userA), 'refetchToken');
    expect(cookies).toHaveLength(1);
    expect(cookies[0]?.attributes).toMatchObject({ httponly: '', secure: '', samesite: 'Strict', path: '/' });
    expect(cookies[0]?.attributes).toHaveProperty('max-age');
  });

  test('[BK_AUTH_TC_079] Cookie accessToken trùng giá trị với accessToken trong body', { tag: ['@API', '@Regression'] }, async ({ auth, userA }) => {
    const result = await loginAs(auth, userA);
    expect(cookieOf(result, 'accessToken').map((cookie) => cookie.value)).toEqual([result.accessToken]);
  });

  test('[BK_AUTH_TC_080] Cookie accessToken có cờ HttpOnly, Secure, SameSite', { tag: ['@API', '@Security', '@KnownBug'] }, async ({ auth, userA }) => {
    const attributes = cookieOf(await loginAs(auth, userA), 'accessToken')[0]?.attributes;
    knownBug('F-03 (AMB-BK-AUTH-04)', attributes !== undefined && !('httponly' in attributes));

    expect(attributes).toMatchObject({ httponly: '', secure: '', samesite: expect.stringMatching(/^(Strict|Lax)$/i) });
  });

  test('[BK_AUTH_TC_081] Chuỗi tấn công ở password không vượt được đăng nhập', { tag: ['@API', '@Security', '@NeedsVerify'] }, async ({ auth, userA }) => {
    specChanged('400 `Invalid password.` hoặc 422', '401 `Invalid email or password.` hoặc 422');
    for (const password of ["' OR '1'='1", "' OR 1=1--", { $ne: null }, 'A'.repeat(10_000)]) {
      await test.step(JSON.stringify(password).slice(0, 30), async () => {
        const result = await auth.login({ email: userA.email, password });
        expect([
          [401, LOGIN_REJECTED.msg],
          [422, 'Invalid data.'],
        ]).toContainEqual([result.status, result.body.msg]);
        expect(result.accessToken).toBe('');
        expect(JSON.stringify(result.body)).not.toMatch(/prisma|stack|node_modules/i);
      });
    }
  });

  test('[BK_AUTH_TC_106] Tài khoản vừa đăng ký đăng nhập được ngay', { tag: ['@API', '@Smoke', '@CriticalPath'] }, async ({ auth }) => {
    const user = { name: newName('new'), email: newEmail('new'), password: TEST_PASSWORD };
    const registered = await auth.register(user);
    expect(registered.status).toBe(201);
    expect(registered.body.msg).toContain('Register successfully');
    await loginAs(auth, user);
  });

  test('[BK_AUTH_TC_107] Đăng nhập không phụ thuộc header Authorization', { tag: ['@API', '@Regression', '@NeedsVerify'] }, async ({ auth, userA }) => {
    for (const authorization of [undefined, JUNK_BEARER]) {
      const result = await auth.login({ email: userA.email, password: userA.password }, { authorization });
      expect(result.status, `Authorization: ${authorization}`).toBe(200);
      expect(result.accessToken).not.toBe('');
    }
  });
});

test.describe('POST /api/refetch-token', () => {
  test('[BK_AUTH_TC_082] Làm mới token trả đủ msg, accessToken, exp', { tag: ['@API', '@Smoke', '@CriticalPath'] }, async ({ auth, userA }) => {
    const { refreshToken } = await loginAs(auth, userA);
    const { status, body } = await auth.refresh(refreshToken);
    expect(status).toBe(200);
    expect(body.msg).toContain('Refetch token successfully');
    expect(body.accessToken).toMatch(JWT);
    expect(body.exp).toEqual(expect.stringMatching(/./));
  });

  test('[BK_AUTH_TC_083] Access token mới dùng được, đúng tài khoản', { tag: ['@API', '@Regression'] }, async ({ auth, userA }) => {
    const { refreshToken } = await loginAs(auth, userA);
    const refreshed = await auth.refresh(refreshToken);
    expect(refreshed.status).toBe(200);
    const me = await auth.me({ token: refreshed.body.accessToken });
    expect(me.status).toBe(200);
    expect(me.body.email).toBe(userA.email);
  });

  test('[BK_AUTH_TC_084] Thiếu cookie refetchToken bị từ chối, kể cả khi có Bearer hợp lệ', { tag: ['@API', '@Regression'] }, async ({ auth, userA }) => {
    const { accessToken } = await loginAs(auth, userA);
    for (const token of [undefined, accessToken]) {
      expectFieldError(await auth.refresh(undefined, { token }), 'refetchToken', "Property 'refetchToken' is missing");
    }
  });

  test('[BK_AUTH_TC_085] Cookie refetchToken không hợp lệ bị từ chối', { tag: ['@API', '@Regression', '@Security', '@NeedsVerify'] }, async ({ auth, userA }) => {
    const { accessToken, refreshToken } = await loginAs(auth, userA);
    for (const [label, value] of [
      ['chuỗi rác', 'abc'],
      ['access token đặt nhầm', accessToken],
      ['refresh token bị sửa', `${refreshToken}x`],
      ['chuỗi rỗng', ''],
    ] as const) {
      await test.step(label, async () => {
        const result = await auth.refresh(value);
        expect(result.status).toBe(404);
        expect(result.body).toEqual({ msg: 'Invalid token.' });
      });
    }
  });

  test('[BK_AUTH_TC_108] Làm mới token không phụ thuộc header Authorization', { tag: ['@API', '@Regression', '@NeedsVerify'] }, async ({ auth, userA }) => {
    const { refreshToken } = await loginAs(auth, userA);
    for (const authorization of [undefined, JUNK_BEARER]) {
      const result = await auth.refresh(refreshToken, { authorization });
      expect(result.status, `Authorization: ${authorization}`).toBe(200);
      expect(result.body.accessToken).toMatch(JWT);
    }
  });
});

test.describe('DELETE /api/logout', () => {
  test('[BK_AUTH_TC_086] Đăng xuất thành công bằng Bearer hợp lệ', { tag: ['@API', '@Smoke', '@CriticalPath'] }, async ({ auth, userA }) => {
    const { accessToken } = await loginAs(auth, userA);
    const result = await auth.logout({ token: accessToken });
    expect(result.status).toBe(200);
    expect(result.body.msg).toContain('Logout successfully');
    expect(result.setCookies).toEqual([]);
  });

  test('[BK_AUTH_TC_087] Đăng xuất kèm cookie thì yêu cầu xoá cookie refetchToken', { tag: ['@API', '@Regression', '@Security'] }, async ({ auth, userA }) => {
    const { accessToken, refreshToken } = await loginAs(auth, userA);
    const result = await auth.logout({ token: accessToken, cookies: { refetchToken: refreshToken } });
    expect(result.status).toBe(200);
    const [cookie] = cookieOf(result, 'refetchToken');
    expect(cookie?.value).toBe('');
    expect(cookie?.attributes['max-age']).toBe('0');
  });

  test('[BK_AUTH_TC_088] Đăng xuất không có token bị từ chối', { tag: ['@API', '@Regression', '@Security'] }, async ({ auth }) => {
    specChanged('401, body `{}`', '401, body có `msg`');
    const result = await auth.logout();
    expect(result.status).toBe(401);
    expect(result.body).toEqual({ msg: INVALID_AUTH_HEADER });
  });

  test('[BK_AUTH_TC_089] Đăng xuất với token không hợp lệ bị từ chối', { tag: ['@API', '@Regression', '@Security', '@NeedsVerify'] }, async ({ auth, userA }) => {
    specChanged('401, body `{}`', '401, body có `msg`');
    const { accessToken } = await loginAs(auth, userA);
    for (const [label, authorization] of [
      ['chuỗi rác', JUNK_BEARER],
      ['chữ ký bị sửa', `Bearer ${tamperJwt(accessToken, 2)}`],
      ['thiếu tiền tố Bearer', accessToken],
      ['sai scheme', 'Basic YWJjOmRlZg=='],
    ] as const) {
      await test.step(label, async () => {
        const result = await auth.logout({ authorization });
        expect(result.status).toBe(401);
        expect(result.body).toEqual({ msg: expect.any(String) });
      });
    }
  });

  test('[BK_AUTH_TC_090] Sau đăng xuất, refetchToken của phiên đó không làm mới được token', { tag: ['@API', '@Security', '@KnownBug'] }, async ({ auth, userA }) => {
    const { accessToken, refreshToken } = await loginAs(auth, userA);
    expect((await auth.refresh(refreshToken)).status, 'cookie còn sống trước khi đăng xuất').toBe(200);
    expect((await auth.logout({ token: accessToken, cookies: { refetchToken: refreshToken } })).status).toBe(200);

    const result = await auth.refresh(refreshToken);
    knownBug('F-17 (AMB-BK-AUTH-02)', result.status === 200);

    expect(result.status).toBe(404);
    expect(result.body).toEqual({ msg: 'Invalid token.' });
  });
});

test.describe('GET /api/me', () => {
  test('[BK_AUTH_TC_091] Lấy thông tin người dùng hiện tại', { tag: ['@API', '@Smoke', '@CriticalPath'] }, async ({ auth, userA }) => {
    const { accessToken } = await loginAs(auth, userA);
    const { status, body } = await auth.me({ token: accessToken });
    expect(status).toBe(200);
    for (const key of ['id', 'name', 'email', 'avatarUrl', 'phone', 'address']) {
      expect(typeof body[key], key).toBe('string');
    }
    expect(body).toHaveProperty('config');
    expect(body.id).not.toBe('');
  });

  test('[BK_AUTH_TC_092] Thông tin người dùng không lộ mật khẩu hay khoá ngoài danh sách', { tag: ['@API', '@Security', '@Regression'] }, async ({ auth, userA }) => {
    const { accessToken } = await loginAs(auth, userA);
    const { status, body } = await auth.me({ token: accessToken });
    expect(status).toBe(200);
    expect(Object.keys(body).sort()).toEqual(ME_KEYS);
    const text = JSON.stringify(body);
    expect(text).not.toMatch(/"(password|hash|salt|refetchToken)"/i);
    expect(text).not.toContain(TEST_PASSWORD);
    expect(text).not.toContain('"$2');
  });

  for (const [label, name, extra] of [
    ['full', 'Auto Auth API Full', { phone: '0912345678', address: '12 Tràng Tiền' }],
    ['min', 'Auto Auth API Min', {}],
    ['vn', 'Nguyễn Thị Ánh 😀', { address: 'Số 5, ngõ 12 — Hà Nội' }],
  ] as const) {
    test(`[BK_AUTH_TC_093] Thông tin trả về khớp dữ liệu đã đăng ký (${label})`, { tag: ['@API', '@Regression', '@Localization', '@NeedsVerify'] }, async ({ auth }) => {
      const user = { name, email: newEmail(label), password: TEST_PASSWORD, ...extra };
      expect((await auth.register(user)).status).toBe(201);
      const { accessToken } = await loginAs(auth, user);
      const { password: _password, ...profile } = user;
      expect((await auth.me({ token: accessToken })).body).toEqual({
        phone: '',
        address: '',
        avatarUrl: '',
        config: {},
        id: expect.any(String),
        ...profile,
      });
    });
  }

  test('[BK_AUTH_TC_094] Lấy thông tin khi không có token bị từ chối', { tag: ['@API', '@Regression', '@Security'] }, async ({ auth }) => {
    const result = await auth.me();
    expect(result.status).toBe(401);
    expect(result.body).toEqual({ msg: INVALID_AUTH_HEADER });
  });

  test('[BK_AUTH_TC_095] Lấy thông tin với token không hợp lệ bị từ chối', { tag: ['@API', '@Security', '@NeedsVerify'] }, async ({ auth, userA }) => {
    specChanged('401 `Unauthorized`', '401, spec không cố định câu chữ của `msg`');
    const { accessToken } = await loginAs(auth, userA);
    for (const [label, token] of [
      ['chuỗi rác', 'abc.def.ghi'],
      ['chữ ký bị sửa', tamperJwt(accessToken, 2)],
      ['payload bị sửa', tamperJwt(accessToken, 1)],
      ['alg none', 'eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJzdWIiOiJ4In0.'],
    ] as const) {
      await test.step(label, async () => {
        const result = await auth.me({ token });
        expect(result.status).toBe(401);
        expect(result.body).toEqual({ msg: expect.any(String) });
      });
    }
  });

  test('[BK_AUTH_TC_096] Token chỉ được nhận qua header, không qua cookie', { tag: ['@API', '@Security', '@Regression'] }, async ({ auth, userA }) => {
    const { accessToken } = await loginAs(auth, userA);
    const result = await auth.me({ cookies: { accessToken } });
    expect(result.status).toBe(401);
    expect(result.body.msg).toBe(INVALID_AUTH_HEADER);
  });

  test('[BK_AUTH_TC_097] Token của tài khoản đã bị xoá không còn dùng được', { tag: ['@API', '@Security', '@Regression'] }, async ({ auth }) => {
    specChanged('401 `User no longer exists`', '401, spec không cố định câu chữ của `msg`');
    const userD = await createUser(auth, 'd');
    const { accessToken } = await loginAs(auth, userD);
    const me = await auth.me({ token: accessToken });
    expect(me.body.email).toBe(userD.email);
    expect((await auth.deleteUser(me.body.id, { token: accessToken })).status).toBe(200);

    const result = await auth.me({ token: accessToken });
    expect(result.status).toBe(401);
    expect(result.body).toEqual({ msg: expect.any(String) });
  });
});

test.describe('PATCH /api/profile', () => {
  const F16 = 'F-16 (AMB-BK-AUTH-01)';
  /** F-16: mọi body thiếu khoá đều bị 422 kèm lỗi ở khoá lạ `fields.fields`. */
  const hasF16 = (result: ApiResult) => result.status === 422 && result.body.fields?.fields !== undefined;

  test('[BK_AUTH_TC_098] Cập nhật tên hiển thị qua hồ sơ', { tag: ['@API', '@Regression', '@KnownBug'] }, async ({ auth }) => {
    const { accessToken } = await loginAs(auth, await createUser(auth, 'rename'));
    const result = await auth.updateProfile({ name: newName('renamed') }, { token: accessToken });
    knownBug(F16, hasF16(result));

    expect(result.status).toBe(200);
    expect(typeof result.body.msg).toBe('string');
  });

  test('[BK_AUTH_TC_099] Thông tin người dùng phản ánh tên vừa cập nhật', { tag: ['@API', '@Regression', '@KnownBug'] }, async ({ auth }) => {
    const { accessToken } = await loginAs(auth, await createUser(auth, 'rename'));
    const name = newName('renamed');
    knownBug(F16, hasF16(await auth.updateProfile({ name }, { token: accessToken })));

    expect((await auth.me({ token: accessToken })).body.name).toBe(name);
  });

  test('[BK_AUTH_TC_100] Cập nhật hồ sơ khi không có token bị từ chối', { tag: ['@API', '@Security', '@Regression'] }, async ({ auth }) => {
    const result = await auth.updateProfile({ name: 'Hacker' });
    expect(result.status).toBe(401);
    expect(result.body.msg).toBe(INVALID_AUTH_HEADER);
  });

  test('[BK_AUTH_TC_101] Cập nhật hồ sơ với email sai định dạng bị từ chối', { tag: ['@API', '@Regression', '@NeedsVerify'] }, async ({ auth, userA }) => {
    const { accessToken } = await loginAs(auth, userA);
    for (const email of ['khong-phai-email', 'auto_auth@']) {
      expectFieldError(await auth.updateProfile({ email }, { token: accessToken }), 'email', "Property 'email' should be email");
    }
    expect((await auth.me({ token: accessToken })).body.email).toBe(userA.email);
  });

  test('[BK_AUTH_TC_102] Đổi mật khẩu qua hồ sơ', { tag: ['@API', '@Security', '@KnownBug'] }, async ({ auth }) => {
    const { accessToken } = await loginAs(auth, await createUser(auth, 'e'));
    const result = await auth.changePassword(accessToken, TEST_PASSWORD, NEW_TEST_PASSWORD);
    knownBug(F16, hasF16(result));

    expect(result.status).toBe(200);
    expect(typeof result.body.msg).toBe('string');
  });

  test('[BK_AUTH_TC_103] Đăng nhập được bằng mật khẩu mới sau khi đổi', { tag: ['@API', '@Security', '@KnownBug'] }, async ({ auth }) => {
    const userE = await createUser(auth, 'e');
    const { accessToken } = await loginAs(auth, userE);
    knownBug(F16, hasF16(await auth.changePassword(accessToken, TEST_PASSWORD, NEW_TEST_PASSWORD)));

    const result = await auth.login({ email: userE.email, password: NEW_TEST_PASSWORD });
    expect(result.status).toBe(200);
    expect(result.accessToken).toMatch(JWT);
  });

  test('[BK_AUTH_TC_104] Mật khẩu cũ bị từ chối sau khi đổi', { tag: ['@API', '@Security', '@KnownBug'] }, async ({ auth }) => {
    const userE = await createUser(auth, 'e');
    const { accessToken } = await loginAs(auth, userE);
    knownBug(F16, hasF16(await auth.changePassword(accessToken, TEST_PASSWORD, NEW_TEST_PASSWORD)));

    const result = await auth.login({ email: userE.email, password: TEST_PASSWORD });
    specChanged('400 `Invalid password.`', '401 `Invalid email or password.`');
    expect(result.status).toBe(401);
    expect(result.body).toEqual(LOGIN_REJECTED);
  });
});

test('[BK_AUTH_TC_105] Body lỗi có msg và fields, khoá của fields là tên field vi phạm', { tag: ['@API', '@Regression'] }, async ({ auth, userA }) => {
  const { accessToken } = await loginAs(auth, userA);
  const email = newEmail('envelope');
  const variants: [string, Promise<ApiResult>][] = [
    ['name', auth.register({ email, password: TEST_PASSWORD })],
    ['password', auth.register({ name: newName('envelope'), email })],
    ['password', auth.login({ email: userA.email })],
    ['email', auth.login({ email: 'khong-phai-email', password: TEST_PASSWORD })],
    ['refetchToken', auth.refresh()],
    ['email', auth.updateProfile({ email: 'khong-phai-email' }, { token: accessToken })],
  ];
  for (const [field, pending] of variants) {
    const result = await pending;
    expectFieldError(result, field);
    expect(Object.keys(result.body.fields)).toEqual([field]);
  }
});

// Không có TC gốc trong module AUTH cho nhóm này, nên dùng mã riêng BK02_OWN_xx thay vì tự đặt BK_AUTH_TC mới.
// Căn cứ: spec hiện tại của PATCH / DELETE /api/user/{id} — chỉ chủ tài khoản được sửa, xoá; người khác nhận 403.
// Account A và B luôn do test tự tạo: nếu phân quyền hỏng, test sẽ sửa hoặc xoá thật tài khoản của B.
test.describe('Quyền sở hữu dữ liệu giữa Account A và Account B', { tag: ['@API', '@Security', '@Ownership'] }, () => {
  async function createPair(auth: AuthClient) {
    const [a, b] = await Promise.all([createUser(auth, 'own_a'), createUser(auth, 'own_b')]);
    const [sessionA, sessionB] = await Promise.all([loginAs(auth, a), loginAs(auth, b)]);
    const profileB = (await auth.me({ token: sessionB.accessToken })).body;
    return { a, b, sessionA, sessionB, profileB };
  }

  test('[BK02_OWN_01] A không sửa được tài khoản của B', async ({ auth }) => {
    const { b, sessionA, sessionB, profileB } = await createPair(auth);
    for (const data of [{ name: newName('hacked') }, { email: newEmail('hacked') }, { password: NEW_TEST_PASSWORD }]) {
      await test.step(Object.keys(data).join(), async () => {
        expect((await auth.updateUser(b.id, data, { token: sessionA.accessToken })).status).toBe(403);
      });
    }
    expect((await auth.me({ token: sessionB.accessToken })).body).toEqual(profileB);
    await loginAs(auth, b);
  });

  test('[BK02_OWN_02] A không xoá được tài khoản của B', async ({ auth }) => {
    const { b, sessionA, sessionB, profileB } = await createPair(auth);
    expect((await auth.deleteUser(b.id, { token: sessionA.accessToken })).status).toBe(403);
    expect((await auth.me({ token: sessionB.accessToken })).body).toEqual(profileB);
    await loginAs(auth, b);
  });

  test('[BK02_OWN_03] Cập nhật hồ sơ của A kèm id của B không tác động tới B', async ({ auth }) => {
    const { a, b, sessionA, sessionB, profileB } = await createPair(auth);
    const result = await auth.updateProfile({ id: b.id, name: newName('hacked') }, { token: sessionA.accessToken });
    expect([200, 422]).toContain(result.status);
    expect((await auth.me({ token: sessionB.accessToken })).body).toEqual(profileB);
    expect((await auth.me({ token: sessionA.accessToken })).body.id).toBe(a.id);
  });

  test('[BK02_OWN_04] A không chiếm được email của B qua hồ sơ', async ({ auth }) => {
    const { a, b, sessionA, sessionB, profileB } = await createPair(auth);
    const result = await auth.updateProfile({ email: b.email }, { token: sessionA.accessToken });
    expect(result.status).toBe(422);
    expect(result.body.fields.email).toEqual(expect.arrayContaining([expect.any(String)]));
    expect((await auth.me({ token: sessionA.accessToken })).body.email).toBe(a.email);
    expect((await auth.me({ token: sessionB.accessToken })).body).toEqual(profileB);
  });

  test('[BK02_OWN_05] A đăng xuất không làm mất phiên của B', async ({ auth }) => {
    const { sessionA, sessionB } = await createPair(auth);
    expect((await auth.logout({ token: sessionA.accessToken })).status).toBe(200);
    expect((await auth.me({ token: sessionB.accessToken })).status).toBe(200);
    expect((await auth.refresh(sessionB.refreshToken)).status).toBe(200);
  });

  test('[BK02_OWN_06] Refresh token của A không cấp token cho B dù kèm Bearer của B', async ({ auth }) => {
    const { a, sessionA, sessionB } = await createPair(auth);
    const refreshed = await auth.refresh(sessionA.refreshToken, { token: sessionB.accessToken });
    expect(refreshed.status).toBe(200);
    expect((await auth.me({ token: refreshed.body.accessToken })).body.email).toBe(a.email);
  });

  test('[BK02_OWN_07] Giỏ hàng của A và B tách biệt', async ({ auth }) => {
    const { sessionA, sessionB } = await createPair(auth);
    const books = await auth.send('GET', '/api/book?limit=50&page=1');
    const book = books.body.list.find((item: { status: string }) => item.status === 'AVAILABLE');
    test.skip(!book, 'Không có sách AVAILABLE để thêm vào giỏ');

    const cartOf = async (token: string): Promise<string[]> => {
      const cart = await auth.send('GET', '/api/cart', undefined, { token });
      expect(cart.status).toBe(200);
      return cart.body.items.map((item: { bookId: string }) => item.bookId);
    };

    const added = await auth.send('POST', '/api/cart/items', { bookId: book.id, quantity: 1 }, { token: sessionA.accessToken });
    expect(added.status).toBe(201);
    expect(await cartOf(sessionB.accessToken)).toEqual([]);
    expect((await auth.send('DELETE', '/api/cart', undefined, { token: sessionB.accessToken })).status).toBe(200);
    expect(await cartOf(sessionA.accessToken)).toEqual([book.id]);
  });
});
