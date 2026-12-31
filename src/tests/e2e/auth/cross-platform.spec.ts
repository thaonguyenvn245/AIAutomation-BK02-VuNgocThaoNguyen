import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import address from '../../../../test-data/auth/address.json';
import { MessageSchema } from '../../../api/models/auth.model';
import { expect, test } from '../../../fixtures/web.fixture';
import { expectResponse } from '../../../utils/apiAssert';
import { config, REPORTS_DIR } from '../../../utils/env.config';
import { act, arrange, assert } from '../../../utils/step';
import { tc } from '../../../utils/tcCatalog';
import { TestDataGenerator } from '../../../utils/TestDataGenerator';

/** Dữ liệu bàn giao cho bước Android. */
const ARTIFACT = path.join(REPORTS_DIR, 'e2e-user-created.json');

test.describe('E2E - API và Web', () => {
  test(
    ...tc(['BK_AUTH_TC_059', 'BK_AUTH_TC_112', 'BK_AUTH_TC_174', 'BK_AUTH_TC_175'], 'Đăng ký qua API, cập nhật hồ sơ trên Web, dữ liệu còn nguyên và đọc lại được qua API'),
    async ({ auth, users, data, loginPage, dashboardPage, profilePage }) => {
      const user = data.newUser('e2e');
      const updated = { ...address, name: `${user.name} P`, phone: TestDataGenerator.phone(), address: `${TestDataGenerator.id()} Auto Street` };
      const fullAddress = `${updated.address}, ${updated.ward}, ${updated.division}`;

      await arrange('API: đăng ký tài khoản', async () => expectResponse(await auth.register({ ...user }), 201, MessageSchema));
      await act('Web: đăng nhập và cập nhật hồ sơ', async () => {
        await loginPage.loginAs(user);
        await profilePage.open();
        await profilePage.updateContact(updated);
        await profilePage.toast('Updated profile successfully.').waitFor();
      });
      await act('Web: tải lại trang', () => profilePage.reload());
      await assert('Web: hồ sơ còn nguyên sau khi tải lại', async () => {
        await expect(profilePage.name).toHaveValue(updated.name);
        await expect(profilePage.phone).toHaveValue(updated.phone);
        await expect(profilePage.division).toHaveValue(updated.division);
        await expect(profilePage.ward).toHaveValue(updated.ward);
        await expect(profilePage.address).toHaveValue(updated.address);
      });
      await act('Web: về Dashboard', () => dashboardPage.openFromSidebar());
      await assert('Web: Dashboard chào tên mới', () => expect(dashboardPage.welcomeHeading(updated.name)).toBeVisible());

      const found = await act('API: đọc lại từ danh sách User công khai', () => users.search(user.email));
      await assert('API: dữ liệu khớp với Web', () => {
        expect(found).toHaveLength(1);
        expect(found[0]).toMatchObject({ email: user.email, name: updated.name, phone: updated.phone, address: fullAddress });
      });
      await act('Xuất dữ liệu bàn giao cho Android', async () => {
        const body = JSON.stringify(
          { baseURL: config.baseURL, keptForAndroid: config.keepE2eUser, user: { id: found[0]!.id, email: user.email, name: updated.name, phone: updated.phone, address: fullAddress } },
          null,
          2,
        );
        mkdirSync(REPORTS_DIR, { recursive: true });
        writeFileSync(ARTIFACT, body);
        await test.info().attach('e2e-user-created.json', { body, contentType: 'application/json' });
      });
    },
  );
});
