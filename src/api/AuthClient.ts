import { BaseClient } from './BaseClient';
import type { LoginResult } from './models/auth.model';
import type { ApiResult, RequestBody, RequestOptions } from './models/http.model';

/** Các endpoint nhóm Authentication Management. */
export class AuthClient extends BaseClient {
  register(data: RequestBody, options?: RequestOptions): Promise<ApiResult> {
    return this.send('POST', '/api/register', data, options);
  }

  async login(data: RequestBody, options?: RequestOptions): Promise<LoginResult> {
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

  updateProfile(data: RequestBody, options?: RequestOptions): Promise<ApiResult> {
    return this.send('PATCH', '/api/profile', data, options);
  }

  changePassword(token: string, oldPassword: string, newPassword: string): Promise<ApiResult> {
    return this.updateProfile({ password: newPassword, password_old: oldPassword }, { token });
  }

  logout(options?: RequestOptions): Promise<ApiResult> {
    return this.send('DELETE', '/api/logout', undefined, options);
  }
}
