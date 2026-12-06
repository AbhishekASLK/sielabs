import { randomBytes } from 'crypto';
import type { Types } from 'mongoose';
import Certificate from '@/models/Certificate';

export type IssuedCertificate = {
  credentialId: string;
  recipientName: string;
  programId: string;
  programName: string;
  issuedAt: string;
};

function toPublic(doc: {
  credentialId: string;
  recipientName: string;
  programId: string;
  programName: string;
  issuedAt: Date;
}): IssuedCertificate {
  return {
    credentialId: doc.credentialId,
    recipientName: doc.recipientName,
    programId: doc.programId,
    programName: doc.programName,
    issuedAt: new Date(doc.issuedAt).toISOString(),
  };
}

/**
 * Returns the learner's certificate for a program, creating and storing it the first time.
 * Safe to call on every request: an existing certificate is never changed.
 */
export async function issueCertificate(input: {
  userId: Types.ObjectId | string;
  recipientName: string;
  programId: string;
  programName: string;
  completedAt?: Date;
}): Promise<IssuedCertificate> {
  const filter = { userId: input.userId, programId: input.programId };
  try {
    const doc = await Certificate.findOneAndUpdate(
      filter,
      {
        $setOnInsert: {
          credentialId: randomBytes(16).toString('hex'),
          recipientName: input.recipientName,
          programName: input.programName,
          issuedAt: input.completedAt || new Date(),
        },
      },
      { upsert: true, new: true }
    ).lean();
    return toPublic(doc as never);
  } catch (err) {
    // Two requests raced to create it: read the one that won.
    const existing = await Certificate.findOne(filter).lean();
    if (existing) return toPublic(existing as never);
    throw err;
  }
}

export async function findCertificate(credentialId: string): Promise<IssuedCertificate | null> {
  if (!/^[a-f0-9]{32}$/i.test(credentialId)) return null;
  const doc = await Certificate.findOne({ credentialId: credentialId.toLowerCase() }).lean();
  return doc ? toPublic(doc as never) : null;
}
