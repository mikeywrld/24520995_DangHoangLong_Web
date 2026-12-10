import mongoose from 'mongoose';

export const PLAYERS = ['Himass', 'TanVuu'];
export const STAGES = ['PGS Group Stage', 'PGS Grand Final', 'PNC Qualifier', 'Ranked Scrim'];

const telemetrySchema = new mongoose.Schema(
  {
    fps: { type: Number, required: true, min: 0, max: 360 },
    verticalRecoilDeg: { type: Number, required: true, min: 0, max: 90 },
    syncOffsetMs: { type: Number, required: true, min: -5000, max: 5000 },
    // Per-second recoil samples feeding the HUD ticker
    recoilSeries: { type: [Number], default: [] },
  },
  { _id: false },
);

const banTimelineSchema = new mongoose.Schema(
  {
    serverBanAt: { type: Date, required: true },
    banReasonCode: { type: String, required: true },
    handcamRecordedAt: { type: Date, required: true },
    handcamFrames: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const evidenceReelSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    player: { type: String, required: true, enum: PLAYERS },
    stage: { type: String, required: true, enum: STAGES },
    videoUrl: { type: String, required: true },
    posterColor: { type: String, default: '#0f172a' },
    fps: { type: Number, required: true, default: 60 },
    verticalRecoilDeg: { type: Number, required: true },
    telemetry: { type: telemetrySchema, required: true },
    banTimeline: { type: banTimelineSchema, required: true },
    endorsements: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);

evidenceReelSchema.index({ createdAt: -1, endorsements: -1 });

export const EvidenceReel = mongoose.models.EvidenceReel || mongoose.model('EvidenceReel', evidenceReelSchema);
