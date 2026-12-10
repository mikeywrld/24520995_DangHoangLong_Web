import 'dotenv/config';

const bool = (v, fallback = false) => (v === undefined || v === '' ? fallback : v === 'true');

export function loadConfig(env = process.env) {
  const pusherConfigured = Boolean(env.PUSHER_APP_ID && env.PUSHER_KEY && env.PUSHER_SECRET && env.PUSHER_CLUSTER);
  const firebaseConfigured = Boolean(env.FIREBASE_SERVICE_ACCOUNT_JSON);
  const useMemoryStore = bool(env.USE_MEMORY_STORE, !env.MONGODB_URI);

  return Object.freeze({
    port: env.PORT !== undefined && env.PORT !== '' ? Number(env.PORT) : 3005, // PORT=0 → random port (tests)
    clientOrigin: env.CLIENT_ORIGIN || 'http://localhost:5175',
    useMemoryStore,
    mongodbUri: env.MONGODB_URI || '',
    realtimeMode: pusherConfigured ? 'pusher' : 'local-ws',
    pusher: pusherConfigured
      ? { appId: env.PUSHER_APP_ID, key: env.PUSHER_KEY, secret: env.PUSHER_SECRET, cluster: env.PUSHER_CLUSTER, useTLS: true }
      : null,
    authMode: firebaseConfigured ? 'firebase' : 'dev',
    firebaseServiceAccountJson: env.FIREBASE_SERVICE_ACCOUNT_JSON || '',
    // Dev-auth secret: random per process when not provided, so tokens never survive a restart
    devAuthSecret: env.DEV_AUTH_SECRET || '',
    readRateLimitPerMin: Number(env.READ_RATE_LIMIT_PER_MIN) || 100,
  });
}
