import registerProfiles from '../../../../test-data/auth/register-profiles.json';
import { MeSchema, MessageSchema, TokenSchema } from '../../../api/models/auth.model';
import type { ApiResult } from '../../../api/models/http.model';
import { expect, test } from '../../../fixtures/base.fixture';
import { deleteTestUser } from '../../../setup/cleanup';
import { cookiesOf, expectFieldError, expectResponse } from '../../../utils/apiAssert';
import { deviation, knownBug } from '../../../utils/knownBug';
import { act, arrange, assert } from '../../../utils/step';
import { tc } from '../../../utils/tcCatalog';

const INVALID_HEADER = 'Missing or invalid Authorization header';
const JUNK_BEARER = 'Bearer abc.def.ghi';

/** Sửa một đoạn của JWT. Đổi ký tự đầu vì ký tự cuối của base64url có thể giải mã ra cùng giá trị. */
function tamperJwt(token: string, segment: 1 | 2): string {
  const parts = token.split('.');
  const part = parts[segment]!;
  parts[segment] = (part[0] === 'A' ? 'B' : 'A') + part.slice(1);
  return parts.join('.');
}

test.describe('API - Làm mới token', () => {
  test(...tc('BK_AUTH_TC_082', 'Làm mới token trả đủ msg, accessToken, exp'), async ({ auth, data }) => {
    const session = await arrange('Tạo tài khoản và đăng nhập', async () => data.login(await data.createUser('a')));
    const result = await act('Làm mới token', () => auth.refresh(session.refreshToken));
    await assert('200, đúng schema token', () => {
      expectResponse(result, 200, TokenSchema);
      expect(result.body.msg).toContain('Refetch token successfully');
    });
  });

  test(...tc('BK_AUTH_TC_083', 'Access token mới dùng được, đúng tài khoản'), async ({ auth, data }) => {
    const user = await arrange('Tạo tài khoản', () => data.createUser('a'));
    const session = await arrange('Đăng nhập', () => data.login(user));
    const refreshed = await act('Làm mới token', () => auth.refresh(session.refreshToken));
    await assert('Token mới đọc được hồ sơ của đúng tài khoản', async () => {
      expectResponse(refreshed, 200, TokenSchema);
      const me = await auth.me({ token: refreshed.body.accessToken });
      expectResponse(me, 200, MeSchema);
      expect(me.body.email).toBe(user.email);
    });
  });

  for (const withBearer of [false, true]) {
    test(...tc('BK_AUTH_TC_084', `Thiếu cookie refetchToken bị từ chối, ${withBearer ? 'có' : 'không có'} Bearer hợp lệ`), async ({ auth, data }) => {
      const token = await arrange('Chuẩn bị header', async () => (withBearer ? (await data.login(await data.createUser('a'))).accessToken : undefined));
      const result = await act('Làm mới token không gửi cookie', () => auth.refresh(undefined, { token }));
      await assert('422 báo thiếu refetchToken', () => expectFieldError(result, 'refetchToken', "Property 'refetchToken' is missing"));
    });
  }

  test(...tc('BK_AUTH_TC_085', 'Cookie refetchToken không hợp lệ bị từ chối'), async ({ auth, data }) => {
    const { accessToken, refreshToken } = await arrange('Tạo tài khoản và đăng nhập', async () => data.login(await data.createUser('a')));
    for (const [label, value] of [
      ['chuỗi rác', 'abc'],
      ['access token đặt nhầm', accessToken],
      ['refresh token bị sửa', `${refreshToken}x`],
      ['chuỗi rỗng', ''],
    ] as const) {
      const result = await act(`Làm mới với ${label}`, () => auth.refresh(value));
      await assert('404 Invalid token.', () => {
        expectResponse(result, 404, MessageSchema);
        expect(result.body.msg).toBe('Invalid token.');
      });
    }
  });

  for (const [label, authorization] of [['không gửi', undefined], ['token rác', JUNK_BEARER]] as const) {
    test(...tc('BK_AUTH_TC_108', `Làm mới token không phụ thuộc header Authorization: ${label}`), async ({ auth, data }) => {
      const session = await arrange('Tạo tài khoản và đăng nhập', async () => data.login(await data.createUser('a')));
      const result = await act('Làm mới token', () => auth.refresh(session.refreshToken, { authorization }));
      await assert('200, có token', () => expectResponse(result, 200, TokenSchema));
    });
  }
});

