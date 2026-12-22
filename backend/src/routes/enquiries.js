import { Router } from 'express';
import { rateLimit } from '../middleware/authMiddleware.js';
import { createBuyerEnquiry, createContactEnquiry } from '../services/crmService.js';

const router = Router();
const enquiryLimiter = rateLimit({ windowMs: 60000, max: 15, keyPrefix: 'public_enquiry' });

router.post('/property', enquiryLimiter, async (req, res) => {
  try {
    const result = await createBuyerEnquiry(req.body || {});
    return res.status(201).json({ ok: true, ...result });
  } catch (error) {
    const status = error.statusCode || 500;
    if (status >= 500) console.error('POST /api/enquiries/property error:', error);
    return res.status(status).json({
      ok: false,
      error: status < 500 ? error.message : 'Unable to record property enquiry',
    });
  }
});

router.post('/contact', enquiryLimiter, async (req, res) => {
  try {
    const result = await createContactEnquiry(req.body || {});
    return res.status(201).json({ ok: true, ...result });
  } catch (error) {
    const status = error.statusCode || 500;
    if (status >= 500) console.error('POST /api/enquiries/contact error:', error);
    return res.status(status).json({
      ok: false,
      error: status < 500 ? error.message : 'Unable to submit contact request',
    });
  }
});

export default router;
