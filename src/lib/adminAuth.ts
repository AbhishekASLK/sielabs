import { getSessionUser, isSameOrigin } from '@/lib/session';

/**
 * True only when the request carries a valid session cookie for a user whose role in the
 * database is 'admin'.
 *
 * The extra arguments are ignored on purpose: callers used to pass an admin name or email taken
 * from the request (header, query string or body), which anyone could fake. They are kept in the
 * signature only so existing call sites keep compiling.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function isAuthorizedAdmin(req?: Request | string | null, _ignored?: string | null): Promise<boolean> {
  try {
    if (req && typeof req === 'object' && !isSameOrigin(req)) return false;
    const user = await getSessionUser();
    return user?.role === 'admin';
  } catch (error) {
    console.error('Admin session check failed:', error);
    return false;
  }
}
