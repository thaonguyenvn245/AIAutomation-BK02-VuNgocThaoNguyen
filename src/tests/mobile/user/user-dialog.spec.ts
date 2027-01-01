import invalid from '../../../../test-data/user/add-user-invalid.json';
import type { TestUser } from '../../../api/models/user.model';
import type { TestData } from '../../../fixtures/base.fixture';
import { expect, test } from '../../../fixtures/mobile.fixture';
import type { LoginScreen } from '../../../screens/LoginScreen';
import type { UserDialog } from '../../../screens/UserDialog';
import type { UserListScreen } from '../../../screens/UserListScreen';
import { knownBug } from '../../../utils/knownBug';
import { act, arrange, assert } from '../../../utils/step';
import { tc } from '../../../utils/tcCatalog';
import { TestDataGenerator } from '../../../utils/TestDataGenerator';

/** Đăng nhập bằng Account A và mở hộp thoại Add user. */
function openAddUser(data: TestData, loginScreen: LoginScreen, userListScreen: UserListScreen): Promise<TestUser> {
  return arrange('Đăng nhập và mở hộp thoại Add user', async () => {
    const user = await data.createUser('m_login');
    await loginScreen.loginAs(user);
    await userListScreen.open();
    await userListScreen.openNewUser();
    return user;
  });
}

const isShown = async (dialog: UserDialog, text: string) => (await dialog.scrollToText(text)).isExisting();

test.describe('Android - Add user', () => {
  for (const { tcId, field, label, message } of invalid.required) {
    test(...tc(tcId, `Add user: bỏ trống ${label} thì bị chặn ngay trên app`), async ({ loginScreen, userListScreen, userDialog, users, data }) => {
      await openAddUser(data, loginScreen, userListScreen);
      const user = data.newUser('m_blank');
      await act(`Lưu khi bỏ trống ${label}`, async () => {
        await userDialog.fill({ ...user, [field]: '' }, user.password);
        await userDialog.save();
      });
      await assert('Báo lỗi dưới ô, hộp thoại còn mở, không tạo user', async () => {
        expect(await isShown(userDialog, message)).toBe(true);
        expect(await userDialog.saveButton.isExisting()).toBe(true);
        expect(await users.search(user.email.split('@')[0]!)).toEqual([]);
      });
    });
  }

  for (const email of invalid.emails) {
    test(...tc('BK_USER_TC_140', `Add user: Email sai định dạng bị chặn ngay trên app: ${email}`), async ({ loginScreen, userListScreen, userDialog, data }) => {
      await openAddUser(data, loginScreen, userListScreen);
      await act(`Lưu với email "${email}"`, async () => {
        await userDialog.fill({ email });
        await userDialog.save();
      });
      await assert('Báo sai định dạng, hộp thoại còn mở', async () => {
        expect(await isShown(userDialog, 'Invalid email address')).toBe(true);
        expect(await userDialog.saveButton.isExisting()).toBe(true);
      });
    });
  }

  test(...tc('BK_USER_TC_157', 'Add user: mật khẩu xác nhận khác mật khẩu bị chặn'), async ({ loginScreen, userListScreen, userDialog, users, data }) => {
    await openAddUser(data, loginScreen, userListScreen);
    const user = data.newUser('m_mismatch');
    await act('Lưu với mật khẩu xác nhận lệch', async () => {
      await userDialog.fill(user, `${user.password}khac`);
      await userDialog.save();
    });
    await assert('Báo không khớp, không tạo user', async () => {
      expect(await isShown(userDialog, 'Password confirmation does not match.')).toBe(true);
      expect(await users.search(user.email)).toEqual([]);
    });
  });

  for (const [label, change] of [['đúng email đã có', (email: string) => email], ['viết HOA', (email: string) => email.toUpperCase()]] as const) {
    test(...tc('BK_USER_TC_158', `Add user với email đã tồn tại bị từ chối: ${label}`), async ({ loginScreen, userListScreen, userDialog, users, data }) => {
      const existing = await openAddUser(data, loginScreen, userListScreen);
      // Tên riêng để tìm được bản ghi thứ hai nếu app tạo nhầm.
      const duplicate = data.newUser('m_dup', { name: `${existing.name}_dup` });
      await act('Lưu với email đã tồn tại', async () => {
        await userDialog.fill({ ...duplicate, email: change(existing.email) });
        await userDialog.save();
      });
      await assert('Báo trùng email, không có bản ghi thứ hai', async () => {
        expect(await isShown(userDialog, 'Email already exists.')).toBe(true);
        expect(await users.search(duplicate.name)).toEqual([]);
        expect(await users.search(existing.email)).toHaveLength(1);
      });
      await assert('Mật khẩu của tài khoản có sẵn không đổi', () => data.login(existing));
    });
  }

  test(...tc('BK_USER_TC_159', 'Tạo người dùng mới thành công bằng Add user'), async ({ loginScreen, userListScreen, userDialog, users, data }) => {
    await openAddUser(data, loginScreen, userListScreen);
    const user = data.newUser('m_new', { phone: TestDataGenerator.phone() });
    await act('Điền đủ và lưu', async () => {
      await userDialog.fill(user);
      await userDialog.save();
    });
    await assert('Hộp thoại đóng', async () => {
      expect(await userDialog.isGone(userDialog.saveButton, { name: 'hộp thoại Add user' })).toBe(true);
    });
    await act('Tìm user vừa tạo', () => userListScreen.search(user.email, user.email));
    await assert('Danh sách có đúng 1 dòng, API có user đang hoạt động', async () => {
      expect(await userListScreen.nameInList(user.name).isExisting()).toBe(true);
      const found = await users.search(user.email);
      expect(found).toHaveLength(1);
      expect(found[0]).toMatchObject({ name: user.name, phone: user.phone, isActive: true });
    });
  });

  test(...tc('BK_USER_TC_160', 'Tài khoản vừa tạo bằng Add user đăng nhập được trên app'), async ({ loginScreen, userListScreen, userDialog, data }) => {
    const admin = await openAddUser(data, loginScreen, userListScreen);
    const user = data.newUser('m_new');
    await arrange('Tạo user mới trên app', async () => {
      await userDialog.fill(user);
      await userDialog.save();
      await userListScreen.search(user.email, user.email);
    });
    await act('Đăng xuất rồi đăng nhập bằng user mới', async () => {
      await loginScreen.logout(admin.name);
      await loginScreen.submit(user);
    });
    await assert('Dashboard chào user mới', async () => {
      expect(await loginScreen.isVisible(loginScreen.welcome(user.name), { name: 'thẻ chào' })).toBe(true);
    });
  });

  // REQ-BK-USER-124: hộp thoại mở lại vẫn mang lỗi của lần trước cho tới khi tắt hẳn app.
  test(...tc('BK_USER_TC_141', 'Mở lại Add user thì không còn lỗi của lần trước'), async ({ loginScreen, userListScreen, userDialog, data }) => {
    await openAddUser(data, loginScreen, userListScreen);
    await arrange('Làm hộp thoại báo lỗi rồi Cancel', async () => {
      await userDialog.save();
      expect(await isShown(userDialog, 'Name is required.')).toBe(true);
      await userDialog.cancel();
      expect(await userDialog.isGone(userDialog.saveButton, { name: 'hộp thoại Add user' })).toBe(true);
    });
    await act('Mở lại Add user', async () => {
      await userListScreen.openNewUser();
      // Không chờ ô Name: khi còn lỗi cũ, `hint` của ô có kèm câu lỗi nên locator không khớp.
      expect(await userDialog.isVisible(userDialog.saveButton, { name: 'hộp thoại Add user' })).toBe(true);
    });
    const stale = await userDialog.isVisible(userDialog.byText('Name is required.'), { name: 'lỗi cũ dưới ô Name' }, 3_000);
    await knownBug('REQ124', stale);
    await assert('Ô Name trống và không có lỗi', () => expect(stale).toBe(false));
  });
});

