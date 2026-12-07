import { createHash, createHmac, timingSafeEqual } from 'crypto';
import { cookies } from 'next/headers';
import connectToDatabase from '@/lib/mongodb';
import User from '@/models/User';

/**
 * Server-side sessions.
 *
 * After login the server sets an HttpOnly cookie holding a signed token (user id, session version,
 * expiry). Page scripts cannot read or forge it. Every protected API route verifies the signature and
 * loads the user from the database, so the role always comes from the database, never the browser.
 *
 * Bumping a user's `sessionVersion` (done on password reset) signs out every device at once.
 */

export const SESSION_COOKIE = 'sie_session';
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

type SessionPayload = { uid: string; v: number; exp: number };

export type SessionUser = {
  _id: { toString(): string };
  name: string;
  email: string;
  mobile?: string;
  phone?: string;
  role?: string;
  enrolledPrograms?: unknown[];
  sessionVersion?: number;
};

function secret(): string {
  const configured = process.env.SESSION_SECRET;
  if (configured && configured.length >= 32) return configured;
  // Fallback so deployments keep working without a new variable: derived from a value that is
  // already secret and only present on the server.
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('SESSION_SECRET (or MONGODB_URI) must be configured');
  return createHash('sha256').update('sielabs-session-v1:' + uri).digest('hex');
}

const b64url = (buf: Buffer) => buf.toString('base64url');

function sign(data: string): string {
  return b64url(createHmac('sha256', secret()).update(data).digest());
}

export function createSessionToken(userId: string, version: number): string {
  const payload: SessionPayload = { uid: userId, v: version, exp: Math.floor(Date.now() / 1000) + MAX_AGE_SECONDS };
  const body = b64url(Buffer.from(JSON.stringify(payload)));
  return `${body}.${sign(body)}`;
}

function readToken(token: string | undefined): SessionPayload | null {
  if (!token || typeof token !== 'string') return null;
  const [body, sig] = token.split('.');
  if (!body || !sig) return null;
  const expected = Buffer.from(sign(body));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as SessionPayload;
    if (typeof payload.uid !== 'string' || typeof payload.exp !== 'number') return null;
    if (payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

export async function setSessionCookie(userId: string, version: number): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, createSessionToken(userId, version), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, '', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 0 });
}

/** The signed-in user (fresh from the database), or null. */
export async function getSessionUser(): Promise<SessionUser | null> {
  const store = await cookies();
  const payload = readToken(store.get(SESSION_COOKIE)?.value);
  if (!payload || !/^[0-9a-f]{24}$/i.test(payload.uid)) return null;
  await connectToDatabase();
  const user = await User.findById(payload.uid).select('-password -resetTokenHash -resetTokenExpires').lean<SessionUser>();
  if (!user) return null;
  if ((user.sessionVersion || 0) !== (payload.v || 0)) return null;
  return user;
}

/**
 * Rejects state-changing requests sent from another website. The SameSite cookie already blocks
 * most of these; this is a second check for browsers that send an Origin header.
 */
export function isSameOrigin(req: Request): boolean {
  if (req.method === 'GET' || req.method === 'HEAD') return true;
  const origin = req.headers.get('origin');
  if (!origin) return true;
  try {
    const host = req.headers.get('x-forwarded-host') || req.headers.get('host');
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
