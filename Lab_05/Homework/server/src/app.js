import http from 'node:http';
import express from 'express';
import cors from 'cors';
import { createMemoryStore } from './store/memoryStore.js';
import { createMongoStore } from './store/mongoStore.js';
import { createBroadcaster } from './realtime/broadcaster.js';
import { startChangeStreams } from './changeStream.js';
import { createTokenVerifier } from './auth/tokenVerifier.js';
import { makeVerifyFirebaseToken, makeOptionalAuth } from './middleware/verifyFirebaseToken.js';
import { rateLimit } from './middleware/rateLimit.js';
import { reelsRouter } from './routes/reels.js';
import { roomsRouter } from './routes/rooms.js';
import { appealsRouter } from './routes/appeals.js';
import { authRouter } from './routes/auth.js';

export async function startServer(config, { logger = console } = {}) {
  const store = config.useMemoryStore ? createMemoryStore() : createMongoStore(config.mongodbUri);
  await store.init();

  const verifier = await createTokenVerifier(config);
  const broadcaster = createBroadcaster(config);
  const verifyFirebaseToken = makeVerifyFirebaseToken(verifier);
  const optionalAuth = makeOptionalAuth(verifier);
  const readLimiter = rateLimit({ limit: config.readRateLimitPerMin });

  const app = express();
  app.disable('x-powered-by');
  app.use(cors({ origin: config.clientOrigin }));
  app.use(express.json({ limit: '32kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      storage: store.kind,
      realtime: broadcaster.mode,
      auth: verifier.mode,
      sockets: broadcaster.stats(),
      timestamp: new Date().toISOString(),
    });
  });

  app.use(authRouter({ verifier, config }));
  app.use(reelsRouter({ store, optionalAuth, readLimiter }));
  app.use(roomsRouter({ store, verifyFirebaseToken }));
  app.use(appealsRouter({ store, verifyFirebaseToken }));

  app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));

  // Central Express 5 error middleware – async handler rejections land here automatically
  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    if (err?.type === 'entity.parse.failed') return res.status(400).json({ error: 'Malformed JSON body' });
    if (err?.code === 11000) return res.status(409).json({ error: 'Duplicate key' });
    if (err?.name === 'ValidationError' || err?.name === 'CastError') {
      return res.status(400).json({ error: err.message });
    }
    logger.error('[server] unhandled error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  });

  const server = http.createServer(app);
  broadcaster.attach(server);
  const changeStreams = startChangeStreams({ store, broadcaster, logger });

  await new Promise((resolve) => server.listen(config.port, resolve));
  const { port } = server.address();

  return {
    app,
    server,
    port,
    store,
    broadcaster,
    verifier,
    async close() {
      await changeStreams.stop();
      await broadcaster.close();
      await new Promise((resolve) => server.close(resolve));
      await store.close();
    },
  };
}
