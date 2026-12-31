import { expect } from '@playwright/test';
import { AuthClient } from '../api/AuthClient';
import type { TestUser, UserSummary } from '../api/models/user.model';
import { UserClient } from '../api/UserClient';
import { assertSafePrefix, config } from '../utils/env.config';
import { logger } from '../utils/logger';

const auth = new AuthClient();
const users = new UserClient();

/**
 * Xoá một tài khoản do test tạo. Mỗi tài khoản chỉ tự xoá được chính mình, nên phải đăng nhập bằng chính nó.
 * Trả false khi không đăng nhập được (chưa từng đăng ký, hoặc đã bị xoá).
 */
export async function deleteAccount(email: string, passwords: string[]): Promise<boolean> {
  let deleted = false;
  // Server có lúc trả 400 hoặc 500 cho request hợp lệ trong vài giây, nên bước dọn được phép thử lại.
  await expect(async () => {
    for (const password of new Set(passwords)) {
      const session = await auth.login({ email, password });
      expect([200, 401], `đăng nhập ${email} để dọn`).toContain(session.status);
      if (session.status === 401) continue;
      const me = await auth.me({ token: session.accessToken });
      const result = await users.delete(me.body.id, { token: session.accessToken });
      expect(result.status, `xoá ${email}: ${JSON.stringify(result.body)}`).toBe(200);
      deleted = true;
      return;
    }
  }).toPass({ intervals: [1_000, 2_000, 4_000], timeout: 40_000 });
  return deleted;
}

export function deleteTestUser({ email, password }: TestUser): Promise<boolean> {
  return deleteAccount(email, [password, config.userPassword, config.newUserPassword]);
}

/** Tìm bản ghi có tên hoặc email bắt đầu bằng tiền tố. */
export async function findByPrefix(prefix: string): Promise<UserSummary[]> {
  assertSafePrefix(prefix);
  const starts = (text: string) => text.toLowerCase().startsWith(prefix.toLowerCase());
  // Tài khoản cố định trong .env không phải dữ liệu test.
  const keep = [process.env.USER_A_EMAIL, process.env.USER_B_EMAIL].filter(Boolean).map((email) => email!.toLowerCase());
  return (await users.search(prefix)).filter(
    ({ name, email }) => (starts(name) || starts(email)) && !keep.includes(email.toLowerCase()),
  );
}

export async function findLeftoverBooks(prefix: string): Promise<string[]> {
  assertSafePrefix(prefix);
  const books = await users.listAll<{ name: string }>('/api/book', prefix);
  return books.map(({ name }) => name).filter((name) => name.toLowerCase().startsWith(prefix.toLowerCase()));
}

/** Xoá mọi tài khoản mang tiền tố, trừ những email được giữ lại. Ném lỗi nếu còn sót. */
export async function cleanupByPrefix(prefix: string, keepEmail: (email: string) => boolean = () => false): Promise<number> {
  const targets = (await findByPrefix(prefix)).filter(({ email }) => !keepEmail(email));
  const failed: string[] = [];
  for (const { email } of targets) {
    if (!(await deleteAccount(email, [config.userPassword, config.newUserPassword]))) failed.push(email);
  }
  logger.info(`Dọn "${prefix}": xoá ${targets.length - failed.length}, còn ${failed.length}`);
  if (failed.length > 0) throw new Error(`Không xoá được (mật khẩu khác TEST_USER_PASSWORD?): ${failed.join(', ')}`);
  return targets.length;
}
