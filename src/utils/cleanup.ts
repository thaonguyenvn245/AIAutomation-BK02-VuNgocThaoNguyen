import { request, type APIRequestContext } from '@playwright/test';
import { AuthClient } from '../api/authClient';
import { apiUrl, assertSafePrefix, findAccount, getPrefix } from './env';
import { login, newApiContext } from './session';

interface Target {
  label: string;
  path: string;
}

interface ListResponse<T> {
  list: T[];
  pagination: { totalPage?: number };
}

const PAGE_SIZE = 1000;

/** Đọc hết các trang trước khi xoá, vì xoá giữa chừng làm lệch trang. */
async function listAll<T>(api: APIRequestContext, path: string, search: string): Promise<T[]> {
  const items: T[] = [];
  for (let page = 1, totalPage = 1; page <= totalPage; page++) {
    const get = () => api.get(path, { params: { search, page, limit: PAGE_SIZE, sort: 'createdAt', sortBy: 'asc' } });
    let response = await get();
    // Lỗi 400 / 500 tạm thời của server: gửi lại sau một lúc.
    for (let attempt = 1; (response.status() === 400 || response.status() >= 500) && attempt < 6; attempt++) {
      await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
      response = await get();
    }
    if (!response.ok()) {
      throw new Error(`GET ${path} trả ${response.status()}: ${await response.text()}`);
    }
    const body = (await response.json()) as ListResponse<T>;
    items.push(...body.list);
    totalPage = body.pagination.totalPage ?? 1;
  }
  return items;
}

async function findBooks(api: APIRequestContext, prefix: string): Promise<Target[]> {
  const books = await listAll<{ id: string; name: string }>(api, '/api/book', prefix);
  return books
    .filter((book) => book.name.startsWith(prefix))
    .map((book) => ({ label: `sách ${book.name}`, path: `/api/book/${encodeURIComponent(book.id)}` }));
}

async function findPromotions(api: APIRequestContext, prefix: string): Promise<Target[]> {
  const promotions = await listAll<{ id: string; name: string; code: string }>(api, '/api/promotion-book', prefix);
  return promotions
    .filter((promo) => promo.name.startsWith(prefix) || promo.code.startsWith(prefix))
    .map((promo) => ({
      label: `khuyến mãi ${promo.name}`,
      path: `/api/promotion-book/${encodeURIComponent(promo.id)}`,
    }));
}

async function findCategories(api: APIRequestContext, prefix: string): Promise<Target[]> {
  const response = await api.get('/api/category-book');
  if (!response.ok()) {
    throw new Error(`GET /api/category-book trả ${response.status()}: ${await response.text()}`);
  }
  const { list } = (await response.json()) as ListResponse<{ name: string }>;
  return list
    .filter((category) => category.name.startsWith(prefix))
    .map((category) => ({
      label: `danh mục ${category.name}`,
      path: `/api/category-book/${encodeURIComponent(category.name)}`,
    }));
}

/**
 * Xoá qua API mọi sách, khuyến mãi, danh mục và người dùng có tên (hoặc email, mã) bắt đầu bằng prefix.
 * Một bước lỗi không chặn các bước sau; mọi lỗi được gộp và ném ra ở cuối.
 *
 * @returns số bản ghi đã xoá
 */
export async function cleanupTestData(api: APIRequestContext, prefix: string = getPrefix()): Promise<number> {
  assertSafePrefix(prefix);
  const errors: string[] = [];
  let deleted = 0;

  // Sách trước danh mục: danh mục còn sách thì không xoá được.
  for (const find of [findBooks, findPromotions, findCategories]) {
    try {
      for (const target of await find(api, prefix)) {
        try {
          const response = await api.delete(target.path);
          if (response.ok()) {
            deleted++;
          } else if (response.status() !== 404) {
            // 404: test đã tự xoá bản ghi này.
            errors.push(`${target.label}: ${response.status()} ${await response.text()}`);
          }
        } catch (error) {
          errors.push(`${target.label}: ${String(error)}`);
        }
      }
    } catch (error) {
      errors.push(String(error));
    }
  }

  try {
    const users = await new AuthClient().deleteUsersByPrefix(prefix);
    deleted += users.deleted;
    errors.push(...users.errors);
  } catch (error) {
    errors.push(String(error));
  }

  if (errors.length > 0) {
    throw new Error(`Đã xoá ${deleted} bản ghi "${prefix}", còn ${errors.length} lỗi:\n- ${errors.join('\n- ')}`);
  }
  return deleted;
}

/**
 * Chạy một đoạn test rồi luôn dọn dữ liệu, kể cả khi đoạn đó ném lỗi.
 *
 * Bắt buộc truyền prefix riêng của test (VD `${getPrefix()}TC062_`): các worker chạy song song,
 * dọn bằng prefix chung sẽ xoá dữ liệu của test khác đang chạy.
 */
export async function withCleanup<T>(
  api: APIRequestContext,
  testPrefix: string,
  run: () => Promise<T>,
): Promise<T> {
  const basePrefix = getPrefix();
  if (!testPrefix.startsWith(basePrefix) || testPrefix === basePrefix) {
    throw new Error(`Prefix của test phải dài hơn và bắt đầu bằng "${basePrefix}", nhận được "${testPrefix}"`);
  }

  let testFailed = true;
  try {
    const result = await run();
    testFailed = false;
    return result;
  } finally {
    try {
      await cleanupTestData(api, testPrefix);
    } catch (error) {
      // Test đã fail thì giữ nguyên lỗi gốc, không để lỗi dọn dẹp che mất.
      if (!testFailed) throw error;
      console.error(`[cleanup] ${String(error)}`);
    }
  }
}

/** Playwright gọi hàm này một lần sau mỗi lượt chạy (globalTeardown). */
export default async function globalTeardown(): Promise<void> {
  const prefix = getPrefix();
  const account = findAccount('A') ?? findAccount('B');
  // Chưa có tài khoản A/B vẫn dọn được người dùng test (tự xoá chính mình).
  // Sách, khuyến mãi, danh mục còn sót khi đó sẽ bị báo lỗi 401 thay vì bị bỏ qua âm thầm.
  const api = account ? await newApiContext(await login(account)) : await request.newContext({ baseURL: apiUrl() });
  try {
    const deleted = await cleanupTestData(api, prefix);
    console.log(`[cleanup] Đã xoá ${deleted} bản ghi có prefix "${prefix}".`);
  } finally {
    await api.dispose();
  }
}
