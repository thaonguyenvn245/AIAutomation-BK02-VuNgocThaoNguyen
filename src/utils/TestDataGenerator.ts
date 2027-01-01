import { randomBytes, randomInt } from 'node:crypto';
import { getRunPrefix, getUserName, shortCode, type AccountName } from './env.config';

/** Dữ liệu test luôn mang mã học viên. Tên ngắn gọn, email kèm mã chống trùng (4 ký tự đầu là mã lượt chạy). */
export const TestDataGenerator = {
  id: (bytes = 4): string => randomBytes(bytes).toString('hex'),

  /** Nguyen01_a hoặc Nguyen02_b. */
  username: (account: AccountName = 'A'): string => getUserName(account),

  /** VD nguyen01_a_k7q2x9f3a@auto.test */
  email: (account: AccountName = 'A'): string => `${getRunPrefix(account)}${shortCode(5)}@auto.test`.toLowerCase(),

  phone: (): string => `09${randomInt(10_000_000, 100_000_000)}`,

  /** Viết hoa chữ đầu mỗi cụm, dùng cho các TC không phân biệt hoa thường. */
  mixedCase: (text: string): string => text.replace(/[a-z]+/g, (word) => word.charAt(0).toUpperCase() + word.slice(1)),
};
