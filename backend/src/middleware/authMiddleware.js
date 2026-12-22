import { getSessionUserFromRequest } from '../lib/auth.js';

export async function attachAuthOptional(req, _res, next) {
  try {
    const auth = await getSessionUserFromRequest(req);
    req.auth = auth;
  } catch {
    req.auth = null;
  }
  next();
}

export async function requireAuth(req, res, next) {
  try {
    const auth = await getSessionUserFromRequest(req);
    if (!auth) {
      return res.status(401).json({ ok: false, error: 'Authentication required' });
    }
    req.auth = auth;
    return next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    return res.status(500).json({ ok: false, error: 'Authentication check failed' });
  }
}

export function requireRole(allowedRoles = []) {
  return (req, res, next) => {
    if (!req.auth?.user) {
      return res.status(401).json({ ok: false, error: 'Authentication required' });
    }
    if (!allowedRoles.includes(req.auth.user.role)) {
      return res.status(403).json({ ok: false, error: 'You do not have permission to access this resource' });
    }
    return next();
  };
}

const rateBuckets = new Map();

export function rateLimit({ windowMs = 60000, max = 20, keyPrefix = 'global' } = {}) {
  return (req, res, next) => {
    const now = Date.now();
    const key = `${keyPrefix}:${req.ip || 'unknown'}`;
    const entry = rateBuckets.get(key);

    if (!entry || entry.resetAt <= now) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (entry.count >= max) {
      return res.status(429).json({
        ok: false,
        error: 'Too many requests. Please wait a moment and try again.',
      });
    }

    entry.count += 1;
    return next();
  };
}
