import mongoose, { Schema, models } from 'mongoose';

// One certificate per learner per program, issued once the program is 100% complete.
// The name and program title are frozen at issue time so the certificate never changes afterwards.
const certificateSchema = new Schema({
  credentialId: { type: String, required: true, unique: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  recipientName: { type: String, required: true },
  programId: { type: String, required: true },
  programName: { type: String, required: true },
  issuedAt: { type: Date, required: true },
}, { timestamps: true });

certificateSchema.index({ userId: 1, programId: 1 }, { unique: true });

const Certificate = models.Certificate || mongoose.model('Certificate', certificateSchema);
export default Certificate;
