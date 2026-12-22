import { parseAllowedOrigins } from '../lib/config.js';

/**
 * CSRF / Cross-Origin mutation guard:
 * When a browser sends an Origin header on a state-changing request, ensure it matches
 * an authorized AVERON frontend origin. Webhooks are exempt.
 */
export function csrfOriginGuard(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return next();
  }
  if (req.path.startsWith('/api/webhooks')) {
    return next();
  }

  const origin = req.headers.origin;
  if (!origin) {
    return next();
  }

  const allowed = parseAllowedOrigins();
  if (!allowed.has(origin)) {
    return res.status(403).json({
      ok: false,
      error: 'Cross-origin request rejected by security policy.',
    });
  }

  return next();
}
