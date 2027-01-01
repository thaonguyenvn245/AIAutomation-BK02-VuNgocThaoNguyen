import { expect, test } from '../../../fixtures/mobile.fixture';
import { deviation } from '../../../utils/knownBug';
import { act, arrange, assert } from '../../../utils/step';
import { tc } from '../../../utils/tcCatalog';
import { TestDataGenerator } from '../../../utils/TestDataGenerator';

test.describe('Android - Khách xem danh sách User', () => {
  test(...tc('BK_USER_TC_150', 'Khách chưa đăng nhập vẫn xem được danh sách người dùng'), async ({ loginScreen, userListScreen, data }) => {
    const user = await arrange('Tạo user qua API, app ở vai trò khách', () => data.createUser('m_guest'));
    await assert('Dashboard có thẻ mời đăng nhập', async () => {
      expect(await loginScreen.isVisible(loginScreen.signInCard, { name: 'thẻ đăng nhập' })).toBe(true);
    });
    await act('Mở tab User', () => userListScreen.open());
    await assert('Có ô tìm kiếm, 5 dòng và nhiều trang', async () => {
      expect(await userListScreen.isVisible(userListScreen.searchBox, { name: 'ô tìm kiếm' })).toBe(true);
      expect(await userListScreen.isVisible(userListScreen.pageTwo, { name: 'nút trang 2' })).toBe(true);
      expect(await userListScreen.rowCount()).toBe(5);
    });
    await act('Tìm user vừa tạo', () => userListScreen.search(user.email, user.email));
    await assert('Khách thấy dòng của user', async () => {
      expect(await userListScreen.isVisible(userListScreen.nameInList(user.name), { name: 'tên user' })).toBe(true);
    });
  });

  test(...tc('BK_USER_TC_151', 'Khách không thấy nút New user và nút ⋮'), async ({ userListScreen, data }) => {
    const user = await arrange('Tạo user qua API', () => data.createUser('m_guest'));
    await act('Khách mở tab User và tìm user', async () => {
      await userListScreen.open();
      await userListScreen.search(user.email, user.email);
    });
    await assert('Không có New user và không có ⋮ trên dòng', async () => {
      expect(await userListScreen.newUserButton.isExisting()).toBe(false);
      expect(await userListScreen.rowMenuButton(user.email).isExisting()).toBe(false);
    });
  });
});

