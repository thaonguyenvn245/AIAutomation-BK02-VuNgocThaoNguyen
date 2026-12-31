import { config, getRunPrefix } from '../utils/env.config';
import { cleanupByPrefix } from './cleanup';

/** Lưới an toàn sau mỗi lượt chạy: dọn tài khoản còn sót khi một test bị ngắt trước lúc tự dọn. */
export default async function globalTeardown(): Promise<void> {
  const keep = (email: string) => config.keepE2eUser && email.startsWith(`${getRunPrefix()}e2e`.toLowerCase());
  for (const account of ['A', 'B'] as const) await cleanupByPrefix(getRunPrefix(account), keep);
}
