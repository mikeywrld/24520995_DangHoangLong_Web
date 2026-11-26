import mongoose from 'mongoose';

const profileSchema = new mongoose.Schema(
  {
    profileId: { type: String, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    age: { type: Number, required: true },
    vibe: { type: String, required: true },
    district: { type: String, required: true },
    bio: { type: String, required: true },
    tags: [{ type: String }],
    accent: { type: String, default: '#0f766e' },
    initials: { type: String, required: true },
    compatibilityHint: { type: String, required: true },
  },
  { timestamps: true }
);

export const Profile = mongoose.model('Profile', profileSchema);
