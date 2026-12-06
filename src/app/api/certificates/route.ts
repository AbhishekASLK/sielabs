import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import { findCertificate } from '@/lib/certificates';

export const dynamic = 'force-dynamic';

// Public lookup: anyone with a Credential ID can view and verify the certificate.
export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get('id')?.trim() || '';
  if (!id) {
    return NextResponse.json({ message: 'Credential ID is required' }, { status: 400 });
  }
  try {
    await connectToDatabase();
    const certificate = await findCertificate(id);
    if (!certificate) {
      return NextResponse.json({ message: 'Certificate not found' }, { status: 404 });
    }
    return NextResponse.json({ certificate }, { status: 200 });
  } catch (error) {
    console.error('Certificate lookup error:', error);
    return NextResponse.json({ message: 'Could not look up certificate' }, { status: 500 });
  }
}
