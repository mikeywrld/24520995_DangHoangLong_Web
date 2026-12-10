import { Router } from 'express';
import { z } from 'zod';
import { sanitizeText } from '../lib/sanitize.js';

const devLoginInput = z.object({ displayName: z.string().min(2).max(40) });

export function authRouter({ verifier, config }) {
  const router = Router();

  router.get('/api/auth/config', (_req, res) => {
    res.json({ authMode: verifier.mode, realtimeMode: config.realtimeMode });
  });

  // LOCAL MOCK MODE ONLY – disappears as soon as FIREBASE_SERVICE_ACCOUNT_JSON is configured
  router.post('/api/dev-auth/token', (req, res) => {
    if (verifier.mode !== 'dev') return res.status(404).json({ error: 'Not found' });
    const parsed = devLoginInput.safeParse(req.body ?? {});
    if (!parsed.success) return res.status(400).json({ error: 'displayName must be 2–40 characters' });
    const displayName = sanitizeText(parsed.data.displayName, 40);
    return res.status(201).json(verifier.issueDevToken({ displayName }));
  });

  return router;
}
