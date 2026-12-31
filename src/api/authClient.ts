import { request } from '@playwright/test';
import { apiUrl, assertSafePrefix } from '../utils/env';

/** Mật khẩu dùng cho tài khoản do test tự tạo, theo TC gốc. */
export const TEST_PASSWORD = 'Auto@12345';
export const NEW_TEST_PASSWORD = 'Moi@67890';

export interface RequestOptions {
  /** Access token, gửi thành `Authorization: Bearer <token>`. */
  token?: string;
  /** Giá trị header Authorization nguyên văn, cho các ca token sai định dạng. */
  authorization?: string;
  /** Cookie gửi kèm request. */
  cookies?: Record<string, string>;
  encoding?: 'json' | 'form' | 'multipart';
}

export interface ApiResult {
  status: number;
  body: any;
  setCookies: SetCookie[];
}

export interface SetCookie {
  name: string;
  value: string;
  /** Tên thuộc tính viết thường; cờ không có giá trị (HttpOnly, Secure) là chuỗi rỗng. */
  attributes: Record<string, string>;
}

export interface LoginResult extends ApiResult {
  accessToken: string;
  refreshToken: string;
}

export interface UserSummary {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
}

type Body = Record<string, unknown>;

function parseSetCookie(header: string): SetCookie {
  const [pair = '', ...rest] = header.split(';').map((part) => part.trim());
  const split = (part: string): [string, string] => {
    const index = part.indexOf('=');
    return index < 0 ? [part, ''] : [part.slice(0, index), part.slice(index + 1)];
  };
  const [name, value] = split(pair);
  return {
    name,
    value,
    attributes: Object.fromEntries(rest.map(split).map(([key, val]) => [key.toLowerCase(), val])),
  };
}

/**
 * E2E_KEEP_USER=1 giữ lại tài khoản của luồng e2e để bước Appium Android dùng tiếp.
 * Lượt chạy bất kỳ không bật cờ này sẽ dọn nó.
 */
export function isKeptForAppium(email: string): boolean {
  return process.env.E2E_KEEP_USER === '1' && email.toLowerCase().startsWith(`${process.env.BK02_PREFIX}e2e_`.toLowerCase());
}

/**
 * Bọc các endpoint AUTH. Client không giữ trạng thái: mỗi request dùng một context mới,
 * nên cookie chỉ được gửi khi test truyền vào tường minh.
 *
 * Các hàm trả về status và body nguyên trạng, không tự ném lỗi khi server từ chối.
 */
export class AuthClient {
  constructor(private readonly baseURL: string = apiUrl()) {}

  async send(method: string, path: string, data?: Body, options: RequestOptions = {}): Promise<ApiResult> {
    const headers: Record<string, string> = { Accept: 'application/json' };
    const authorization = options.authorization ?? (options.token && `Bearer ${options.token}`);
    if (authorization) headers.Authorization = authorization;
    if (options.cookies) {
      headers.Cookie = Object.entries(options.cookies)
        .map(([name, value]) => `${name}=${value}`)
        .join('; ');
    }

    const payload =
      data === undefined
        ? {}
        : options.encoding === 'form'
          ? { form: data as Record<string, string> }
          : options.encoding === 'multipart'
            ? { multipart: data as Record<string, string> }
            : { data };

    const context = await request.newContext({ baseURL: this.baseURL });
    try {
      const response = await context.fetch(path, { method, headers, timeout: 10_000, ...payload });
      const text = await response.text();
      let body: unknown = text;
      try {
        body = JSON.parse(text);
      } catch {
        // Giữ nguyên text để thông báo lỗi của test hiển thị được nội dung thật.
      }
      return {
        status: response.status(),
        body,
        setCookies: response
          .headersArray()
          .filter((header) => header.name.toLowerCase() === 'set-cookie')
          .map((header) => parseSetCookie(header.value)),
      };
    } finally {
      await context.dispose();
    }
  }

  register(data: Body, options?: RequestOptions): Promise<ApiResult> {
    return this.send('POST', '/api/register', data, options);
  }

  async login(data: Body, options?: RequestOptions): Promise<LoginResult> {
    const result = await this.send('POST', '/api/login', data, options);
    return {
      ...result,
      accessToken: result.body?.accessToken ?? '',
      refreshToken: result.setCookies.find((cookie) => cookie.name === 'refetchToken')?.value ?? '',
    };
  }

