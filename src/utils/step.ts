import { test } from '@playwright/test';
import { logger } from './logger';

function insideTest(): boolean {
  try {
    test.info();
    return true;
  } catch {
    return false;
  }
}

/** Ghi log và đánh dấu step trong report. Ngoài test (setup, teardown) thì chỉ ghi log. */
export async function step<T>(name: string, run: () => T | Promise<T>): Promise<T> {
  logger.info(name);
  return insideTest() ? test.step(name, async () => run()) : run();
}

export const arrange = <T>(name: string, run: () => T | Promise<T>) => step(`Arrange: ${name}`, run);
export const act = <T>(name: string, run: () => T | Promise<T>) => step(`Act: ${name}`, run);
export const assert = <T>(name: string, run: () => T | Promise<T>) => step(`Assert: ${name}`, run);