test.describe('Android - Update user', () => {
  test(...tc('BK_USER_TC_116', 'Update user điền sẵn dữ liệu hiện tại, mật khẩu trống và không bắt buộc'), async ({ loginScreen, userListScreen, userDialog, data }) => {
    const other = await arrange('Tạo Account B có số điện thoại, đăng nhập bằng Account A và tìm B', async () => {
      const created = await data.createUser('m_other', { account: 'B', phone: TestDataGenerator.phone() });
      await loginScreen.loginAs(await data.createUser('m_login'));
      await userListScreen.open();
      await userListScreen.search(created.email, created.email);
      return created;
    });
    await act('Mở ⋮ → Edit', async () => {
      await userListScreen.openRowMenu(other.email);
      await userListScreen.tap(userListScreen.editItem, { name: 'mục "Edit"' });
    });
    await assert('Name, Phone, Email điền sẵn, mật khẩu trống', async () => {
      expect(await userDialog.getText(userDialog.name, { name: 'ô "Name"' })).toBe(other.name);
      expect(await userDialog.getText(userDialog.phone, { name: 'ô "Phone"' })).toBe(other.phone);
      await userDialog.scrollToEmail();
      expect(await userDialog.getText(userDialog.email, { name: 'ô "Email"' })).toBe(other.email);
      expect(await userDialog.getText(userDialog.password, { name: 'ô "Password"' })).toBe('');
    });
    await act('Bấm Cancel', () => userDialog.cancel());
    await assert('Hộp thoại đóng, dòng không đổi', async () => {
      expect(await userDialog.isGone(userDialog.updateTitle, { name: 'hộp thoại Update user' })).toBe(true);
      expect(await userListScreen.nameInList(other.name).isExisting()).toBe(true);
    });
  });

  // REQ-BK-USER-129: app báo "Error in processing request", hộp thoại vẫn mở và tên không đổi.
  test(...tc('BK_USER_TC_152', 'Update user lưu thay đổi Name thành công trên Android'), async ({ loginScreen, userListScreen, userDialog, users, data }) => {
    const other = await arrange('Tạo Account B, đăng nhập bằng Account A và tìm B', async () => {
      const created = await data.createUser('m_edit', { account: 'B' });
      await loginScreen.loginAs(await data.createUser('m_login'));
      await userListScreen.open();
      await userListScreen.search(created.email, created.email);
      return created;
    });
    const newName = `${other.name} Edited`;
    await act('Sửa Name, để trống hai ô mật khẩu, bấm Update', async () => {
      await userListScreen.openEdit(other.email);
      await userDialog.fill({ name: newName });
      await userDialog.update();
    });
    const closed = await userDialog.isGone(userDialog.updateTitle, { name: 'hộp thoại Update user' });
    const [saved] = await users.search(other.email);
    await knownBug('REQ129', !closed && saved?.name === other.name);
    await assert('Hộp thoại đóng, dòng hiện Name mới, server lưu Name mới', async () => {
      expect(closed).toBe(true);
      expect(await userListScreen.isVisible(userListScreen.nameInList(newName), { name: 'Name mới trong bảng' })).toBe(true);
      expect(saved?.name).toBe(newName);
    });
  });
});
