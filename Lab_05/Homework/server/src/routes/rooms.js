import { Router } from 'express';
import { z } from 'zod';
import { ROOMS, ROOM_IDS } from '../models/Message.js';
import { sanitizeText, detectInjection } from '../lib/sanitize.js';

const messageInput = z.object({
  text: z.string().min(1).max(2000),
  via: z.enum(['human', 'webmcp-agent']).default('human'),
});

export function roomsRouter({ store, verifyFirebaseToken }) {
  const router = Router();

  router.param('roomId', (req, res, next, roomId) => {
    if (!ROOM_IDS.includes(roomId)) return res.status(404).json({ error: 'Room not found' });
    return next();
  });

  router.get('/api/v2/rooms', (_req, res) => res.json(ROOMS));

  router.get('/api/v2/rooms/:roomId/messages', async (req, res) => {
    const messages = await store.listMessages(req.params.roomId, 50);
    res.json(messages);
  });

  // The route only persists. Broadcasting happens in changeStream.js when MongoDB reports the insert.
  router.post('/api/v2/rooms/:roomId/messages', verifyFirebaseToken, async (req, res) => {
    const parsed = messageInput.safeParse(req.body ?? {});
    if (!parsed.success) return res.status(400).json({ error: 'Invalid message', issues: parsed.error.issues });

    const text = sanitizeText(parsed.data.text, 1000);
    if (!text) return res.status(400).json({ error: 'Message is empty after sanitisation' });

    if (parsed.data.via === 'webmcp-agent') {
      const injection = detectInjection(text);
      if (injection.suspected) {
        return res.status(422).json({ error: 'Agent message rejected: prompt-injection markers detected', matched: injection.matched });
      }
    }

    const created = await store.createMessage({
      roomId: req.params.roomId,
      text,
      senderUid: req.user.uid,
      senderName: sanitizeText(req.user.name || 'Anonymous', 80) || 'Anonymous',
      role: parsed.data.via === 'webmcp-agent' ? 'agent' : 'member',
    });
    return res.status(201).json(created);
  });

  return router;
}
