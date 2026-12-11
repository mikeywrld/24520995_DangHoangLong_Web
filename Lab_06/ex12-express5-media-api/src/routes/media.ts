import { Router, type Response } from 'express';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { z } from 'zod';
import {
  verifyFirebaseToken,
  type AuthenticatedRequest,
} from '../middleware/auth.js';
import {
  avatarUpload,
  hasValidImageMagicBytes,
  MAX_UPLOAD_BYTES,
} from '../middleware/uploadGuard.js';

const router = Router();

const s3 = new S3Client({
  region: process.env.R2_REGION ?? 'auto',
  endpoint: process.env.R2_ENDPOINT ?? 'https://example.r2.cloudflarestorage.com',
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID ?? 'demo-access-key',
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY ?? 'demo-secret-key',
  },
});

const SignRequestSchema = z.object({
  mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
  size: z.number().int().positive().max(MAX_UPLOAD_BYTES),
});

// Express 5 native async handler — rejected promises forward automatically to error middleware
router.post(
  '/sign',
  verifyFirebaseToken,
  async (req: AuthenticatedRequest, res: Response) => {
    const parsed = SignRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: 'Validation failed',
        details: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const { mimeType } = parsed.data;
    const ext = mimeType.split('/')[1] ?? 'bin';
    const uid = req.user?.uid ?? 'anonymous';
    const key = `evidence/${uid}/${Date.now()}.${ext}`;

    // Cryptographically bound ContentType + short-lived expiration (expiresIn <= 300s)
    const command = new PutObjectCommand({
      Bucket: process.env.R2_BUCKET ?? 's3t-lab6-evidence',
      Key: key,
      ContentType: mimeType,
    });

    const expiresIn = 120;
    const uploadUrl = await getSignedUrl(s3, command, { expiresIn });
    const cdnBase = process.env.CDN_BASE_URL ?? 'https://cdn.s3t-lab6.uit.edu.vn';
    const publicUrl = `${cdnBase}/${key}`;

    res.json({ uploadUrl, publicUrl, expiresIn });
  }
);

// Small avatar proxy endpoint hardened with Multer >= 2.3.0 + magic-byte sniffing
router.post(
  '/avatar',
  verifyFirebaseToken,
  avatarUpload.single('avatar'),
  async (req: AuthenticatedRequest, res: Response) => {
    const file = req.file;
    if (!file) {
      res.status(400).json({ error: 'Missing avatar file' });
      return;
    }

    if (!hasValidImageMagicBytes(file.buffer)) {
      res.status(400).json({
        error: 'Rejected: binary magic bytes do not match JPEG, PNG, or WebP',
      });
      return;
    }

    res.json({
      ok: true,
      bytes: file.size,
      mimeType: file.mimetype,
      verifiedMagicBytes: true,
    });
  }
);

export default router;
