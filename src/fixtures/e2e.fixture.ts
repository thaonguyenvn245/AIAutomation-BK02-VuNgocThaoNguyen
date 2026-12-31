import { mergeTests } from '@playwright/test';
import { test as mobileTest } from './mobile.fixture';
import { test as webTest } from './web.fixture';

/** Ghép fixture Web và Android cho kịch bản liên nền tảng. */
export const test = mergeTests(webTest, mobileTest);
export { expect } from './base.fixture';
