import { randomBytes, randomInt } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { test, expect } from '@playwright/test';
import { AuthClient, isKeptForAppium, TEST_PASSWORD } from '../../src/api/authClient';
import { LoginPage } from '../../src/pages/LoginPage';
import { ProfilePage } from '../../src/pages/ProfilePage';
import { apiUrl, getPrefix } from '../../src/utils/env';

/** Bước Appium Android đọc file này. Playwright xoá test-results/ ở đầu mỗi lượt chạy. */
const ARTIFACT = path.resolve(__dirname, '../../test-results/e2e-user-created.json');

const auth = new AuthClient();
let createdPrefix: string | undefined;
let createdEmail: string | undefined;

test.afterAll(async () => {
  if (!createdPrefix || !createdEmail) return;
  if (isKeptForAppium(createdEmail)) {
    console.log(`[e2e] E2E_KEEP_USER=1: giữ lại ${createdEmail} cho bước Appium.`);
    return;
  }
  const { errors } = await auth.deleteUsersByPrefix(createdPrefix);
  expect(errors, 'xoá user e2e').toEqual([]);
  expect(await auth.findUsers(createdPrefix), 'không còn user e2e sót lại').toEqual([]);
});

test('[BK02_E2E_01] Đăng ký qua API → cập nhật hồ sơ trên Web → xuất dữ liệu cho Android', { tag: ['@E2E'] }, async ({ page }) => {
  const runId = randomBytes(4).toString('hex');
  const prefix = `${getPrefix()}e2e_${runId}`;
  const user = { name: `${prefix} New`, email: `${prefix}@auto.test`.toLowerCase(), password: TEST_PASSWORD };
  const updated = {
    name: `${prefix} Updated`,
    phone: `09${randomInt(10_000_000, 100_000_000)}`,
    division: 'Tỉnh Cao Bằng',
    ward: 'Phường Thục Phán',
    street: `${runId} Auto Street`,
  };
  const address = [updated.street, updated.ward, updated.division].join(', ');

  await test.step('Đăng ký qua API', async () => {
    // Gán trước khi gọi để afterAll vẫn dọn được nếu server tạo xong mà phản hồi lỗi.
    createdPrefix = prefix;
    createdEmail = user.email;
    const result = await auth.register(user);
    expect(result.status, JSON.stringify(result.body)).toBe(201);
  });

  const loginPage = new LoginPage(page);
  const profilePage = new ProfilePage(page);

  await test.step('Đăng nhập trên Web', async () => {
    await loginPage.loginAs(user);
  });

  await test.step('Cập nhật hồ sơ', async () => {
    await profilePage.open();
    await profilePage.name.fill(updated.name);
    await profilePage.phone.fill(updated.phone);
    await profilePage.choose('Division', updated.division);
    await profilePage.choose('Ward', updated.ward);
    await profilePage.address.fill(updated.street);
    await profilePage.saveButton.click();
    await expect(profilePage.toast('Updated profile successfully.')).toBeVisible();
  });

  await test.step('Dữ liệu còn nguyên sau khi tải lại', async () => {
    await page.reload();
    await profilePage.waitUntilLoaded();
    await expect(profilePage.name).toHaveValue(updated.name);
    await expect(profilePage.phone).toHaveValue(updated.phone);
    await expect(profilePage.division).toHaveValue(updated.division);
    await expect(profilePage.ward).toHaveValue(updated.ward);
    await expect(profilePage.address).toHaveValue(updated.street);
    await expect(profilePage.email).toHaveValue(user.email);
  });

  await test.step('Xuất artifact cho Appium', async () => {
    // Đọc lại từ danh sách User công khai: đúng nguồn mà màn hình User của app hiển thị.
    const matches = (await auth.findUsers(user.email)).filter((found) => found.email === user.email);
    expect(matches).toHaveLength(1);
    expect(matches[0]).toMatchObject({ name: updated.name, phone: updated.phone, address });

    const artifact = {
      baseURL: apiUrl(),
      createdAt: new Date().toISOString(),
      keptForAppium: isKeptForAppium(user.email),
      user: { id: matches[0]!.id, email: user.email, name: updated.name, phone: updated.phone, address },
    };
    await mkdir(path.dirname(ARTIFACT), { recursive: true });
    await writeFile(ARTIFACT, `${JSON.stringify(artifact, null, 2)}\n`);
    await test.info().attach('e2e-user-created.json', { path: ARTIFACT, contentType: 'application/json' });
  });
});
