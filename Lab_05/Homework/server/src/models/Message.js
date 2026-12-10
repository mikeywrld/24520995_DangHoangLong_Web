import mongoose from 'mongoose';

export const ROOMS = [
  {
    roomId: 'appeal-hub',
    name: 'Community Appeal Hub',
    topic: '#JusticeForHimassTanVuu – evidence verification',
  },
  {
    roomId: 'hen-ho',
    name: 'Hen Ho Nhung Khong Yeu',
    topic: 'Khiem & Huong Giang tactical debate room',
  },
];
export const ROOM_IDS = ROOMS.map((r) => r.roomId);

const messageSchema = new mongoose.Schema(
  {
    roomId: { type: String, required: true, enum: ROOM_IDS, index: true },
    text: { type: String, required: true, trim: true, minlength: 1, maxlength: 1000 },
    senderUid: { type: String, required: true },
    senderName: { type: String, required: true, trim: true, maxlength: 80 },
    role: { type: String, enum: ['member', 'moderator', 'agent'], default: 'member' },
  },
  { timestamps: true },
);

messageSchema.index({ roomId: 1, createdAt: -1 });

export const Message = mongoose.models.Message || mongoose.model('Message', messageSchema);
