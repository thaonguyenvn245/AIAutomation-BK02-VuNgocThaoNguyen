import { getPrefix } from '../utils/env.config';
import { cleanupByPrefix, findByPrefix, findLeftoverBooks } from './cleanup';

/** npm run cleanup: xoá mọi tài khoản mang mã học viên từ các lượt trước. Thêm `-- --check` để chỉ đếm. */
async function main(): Promise<void> {
  const checkOnly = process.argv.includes('--check');
  let remaining = 0;
  for (const prefix of [getPrefix('A'), getPrefix('B')]) {
    const deleted = checkOnly ? 0 : await cleanupByPrefix(prefix);
    const [users, books] = [await findByPrefix(prefix), await findLeftoverBooks(prefix)];
    remaining += users.length + books.length;
    process.stdout.write(`${prefix}: đã xoá ${deleted}, còn ${users.length} người dùng, ${books.length} sách\n`);
  }
  if (remaining > 0) process.exitCode = 1;
}

void main();
