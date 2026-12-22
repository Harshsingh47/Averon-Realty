import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';
import {
  archiveAdminProperty,
  createAdminProperty,
  createCategoryAdmin,
  decideSubmission,
  getAdminOverview,
  listAdminProperties,
  listAdminSubmissions,
  listCategoriesAdmin,
  updateAdminProperty,
} from '../services/adminPropertyService.js';
import {
  addLeadActivity,
  createBuyerLeadAdmin,
  createSalesExecutive,
  exportBuyerLeadsCsv,
  exportSellerLeadsCsv,
  listBuyerLeads,
  listSellerLeads,
  listTeamUsers,
  updateBuyerLead,
  updateSellerLead,
} from '../services/adminCrmService.js';
import {
  listNotificationsAdmin,
  retryNotificationAdmin,
  triggerFollowUpReminders,
} from '../services/notificationService.js';
import {
  createBrokerAgreement,
  createSiteVisit,
  createTransaction,
  getWebsiteContentAdmin,
  listAdminAgents,
  listAuditLogs,
  listContactEnquiries,
  listSiteVisits,
  listTransactions,
  updateAdminAgent,
  updateSiteVisit,
  updateTransactionAndCommission,
  upsertWebsiteContentAdmin,
} from '../services/adminOpsService.js';

const router = Router();

router.use(requireAuth, requireRole(['ADMIN']));

function handleErr(res, error, fallback) {
  const status = error.statusCode || 500;
  if (status >= 500) console.error(fallback, error);
  return res.status(status).json({
    ok: false,
    error: status < 500 ? error.message : fallback,
  });
}

// Overview
router.get('/overview', async (_req, res) => {
  try {
    const data = await getAdminOverview();
    return res.json({ ok: true, ...data });
  } catch (error) {
    return handleErr(res, error, 'Failed to load admin overview');
  }
});

// Properties & Categories
router.get('/categories', async (_req, res) => {
  try {
    const items = await listCategoriesAdmin();
    return res.json({ ok: true, items });
  } catch (error) {
    return handleErr(res, error, 'Failed to load categories');
  }
});

router.post('/categories', async (req, res) => {
  try {
    const category = await createCategoryAdmin(req.body || {}, req.auth.user);
    return res.status(201).json({ ok: true, category });
  } catch (error) {
    return handleErr(res, error, 'Failed to create category');
  }
});

router.get('/properties', async (req, res) => {
  try {
    const items = await listAdminProperties(req.query);
    return res.json({ ok: true, items });
  } catch (error) {
    return handleErr(res, error, 'Failed to load properties');
  }
});

router.post('/properties', async (req, res) => {
  try {
    const property = await createAdminProperty(req.body || {}, req.auth.user);
    return res.status(201).json({ ok: true, id: property.id, propertyCode: property.propertyCode });
  } catch (error) {
    return handleErr(res, error, 'Failed to create property');
  }
});

router.patch('/properties/:id', async (req, res) => {
  try {
    const property = await updateAdminProperty(req.params.id, req.body || {}, req.auth.user);
    return res.json({ ok: true, id: property.id, propertyCode: property.propertyCode });
  } catch (error) {
    return handleErr(res, error, 'Failed to update property');
  }
});

router.delete('/properties/:id', async (req, res) => {
  try {
    const result = await archiveAdminProperty(req.params.id, req.auth.user);
    return res.json({ ok: true, ...result });
  } catch (error) {
    return handleErr(res, error, 'Failed to archive property');
  }
});

// Submissions Review Queue
router.get('/submissions', async (req, res) => {
  try {
    const items = await listAdminSubmissions(req.query.status || '');
    return res.json({ ok: true, items });
  } catch (error) {
    return handleErr(res, error, 'Failed to load submissions');
  }
});

router.post('/submissions/:id/decision', async (req, res) => {
  try {
    const submission = await decideSubmission(req.params.id, req.body || {}, req.auth.user);
    return res.json({ ok: true, id: submission.id, submissionStatus: submission.submissionStatus });
  } catch (error) {
    return handleErr(res, error, 'Failed to update submission decision');
  }
});