  /** Endpoint của hệ thống viết là `refetch-token`. */
  refresh(refreshToken?: string, options: RequestOptions = {}): Promise<ApiResult> {
    const cookies = refreshToken === undefined ? options.cookies : { ...options.cookies, refetchToken: refreshToken };
    return this.send('POST', '/api/refetch-token', undefined, { ...options, cookies });
  }

  me(options?: RequestOptions): Promise<ApiResult> {
    return this.send('GET', '/api/me', undefined, options);
  }

  updateProfile(data: Body, options?: RequestOptions): Promise<ApiResult> {
    return this.send('PATCH', '/api/profile', data, options);
  }

  changePassword(token: string, oldPassword: string, newPassword: string): Promise<ApiResult> {
    return this.updateProfile({ password: newPassword, password_old: oldPassword }, { token });
  }

  logout(options?: RequestOptions): Promise<ApiResult> {
    return this.send('DELETE', '/api/logout', undefined, options);
  }

  updateUser(id: string, data: Body, options?: RequestOptions): Promise<ApiResult> {
    return this.send('PATCH', `/api/user/${encodeURIComponent(id)}`, data, options);
  }

  deleteUser(id: string, options?: RequestOptions): Promise<ApiResult> {
    return this.send('DELETE', `/api/user/${encodeURIComponent(id)}`, undefined, options);
  }

  /** Tìm người dùng theo chuỗi có trong tên, email, điện thoại hoặc địa chỉ. Endpoint này công khai. */
  async findUsers(search: string): Promise<UserSummary[]> {
    const users: UserSummary[] = [];
    for (let page = 1, totalPage = 1; page <= totalPage; page++) {
      const query = new URLSearchParams({ search, page: `${page}`, limit: '1000', sort: 'createdAt', sortBy: 'asc' });
      let { status, body } = await this.send('GET', `/api/user?${query}`);
      // Server có lúc trả 400 "not a valid query" hoặc 500 cho request hợp lệ trong vài giây, gửi lại sau thì được.
      for (let attempt = 1; (status === 400 || status >= 500) && attempt < 6; attempt++) {
        await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
        ({ status, body } = await this.send('GET', `/api/user?${query}`));
      }
      if (status !== 200) throw new Error(`GET /api/user trả ${status}: ${JSON.stringify(body)}`);
      users.push(...body.list);
      totalPage = body.pagination.totalPage;
    }
    return users;
  }

  /**
   * Xoá người dùng có tên hoặc email bắt đầu bằng prefix.
   *
   * Mỗi tài khoản chỉ được tự xoá chính mình (người khác xoá nhận 403), nên phải đăng nhập
   * từng tài khoản bằng mật khẩu test. Tài khoản dùng mật khẩu khác sẽ được báo lại, không xoá được.
   */
  async deleteUsersByPrefix(prefix: string): Promise<{ deleted: number; errors: string[] }> {
    assertSafePrefix(prefix);
    // Tài khoản A và B trong .env là tài khoản cố định, không được xoá dù trùng prefix.
    const keep = new Set(
      [process.env.USER_A_EMAIL, process.env.USER_B_EMAIL].map((email) => email?.trim().toLowerCase()),
    );
    const users = (await this.findUsers(prefix)).filter(
      ({ name, email }) =>
        (name.startsWith(prefix) || email.toLowerCase().startsWith(prefix.toLowerCase())) &&
        !keep.has(email.toLowerCase()) &&
        !isKeptForAppium(email),
    );

    let deleted = 0;
    const errors: string[] = [];
    for (const user of users) {
      try {
        const reason = await this.deleteOwnAccount(user);
        if (reason) errors.push(`người dùng ${user.email}: ${reason}`);
        else deleted++;
      } catch (error) {
        errors.push(`người dùng ${user.email}: ${String(error)}`);
      }
    }
    return { deleted, errors };
  }

  /** Trả về lý do nếu không xoá được. */
  private async deleteOwnAccount({ id, email }: UserSummary): Promise<string | undefined> {
    for (const password of [TEST_PASSWORD, NEW_TEST_PASSWORD]) {
      const { accessToken } = await this.login({ email, password });
      if (!accessToken) continue;
      const { status, body } = await this.deleteUser(id, { token: accessToken });
      return status === 200 ? undefined : `${status} ${JSON.stringify(body)}`;
    }
    return 'không đăng nhập được bằng mật khẩu test';
  }
}
