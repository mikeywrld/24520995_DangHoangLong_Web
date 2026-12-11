import { z } from 'zod';

export const PostSchema = z.object({
  _id: z.string().min(1),
  authorUid: z.string().min(1),
  username: z.string().min(1),
  caption: z.string().min(1),
  mediaUrl: z.string().url(),
  createdAt: z.string().datetime(),
});

export type Post = z.infer<typeof PostSchema>;
