import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { expect, test as base, type TestInfo } from '@playwright/test';
import * as allure from 'allure-js-commons';
import { AuthClient } from '../api/AuthClient';
import type { LoginResult } from '../api/models/auth.model';
import { describeBody, describeCookies } from '../api/models/http.model';
import type { TestUser } from '../api/models/user.model';
import { UserClient } from '../api/UserClient';
import { deleteTestUser } from '../setup/cleanup';
import { config, REPORTS_DIR, type AccountName } from '../utils/env.config';
import { logger } from '../utils/logger';
import { step } from '../utils/step';
import { tcCatalog } from '../utils/tcCatalog';
import { TestDataGenerator } from '../utils/TestDataGenerator';

const SEVERITY = { Critical: 'blocker', High: 'critical', Medium: 'normal', Low: 'minor' } as const;

interface NewUserOptions extends Partial<TestUser> {
  /** A: tài khoản chính (Nguyen01). B: tài khoản phụ (Nguyen02). */
  account?: AccountName;
}

/** Dựng dữ liệu cho test qua API và dọn sau test. */
export interface TestData {
  /** Sinh dữ liệu người dùng chưa đăng ký, và ghi nhận để dọn. `label` chỉ ghi vào log để dò lỗi. */
  newUser(label: string, options?: NewUserOptions): TestUser;
  /** Đăng ký sẵn một tài khoản qua API. */
  createUser(label: string, options?: NewUserOptions): Promise<TestUser>;
  /** Đăng nhập qua API, lấy token động. */
  login(user: Pick<TestUser, 'email' | 'password'>): Promise<LoginResult>;
}

interface BaseFixtures {
  report: void;
  auth: AuthClient;
  users: UserClient;
  data: TestData;
}

/** Gắn metadata Allure từ TC gốc: mô tả, mức độ, nhãn testId, REQ. */
async function describeTest(testInfo: TestInfo): Promise<void> {
  const ids = testInfo.title.match(/BK_\w+?_TC_\d+/g) ?? [];
  const cases = ids.map((id) => tcCatalog.get(id)!);
  const [first] = cases;
  if (!first) throw new Error(`Test "${testInfo.title}" chưa gắn TC ID`);
  for (const { id, reqs } of cases) {
    await allure.label('testId', id);
    for (const req of reqs) await allure.label('requirement', req);
  }
  await allure.severity(SEVERITY[first.priority]);
  await allure.epic('BK02 - AnhTester Book');
  await allure.feature(`${first.module} - ${testInfo.project.name.toUpperCase()}`);
  await allure.story(first.reqs.join(', '));
  await allure.description(cases.map(({ id, scenario, reqs }) => `**${id}** (${reqs.join(', ')}): ${scenario}`).join('\n\n'));
}

export const test = base.extend<BaseFixtures>({
  report: [
    async ({}, use, testInfo) => {
      await describeTest(testInfo);
      logger.info(`BẮT ĐẦU ${testInfo.title}`);
      await use();
      logger.info(`KẾT THÚC ${testInfo.title}: ${testInfo.status}`);
    },
    { auto: true },
  ],

  auth: async ({}, use, testInfo) => {
    const client = new AuthClient();
    await use(client);
    const last = client.lastResult;
    if (last && testInfo.project.name === 'api') {
      // Chỉ ghi hình thái, không ghi token hay cookie vào report công khai.
      await testInfo.attach('phan_hoi_cuoi_cung', {
        body: `${last.method} ${last.path}\nstatus: ${last.status}\nthời gian: ${last.durationMs} ms\n\n${describeBody(last.body, 2)}\n\n${describeCookies(last.setCookies)}`.trimEnd(),
        contentType: 'text/plain',
      });
    }
  },

  users: async ({}, use) => use(new UserClient()),

  data: async ({}, use) => {
    const client = new AuthClient();
    const created: TestUser[] = [];
    const newUser: TestData['newUser'] = (label, { account = 'A', ...extra } = {}) => {
      const user = { name: TestDataGenerator.username(account), email: TestDataGenerator.email(account), password: config.userPassword, ...extra };
      logger.info(`Dữ liệu "${label}": ${user.email}`);
      created.push(user);
      return user;
    };
    await use({
      newUser,
      createUser: async (label, options) => {
        const user = newUser(label, options);
        const result = await client.register({ ...user });
        expect(result.status, `đăng ký ${user.email}: ${describeBody(result.body)}`).toBe(201);
        return user;
      },
      login: async ({ email, password }) => {
        const result = await client.login({ email, password });
        expect(result.status, `đăng nhập ${email}: ${describeBody(result.body)}`).toBe(200);
        return result;
      },
    });
    // Chạy cả khi test fail.
    if (created.length > 0) {
      await step('Dọn tài khoản do test tạo', async () => {
        for (const user of created) await deleteTestUser(user);
      });
    }
  },
});

/** Ảnh trạng thái cuối cho MỌI test có giao diện, kể cả PASS. Lưu vào report và reports/screenshots/. */
export async function attachFinalScreenshot(screenshot: Buffer, testInfo: TestInfo, platform = ''): Promise<void> {
  const state = testInfo.status === 'passed' ? 'trang_thai_cuoi_cua_test' : 'trang_thai_khi_that_bai';
  const name = platform ? `${state}_${platform}` : state;
  await testInfo.attach(name, { body: screenshot, contentType: 'image/png' });
  const folder = path.join(REPORTS_DIR, 'screenshots');
  mkdirSync(folder, { recursive: true });
  const ids = (testInfo.title.match(/TC_\d+/g) ?? []).join('_');
  writeFileSync(path.join(folder, `${ids}_${testInfo.testId.slice(-6)}_${name}.png`), screenshot);
}

export { expect };
