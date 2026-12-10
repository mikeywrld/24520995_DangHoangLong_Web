import { Router } from 'express';
import { z } from 'zod';
import { sanitizeText, detectInjection } from '../lib/sanitize.js';
import { badgeState } from '../lib/telemetry.js';

const draftInput = z
  .object({
    reelId: z.string().regex(/^[a-f0-9]{24}$/i, 'reelId must be a 24-char ObjectId'),
    title: z.string().min(5).max(120),
    body: z.string().min(20).max(2000),
    via: z.enum(['human', 'webmcp-agent']).default('human'),
  })
  .strict();

export function appealsRouter({ store, verifyFirebaseToken }) {
  const router = Router();

  router.post('/api/v2/appeals/drafts', verifyFirebaseToken, async (req, res) => {
    const parsed = draftInput.safeParse(req.body ?? {});
    if (!parsed.success) return res.status(400).json({ error: 'Invalid draft', issues: parsed.error.issues });

    const title = sanitizeText(parsed.data.title, 120);
    const body = sanitizeText(parsed.data.body, 2000);
    const injection = detectInjection(`${title}\n${body}`);
    if (injection.suspected) {
      return res.status(422).json({ error: 'Draft rejected: prompt-injection markers detected', matched: injection.matched });
    }

    const reel = await store.getReel(parsed.data.reelId);
    if (!reel) return res.status(404).json({ error: 'Reel not found' });

    const draft = await store.createDraft({
      reelId: parsed.data.reelId,
      title,
      body,
      authorUid: req.user.uid,
      verifiedData: {
        fps: reel.telemetry.fps,
        verticalRecoilDeg: reel.telemetry.verticalRecoilDeg,
        syncOffsetMs: reel.telemetry.syncOffsetMs,
        badge: badgeState(reel.telemetry.fps),
      },
      createdVia: parsed.data.via,
    });
    return res.status(201).json(draft);
  });

  return router;
}