test.describe('API - Đăng xuất', () => {
  test(...tc('BK_AUTH_TC_086', 'Đăng xuất thành công bằng Bearer hợp lệ'), async ({ auth, data }) => {
    const session = await arrange('Tạo tài khoản và đăng nhập', async () => data.login(await data.createUser('a')));
    const result = await act('Đăng xuất không gửi cookie', () => auth.logout({ token: session.accessToken }));
    await assert('200, không có Set-Cookie', () => {
      expectResponse(result, 200, MessageSchema);
      expect(result.body.msg).toContain('Logout successfully');
      expect(result.setCookies).toEqual([]);
    });
  });

  test(...tc('BK_AUTH_TC_087', 'Đăng xuất kèm cookie thì yêu cầu xoá cookie refetchToken'), async ({ auth, data }) => {
    const { accessToken, refreshToken } = await arrange('Tạo tài khoản và đăng nhập', async () => data.login(await data.createUser('a')));
    const result = await act('Đăng xuất kèm cookie', () => auth.logout({ token: accessToken, cookies: { refetchToken: refreshToken } }));
    await assert('Set-Cookie rỗng với Max-Age=0', () => {
      expectResponse(result, 200, MessageSchema);
      const [cookie] = cookiesOf(result, 'refetchToken');
      expect(cookie?.value).toBe('');
      expect(cookie?.attributes['max-age']).toBe('0');
    });
  });

  test(...tc('BK_AUTH_TC_088', 'Đăng xuất không có token bị từ chối'), async ({ auth }) => {
    const options = await arrange('Không gửi header Authorization', () => ({}));
    const result = await act('Đăng xuất', () => auth.logout(options));
    await assert('401', () => expect(result.status).toBe(401));
    await deviation(result.body.msg === INVALID_HEADER);
    await assert('Body là object rỗng', () => expect(result.body).toEqual({}));
  });

  test(...tc('BK_AUTH_TC_089', 'Đăng xuất với token không hợp lệ bị từ chối'), async ({ auth, data }) => {
    const { accessToken } = await arrange('Tạo tài khoản và đăng nhập', async () => data.login(await data.createUser('a')));
    const results: ApiResult[] = [];
    for (const [label, authorization] of [
      ['chuỗi rác', JUNK_BEARER],
      ['chữ ký bị sửa', `Bearer ${tamperJwt(accessToken, 2)}`],
      ['thiếu tiền tố Bearer', accessToken],
      ['sai scheme', 'Basic YWJjOmRlZg=='],
    ] as const) {
      results.push(await act(`Đăng xuất với ${label}`, () => auth.logout({ authorization })));
    }
    await assert('Mọi biến thể 401', () => results.forEach((result) => expect(result.status).toBe(401)));
    await deviation(results.every((result) => typeof result.body.msg === 'string'));
    await assert('Body là object rỗng', () => results.forEach((result) => expect(result.body).toEqual({})));
  });

  test(...tc('BK_AUTH_TC_090', 'Sau đăng xuất, refetchToken của phiên đó không làm mới được token'), async ({ auth, data }) => {
    const { accessToken, refreshToken } = await arrange('Tạo tài khoản và đăng nhập', async () => data.login(await data.createUser('a')));
    await assert('Cookie còn sống trước khi đăng xuất', async () => expect((await auth.refresh(refreshToken)).status).toBe(200));
    const result = await act('Đăng xuất rồi làm mới bằng cùng cookie', async () => {
      expect((await auth.logout({ token: accessToken, cookies: { refetchToken: refreshToken } })).status).toBe(200);
      return auth.refresh(refreshToken);
    });
    await knownBug('F17', result.status === 200);
    await assert('404 Invalid token.', () => {
      expectResponse(result, 404, MessageSchema);
      expect(result.body.msg).toBe('Invalid token.');
    });
  });
});

