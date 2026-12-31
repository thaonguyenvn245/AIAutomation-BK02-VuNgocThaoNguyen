import { randomBytes, randomInt } from 'node:crypto';
import { getRunPrefix, type AccountName } from './env.config';

/** Sinh dữ liệu duy nhất, luôn mang mã học viên và mã lượt chạy: BK02_Nguyen01_<lượt>_<nhãn>_<ngẫu nhiên>. */
export const TestDataGenerator = {
  id: (bytes = 4): string => randomBytes(bytes).toString('hex'),

  username(label: string, account: AccountName = 'A'): string {
    return `${getRunPrefix(account)}${label}_${this.id()}`;
  },

  email(label: string, account: AccountName = 'A'): string {
    return `${this.username(label, account)}@auto.test`.toLowerCase();
  },

  phone: (): string => `09${randomInt(10_000_000, 100_000_000)}`,

  /** Viết hoa chữ đầu mỗi cụm, dùng cho các TC không phân biệt hoa thường. */
  mixedCase: (text: string): string => text.replace(/[a-z]+/g, (word) => word.charAt(0).toUpperCase() + word.slice(1)),
};
