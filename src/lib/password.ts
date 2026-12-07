import bcrypt from 'bcryptjs';
import { timingSafeEqual } from 'crypto';

const ROUNDS = 12;
export const MIN_PASSWORD_LENGTH = 8;

export function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, ROUNDS);
}

function isBcryptHash(stored: string): boolean {
  return /^\$2[aby]\$\d{2}\$/.test(stored);
}

/**
 * Checks a password against what is stored. Accounts created before hashing was added still hold
 * the plain password: those still match, and `needsRehash` tells the caller to replace it with a hash.
 */
export async function verifyPassword(plain: string, stored: string | undefined): Promise<{ ok: boolean; needsRehash: boolean }> {
  if (typeof plain !== 'string' || typeof stored !== 'string' || !stored) return { ok: false, needsRehash: false };
  if (isBcryptHash(stored)) return { ok: await bcrypt.compare(plain, stored), needsRehash: false };
  const a = Buffer.from(plain);
  const b = Buffer.from(stored);
  const ok = a.length === b.length && timingSafeEqual(a, b);
  return { ok, needsRehash: ok };
}
