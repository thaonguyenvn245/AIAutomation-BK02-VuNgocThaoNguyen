import { rmSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { config, getRunPrefix, REPORTS_DIR } from '../utils/env.config';
import { logger } from '../utils/logger';

/** Xoá kết quả cũ để report chỉ chứa lượt chạy này. */
export default function globalSetup(): void {
  for (const folder of ['allure-results', 'screenshots', 'logs']) {
    rmSync(path.join(REPORTS_DIR, folder), { recursive: true, force: true });
  }
  mkdirSync(path.join(REPORTS_DIR, 'allure-results'), { recursive: true });
  writeFileSync(
    path.join(REPORTS_DIR, 'allure-results', 'environment.properties'),
    [`BASE_URL=${config.baseURL}`, `RUN_PREFIX=${getRunPrefix()}`, `WORKERS=${config.workers}`, `NODE=${process.version}`, `CI=${process.env.CI ?? 'false'}`].join('\n'),
  );
  logger.info(`Bắt đầu lượt chạy ${getRunPrefix('A')} / ${getRunPrefix('B')}`);
}
