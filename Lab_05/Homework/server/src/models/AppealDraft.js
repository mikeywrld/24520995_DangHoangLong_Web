import mongoose from 'mongoose';

const appealDraftSchema = new mongoose.Schema(
  {
    reelId: { type: mongoose.Schema.Types.ObjectId, ref: 'EvidenceReel', required: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    body: { type: String, required: true, trim: true, maxlength: 2000 },
    authorUid: { type: String, required: true },
    // Telemetry snapshot is attached by the SERVER, never trusted from the agent payload
    verifiedData: {
      fps: Number,
      verticalRecoilDeg: Number,
      syncOffsetMs: Number,
      badge: String,
    },
    status: { type: String, enum: ['staged'], default: 'staged' },
    createdVia: { type: String, enum: ['human', 'webmcp-agent'], default: 'human' },
  },
  { timestamps: true },
);

export const AppealDraft = mongoose.models.AppealDraft || mongoose.model('AppealDraft', appealDraftSchema);
