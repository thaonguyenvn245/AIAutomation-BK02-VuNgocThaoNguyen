import { getRunPrefix } from '../utils/env.config';
import { cleanupByPrefix } from './cleanup';

/** Lưới an toàn sau mỗi lượt chạy: dọn tài khoản còn sót khi một test bị ngắt trước lúc tự dọn. */
export default async function globalTeardown(): Promise<void> {
  for (const account of ['A', 'B'] as const) await cleanupByPrefix(getRunPrefix(account));
}
