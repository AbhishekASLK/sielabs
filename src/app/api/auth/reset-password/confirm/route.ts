import { NextResponse } from 'next/server';
import { createHash } from 'crypto';
import connectToDatabase from '@/lib/mongodb';
import User from '@/models/User';
import { hashPassword, MIN_PASSWORD_LENGTH } from '@/lib/password';
import { clientIp, rateLimit, tooManyRequests } from '@/lib/rateLimit';
import { str } from '@/lib/validate';

// Step 2: set a new password using the token from the emailed link.
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const token = str(body.token, 128);
    const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';

    if (!/^[a-f0-9]{64}$/.test(token)) {
      return NextResponse.json({ message: 'This reset link is invalid. Please request a new one.' }, { status: 400 });
    }
    if (newPassword.length < MIN_PASSWORD_LENGTH || newPassword.length > 200) {
      return NextResponse.json({ message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters.` }, { status: 400 });
    }

    const limit = await rateLimit(`reset-confirm:ip:${clientIp(req)}`, 10, 60 * 60);
    if (!limit.ok) return tooManyRequests(limit.retryAfter);

    await connectToDatabase();
    const user = await User.findOne({
      resetTokenHash: createHash('sha256').update(token).digest('hex'),
      resetTokenExpires: { $gt: new Date() },
    });
    if (!user) {
      return NextResponse.json({ message: 'This reset link has expired or was already used. Please request a new one.' }, { status: 400 });
    }

    user.password = await hashPassword(newPassword);
    user.resetTokenHash = undefined;
    user.resetTokenExpires = undefined;
    user.sessionVersion = (user.sessionVersion || 0) + 1; // signs out every other device
    await user.save();

    return NextResponse.json({ message: 'Password reset successfully. You can now sign in.' }, { status: 200 });
  } catch (error) {
    console.error('Reset password confirm error:', error);
    return NextResponse.json({ message: 'Something went wrong. Please try again.' }, { status: 500 });
  }
}
