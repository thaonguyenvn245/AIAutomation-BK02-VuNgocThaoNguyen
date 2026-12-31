import { z } from 'zod';

export const UserSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  email: z.string(),
  phone: z.string(),
  address: z.string(),
  isActive: z.boolean(),
});

export type UserSummary = z.infer<typeof UserSchema>;

/** Tài khoản do test tự tạo. */
export interface TestUser {
  name: string;
  email: string;
  password: string;
  phone?: string;
  address?: string;
}
