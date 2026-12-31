import { z } from 'zod';
import type { ApiResult } from './http.model';

const JWT = /^[\w-]+\.[\w-]+\.[\w-]+$/;

/** Schema response theo Swagger. strictObject: thừa khoá là sai. */
export const MessageSchema = z.strictObject({ msg: z.string().min(1) });

export const TokenSchema = z.strictObject({
  msg: z.string().min(1),
  accessToken: z.string().regex(JWT),
  exp: z.string().min(1),
});

/** Lỗi dữ liệu: khoá của `fields` là tên field, giá trị là mảng chuỗi không rỗng. */
export const FieldErrorSchema = z.strictObject({
  msg: z.string().min(1),
  fields: z.record(z.string(), z.array(z.string().min(1)).min(1)),
});

export const ProfileUpdatedSchema = z.strictObject({ msg: z.string().min(1), requireLogin: z.boolean() });

export const MeSchema = z.strictObject({
  id: z.string().min(1),
  name: z.string(),
  email: z.string(),
  avatarUrl: z.string(),
  phone: z.string(),
  address: z.string(),
  config: z.unknown(),
});

export interface LoginResult extends ApiResult {
  accessToken: string;
  refreshToken: string;
}
