import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import User from '@/models/User';
import { getSessionUser, isSameOrigin } from '@/lib/session';
import { exactInsensitive, isEmail, str } from '@/lib/validate';

export const dynamic = 'force-dynamic';

const unauthorized = () => NextResponse.json({ message: 'Please sign in again.' }, { status: 401 });

// The signed-in user's own profile. The user comes from the session cookie only: query
// parameters naming another user are ignored.
export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();
    return NextResponse.json({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        mobile: user.mobile || user.phone || '',
        role: user.role === 'admin' ? 'admin' : 'student',
        enrolledPrograms: user.enrolledPrograms || [],
      },
    }, { status: 200 });
  } catch (error) {
    console.error('Profile GET error:', error);
    return NextResponse.json({ message: 'Could not load your profile' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    if (!isSameOrigin(req)) return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
    const sessionUser = await getSessionUser();
    if (!sessionUser) return unauthorized();

    const body = await req.json().catch(() => ({}));
    const name = str(body.name, 80);
    const email = str(body.email, 254).toLowerCase();
    const mobile = str(body.mobile || body.phone, 30).replace(/[^0-9+\s-]/g, '');

    if (!name) return NextResponse.json({ message: 'Please enter your name.' }, { status: 400 });
    if (!isEmail(email)) return NextResponse.json({ message: 'Please enter a valid email address.' }, { status: 400 });

    await connectToDatabase();
    if (email !== String(sessionUser.email).toLowerCase()) {
      const taken = await User.findOne({ email: exactInsensitive(email), _id: { $ne: sessionUser._id } }).select('_id').lean();
      if (taken) return NextResponse.json({ message: 'That email is already used by another account.' }, { status: 409 });
    }

    const updated = await User.findByIdAndUpdate(
      sessionUser._id,
      { $set: { name, email, mobile }, $unset: { phone: '' } },
      { new: true }
    ).select('name email mobile role');

    return NextResponse.json({
      message: 'Profile updated successfully',
      user: { name: updated?.name, email: updated?.email, mobile: updated?.mobile || '', role: updated?.role || 'student' },
    }, { status: 200 });
  } catch (error) {
    console.error('Profile POST error:', error);
    return NextResponse.json({ message: 'Failed to update profile' }, { status: 500 });
  }
}
