import mongoose from 'mongoose';

const appealSignatureSchema = new mongoose.Schema(
  {
    reelId: { type: mongoose.Schema.Types.ObjectId, ref: 'EvidenceReel', required: true },
    // sha256(ip + uid) – never store raw IPs
    voterHash: { type: String, required: true, match: /^[a-f0-9]{64}$/ },
  },
  { timestamps: true },
);

// Idempotency invariant: one signature per (reel, voter). Duplicate insert → E11000 → HTTP 409
appealSignatureSchema.index({ reelId: 1, voterHash: 1 }, { unique: true });

export const AppealSignature =
  mongoose.models.AppealSignature || mongoose.model('AppealSignature', appealSignatureSchema);
