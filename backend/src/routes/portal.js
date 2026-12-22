import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';
import {
  addMediaToPublishedProperty,
  addMediaToSubmission,
  getPortalDashboardData,
  requestPropertyWithdrawal,
  requestSubmissionWithdrawal,
  updateReturnedSubmission,
} from '../services/portalService.js';

const router = Router();

router.use(requireAuth, requireRole(['PROPERTY_OWNER', 'AGENT_BROKER', 'ADMIN']));

router.get('/dashboard', async (req, res) => {
  try {
    const data = await getPortalDashboardData(req.auth.user);
    return res.json({ ok: true, ...data });
  } catch (error) {
    console.error('GET /api/portal/dashboard error:', error);
    return res.status(500).json({ ok: false, error: 'Failed to load portal dashboard' });
  }
});

router.patch('/submissions/:id', async (req, res) => {
  try {
    const submission = await updateReturnedSubmission(req.auth.user, req.params.id, req.body || {});
    return res.json({ ok: true, submission });
  } catch (error) {
    const status = error.statusCode || 500;
    return res.status(status).json({
      ok: false,
      error: status < 500 ? error.message : 'Unable to update submission',
    });
  }
});

router.post('/submissions/:id/media', async (req, res) => {
  try {
    const result = await addMediaToSubmission(req.auth.user, req.params.id, req.body?.media || []);
    return res.status(201).json({ ok: true, ...result });
  } catch (error) {
    const status = error.statusCode || 500;
    return res.status(status).json({
      ok: false,
      error: status < 500 ? error.message : 'Unable to add media',
    });
  }
});

router.post('/submissions/:id/withdraw', async (req, res) => {
  try {
    const result = await requestSubmissionWithdrawal(req.auth.user, req.params.id, req.body?.reason || '');
    return res.json({ ok: true, ...result });
  } catch (error) {
    const status = error.statusCode || 500;
    return res.status(status).json({
      ok: false,
      error: status < 500 ? error.message : 'Unable to withdraw submission',
    });
  }
});

router.post('/properties/:id/media', async (req, res) => {
  try {
    const result = await addMediaToPublishedProperty(req.auth.user, req.params.id, req.body?.media || []);
    return res.status(201).json({ ok: true, ...result });
  } catch (error) {
    const status = error.statusCode || 500;
    return res.status(status).json({
      ok: false,
      error: status < 500 ? error.message : 'Unable to add photos to property',
    });
  }
});

router.post('/properties/:id/withdraw', async (req, res) => {
  try {
    const result = await requestPropertyWithdrawal(req.auth.user, req.params.id, req.body?.reason || '');
    return res.json({ ok: true, ...result });
  } catch (error) {
    const status = error.statusCode || 500;
    return res.status(status).json({
      ok: false,
      error: status < 500 ? error.message : 'Unable to request withdrawal',
    });
  }
});

export default router;
