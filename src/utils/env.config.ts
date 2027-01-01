import { randomBytes, randomInt } from 'node:crypto';
import path from 'node:path';
import dotenv from 'dotenv';

export const ROOT_DIR = path.resolve(__dirname, '../..');
export const REPORTS_DIR = path.join(ROOT_DIR, 'reports');

dotenv.config({ path: path.join(ROOT_DIR, '.env'), quiet: true });

// Giá trị sinh một lần ở tiến trình chính; worker và teardown kế thừa qua process.env.
process.env.BK02_RUN_ID ||= shortCode(4);
process.env.TEST_USER_PASSWORD ||= `Auto@${randomBytes(5).toString('hex')}`;
process.env.TEST_USER_NEW_PASSWORD ||= `Moi@${randomBytes(5).toString('hex')}`;

export type AccountName = 'A' | 'B';

/** Mã ngẫu nhiên gồm chữ thường và số. */
export function shortCode(length: number): string {
  return randomInt(36 ** length).toString(36).padStart(length, '0');
}

export const config = {
  baseURL: process.env.BK02_API_URL || 'https://book.anhtester.com',
  workers: positiveInt('WORKERS', 5),
  maxResponseMs: positiveInt('API_MAX_RESPONSE_MS', 10_000),
  /** Mật khẩu của tài khoản do test tự tạo. Để trống trong .env thì mỗi lượt chạy tự sinh. */
  userPassword: process.env.TEST_USER_PASSWORD as string,
  newUserPassword: process.env.TEST_USER_NEW_PASSWORD as string,
  appiumPort: positiveInt('APPIUM_PORT', 4723),
  /** Để trống thì Appium tự chọn thiết bị đang kết nối. */
  androidUdid: process.env.ANDROID_UDID,
};

function positiveInt(name: string, fallback: number): number {
  const value = Number(process.env[name] || fallback);
  if (!Number.isInteger(value) || value < 1) throw new Error(`${name} phải là số nguyên dương, nhận được "${process.env[name]}"`);
  return value;
}

/** Tiền tố mã học viên: A là tài khoản chính, B là tài khoản phụ. */
export function getPrefix(account: AccountName = 'A'): string {
  const prefix = (account === 'A' ? process.env.BK02_PREFIX : process.env.BK02_PREFIX_B) || `Nguyen0${account === 'A' ? 1 : 2}_`;
  assertSafePrefix(prefix);
  return prefix;
}

/** Tên hiển thị của tài khoản test: Nguyen01_a, Nguyen02_b. Nhiều tài khoản có thể trùng tên, chỉ email là duy nhất. */
export function getUserName(account: AccountName = 'A'): string {
  return `${getPrefix(account)}${account.toLowerCase()}`;
}

/** Phần đầu email của riêng lượt chạy này, để hai lượt chạy cùng lúc (máy và CI) không dọn nhầm của nhau. */
export function getRunPrefix(account: AccountName = 'A'): string {
  return `${getUserName(account)}_${process.env.BK02_RUN_ID}`;
}

/**
 * Hệ thống là production dùng chung: chỉ tìm và xoá theo đúng mã học viên.
 * Dấu `_` là bắt buộc, để không đụng tài khoản cố định tên `Nguyen01`, `Nguyen02`.
 */
export function assertSafePrefix(prefix: string): void {
  if (!/^Nguyen0[12]_\w*$/.test(prefix)) {
    throw new Error(`Prefix "${prefix}" không an toàn: phải bắt đầu bằng Nguyen01_ hoặc Nguyen02_`);
  }
}
