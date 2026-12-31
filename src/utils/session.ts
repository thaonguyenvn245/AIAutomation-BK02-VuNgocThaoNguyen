import { request, type APIRequestContext } from '@playwright/test';
import { apiUrl, type Account } from './env';

type StorageState = Awaited<ReturnType<APIRequestContext['storageState']>>;

export interface Session {
  accessToken: string;
  /** Cookie và localStorage giống như sau khi đăng nhập trên web. */
  storageState: StorageState;
}

export async function login(account: Account): Promise<Session> {
  const context = await request.newContext({ baseURL: apiUrl() });
  try {
    const response = await context.post('/api/login', {
      data: { email: account.email, password: account.password },
    });
    if (!response.ok()) {
      throw new Error(`Đăng nhập ${account.email} thất bại: ${response.status()} ${await response.text()}`);
    }
    const { accessToken } = (await response.json()) as { accessToken?: string };
    if (!accessToken) {
      throw new Error(`Đăng nhập ${account.email} không trả về accessToken`);
    }

    const { cookies } = await context.storageState();
    return {
      accessToken,
      storageState: {
        cookies,
        origins: [
          {
            origin: new URL(apiUrl()).origin,
            localStorage: [{ name: 'accessToken', value: accessToken }],
          },
        ],
      },
    };
  } finally {
    await context.dispose();
  }
}

/** API chỉ nhận token qua header Authorization, không đọc cookie. */
export function newApiContext(session: Session): Promise<APIRequestContext> {
  return request.newContext({
    baseURL: apiUrl(),
    storageState: session.storageState,
    extraHTTPHeaders: { Authorization: `Bearer ${session.accessToken}` },
  });
}