test.describe('Android - Danh sách User khi đã đăng nhập', () => {
  test(...tc('BK_USER_TC_108', 'Tab User hiển thị đủ thành phần khi đã đăng nhập'), async ({ loginScreen, userListScreen, data }) => {
    const user = await arrange('Tạo tài khoản và đăng nhập', async () => {
      const created = await data.createUser('m_login');
      await loginScreen.loginAs(created);
      return created;
    });
    await act('Mở tab User', () => userListScreen.open());
    await assert('Đủ tiêu đề, New user, ô tìm kiếm, icon lọc, phân trang và 5 tab', async () => {
      for (const [name, element] of Object.entries({
        'New user': userListScreen.newUserButton,
        'ô tìm kiếm': userListScreen.searchBox,
        'icon lọc': userListScreen.filterButton,
        'nút trang sau': userListScreen.nextPage,
      })) {
        expect(await userListScreen.isVisible(element, { name }), name).toBe(true);
      }
      expect(await userListScreen.previousPage.isEnabled(), 'trang 1 thì nút trang trước bị khoá').toBe(false);
      for (const tab of ['Dashboard', 'User', 'Book', 'Promotion', 'File']) {
        expect(await userListScreen.byText(tab).isExisting(), `tab ${tab}`).toBe(true);
      }
    });
    await act('Tìm chính mình', () => userListScreen.search(user.email, user.email));
    await assert('Dòng có nút ⋮', async () => {
      expect(await userListScreen.isVisible(userListScreen.rowMenuButton(user.email), { name: 'nút ⋮' })).toBe(true);
    });
  });

  test(...tc('BK_USER_TC_121', 'Tìm theo email, một phần email, tên, số điện thoại; rời tab thì ô tìm kiếm trống lại'), async ({ loginScreen, userListScreen, data }) => {
    const other = await arrange('Tạo Account B có số điện thoại, đăng nhập bằng Account A', async () => {
      // Tên riêng, vì bước tìm theo tên phải ra đúng 1 dòng.
      const created = await data.createUser('m_other', { account: 'B', name: `${TestDataGenerator.username('B')}_search`, phone: TestDataGenerator.phone() });
      await loginScreen.loginAs(await data.createUser('m_login'));
      await userListScreen.open();
      return created;
    });
    for (const [label, keyword] of [
      ['email đầy đủ', other.email],
      ['một phần email', other.email.split('@')[0]!],
      ['tên', other.name],
      ['số điện thoại', other.phone!],
    ] as const) {
      await act(`Tìm theo ${label}`, () => userListScreen.search(keyword, other.email));
      await assert('Chỉ còn đúng 1 dòng, không còn trang 2', async () => {
        expect(await userListScreen.rowCount()).toBe(1);
        expect(await userListScreen.nameInList(other.name).isExisting()).toBe(true);
        expect(await userListScreen.pageTwo.isExisting()).toBe(false);
      });
    }
    await act('Sang tab Book rồi quay lại tab User', async () => {
      await userListScreen.openTab('Book');
      await userListScreen.open();
    });
    await assert('Ô tìm kiếm trống, danh sách nhiều trang trở lại', async () => {
      expect(await userListScreen.isVisible(userListScreen.pageTwo, { name: 'nút trang 2' })).toBe(true);
      expect(await userListScreen.getText(userListScreen.searchBox, { name: 'ô tìm kiếm' })).toBe('');
    });
    await act('Lọc lại theo email test trước khi chụp ảnh cuối', () => userListScreen.search(other.email, other.email));
  });

  for (const [operator, valueOf] of [
    ['Contains (∈)', (email: string) => email.split('@')[0]!],
    ['Starts with (→)', (email: string) => email.split('@')[0]!],
    ['Equals (=)', (email: string) => email],
  ] as const) {
    test(...tc('BK_USER_TC_130', `Điều kiện lọc Email ${operator} tự áp dụng khi nhập Value`), async ({ loginScreen, userListScreen, data }) => {
      const other = await arrange('Tạo Account B, đăng nhập bằng Account A và mở tab User', async () => {
        const created = await data.createUser('m_other', { account: 'B' });
        await loginScreen.loginAs(await data.createUser('m_login'));
        await userListScreen.open();
        return created;
      });
      await act('Lọc, không bấm nút áp dụng nào', async () => {
        await userListScreen.filterBy('Email', operator, valueOf(other.email));
        await userListScreen.waitForSingleRow(other.email);
      });
      await assert('Chỉ còn đúng 1 dòng, không còn trang 2', async () => {
        expect(await userListScreen.nameInList(other.name).isExisting()).toBe(true);
        expect(await userListScreen.pageTwo.isExisting()).toBe(false);
      });
    });
  }

  test(...tc('BK_USER_TC_144', 'Dòng của chính mình: Edit và Delete bị khoá'), async ({ loginScreen, userListScreen, data }) => {
    const user = await arrange('Đăng nhập và tìm chính mình', async () => {
      const created = await data.createUser('m_self');
      await loginScreen.loginAs(created);
      await userListScreen.open();
      await userListScreen.search(created.email, created.email);
      return created;
    });
    await act('Mở menu ⋮', () => userListScreen.openRowMenu(user.email));
    await assert('Edit và Delete bị khoá', async () => {
      expect(await userListScreen.editItem.isEnabled()).toBe(false);
      expect(await userListScreen.deleteItem.isEnabled()).toBe(false);
    });
  });

  test(...tc('BK_USER_TC_145', 'Dòng của người dùng khác: Edit và Delete dùng được'), async ({ loginScreen, userListScreen, data }) => {
    const other = await arrange('Tạo Account B, đăng nhập bằng Account A và tìm B', async () => {
      const created = await data.createUser('m_other', { account: 'B' });
      await loginScreen.loginAs(await data.createUser('m_login'));
      await userListScreen.open();
      await userListScreen.search(created.email, created.email);
      return created;
    });
    await act('Mở menu ⋮', () => userListScreen.openRowMenu(other.email));
    await assert('Edit và Delete bấm được', async () => {
      expect(await userListScreen.editItem.isEnabled()).toBe(true);
      expect(await userListScreen.deleteItem.isEnabled()).toBe(true);
    });
  });

  test(...tc('BK_USER_TC_153', 'Xoá người dùng sau khi xác nhận: người dùng biến mất khỏi danh sách'), async ({ loginScreen, userListScreen, users, data }) => {
    const other = await arrange('Tạo Account B, đăng nhập bằng Account A và tìm B', async () => {
      const created = await data.createUser('m_delete', { account: 'B' });
      await loginScreen.loginAs(await data.createUser('m_login'));
      await userListScreen.open();
      await userListScreen.search(created.email, created.email);
      return created;
    });
    await act('Mở ⋮ → Delete', () => userListScreen.openDelete(other.email));
    await assert('Hộp xác nhận nêu đúng tên người sắp xoá', async () => {
      expect(await userListScreen.getText(userListScreen.deleteMessage, { name: 'câu xác nhận' })).toBe(`Confirm you want to delete user "${other.name}".`);
    });
    await act('Bấm nút đỏ Delete', () => userListScreen.confirmDelete());
    await assert('Hộp xác nhận đóng', async () => {
      expect(await userListScreen.isGone(userListScreen.confirmDeleteButton, { name: 'hộp xác nhận' })).toBe(true);
    });
    const removed = await userListScreen.isVisible(userListScreen.noData, { name: '"No Data"' });
    const found = await users.search(other.email);
    // Server nay chỉ cho tự xoá chính mình: app báo "You can only delete your own account."
    await deviation(!removed && found.length === 1);
    await assert('Bảng và server không còn người dùng', async () => {
      expect(removed).toBe(true);
      expect(found).toEqual([]);
    });
    await act('Gõ lại email vào ô tìm kiếm', () => userListScreen.type(userListScreen.searchBox, other.email, { name: 'ô tìm kiếm' }));
    await assert('Vẫn No Data', async () => {
      expect(await userListScreen.isVisible(userListScreen.noData, { name: '"No Data"' })).toBe(true);
    });
  });
});
