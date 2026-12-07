import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import User from '@/models/User';
import { hashPassword, MIN_PASSWORD_LENGTH } from '@/lib/password';
import { clientIp, rateLimit, tooManyRequests } from '@/lib/rateLimit';
import { exactInsensitive, isEmail, str } from '@/lib/validate';

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const name = str(body.name, 80);
    const email = str(body.email, 254).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';

    if (!name || !email || !password) {
      return NextResponse.json({ message: 'Please fill in your name, email and password.' }, { status: 400 });
    }
    if (!isEmail(email)) {
      return NextResponse.json({ message: 'Please enter a valid email address.' }, { status: 400 });
    }
    if (password.length < MIN_PASSWORD_LENGTH || password.length > 200) {
      return NextResponse.json({ message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters.` }, { status: 400 });
    }

    const limit = await rateLimit(`signup:ip:${clientIp(req)}`, 5, 60 * 60);
    if (!limit.ok) return tooManyRequests(limit.retryAfter);

    await connectToDatabase();
    const existingUser = await User.findOne({ email: exactInsensitive(email) });
    if (existingUser) return NextResponse.json({ message: 'An account with this email already exists.' }, { status: 400 });

    // Role is always 'student' here: admin rights can only be granted directly in the database.
    await User.create({
      name,
      email,
      password: await hashPassword(password),
      role: 'student',
      enrolledPrograms: [],
    });

    return NextResponse.json({ message: 'User created successfully' }, { status: 201 });
  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse.json({ message: 'An error occurred. Please try again.' }, { status: 500 });
  }
}
