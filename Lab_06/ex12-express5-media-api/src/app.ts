import express, {
  type NextFunction,
  type Request,
  type Response,
} from 'express';
import { Post } from './models/Post.js';
import mediaRouter from './routes/media.js';

export function createApp() {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  app.use('/api/v2/media', mediaRouter);

  app.get('/api/v2/posts', async (_req: Request, res: Response) => {
    const posts = await Post.find().sort({ createdAt: -1 }).limit(20).lean();
    res.json(posts);
  });

  // Centralized Express 5 error middleware
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    res.status(400).json({ error: err.message });
  });

  return app;
}
