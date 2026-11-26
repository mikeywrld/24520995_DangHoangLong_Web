import mongoose from 'mongoose';

const appealSchema = new mongoose.Schema(
  {
    appealId: { type: String, required: true, unique: true },
    playerId: { type: String, required: true, enum: ['himass', 'tanvuu'] },
    appellantName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    evidenceUrl: { type: String, required: true, trim: true },
    summary: { type: String, required: true, trim: true },
    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Appeal = mongoose.model('Appeal', appealSchema);
