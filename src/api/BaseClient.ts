import { request } from '@playwright/test';
import { config } from '../utils/env.config';
import { logger } from '../utils/logger';
import { step } from '../utils/step';
import type { ApiResult, RequestBody, RequestOptions, SetCookie } from './models/http.model';

function parseSetCookie(header: string): SetCookie {
  const split = (part: string): [string, string] => {
    const index = part.indexOf('=');
    return index < 0 ? [part, ''] : [part.slice(0, index), part.slice(index + 1)];
  };
  const [pair = '', ...rest] = header.split(';').map((part) => part.trim());
  const [name, value] = split(pair);
  return { name, value, attributes: Object.fromEntries(rest.map(split).map(([key, val]) => [key.toLowerCase(), val])) };
}

/**
 * Lớp gửi request dùng chung. Không giữ trạng thái: mỗi request một context mới,
 * nên token và cookie chỉ được gửi khi test truyền vào tường minh.
 * Trả status và body nguyên trạng, không tự ném lỗi khi server từ chối.
 */
export class BaseClient {
  /** Response gần nhất, để fixture đính kèm vào report. */
  lastResult?: ApiResult;

  async send(method: string, path: string, data?: RequestBody, options: RequestOptions = {}): Promise<ApiResult> {
    const endpoint = path.split('?')[0]!;
    return step(`${method} ${endpoint}`, async () => {
      const context = await request.newContext({ baseURL: config.baseURL });
      try {
        const startedAt = performance.now();
        const response = await context.fetch(path, {
          method,
          headers: this.headers(options),
          timeout: 30_000,
          ...this.payload(data, options.encoding),
        });
        const text = await response.text();
        const durationMs = Math.round(performance.now() - startedAt);
        logger.info(`${method} ${endpoint} -> ${response.status()} (${durationMs} ms)`);
        this.lastResult = {
          method,
          path: endpoint,
          status: response.status(),
          durationMs,
          body: parseJson(text),
          setCookies: response
            .headersArray()
            .filter(({ name }) => name.toLowerCase() === 'set-cookie')
            .map(({ value }) => parseSetCookie(value)),
        };
        return this.lastResult;
      } finally {
        await context.dispose();
      }
    });
  }

  private headers({ token, authorization, cookies }: RequestOptions): Record<string, string> {
    const headers: Record<string, string> = { Accept: 'application/json' };
    const auth = authorization ?? (token && `Bearer ${token}`);
    if (auth) headers.Authorization = auth;
    if (cookies) headers.Cookie = Object.entries(cookies).map(([name, value]) => `${name}=${value}`).join('; ');
    return headers;
  }

  private payload(data: RequestBody | undefined, encoding: RequestOptions['encoding'] = 'json') {
    if (data === undefined) return {};
    if (encoding === 'json') return { data };
    return { [encoding]: data as Record<string, string> };
  }
}

/** Giữ nguyên text khi không phải JSON, để thông báo lỗi của test hiện nội dung thật. */
function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}
