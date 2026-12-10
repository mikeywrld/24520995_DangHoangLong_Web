import { loadConfig } from './config.js';
import { startServer } from './app.js';

const config = loadConfig();

startServer(config)
  .then(({ port, store, broadcaster, verifier }) => {
    console.log(`[server] Express 5 API on http://localhost:${port}  (CORS: ${config.clientOrigin})`);
    console.log(`[server] storage=${store.kind}  realtime=${broadcaster.mode}  auth=${verifier.mode}`);
    if (broadcaster.mode === 'local-ws') console.log(`[server] Pusher-compatible WebSocket hub: ws://localhost:${port}/realtime`);
  })
  .catch((err) => {
    console.error('[server] Failed to start:', err.message);
    process.exit(1);
  });
