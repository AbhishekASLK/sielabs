import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import User from '@/models/User';
import { hashPassword, verifyPassword } from '@/lib/password';
import { setSessionCookie } from '@/lib/session';
import { clientIp, rateLimit, tooManyRequests } from '@/lib/rateLimit';
import { exactInsensitive, str } from '@/lib/validate';

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const identifier = str(body.email, 254);
    const password = typeof body.password === 'string' ? body.password.slice(0, 200) : '';

    if (!identifier || !password) {
      return NextResponse.json({ message: 'Please enter your email and password.' }, { status: 400 });
    }

    const ip = clientIp(req);
    const perIp = await rateLimit(`login:ip:${ip}`, 30, 15 * 60);
    const perAccount = await rateLimit(`login:acct:${identifier.toLowerCase()}`, 8, 15 * 60);
    if (!perIp.ok || !perAccount.ok) return tooManyRequests(Math.max(perIp.retryAfter, perAccount.retryAfter));

    await connectToDatabase();
    const user = await User.findOne({
      $or: [{ email: identifier }, { email: exactInsensitive(identifier) }, { name: identifier }],
    });

    const { ok, needsRehash } = await verifyPassword(password, user?.password);
    if (!user || !ok) {
      return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 });
    }

    // Accounts created before hashing still hold the plain password: replace it with a hash now.
    if (needsRehash) {
      user.password = await hashPassword(password);
    }
    const legacyPhone = user.phone;
    if (legacyPhone !== undefined) user.set('phone', undefined);
    if (needsRehash || legacyPhone !== undefined) await user.save();

    await setSessionCookie(user._id.toString(), user.sessionVersion || 0);

    return NextResponse.json({
      message: 'Login successful',
      name: user.name,
      email: user.email,
      mobile: user.mobile || legacyPhone || '',
      role: user.role === 'admin' ? 'admin' : 'student',
      enrolledPrograms: user.enrolledPrograms || [],
    }, { status: 200 });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ message: 'An error occurred' }, { status: 500 });
  }
}
