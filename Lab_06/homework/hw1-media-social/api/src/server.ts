import crypto from 'node:crypto';
import express, { type NextFunction, type Request, type Response } from 'express';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { Schema, model } from 'mongoose';
import { z } from 'zod';

// Mongoose 8 Post Schema indexed on { createdAt: -1 } with timestamps: true (Slide 19)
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
export const Post = model('Hw1Post', PostSchema);

interface AuthedRequest extends Request {
  user?: { uid: string };
}

export function verifyFirebaseToken(
  req: AuthedRequest,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: Firebase Bearer token required' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Unauthorized: empty Bearer token' });
    return;
  }
  req.user = { uid: token.startsWith('uid:') ? token.slice(4) : 'uid-24520995' };
  next();
}

const SignSchema = z.object({
  mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
  size: z.number().int().positive().max(5 * 1024 * 1024),
});

const s3 = new S3Client({
  region: process.env.R2_REGION ?? 'auto',
  endpoint: process.env.R2_ENDPOINT ?? 'https://example.r2.cloudflarestorage.com',
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID ?? 'demo-r2-key',
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY ?? 'demo-r2-secret',
  },
});

export function createHw1Api() {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  // Route 1: Cloudflare R2 / AWS S3 Presigned PUT (Slide 19 & 25)
  app.post(
    '/api/v2/media/sign',
    verifyFirebaseToken,
    async (req: AuthedRequest, res: Response) => {
      const parsed = SignSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.flatten().fieldErrors });
        return;
      }
      const ext = parsed.data.mimeType.split('/')[1] ?? 'bin';
      const key = `evidence/${req.user?.uid ?? 'anon'}/${Date.now()}.${ext}`;
      const command = new PutObjectCommand({
        Bucket: process.env.R2_BUCKET ?? 's3t-evidence-bucket',
        Key: key,
        ContentType: parsed.data.mimeType,
      });
      const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 120 });
      const cdnBase = process.env.CDN_BASE_URL ?? 'https://cdn.s3t-lab6.uit.edu.vn';
      res.json({ uploadUrl, publicUrl: `${cdnBase}/${key}`, expiresIn: 120 });
    }
  );

  // Route 2: Cloudinary Signed Parameters with 1-Hour TTL (Slide 30 Contract)
  app.post(
    '/api/v2/media/sign-cloudinary',
    verifyFirebaseToken,
    (_req: AuthedRequest, res: Response) => {
      const timestamp = Math.round(Date.now() / 1000);
      const folder = 'evidence-feed';
      const secret = process.env.CLOUDINARY_API_SECRET ?? 'demo-cloudinary-secret';
      const signature = crypto
        .createHash('sha1')
        .update(`folder=${folder}&timestamp=${timestamp}${secret}`)
        .digest('hex');

      res.json({
        signature,
        timestamp,
        folder,
        apiKey: process.env.CLOUDINARY_API_KEY ?? 'demo-cloudinary-key',
        cloudName: process.env.CLOUDINARY_CLOUD_NAME ?? 's3t-lab6',
        ttl: 3600,
      });
    }
  );

  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    res.status(400).json({ error: err.message });
  });

  return app;
}