test.describe('API - Thông tin người dùng', () => {
  test(...tc('BK_AUTH_TC_091', 'Lấy thông tin người dùng hiện tại'), async ({ auth, data }) => {
    const session = await arrange('Tạo tài khoản và đăng nhập', async () => data.login(await data.createUser('a')));
    const result = await act('Đọc hồ sơ', () => auth.me({ token: session.accessToken }));
    await assert('200, đủ khoá đúng kiểu', () => expectResponse(result, 200, MeSchema));
  });

  test(...tc('BK_AUTH_TC_092', 'Thông tin người dùng không lộ mật khẩu hay khoá ngoài danh sách'), async ({ auth, data }) => {
    const user = await arrange('Tạo tài khoản', () => data.createUser('a'));
    const session = await arrange('Đăng nhập', () => data.login(user));
    const result = await act('Đọc hồ sơ', () => auth.me({ token: session.accessToken }));
    await assert('Đúng 7 khoá, không có mật khẩu, hash hay token', () => {
      expectResponse(result, 200, MeSchema);
      expect(Object.keys(result.body)).toHaveLength(7);
      const text = JSON.stringify(result.body);
      expect(text).not.toMatch(/"(password|hash|salt|refetchToken)"/i);
      expect(text.includes(user.password)).toBe(false);
      expect(text).not.toContain('"$2');
    });
  });

  for (const { label, title, ...profile } of registerProfiles) {
    test(...tc('BK_AUTH_TC_093', `Thông tin trả về khớp dữ liệu đã đăng ký: ${title}`), async ({ auth, data }) => {
      const user = await arrange('Đăng ký', () => data.createUser(label, profile));
      const result = await act('Đăng nhập và đọc hồ sơ', async () => auth.me({ token: (await data.login(user)).accessToken }));
      await assert('Khớp từng trường, trường không gửi trả chuỗi rỗng', () => {
        expectResponse(result, 200, MeSchema);
        expect(result.body).toEqual({ phone: '', address: '', avatarUrl: '', config: {}, id: expect.any(String), ...profile, email: user.email });
      });
    });
  }

  test(...tc('BK_AUTH_TC_094', 'Lấy thông tin khi không có token bị từ chối'), async ({ auth }) => {
    const options = await arrange('Không gửi header Authorization', () => ({}));
    const result = await act('Đọc hồ sơ', () => auth.me(options));
    await assert('401', () => {
      expectResponse(result, 401, MessageSchema);
      expect(result.body.msg).toBe(INVALID_HEADER);
    });
  });

  test(...tc('BK_AUTH_TC_095', 'Lấy thông tin với token không hợp lệ bị từ chối'), async ({ auth, data }) => {
    const { accessToken } = await arrange('Tạo tài khoản và đăng nhập', async () => data.login(await data.createUser('a')));
    const results: ApiResult[] = [];
    for (const [label, token] of [
      ['chuỗi rác', 'abc.def.ghi'],
      ['chữ ký bị sửa', tamperJwt(accessToken, 2)],
      ['payload bị sửa', tamperJwt(accessToken, 1)],
      ['thuật toán none', 'eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJzdWIiOiJ4In0.'],
    ] as const) {
      results.push(await act(`Đọc hồ sơ với ${label}`, () => auth.me({ token })));
    }
    await assert('Mọi biến thể 401, không trả dữ liệu', () => results.forEach((result) => expectResponse(result, 401, MessageSchema)));
    await deviation(results.every((result) => result.body.msg === 'Invalid or expired token'));
    await assert('msg là Unauthorized', () => results.forEach((result) => expect(result.body.msg).toBe('Unauthorized')));
  });

  test(...tc('BK_AUTH_TC_096', 'Token chỉ được nhận qua header, không qua cookie'), async ({ auth, data }) => {
    const { accessToken } = await arrange('Tạo tài khoản và đăng nhập', async () => data.login(await data.createUser('a')));
    const result = await act('Đọc hồ sơ chỉ gửi cookie accessToken', () => auth.me({ cookies: { accessToken } }));
    await assert('401', () => {
      expectResponse(result, 401, MessageSchema);
      expect(result.body.msg).toBe(INVALID_HEADER);
    });
  });

  test(...tc('BK_AUTH_TC_097', 'Token của tài khoản đã bị xoá không còn dùng được'), async ({ auth, data }) => {
    const user = await arrange('Tạo tài khoản', () => data.createUser('d'));
    const { accessToken } = await arrange('Đăng nhập', () => data.login(user));
    await assert('Token dùng được trước khi xoá', async () => expect((await auth.me({ token: accessToken })).body.email).toBe(user.email));
    const result = await act('Tự xoá tài khoản rồi đọc hồ sơ bằng token cũ', async () => {
      expect(await deleteTestUser(user)).toBe(true);
      return auth.me({ token: accessToken });
    });
    await assert('401', () => expectResponse(result, 401, MessageSchema));
    await deviation(result.body.msg === 'Token has been revoked. Please login again.');
    await assert('msg là User no longer exists', () => expect(result.body.msg).toBe('User no longer exists'));
  });
});
