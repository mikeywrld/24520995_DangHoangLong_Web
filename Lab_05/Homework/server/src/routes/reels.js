import crypto from 'node:crypto';
import { Router } from 'express';
import { PLAYERS, STAGES } from '../models/EvidenceReel.js';
import { telemetryReport, compareBanTimeline } from '../lib/telemetry.js';

const OBJECT_ID = /^[a-f0-9]{24}$/i;
const VOTER_ID = /^[A-Za-z0-9_-]{8,64}$/;

export const hashVoter = (ip, uid) => crypto.createHash('sha256').update(`${ip}|${uid}`).digest('hex');

export function reelsRouter({ store, optionalAuth, readLimiter }) {
  const router = Router();

  router.param('id', (req, res, next, id) => {
    if (!OBJECT_ID.test(id)) return res.status(400).json({ error: 'Invalid reel id' });
    return next();
  });

  router.get('/api/v2/reels', readLimiter, async (req, res) => {
    const player = PLAYERS.includes(req.query.player) ? req.query.player : undefined;
    const stage = STAGES.includes(req.query.stage) ? req.query.stage : undefined;
    const reels = await store.listReels({ player, stage });
    res.json({ items: reels, meta: { total: reels.length, players: PLAYERS, stages: STAGES } });
  });

  router.get('/api/v2/reels/:id', readLimiter, async (req, res) => {
    const reel = await store.getReel(req.params.id);
    if (!reel) return res.status(404).json({ error: 'Reel not found' });
    return res.json(reel);
  });

  router.get('/api/v2/reels/:id/telemetry', readLimiter, async (req, res) => {
    const reel = await store.getReel(req.params.id);
    if (!reel) return res.status(404).json({ error: 'Reel not found' });
    return res.json(telemetryReport(reel));
  });

  router.get('/api/v2/reels/:id/ban-timeline', readLimiter, async (req, res) => {
    const reel = await store.getReel(req.params.id);
    if (!reel) return res.status(404).json({ error: 'Reel not found' });
    return res.json(compareBanTimeline(reel));
  });

  // Idempotent atomic endorsement (HW1, slide 30). Express 5 forwards rejected promises to the error middleware.
  async function endorse(req, res) {
    const uid = req.user?.uid ?? req.get('x-voter-id');
    if (!uid || (!req.user && !VOTER_ID.test(uid))) {
      return res.status(400).json({ error: 'Missing voter identity (Bearer token or X-Voter-Id header)' });
    }
    try {
      const updated = await store.signAndEndorse(req.params.id, hashVoter(req.ip, uid));
      if (!updated) return res.status(404).json({ error: 'Reel not found' });
      return res.status(200).json(updated);
    } catch (err) {
      if (err?.code === 11000) {
        return res.status(409).json({ error: 'Already endorsed by this voter', code: 'ALREADY_SIGNED' });
      }
      throw err;
    }
  }

  router.patch('/api/v2/reels/:id/endorse', optionalAuth, endorse);
  router.post('/api/v2/reels/:id/signatures', optionalAuth, endorse);

  return router;
}
