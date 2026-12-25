import { z } from 'zod';

export const PostSchema = z.object({
  _id: z.string().min(1),
  authorUid: z.string().min(1),
  username: z.string().min(1),
  caption: z.string().min(3, 'Caption must be at least 3 characters'),
  mediaUrl: z.string().url(),
  verifiedCount: z.number().int().nonnegative().default(0),
  createdAt: z.string().datetime(),
});

export const StorySchema = z.object({
  id: z.string().min(1),
  player: z.string().min(1),
  tag: z.string().min(1),
  summary: z.string().min(1),
  timestamp: z.string().min(1),
});

export type Post = z.infer<typeof PostSchema>;
export type Story = z.infer<typeof StorySchema>;
