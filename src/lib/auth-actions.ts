'use server';

import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db, schema } from '@/db/client';
import { createSession, destroySession, hashPassword, verifyPassword } from './auth';

const registerSchema = z.object({
  email: z.string().trim().toLowerCase().email('Invalid email'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(200),
  fullName: z.string().trim().min(1, 'Full name is required').max(120),
  preferredLanguage: z.enum(['en', 'zh-CN', 'zh-TW']).default('zh-CN'),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Invalid email'),
  password: z.string().min(1).max(200),
});

export interface AuthActionResult {
  ok: boolean;
  error?: string;
}

export async function registerAction(input: unknown): Promise<AuthActionResult> {
  try {
    const parsed = registerSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' };

    const { email, password, fullName, preferredLanguage } = parsed.data;

    const [existing] = await db
      .select({ id: schema.users.id })
      .from(schema.users)
      .where(eq(schema.users.email, email))
      .limit(1);
    if (existing) return { ok: false, error: 'An account with this email already exists' };

    const passwordHash = await hashPassword(password);
    const [user] = await db
      .insert(schema.users)
      .values({ email, passwordHash, fullName, preferredLanguage })
      .returning({ id: schema.users.id });

    await createSession(user.id);
    return { ok: true };
  } catch (err) {
    console.error('[registerAction]', err);
    return { ok: false, error: 'Registration failed. Please try again.' };
  }
}

export async function loginAction(input: unknown): Promise<AuthActionResult> {
  try {
    const parsed = loginSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' };

    const { email, password } = parsed.data;

    const [user] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, email))
      .limit(1);
    if (!user) return { ok: false, error: 'Invalid email or password' };

    const ok = await verifyPassword(password, user.passwordHash);
    if (!ok) return { ok: false, error: 'Invalid email or password' };

    await createSession(user.id);
    return { ok: true };
  } catch (err) {
    console.error('[loginAction]', err);
    return { ok: false, error: 'Sign-in failed. Please try again.' };
  }
}

export async function logoutAction(): Promise<void> {
  await destroySession();
}
