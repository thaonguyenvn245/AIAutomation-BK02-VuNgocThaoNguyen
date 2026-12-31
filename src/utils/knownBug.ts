import { test } from '@playwright/test';
import * as allure from 'allure-js-commons';
import { logger } from './logger';

export const REPO_URL = 'https://github.com/thaonguyenvn245/AIAutomation-BK02-VuNgocThaoNguyen';
const BUG_DIR = 'docs/bugs/_book-api';

/** Mỗi lỗi trỏ tới file bug trong repo. */
export const KNOWN_BUGS = {
  F03: { title: 'F-03: cookie accessToken thiếu HttpOnly, Secure, SameSite', file: 'auth/api/BUG_auth_1798740001_TC080.md' },
  F16: { title: 'F-16: PATCH /api/profile từ chối body một phần', file: 'README.md' },
  F17: { title: 'F-17: refresh token còn dùng được sau đăng xuất', file: 'README.md' },
  F19: { title: 'F-19: thiếu email thì server dùng user@example.com (DEMO-AMB-2509)', file: 'auth/api/BUG_auth_1798740003_TC062.md' },
  AMB25: { title: 'AMB-BK-AUTH-25: đăng nhập xong mất query của redirect', file: 'auth/web/BUG_auth_1798740002_TC131.md' },
  AMB28: { title: 'AMB-BK-AUTH-28: Save Profile không gửi lại sau lần bị từ chối', file: 'README.md' },
  AMB29: { title: 'AMB-BK-AUTH-29: mở thẳng My Profile bị đẩy về Sign in', file: 'README.md' },
  AMB30: { title: 'AMB-BK-AUTH-30: Save cấu hình báo Invalid data.', file: 'README.md' },
  AMB33: { title: 'AMB-BK-AUTH-33: web chỉ chặn Name từ 251 ký tự', file: 'README.md' },
  REQ124: { title: 'REQ-BK-USER-124: hộp thoại Add user còn lỗi của lần trước (Android)', file: 'user/mobile/BUG_user_1798740004_TC141.md' },
} as const;

/**
 * Dùng cho TC @KnownBug. Assertion luôn giữ kỳ vọng đúng của TC gốc, không sửa cho xanh.
 * - Lỗi còn tái hiện: test.fail(), report ghi lỗi dự kiến kèm link bug.
 * - Lỗi không còn: test phải PASS thật, có annotation `known-bug-fixed`.
 * - Hỏng theo kiểu khác: test FAIL như thường, không bị che.
 */
export async function knownBug(key: keyof typeof KNOWN_BUGS, reproduced: boolean): Promise<void> {
  const { title, file } = KNOWN_BUGS[key];
  await allure.issue(`${REPO_URL}/blob/main/${BUG_DIR}/${file}`, title);
  test.info().annotations.push({ type: reproduced ? 'known-bug' : 'known-bug-fixed', description: title });
  logger.warn(`${reproduced ? 'Còn tái hiện' : 'Không còn tái hiện'}: ${title}`);
  test.fail(reproduced, title);
}

/** Dùng khi ứng dụng đã đổi hành vi sau lúc TC gốc được viết. Kỳ vọng gốc được ghi lại trong report. */
export async function specChanged(original: string, current: string): Promise<void> {
  const text = `TC gốc: ${original} → hiện hành: ${current}`;
  test.info().annotations.push({ type: 'spec-changed', description: text });
  await allure.parameter('Kỳ vọng đã đổi', text);
}
