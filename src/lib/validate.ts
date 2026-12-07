/** Small input guards shared by the public API routes. */

/** A trimmed string no longer than `max`, or '' for anything else (objects, numbers, null...). */
export function str(value: unknown, max = 200): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

export function isEmail(value: string): boolean {
  return value.length <= 254 && /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']{2,}$/.test(value);
}

export function isHttpUrl(value: string): boolean {
  try {
    const u = new URL(value);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

/** Removes characters that could break or inject into an email header (subject line). */
export function headerSafe(value: string): string {
  return value.replace(/[\r\n\t]+/g, ' ').slice(0, 150);
}

export function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/** Case-insensitive exact match for an email or name, safe against regex injection. */
export function exactInsensitive(value: string): RegExp {
  return new RegExp('^' + value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$', 'i');
}
