import { NextResponse } from 'next/server';
import { createHash, randomBytes } from 'crypto';
import connectToDatabase from '@/lib/mongodb';
import User from '@/models/User';
import { resend, DEFAULT_FROM_EMAIL } from '@/lib/resend';
import { clientIp, rateLimit, tooManyRequests } from '@/lib/rateLimit';
import { escapeHtml, exactInsensitive, isEmail, str } from '@/lib/validate';

const TOKEN_TTL_MINUTES = 30;
const GENERIC = "If an account exists for that email, we've sent a link to reset the password. It expires in 30 minutes.";

/** Base URL for links in emails. Never taken from the request's Host header, which can be forged. */
function siteUrl(req: Request): string {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, '');
  if (process.env.NODE_ENV === 'production') return 'https://sielabs.org';
  return new URL(req.url).origin;
}

// Step 1: request a reset link. The response is the same whether or not the account exists,
// so this can't be used to find out who has an account.
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const email = str(body.email, 254).toLowerCase();
    if (!isEmail(email)) {
      return NextResponse.json({ message: 'Please enter the email address you signed up with.' }, { status: 400 });
    }

    const perIp = await rateLimit(`reset:ip:${clientIp(req)}`, 5, 60 * 60);
    const perEmail = await rateLimit(`reset:email:${email}`, 3, 60 * 60);
    if (!perIp.ok || !perEmail.ok) return tooManyRequests(Math.max(perIp.retryAfter, perEmail.retryAfter));

    await connectToDatabase();
    const user = await User.findOne({ email: exactInsensitive(email) });

    if (user) {
      const token = randomBytes(32).toString('hex');
      user.resetTokenHash = createHash('sha256').update(token).digest('hex');
      user.resetTokenExpires = new Date(Date.now() + TOKEN_TTL_MINUTES * 60 * 1000);
      await user.save();

      const link = `${siteUrl(req)}/reset-password?token=${token}`;
      try {
        await resend.emails.send({
          from: DEFAULT_FROM_EMAIL,
          to: [user.email],
          subject: 'Reset your SieLabs password',
          html: `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; max-width: 560px; margin: 0 auto; background: #ffffff; border: 1px solid #e7dfc8; border-radius: 12px; overflow: hidden;">
              <div style="background: #9A7B1A; padding: 22px 26px; color: #ffffff;">
                <h2 style="margin: 0; font-size: 20px;">SieLabs</h2>
              </div>
              <div style="padding: 26px; color: #222; font-size: 14.5px; line-height: 1.7;">
                <p style="margin-top: 0;">Hi ${escapeHtml(user.name)},</p>
                <p>We received a request to reset the password for your SieLabs account. Click the button below to choose a new password. The link expires in ${TOKEN_TTL_MINUTES} minutes and can be used once.</p>
                <p style="margin: 26px 0;"><a href="${link}" style="display: inline-block; background: #9A7B1A; color: #ffffff; padding: 11px 22px; border-radius: 8px; text-decoration: none; font-weight: 600;">Reset password</a></p>
                <p style="font-size: 13px; color: #666;">If you didn't ask for this, you can ignore this email: your password won't change.</p>
              </div>
            </div>`,
        });
      } catch (mailErr) {
        console.error('Password reset email failed:', mailErr);
      }
    }

    return NextResponse.json({ message: GENERIC }, { status: 200 });
  } catch (error) {
    console.error('Reset password request error:', error);
    return NextResponse.json({ message: 'Something went wrong. Please try again.' }, { status: 500 });
  }
}
