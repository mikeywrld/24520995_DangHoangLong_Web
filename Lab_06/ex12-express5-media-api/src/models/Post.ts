import { Schema, model, type InferSchemaType } from 'mongoose';

// Mongoose 8 Post Schema with timestamps & descending createdAt index (Slide 11 & 25)
const PostSchema = new Schema(
  {
    authorUid: { type: String, required: true, index: true },
    username: { type: String, required: true },
    caption: { type: String, required: true },
    mediaUrl: { type: String, required: true },
  },
  { timestamps: true }
);

PostSchema.index({ createdAt: -1 });

export type PostDocument = InferSchemaType<typeof PostSchema>;
export const Post = model('Post', PostSchema);
