import crypto from 'node:crypto';

/**
 * Token verifier with two interchangeable back-ends:
 *  - 'firebase': firebase-admin verifyIdToken() (production, Google OAuth via Firebase v10+ client SDK)
 *  - 'dev'     : HMAC-SHA256 signed tokens for LOCAL MOCK MODE (no Google account needed)
 * Both resolve to the same decoded shape: { uid, name, email, provider }.
 */
export async function createTokenVerifier(config) {
  if (config.authMode === 'firebase') {
    const { initializeApp, cert, getApps } = await import('firebase-admin/app');
    const { getAuth } = await import('firebase-admin/auth');
    const app = getApps()[0] ?? initializeApp({ credential: cert(JSON.parse(config.firebaseServiceAccountJson)) });
    const auth = getAuth(app);
    return {
      mode: 'firebase',
      async verify(token) {
        const decoded = await auth.verifyIdToken(token);
        return { uid: decoded.uid, name: decoded.name || decoded.email || 'Firebase user', email: decoded.email, provider: 'firebase' };
      },
      issueDevToken: null,
    };
  }

  const secret = config.devAuthSecret || crypto.randomBytes(32).toString('hex');
  const sign = (payload) => crypto.createHmac('sha256', secret).update(payload).digest('base64url');

  return {
    mode: 'dev',
    issueDevToken({ displayName }) {
      const uid = `dev-${crypto.randomUUID()}`;
      const body = Buffer.from(
        JSON.stringify({ uid, name: displayName, exp: Date.now() + 8 * 60 * 60 * 1000 }),
      ).toString('base64url');
      return { token: `dev.${body}.${sign(body)}`, user: { uid, name: displayName, provider: 'dev' } };
    },
    async verify(token) {
      const [prefix, body, signature] = String(token).split('.');
      if (prefix !== 'dev' || !body || !signature) throw new Error('Malformed token');
      const expected = Buffer.from(sign(body));
      const given = Buffer.from(signature);
      if (expected.length !== given.length || !crypto.timingSafeEqual(expected, given)) throw new Error('Bad signature');
      const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
      if (typeof payload.exp !== 'number' || payload.exp < Date.now()) throw new Error('Token expired');
      return { uid: payload.uid, name: payload.name, provider: 'dev' };
    },
  };
}
