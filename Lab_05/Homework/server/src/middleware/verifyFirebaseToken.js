/**
 * Express 5 Bearer guard (slide 32 contract). Blocks unauthenticated writes BEFORE MongoDB persistence.
 */
export function makeVerifyFirebaseToken(verifier) {
  return async function verifyFirebaseToken(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Missing token' });
    }
    const token = authHeader.split('Bearer ')[1];
    try {
      req.user = await verifier.verify(token);
      return next();
    } catch {
      return res.status(401).json({ error: 'Unauthorized' });
    }
  };
}

/** Same as above but never rejects – attaches req.user when a valid token is present. */
export function makeOptionalAuth(verifier) {
  return async function optionalAuth(req, _res, next) {
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      try {
        req.user = await verifier.verify(authHeader.split('Bearer ')[1]);
      } catch {
        req.user = undefined;
      }
    }
    next();
  };
}
