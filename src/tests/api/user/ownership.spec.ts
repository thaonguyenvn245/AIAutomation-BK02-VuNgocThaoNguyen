import { FieldErrorSchema, MeSchema, MessageSchema, ProfileUpdatedSchema } from '../../../api/models/auth.model';
import type { TestData } from '../../../fixtures/base.fixture';
import { expect, test } from '../../../fixtures/base.fixture';
import type { AuthClient } from '../../../api/AuthClient';
import { expectResponse } from '../../../utils/apiAssert';
import { config } from '../../../utils/env.config';
import { specChanged } from '../../../utils/knownBug';
import { act, arrange, assert } from '../../../utils/step';
import { tc } from '../../../utils/tcCatalog';

/**
 * Quyền sở hữu dữ liệu giữa Account A (Nguyen01) và Account B (Nguyen02).
 * Cả hai luôn do test tự tạo: nếu phân quyền hỏng, test sẽ sửa hoặc xoá thật tài khoản kia.
 */
async function createAccounts(auth: AuthClient, data: TestData) {
  return arrange('Tạo và đăng nhập Account A, Account B', async () => {
    const [userA, userB] = [await data.createUser('own_a'), await data.createUser('own_b', { account: 'B' })];
    const [tokenA, tokenB] = [(await data.login(userA)).accessToken, (await data.login(userB)).accessToken];
    const profileA = (await auth.me({ token: tokenA })).body;
    const profileB = (await auth.me({ token: tokenB })).body;
    return { userA, userB, tokenA, tokenB, profileA, profileB };
  });
}

test.describe('API - Quyền sở hữu tài khoản', () => {
  test(...tc('BK_USER_TC_076', 'Account B không sửa được tài khoản của Account A'), async ({ auth, users, data }) => {
    await specChanged('200, B sửa được A', '403, chỉ chủ tài khoản được sửa');
    const { userA, tokenA, tokenB, profileA } = await createAccounts(auth, data);
    for (const body of [{ name: `${userA.name} hacked` }, { email: data.newUser('hacked').email }, { password: config.newUserPassword }]) {
      const result = await act(`B sửa ${Object.keys(body)} của A`, () => users.update(profileA.id, body, { token: tokenB }));
      await assert('403', () => expectResponse(result, 403, MessageSchema));
    }
    await assert('Hồ sơ và mật khẩu của A không đổi', async () => {
      expect((await auth.me({ token: tokenA })).body).toEqual(profileA);
      await data.login(userA);
    });
  });

  test(...tc('BK_USER_TC_081', 'Account B không xoá được tài khoản của Account A'), async ({ auth, users, data }) => {
    await specChanged('200, B xoá được A', '403, chỉ chủ tài khoản được xoá');
    const { userA, tokenB, profileA } = await createAccounts(auth, data);
    const result = await act('B xoá A', () => users.delete(profileA.id, { token: tokenB }));
    await assert('403 và A vẫn còn', async () => {
      expectResponse(result, 403, MessageSchema);
      expect((await users.get(profileA.id)).status).toBe(200);
      await data.login(userA);
    });
  });

  test(...tc('BK_USER_TC_098', 'Đổi email sang email của tài khoản khác bị từ chối'), async ({ auth, users, data }) => {
    const { userB, tokenA, tokenB, profileA, profileB } = await createAccounts(auth, data);
    const result = await act('A đổi email của mình thành email của B', () => users.update(profileA.id, { email: userB.email }, { token: tokenA }));
    await assert('422 Email already exists., hồ sơ cả hai không đổi', async () => {
      expectResponse(result, 422, FieldErrorSchema);
      expect(result.body.msg).toBe('Email already exists.');
      expect((await auth.me({ token: tokenA })).body).toEqual(profileA);
      expect((await auth.me({ token: tokenB })).body).toEqual(profileB);
    });
  });

  test(...tc('BK_USER_TC_101', 'Tự sửa tên của mình, token vẫn dùng được'), async ({ auth, users, data }) => {
    const { userA, tokenA, profileA } = await createAccounts(auth, data);
    const result = await act('A sửa tên của chính mình', () => users.update(profileA.id, { name: `${userA.name} self`, email: userA.email }, { token: tokenA }));
    await assert('200, token còn hiệu lực và tên đã đổi', async () => {
      expectResponse(result, 200, ProfileUpdatedSchema);
      const me = await auth.me({ token: tokenA });
      expectResponse(me, 200, MeSchema);
      expect(me.body.name).toBe(`${userA.name} self`);
    });
  });

  test(...tc('BK_USER_TC_102', 'Gửi kèm id và role khi sửa không có tác dụng'), async ({ auth, users, data }) => {
    const { userA, tokenA, tokenB, profileA, profileB } = await createAccounts(auth, data);
    const result = await act('A sửa mình, gửi kèm id của B và role admin', () =>
      users.update(profileA.id, { name: `${userA.name} mass`, email: userA.email, id: profileB.id, role: 'admin' }, { token: tokenA }),
    );
    await assert('200, id của A không đổi, B không bị ảnh hưởng', async () => {
      expectResponse(result, 200, ProfileUpdatedSchema);
      const me = await auth.me({ token: tokenA });
      expectResponse(me, 200, MeSchema);
      expect(me.body.id).toBe(profileA.id);
      expect((await auth.me({ token: tokenB })).body).toEqual(profileB);
    });
  });
});
