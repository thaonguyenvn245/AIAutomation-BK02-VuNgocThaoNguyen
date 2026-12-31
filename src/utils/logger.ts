import { appendFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { REPORTS_DIR } from './env.config';

const LOG_FILE = path.join(REPORTS_DIR, 'logs', 'test-run.log');

/** Chỉ ghi ra file để report không dính stdout. Không truyền mật khẩu, token hay cookie vào đây. */
function write(level: string, message: string): void {
  mkdirSync(path.dirname(LOG_FILE), { recursive: true });
  appendFileSync(LOG_FILE, `${new Date().toISOString()} [${process.env.TEST_PARALLEL_INDEX ?? '-'}] ${level} ${message}\n`);
}

export const logger = {
  info: (message: string) => write('INFO', message),
  warn: (message: string) => write('WARN', message),
  error: (message: string) => write('ERROR', message),
};
