import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';
import {
  addLeadActivity,
  listBuyerLeads,
  listSellerLeads,
  updateBuyerLead,
  updateSellerLead,
} from '../services/adminCrmService.js';
import { listSiteVisits, updateSiteVisit } from '../services/adminOpsService.js';

const router = Router();

router.use(requireAuth, requireRole(['SALES_EXECUTIVE', 'ADMIN']));

router.get('/workspace', async (req, res) => {
  try {
    const scopedId = req.auth.user.role === 'SALES_EXECUTIVE' ? req.auth.user.id : null;
    const [buyerLeads, sellerLeads, siteVisits] = await Promise.all([
      listBuyerLeads({}, scopedId),
      listSellerLeads({}, scopedId),
      listSiteVisits(scopedId),
    ]);
    return res.json({ ok: true, buyerLeads, sellerLeads, siteVisits });
  } catch (error) {
    console.error('GET /api/sales/workspace error:', error);
    return res.status(500).json({ ok: false, error: 'Failed to load sales workspace' });
  }
});

router.patch('/buyers/:id', async (req, res) => {
  try {
    const scopedId = req.auth.user.role === 'SALES_EXECUTIVE' ? req.auth.user.id : null;
    const lead = await updateBuyerLead(req.params.id, req.body || {}, req.auth.user, scopedId);
    return res.json({ ok: true, id: lead.id, status: lead.status });
  } catch (error) {
    const status = error.statusCode || 500;
    return res.status(status).json({ ok: false, error: status < 500 ? error.message : 'Unable to update buyer lead' });
  }
});

router.post('/buyers/:id/activities', async (req, res) => {
  try {
    const scopedId = req.auth.user.role === 'SALES_EXECUTIVE' ? req.auth.user.id : null;
    const activity = await addLeadActivity('BUYER', req.params.id, req.body || {}, req.auth.user, scopedId);
    return res.status(201).json({ ok: true, activity });
  } catch (error) {
    const status = error.statusCode || 500;
    return res.status(status).json({ ok: false, error: status < 500 ? error.message : 'Unable to add note' });
  }
});

router.patch('/sellers/:id', async (req, res) => {
  try {
    const scopedId = req.auth.user.role === 'SALES_EXECUTIVE' ? req.auth.user.id : null;
    const lead = await updateSellerLead(req.params.id, req.body || {}, req.auth.user, scopedId);
    return res.json({ ok: true, id: lead.id, status: lead.status });
  } catch (error) {
    const status = error.statusCode || 500;
    return res.status(status).json({ ok: false, error: status < 500 ? error.message : 'Unable to update seller lead' });
  }
});

router.post('/sellers/:id/activities', async (req, res) => {
  try {
    const scopedId = req.auth.user.role === 'SALES_EXECUTIVE' ? req.auth.user.id : null;
    const activity = await addLeadActivity('SELLER', req.params.id, req.body || {}, req.auth.user, scopedId);
    return res.status(201).json({ ok: true, activity });
  } catch (error) {
    const status = error.statusCode || 500;
    return res.status(status).json({ ok: false, error: status < 500 ? error.message : 'Unable to add note' });
  }
});

router.patch('/site-visits/:id', async (req, res) => {
  try {
    const scopedId = req.auth.user.role === 'SALES_EXECUTIVE' ? req.auth.user.id : null;
    const visit = await updateSiteVisit(req.params.id, req.body || {}, req.auth.user, scopedId);
    return res.json({ ok: true, id: visit.id, status: visit.status });
  } catch (error) {
    const status = error.statusCode || 500;
    return res.status(status).json({ ok: false, error: status < 500 ? error.message : 'Unable to update visit' });
  }
});

export default router;