// CRM — Buyers & Sellers
router.get('/crm/buyers', async (req, res) => {
  try {
    const items = await listBuyerLeads(req.query);
    return res.json({ ok: true, items });
  } catch (error) {
    return handleErr(res, error, 'Failed to load buyer leads');
  }
});

router.post('/crm/buyers', async (req, res) => {
  try {
    const lead = await createBuyerLeadAdmin(req.body || {}, req.auth.user);
    return res.status(201).json({ ok: true, id: lead.id, leadCode: lead.leadCode });
  } catch (error) {
    return handleErr(res, error, 'Failed to create buyer lead');
  }
});

router.patch('/crm/buyers/:id', async (req, res) => {
  try {
    const lead = await updateBuyerLead(req.params.id, req.body || {}, req.auth.user);
    return res.json({ ok: true, id: lead.id, status: lead.status });
  } catch (error) {
    return handleErr(res, error, 'Failed to update buyer lead');
  }
});

router.post('/crm/buyers/:id/activities', async (req, res) => {
  try {
    const activity = await addLeadActivity('BUYER', req.params.id, req.body || {}, req.auth.user);
    return res.status(201).json({ ok: true, activity });
  } catch (error) {
    return handleErr(res, error, 'Failed to add buyer activity');
  }
});

router.get('/crm/buyers/export', async (_req, res) => {
  try {
    const csv = await exportBuyerLeadsCsv();
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="averon-buyer-leads.csv"');
    return res.send(csv);
  } catch (error) {
    return handleErr(res, error, 'Failed to export buyer leads');
  }
});

router.get('/crm/sellers', async (req, res) => {
  try {
    const items = await listSellerLeads(req.query);
    return res.json({ ok: true, items });
  } catch (error) {
    return handleErr(res, error, 'Failed to load seller leads');
  }
});

router.patch('/crm/sellers/:id', async (req, res) => {
  try {
    const lead = await updateSellerLead(req.params.id, req.body || {}, req.auth.user);
    return res.json({ ok: true, id: lead.id, status: lead.status });
  } catch (error) {
    return handleErr(res, error, 'Failed to update seller lead');
  }
});

router.post('/crm/sellers/:id/activities', async (req, res) => {
  try {
    const activity = await addLeadActivity('SELLER', req.params.id, req.body || {}, req.auth.user);
    return res.status(201).json({ ok: true, activity });
  } catch (error) {
    return handleErr(res, error, 'Failed to add seller activity');
  }
});

router.get('/crm/sellers/export', async (_req, res) => {
  try {
    const csv = await exportSellerLeadsCsv();
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="averon-seller-leads.csv"');
    return res.send(csv);
  } catch (error) {
    return handleErr(res, error, 'Failed to export seller leads');
  }
});

// Team (Admins & Sales Executives)
router.get('/team', async (_req, res) => {
  try {
    const items = await listTeamUsers();
    return res.json({ ok: true, items });
  } catch (error) {
    return handleErr(res, error, 'Failed to load team');
  }
});

router.post('/team', async (req, res) => {
  try {
    const member = await createSalesExecutive(req.body || {}, req.auth.user);
    return res.status(201).json({ ok: true, member });
  } catch (error) {
    return handleErr(res, error, 'Failed to create sales executive');
  }
});

// Agents & Brokers
router.get('/agents', async (_req, res) => {
  try {
    const items = await listAdminAgents();
    return res.json({ ok: true, items });
  } catch (error) {
    return handleErr(res, error, 'Failed to load agents');
  }
});

router.patch('/agents/:id', async (req, res) => {
  try {
    const agent = await updateAdminAgent(req.params.id, req.body || {}, req.auth.user);
    return res.json({ ok: true, id: agent.id, approvalStatus: agent.approvalStatus });
  } catch (error) {
    return handleErr(res, error, 'Failed to update agent');
  }
});

