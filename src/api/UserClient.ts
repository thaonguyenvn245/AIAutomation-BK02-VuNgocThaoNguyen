import { expect } from '@playwright/test';
import { BaseClient } from './BaseClient';
import type { ApiResult, RequestBody, RequestOptions } from './models/http.model';
import type { UserSummary } from './models/user.model';

/** Các endpoint nhóm User Management. */
export class UserClient extends BaseClient {
  update(id: string, data: RequestBody, options?: RequestOptions): Promise<ApiResult> {
    return this.send('PATCH', `/api/user/${encodeURIComponent(id)}`, data, options);
  }

  delete(id: string, options?: RequestOptions): Promise<ApiResult> {
    return this.send('DELETE', `/api/user/${encodeURIComponent(id)}`, undefined, options);
  }

  get(id: string): Promise<ApiResult> {
    return this.send('GET', `/api/user/${encodeURIComponent(id)}`);
  }

  /** Tìm theo chuỗi có trong tên, email, điện thoại hoặc địa chỉ. Endpoint này công khai. */
  search(text: string): Promise<UserSummary[]> {
    return this.listAll('/api/user', text);
  }

  /** Đọc mọi trang của một endpoint danh sách. */
  async listAll<T>(path: string, search: string): Promise<T[]> {
    const items: T[] = [];
    for (let page = 1, totalPage = 1; page <= totalPage; page++) {
      const query = new URLSearchParams({ search, page: `${page}`, limit: '1000', sort: 'createdAt', sortBy: 'asc' });
      let result!: ApiResult;
      // Server có lúc trả 400 hoặc 500 cho request đọc hợp lệ trong vài giây (docs/bugs/_book-api/README.md).
      await expect(async () => {
        result = await this.send('GET', `${path}?${query}`);
        expect(result.status, `GET ${path}: ${JSON.stringify(result.body).slice(0, 200)}`).toBe(200);
      }).toPass({ intervals: [1_000, 2_000, 4_000], timeout: 40_000 });
      items.push(...result.body.list);
      totalPage = result.body.pagination.totalPage;
    }
    return items;
  }
}
