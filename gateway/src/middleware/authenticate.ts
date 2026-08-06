import { Request, Response, NextFunction } from 'express';
import { firebaseAdmin } from '../lib/firebase-admin';
import { logger } from '../lib/logger';

// Extend Express Request to carry the verified Firebase uid + phone
declare global {
  namespace Express {
    interface Request {
      uid?: string;
      userPhone?: string;
    }
  }
}

/**
 * Verifies the Firebase ID token in the Authorization header.
 * Attaches uid and userPhone to req so downstream handlers / proxy can use them.
 */
export async function authenticate(req: Request, res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Missing or invalid Authorization header.' });
    return;
  }

  const token = authHeader.slice(7);

  try {
    const decoded = await firebaseAdmin.auth().verifyIdToken(token, true); // checkRevoked = true
    req.uid = decoded.uid;
    req.userPhone = decoded.phone_number ?? undefined;
    next();
  } catch (err: any) {
    logger.warn('Token verification failed', { error: err.message });
    res.status(401).json({ error: 'Unauthorized — invalid or expired token.' });
  }
}

/**
 * Same as authenticate but does not block — used for routes
 * that show limited content to guests and full content to logged-in users.
 */
export async function optionalAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice(7);
    try {
      const decoded = await firebaseAdmin.auth().verifyIdToken(token, true);
      req.uid = decoded.uid;
      req.userPhone = decoded.phone_number ?? undefined;
    } catch {
      // guest — continue without identity
    }
  }
  next();
}
