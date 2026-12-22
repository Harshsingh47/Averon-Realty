import { Router } from 'express';
import { attachAuthOptional, rateLimit } from '../middleware/authMiddleware.js';
import { createPropertySubmission } from '../services/submissionService.js';

const router = Router();
const submissionLimiter = rateLimit({ windowMs: 60000, max: 10, keyPrefix: 'property_submission' });

router.post('/', submissionLimiter, attachAuthOptional, async (req, res) => {
  try {
    const submitterUserId = req.auth?.user?.id || null;
    const result = await createPropertySubmission(req.body || {}, submitterUserId);
    return res.status(201).json({ ok: true, ...result });
  } catch (error) {
    const status = error.statusCode || 500;
    if (status >= 500) console.error('POST /api/submissions error:', error);
    return res.status(status).json({
      ok: false,
      error: status < 500 ? error.message : 'Unable to submit property for review',
    });
  }
});

export default router;
