import mongoose from 'mongoose';
import connectToDatabase from '@/lib/mongodb';

/**
 * Fixed-window rate limiting stored in MongoDB, so it holds across server instances.
 * Old windows are removed automatically by a TTL index.
 */

let indexReady: Promise<unknown> | null = null;

type Bucket = { _id: string; count: number; expiresAt: Date };

/** The caller's IP address as reported by the CDN / proxy in front of the app. */
export function clientIp(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return req.headers.get('x-real-ip') || 'unknown';
}

/**
 * Counts one attempt for `key` and reports whether it is still within `limit` per `windowSeconds`.
 * If the database is unreachable the request is allowed, so an outage doesn't lock everyone out.
 */
export async function rateLimit(key: string, limit: number, windowSeconds: number): Promise<{ ok: boolean; retryAfter: number }> {
  try {
    await connectToDatabase();
    const db = mongoose.connection.db;
    if (!db) return { ok: true, retryAfter: 0 };
    const col = db.collection<Bucket>('ratelimits');
    if (!indexReady) indexReady = col.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }).catch(() => { indexReady = null; });

    const now = new Date();
    const windowEnd = new Date(now.getTime() + windowSeconds * 1000);
    const live = { $gt: ['$expiresAt', now] };
    const doc = await col.findOneAndUpdate(
      { _id: key },
      [{
        $set: {
          count: { $cond: [live, { $add: ['$count', 1] }, 1] },
          expiresAt: { $cond: [live, '$expiresAt', windowEnd] },
        },
      }],
      { upsert: true, returnDocument: 'after' }
    );
    if (!doc) return { ok: true, retryAfter: 0 };
    const retryAfter = Math.max(1, Math.ceil((new Date(doc.expiresAt).getTime() - now.getTime()) / 1000));
    return { ok: doc.count <= limit, retryAfter };
  } catch (err) {
    console.error('Rate limit check failed (allowing request):', err);
    return { ok: true, retryAfter: 0 };
  }
}

export function tooManyRequests(retryAfter: number, message = 'Too many attempts. Please wait a few minutes and try again.') {
  return Response.json({ message, error: message }, { status: 429, headers: { 'Retry-After': String(retryAfter) } });
}
