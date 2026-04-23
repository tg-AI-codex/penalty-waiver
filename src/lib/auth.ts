import 'server-only';
import { cookies } from 'next/headers';
import { eq } from 'drizzle-orm';
import { createHash, randomBytes } from 'crypto';
import bcrypt from 'bcryptjs';
import { db, schema } from '@/db/client';
import { SESSION_COOKIE_NAME } from './session-cookie';

const SESSION_COOKIE = SESSION_COOKIE_NAME;
const SESSION_TTL_DAYS = 30;
const BCRYPT_ROUNDS = 12;

import type { UserRole } from '@/db/schema';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  preferredLanguage: string;
  role: UserRole;
}

function hashToken(raw: string): string {
  return createHash('sha256').update(raw).digest('hex');
}

function generateToken(): string {
  return randomBytes(32).toString('base64url');
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, BCRYPT_ROUNDS);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export async function createSession(userId: string): Promise<string> {
  const rawToken = generateToken();
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);

  await db.insert(schema.sessions).values({
    userId,
    tokenHash,
    expiresAt,
  });

  const store = await cookies();
  // `COOKIE_SECURE=true` should only be set once the site is served over HTTPS.
  // On plain HTTP deployments a secure cookie is silently dropped by the browser,
  // which looks like a silent login failure.
  const secure = process.env.COOKIE_SECURE === 'true';
  store.set(SESSION_COOKIE, rawToken, {
    httpOnly: true,
    secure,
    sameSite: 'lax',
    path: '/',
    expires: expiresAt,
  });

  return rawToken;
}

export async function readSessionToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(SESSION_COOKIE)?.value ?? null;
}

export async function readSessionTokenFromHeader(
  cookieHeader: string | null | undefined,
): Promise<string | null> {
  if (!cookieHeader) return null;
  const match = cookieHeader.split(';').find((c) => c.trim().startsWith(`${SESSION_COOKIE}=`));
  if (!match) return null;
  return match.split('=')[1]?.trim() ?? null;
}

export async function getSessionUser(rawToken: string | null | undefined): Promise<AuthUser | null> {
  if (!rawToken) return null;
  const tokenHash = hashToken(rawToken);

  const [row] = await db
    .select({
      user: schema.users,
      expiresAt: schema.sessions.expiresAt,
    })
    .from(schema.sessions)
    .innerJoin(schema.users, eq(schema.sessions.userId, schema.users.id))
    .where(eq(schema.sessions.tokenHash, tokenHash))
    .limit(1);

  if (!row) return null;
  if (row.expiresAt.getTime() < Date.now()) return null;

  return {
    id: row.user.id,
    email: row.user.email,
    fullName: row.user.fullName,
    preferredLanguage: row.user.preferredLanguage,
    role: row.user.role,
  };
}

export async function requireAdmin(): Promise<AuthUser> {
  const user = await requireUser();
  if (user.role !== 'admin') throw new Error('FORBIDDEN');
  return user;
}

export async function requireStaff(): Promise<AuthUser> {
  const user = await requireUser();
  if (user.role !== 'admin' && user.role !== 'staff') throw new Error('FORBIDDEN');
  return user;
}

export async function currentUser(): Promise<AuthUser | null> {
  const token = await readSessionToken();
  return getSessionUser(token);
}

export async function requireUser(): Promise<AuthUser> {
  const user = await currentUser();
  if (!user) throw new Error('UNAUTHENTICATED');
  return user;
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    const tokenHash = hashToken(token);
    await db.delete(schema.sessions).where(eq(schema.sessions.tokenHash, tokenHash));
  }
  store.delete(SESSION_COOKIE);
}

export { SESSION_COOKIE_NAME } from './session-cookie';
