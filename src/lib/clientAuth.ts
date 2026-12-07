// Browser-side helpers for signing out. The real session is an HttpOnly cookie that only the server
// can clear; localStorage holds display data (name, role for showing menus) and is not trusted by the API.

const LOCAL_SESSION_KEYS = ['user', 'user_email', 'user_role', 'user_mobile', 'user_phone', 'sie_programs_progress'];

export function clearLocalSession(): void {
  try {
    LOCAL_SESSION_KEYS.forEach((k) => localStorage.removeItem(k));
  } catch {
    // storage unavailable
  }
}

/** Clears local display data and asks the server to delete the session cookie. */
export async function signOut(): Promise<void> {
  clearLocalSession();
  try {
    await fetch('/api/auth/logout', { method: 'POST' });
  } catch {
    // offline: the cookie expires on its own
  }
}

/** For pages that need a session: on 401 the session is gone or expired, so send the user to sign in. */
export function redirectToLogin(): void {
  clearLocalSession();
  window.location.href = '/login?expired=1';
}