router.post('/agents/:id/agreements', async (req, res) => {
  try {
    const agreement = await createBrokerAgreement(req.params.id, req.body || {}, req.auth.user);
    return res.status(201).json({ ok: true, id: agreement.id });
  } catch (error) {
    return handleErr(res, error, 'Failed to create broker agreement');
  }
});

// Site Visits
router.get('/site-visits', async (_req, res) => {
  try {
    const items = await listSiteVisits();
    return res.json({ ok: true, items });
  } catch (error) {
    return handleErr(res, error, 'Failed to load site visits');
  }
});

router.post('/site-visits', async (req, res) => {
  try {
    const visit = await createSiteVisit(req.body || {}, req.auth.user);
    return res.status(201).json({ ok: true, id: visit.id, visitCode: visit.visitCode });
  } catch (error) {
    return handleErr(res, error, 'Failed to schedule site visit');
  }
});

router.patch('/site-visits/:id', async (req, res) => {
  try {
    const visit = await updateSiteVisit(req.params.id, req.body || {}, req.auth.user);
    return res.json({ ok: true, id: visit.id, status: visit.status });
  } catch (error) {
    return handleErr(res, error, 'Failed to update site visit');
  }
});

// Transactions & Commissions
router.get('/transactions', async (_req, res) => {
  try {
    const items = await listTransactions();
    return res.json({ ok: true, items });
  } catch (error) {
    return handleErr(res, error, 'Failed to load transactions');
  }
});

router.post('/transactions', async (req, res) => {
  try {
    const txn = await createTransaction(req.body || {}, req.auth.user);
    return res.status(201).json({ ok: true, id: txn.id, transactionCode: txn.transactionCode });
  } catch (error) {
    return handleErr(res, error, 'Failed to create transaction');
  }
});

router.patch('/transactions/:id', async (req, res) => {
  try {
    const result = await updateTransactionAndCommission(req.params.id, req.body || {}, req.auth.user);
    return res.json({ ok: true, ...result });
  } catch (error) {
    return handleErr(res, error, 'Failed to update transaction');
  }
});

// Website Content, Enquiries & Audit Logs
router.get('/enquiries', async (_req, res) => {
  try {
    const items = await listContactEnquiries();
    return res.json({ ok: true, items });
  } catch (error) {
    return handleErr(res, error, 'Failed to load contact enquiries');
  }
});

router.get('/content', async (_req, res) => {
  try {
    const items = await getWebsiteContentAdmin();
    return res.json({ ok: true, items });
  } catch (error) {
    return handleErr(res, error, 'Failed to load website content');
  }
});

router.put('/content/:key', async (req, res) => {
  try {
    const saved = await upsertWebsiteContentAdmin(req.params.key, req.body || {}, req.auth.user);
    return res.json({ ok: true, contentKey: saved.contentKey });
  } catch (error) {
    return handleErr(res, error, 'Failed to update website content');
  }
});

router.get('/audit-logs', async (req, res) => {
  try {
    const items = await listAuditLogs(req.query.limit || 60);
    return res.json({ ok: true, items });
  } catch (error) {
    return handleErr(res, error, 'Failed to load audit logs');
  }
});

// Notifications & Follow-Up Reminders
router.get('/notifications', async (req, res) => {
  try {
    const items = await listNotificationsAdmin(req.query.limit || 60);
    return res.json({ ok: true, items });
  } catch (error) {
    return handleErr(res, error, 'Failed to load notifications');
  }
});

router.post('/notifications/:id/retry', async (req, res) => {
  try {
    const notification = await retryNotificationAdmin(req.params.id);
    return res.json({ ok: true, deliveryStatus: notification.deliveryStatus });
  } catch (error) {
    return handleErr(res, error, 'Failed to retry notification');
  }
});

router.post('/notifications/follow-up-reminders', async (req, res) => {
  try {
    const result = await triggerFollowUpReminders(req.auth.user);
    return res.json({ ok: true, ...result });
  } catch (error) {
    return handleErr(res, error, 'Failed to process follow-up reminders');
  }
});

export default router;
