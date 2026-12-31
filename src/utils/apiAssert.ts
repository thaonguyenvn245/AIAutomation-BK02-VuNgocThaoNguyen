import { expect } from '@playwright/test';
import { z } from 'zod';
import { FieldErrorSchema } from '../api/models/auth.model';
import { describeBody, type ApiResult } from '../api/models/http.model';
import { config } from './env.config';

/** Kiểm đủ ba mặt của một response: status, schema và thời gian phản hồi. */
export function expectResponse(result: ApiResult, status: number, schema: z.ZodType): void {
  const label = `${result.method} ${result.path}`;
  expect(result.status, `${label}: ${describeBody(result.body)}`).toBe(status);
  const parsed = schema.safeParse(result.body);
  expect(parsed.success, `${label} sai schema: ${parsed.error ? z.prettifyError(parsed.error) : ''}`).toBe(true);
  expect(result.durationMs, `${label} phản hồi chậm`).toBeLessThanOrEqual(config.maxResponseMs);
}

/** Lỗi kiểm tra dữ liệu: 422 `Invalid data.` và `fields.<field>` chứa thông báo. */
export function expectFieldError(result: ApiResult, field: string, message: string | RegExp = /./): void {
  expectResponse(result, 422, FieldErrorSchema);
  expect(result.body.msg).toBe('Invalid data.');
  expect(result.body.fields[field]).toEqual(expect.arrayContaining([expect.stringMatching(message)]));
}

export function cookiesOf(result: ApiResult, name: string) {
  return result.setCookies.filter((cookie) => cookie.name === name);
}
