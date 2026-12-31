export type AccountName = 'A' | 'B';

export interface Account {
  email: string;
  password: string;
}

export function apiUrl(): string {
  return process.env.BK02_API_URL || 'https://book.anhtester.com';
}

/** Trả về undefined khi .env chưa điền đủ email và mật khẩu. */
export function findAccount(name: AccountName): Account | undefined {
  const email = process.env[`USER_${name}_EMAIL`];
  const password = process.env[`USER_${name}_PASSWORD`];
  return email && password ? { email, password } : undefined;
}

export function getAccount(name: AccountName): Account {
  const account = findAccount(name);
  if (!account) {
    throw new Error(`Thiếu USER_${name}_EMAIL hoặc USER_${name}_PASSWORD trong .env`);
  }
  return account;
}

/**
 * Hệ thống là production và tài khoản nào cũng xoá được dữ liệu của người khác,
 * nên từ chối prefix rỗng hoặc quá chung.
 */
export function getPrefix(): string {
  const prefix = process.env.BK02_PREFIX ?? '';
  assertSafePrefix(prefix);
  return prefix;
}

export function assertSafePrefix(prefix: string): void {
  if (!/^BK02_\w{2,}$/.test(prefix)) {
    throw new Error(`Prefix "${prefix}" không an toàn: phải bắt đầu bằng BK02_ và có thêm ít nhất 2 ký tự`);
  }
}
