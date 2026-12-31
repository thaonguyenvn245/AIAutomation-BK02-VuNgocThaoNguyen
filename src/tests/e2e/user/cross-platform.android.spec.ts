import { MessageSchema } from '../../../api/models/auth.model';
import address from '../../../../test-data/auth/address.json';
import { expect, test } from '../../../fixtures/e2e.fixture';
import { expectResponse } from '../../../utils/apiAssert';
import { act, arrange, assert } from '../../../utils/step';
import { tc } from '../../../utils/tcCatalog';
import { TestDataGenerator } from '../../../utils/TestDataGenerator';

test.describe('E2E - API, Web và Android', () => {
  test(
    ...tc(
      ['BK_AUTH_TC_059', 'BK_AUTH_TC_112', 'BK_AUTH_TC_174', 'BK_USER_TC_121', 'BK_USER_TC_116'],
      'Đăng ký qua API, cập nhật hồ sơ trên Web, tìm và xem đúng dữ liệu đó trên Android',
    ),
    async ({ auth, users, data, loginPage, profilePage, loginScreen, userListScreen, userDialog }) => {
      const user = data.newUser('e2e');
      const updated = { ...address, name: `${user.name} P`, phone: TestDataGenerator.phone(), address: `${TestDataGenerator.id()} Auto Street` };

      await arrange('API: đăng ký tài khoản', async () => expectResponse(await auth.register({ ...user }), 201, MessageSchema));

      await act('Web: đăng nhập và cập nhật hồ sơ', async () => {
        await loginPage.loginAs(user);
        await profilePage.open();
        await profilePage.updateContact(updated);
      });
      await assert('Web: báo cập nhật thành công', () => expect(profilePage.toast('Updated profile successfully.')).toBeVisible());

      await act('Android: đăng nhập bằng Account B và tìm theo số điện thoại vừa sửa', async () => {
        await loginScreen.loginAs(await data.createUser('e2e_viewer', { account: 'B' }));
        await userListScreen.open();
        await userListScreen.search(updated.phone, user.email);
      });
      await assert('Android: danh sách hiện tên mới', async () => {
        expect(await userListScreen.nameInList(updated.name).isExisting()).toBe(true);
      });

      await act('Android: mở chi tiết qua ⋮ → Edit', async () => {
        await userListScreen.openRowMenu(user.email);
        await userListScreen.tap(userListScreen.editItem, { name: 'mục "Edit"' });
      });
      await assert('Android: chi tiết khớp dữ liệu đã sửa trên Web', async () => {
        expect(await userDialog.getText(userDialog.name, { name: 'ô "Name"' })).toBe(updated.name);
        expect(await userDialog.getText(userDialog.phone, { name: 'ô "Phone"' })).toBe(updated.phone);
        expect(await userDialog.getText(userDialog.address, { name: 'ô "Address"' })).toContain(updated.address);
      });
      await act('Android: đóng hộp thoại, không lưu', () => userDialog.cancel());

      await assert('API: dữ liệu khớp cả ba nền tảng', async () => {
        const found = await users.search(user.email);
        expect(found).toHaveLength(1);
        expect(found[0]).toMatchObject({ name: updated.name, phone: updated.phone, address: `${updated.address}, ${updated.ward}, ${updated.division}` });
      });
    },
  );
});
