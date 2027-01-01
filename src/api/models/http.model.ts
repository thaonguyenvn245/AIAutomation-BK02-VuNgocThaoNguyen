export interface RequestOptions {
  /** Access token, gửi thành `Authorization: Bearer <token>`. */
  token?: string;
  /** Giá trị header Authorization nguyên văn, cho các ca token sai định dạng. */
  authorization?: string;
  cookies?: Record<string, string>;
  encoding?: 'json' | 'form' | 'multipart';
}

export interface SetCookie {
  name: string;
  value: string;
  /** Tên thuộc tính viết thường; cờ không có giá trị (HttpOnly, Secure) là chuỗi rỗng. */
  attributes: Record<string, string>;
}

export interface ApiResult {
  method: string;
  path: string;
  status: number;
  durationMs: number;
  body: any;
  setCookies: SetCookie[];
}

/** Body dạng chuỗi để ghi vào report. Report là công khai nên che mọi giá trị token. */
export function describeBody(body: unknown, indent?: number): string {
  return JSON.stringify(body, (key, value) => (/token$/i.test(key) && typeof value === 'string' ? '***' : value), indent);
}

/** Tên và cờ của từng cookie, không có giá trị: cookie chứa token mà report là công khai. */
export function describeCookies(cookies: SetCookie[]): string {
  return cookies.map(({ name, attributes }) => `Set-Cookie: ${name}=***; ${JSON.stringify(attributes)}`).join('\n');
}

export type RequestBody = Record<string, unknown>;
