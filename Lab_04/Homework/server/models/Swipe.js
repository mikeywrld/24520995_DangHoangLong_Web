import mongoose from 'mongoose';

const swipeSchema = new mongoose.Schema(
  {
    swipeId: { type: String, required: true, unique: true },
    profileId: { type: String, required: true },
    profileName: { type: String, required: true },
    action: {
      type: String,
      required: true,
      enum: ['LIKE', 'PASS', 'SUPER', 'UNDO'],
    },
    scoreDelta: { type: Number, required: true },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Swipe = mongoose.model('Swipe', swipeSchema);
