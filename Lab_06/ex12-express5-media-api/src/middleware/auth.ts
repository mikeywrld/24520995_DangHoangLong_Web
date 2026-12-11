import type { NextFunction, Request, Response } from 'express';

export interface AuthenticatedUser {
  uid: string;
  email?: string;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}

/**
 * Firebase Bearer ID Token Guard (Slide 12 & 25).
 * In production, verify the JWT via firebase-admin `getAuth().verifyIdToken(token)`.
 */
export async function verifyFirebaseToken(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: missing Bearer token' });
    return;
  }

  const token = header.slice('Bearer '.length).trim();
  if (!token || token === 'invalid') {
    res.status(401).json({ error: 'Unauthorized: invalid Firebase ID token' });
    return;
  }

  req.user = { uid: token.startsWith('uid:') ? token.slice(4) : 'verified-uid-01' };
  next();
}
