import { prisma } from '../lib/prisma.js';
import { cleanOptionalNumber, cleanString } from '../lib/validation.js';
import { recordAudit } from './adminPropertyService.js';
import { queueAndSendEmail } from './emailService.js';

// ============================================================================
// AGENTS & COLLABORATION AGREEMENTS
// ============================================================================

export async function listAdminAgents() {
  const agents = await prisma.agentProfile.findMany({
    include: {
      user: { select: { id: true, name: true, email: true, phone: true, status: true, createdAt: true } },
      properties: { where: { deletedAt: null }, select: { id: true, propertyCode: true, title: true, isPublished: true } },
      brokerAgreements: { include: { property: { select: { propertyCode: true, title: true } } }, orderBy: { createdAt: 'desc' } },
      commissions: { select: { agreedAmount: true, amountReceived: true, outstandingAmount: true, status: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  return agents.map((a) => ({
    id: a.id,
    userId: a.userId,
    name: a.user.name,
    email: a.user.email,
    phone: a.user.phone || '',
    agencyName: a.agencyName || '',
    reraNumber: a.reraNumber || '',
    operatingDistricts: a.operatingDistricts || [],
    approvalStatus: a.approvalStatus,
    internalNotes: a.internalNotes || '',
    propertiesCount: a.properties.length,
    properties: a.properties,
    agreements: a.brokerAgreements.map((ag) => ({
      id: ag.id,
      agreementType: ag.agreementType,
      commissionTerms: ag.commissionTerms,
      commissionPercentage: ag.commissionPercentage ? Number(ag.commissionPercentage) : null,
      fixedFee: ag.fixedFee !== null ? Number(ag.fixedFee) : null,
      status: ag.status,
      propertyCode: ag.property?.propertyCode || null,
    })),
    referralCommissionTotal: a.commissions.reduce((acc, c) => acc + Number(c.agreedAmount), 0),
    createdAt: a.createdAt.toISOString(),
  }));
}

export async function updateAdminAgent(agentProfileId, input, adminUser) {
  const existing = await prisma.agentProfile.findUnique({ where: { id: agentProfileId } });
  if (!existing) {
    const err = new Error('Agent profile not found');
    err.statusCode = 404;
    throw err;
  }

  const approvalStatus =
    input.approvalStatus && ['PENDING', 'APPROVED', 'REJECTED'].includes(input.approvalStatus)
      ? input.approvalStatus
      : undefined;

  const districts =
    input.operatingDistricts !== undefined
      ? Array.isArray(input.operatingDistricts)
        ? input.operatingDistricts.map((d) => cleanString(d, 60)).filter(Boolean)
        : cleanString(input.operatingDistricts, 300)
            .split(',')
            .map((d) => d.trim())
            .filter(Boolean)
      : undefined;

  const updated = await prisma.agentProfile.update({
    where: { id: existing.id },
    data: {
      approvalStatus,
      approvedAt: approvalStatus === 'APPROVED' ? new Date() : undefined,
      agencyName: input.agencyName !== undefined ? cleanString(input.agencyName, 150) || null : undefined,
      reraNumber: input.reraNumber !== undefined ? cleanString(input.reraNumber, 80) || null : undefined,
      operatingDistricts: districts,
      internalNotes: input.internalNotes !== undefined ? cleanString(input.internalNotes, 1000) || null : undefined,
    },
  });

  await recordAudit({
    actorUserId: adminUser.id,
    actorRole: adminUser.role,
    action: `AGENT_UPDATED_${updated.approvalStatus}`,
    entityType: 'AgentProfile',
    entityId: existing.id,
    metadataJson: { approvalStatus: updated.approvalStatus },
  });

  return updated;
}

export async function createBrokerAgreement(agentProfileId, input, adminUser) {
  const commissionTerms = cleanString(input.commissionTerms, 500);
  if (!commissionTerms) {
    const err = new Error('Written commission terms are required');
    err.statusCode = 400;
    throw err;
  }

  const pct = cleanOptionalNumber(input.commissionPercentage);
  const fixed = cleanOptionalNumber(input.fixedFee);

  const created = await prisma.brokerAgreement.create({
    data: {
      agentProfileId,
      propertyId: input.propertyId || null,
      agreementType: ['CO_BROKERAGE', 'REFERRAL', 'LISTING_MANDATE'].includes(input.agreementType)
        ? input.agreementType
        : 'CO_BROKERAGE',
      commissionTerms,
      commissionPercentage: pct,
      fixedFee: fixed !== null ? BigInt(Math.round(fixed)) : null,
      status: 'ACTIVE',
    },
  });

  await recordAudit({
    actorUserId: adminUser.id,
    actorRole: adminUser.role,
    action: 'BROKER_AGREEMENT_CREATED',
    entityType: 'BrokerAgreement',
    entityId: created.id,
    metadataJson: { agentProfileId, agreementType: created.agreementType },
  });

  return created;
}

// ============================================================================
// SITE VISITS
// ============================================================================

export async function listSiteVisits(scopedRepId = null) {
  const where = scopedRepId ? { assignedRepId: scopedRepId } : {};
  const visits = await prisma.siteVisit.findMany({
    where,
    include: {
      buyerLead: { include: { contact: { select: { fullName: true, phone: true } } } },
      property: { select: { id: true, propertyCode: true, title: true, city: true } },
      assignedRep: { select: { id: true, name: true } },
    },
    orderBy: [{ scheduledDate: 'asc' }, { createdAt: 'desc' }],
  });

  return visits.map((v) => ({
    id: v.id,
    visitCode: v.visitCode,
    buyerLeadId: v.buyerLeadId,
    buyerCode: v.buyerLead?.leadCode || '',
    buyerName: v.buyerLead?.contact?.fullName || '',
    buyerPhone: v.buyerLead?.contact?.phone || '',
    propertyId: v.propertyId,
    propertyCode: v.property?.propertyCode || '',
    propertyTitle: v.property?.title || '',
    city: v.property?.city || '',
    scheduledDate: v.scheduledDate.toISOString().slice(0, 10),
    scheduledTime: v.scheduledTime,
    assignedRepId: v.assignedRepId || '',
    assignedRepName: v.assignedRep?.name || 'Unassigned',
    status: v.status,
    notes: v.notes || '',
    feedback: v.feedback || '',
    nextFollowUpAt: v.nextFollowUpAt ? v.nextFollowUpAt.toISOString().slice(0, 10) : '',
  }));
}

export async function createSiteVisit(input, actorUser) {
  const { buyerLeadId, propertyId, scheduledDate, scheduledTime } = input;
  if (!buyerLeadId || !propertyId || !scheduledDate || !scheduledTime) {
    const err = new Error('Buyer lead, property, date, and time are required.');
    err.statusCode = 400;
    throw err;
  }

  const visitCode = `AVR-VIS-${Math.floor(1000 + Math.random() * 9000)}${String(Date.now()).slice(-2)}`;
  const created = await prisma.siteVisit.create({
    data: {
      visitCode,
      buyerLeadId,
      propertyId,
      scheduledDate: new Date(scheduledDate),
      scheduledTime: cleanString(scheduledTime, 40),
      assignedRepId: input.assignedRepId || actorUser.id,
      status: 'SCHEDULED',
      notes: cleanString(input.notes || '', 1000) || null,
    },
    include: {
      buyerLead: { include: { contact: true } },
      property: { select: { propertyCode: true, title: true } },
    },
  });

  await prisma.leadActivity.create({
    data: {
      leadType: 'BUYER',
      buyerLeadId,
      activityType: 'SITE_VISIT_EVENT',
      summary: `Site visit ${visitCode} scheduled for ${created.property.propertyCode} on ${scheduledDate} at ${scheduledTime}`,
      createdById: actorUser.id,
    },
  });

  if (created.buyerLead?.contact?.email) {
    await queueAndSendEmail({
      recipientEmail: created.buyerLead.contact.email,
      templateKey: 'SITE_VISIT_SCHEDULED',
      subject: `AVERON Site Visit Scheduled (${visitCode})`,
      payload: { visitCode, propertyCode: created.property.propertyCode, scheduledDate, scheduledTime },
    });
  }

  await recordAudit({
    actorUserId: actorUser.id,
    actorRole: actorUser.role,
    action: 'SITE_VISIT_SCHEDULED',
    entityType: 'SiteVisit',
    entityId: created.id,
    metadataJson: { visitCode, propertyId },
  });

  return created;
}

export async function updateSiteVisit(visitId, input, actorUser, scopedRepId = null) {
  const existing = await prisma.siteVisit.findUnique({ where: { id: visitId } });
  if (!existing || (scopedRepId && existing.assignedRepId !== scopedRepId)) {
    const err = new Error('Site visit not found');
    err.statusCode = 404;
    throw err;
  }

  const updated = await prisma.siteVisit.update({
    where: { id: existing.id },
    data: {
      status:
        input.status && ['SCHEDULED', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'RESCHEDULED'].includes(input.status)
          ? input.status
          : undefined,
      scheduledDate: input.scheduledDate ? new Date(input.scheduledDate) : undefined,
      scheduledTime: input.scheduledTime ? cleanString(input.scheduledTime, 40) : undefined,
      assignedRepId: !scopedRepId && input.assignedRepId !== undefined ? input.assignedRepId || null : undefined,
      notes: input.notes !== undefined ? cleanString(input.notes, 1000) || null : undefined,
      feedback: input.feedback !== undefined ? cleanString(input.feedback, 1000) || null : undefined,
      nextFollowUpAt: input.nextFollowUpAt !== undefined ? (input.nextFollowUpAt ? new Date(input.nextFollowUpAt) : null) : undefined,
    },
  });

  await recordAudit({
    actorUserId: actorUser.id,
    actorRole: actorUser.role,
    action: 'SITE_VISIT_UPDATED',
    entityType: 'SiteVisit',
    entityId: existing.id,
    metadataJson: { status: updated.status },
  });

  return updated;
}

// ============================================================================
// TRANSACTIONS & COMMISSIONS
// ============================================================================

export async function listTransactions() {
  const items = await prisma.transaction.findMany({
    where: { deletedAt: null },
    include: {
      property: { select: { id: true, propertyCode: true, title: true } },
      buyerLead: { include: { contact: { select: { fullName: true, phone: true } } } },
      sellerLead: { include: { contact: { select: { fullName: true, phone: true } } } },
      commissions: {
        include: { agentProfile: { include: { user: { select: { name: true } } } } },
        orderBy: { createdAt: 'asc' },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return items.map((t) => ({
    id: t.id,
    transactionCode: t.transactionCode,
    propertyId: t.propertyId,
    propertyCode: t.property?.propertyCode || '',
    propertyTitle: t.property?.title || '',
    buyerName: t.buyerLead?.contact?.fullName || 'Direct Buyer',
    buyerCode: t.buyerLead?.leadCode || null,
    sellerName: t.sellerLead?.contact?.fullName || 'Direct Seller',
    sellerCode: t.sellerLead?.sellerCode || null,
    transactionAmount: Number(t.transactionAmount),
    commissionType: t.commissionType,
    commissionRate: t.commissionRate ? Number(t.commissionRate) : null,
    commissionPayer: t.commissionPayer,
    agreedCommission: Number(t.agreedCommission),
    status: t.status,
    closedAt: t.closedAt ? t.closedAt.toISOString().slice(0, 10) : '',
    notes: t.notes || '',
    commissions: t.commissions.map((c) => ({
      id: c.id,
      agentName: c.agentProfile?.user?.name || 'AVERON Consultancy',
      agreedAmount: Number(c.agreedAmount),
      amountReceived: Number(c.amountReceived),
      outstandingAmount: Number(c.outstandingAmount),
      paymentDate: c.paymentDate ? c.paymentDate.toISOString().slice(0, 10) : '',
      paymentReference: c.paymentReference || '',
      adjustmentReason: c.adjustmentReason || '',
      status: c.status,
    })),
    createdAt: t.createdAt.toISOString(),
  }));
}

export async function createTransaction(input, adminUser) {
  const propertyId = cleanString(input.propertyId, 64);
  const transactionAmount = cleanOptionalNumber(input.transactionAmount);
  if (!propertyId || !transactionAmount) {
    const err = new Error('Property and transaction amount are required.');
    err.statusCode = 400;
    throw err;
  }

  const commissionType = ['PERCENTAGE', 'FIXED', 'CUSTOM'].includes(input.commissionType)
    ? input.commissionType
    : 'PERCENTAGE';
  const commissionRate = cleanOptionalNumber(input.commissionRate);
  let agreedCommission = cleanOptionalNumber(input.agreedCommission);

  if (agreedCommission === null) {
    if (commissionType === 'PERCENTAGE' && commissionRate !== null) {
      agreedCommission = Math.round((transactionAmount * commissionRate) / 100);
    } else {
      agreedCommission = 0;
    }
  }

  const transactionCode = `AVR-TXN-${Math.floor(1000 + Math.random() * 9000)}${String(Date.now()).slice(-2)}`;
  const status = ['NEGOTIATION', 'PENDING_COMPLETION', 'COMPLETED', 'CANCELLED'].includes(input.status)
    ? input.status
    : 'NEGOTIATION';

  const created = await prisma.transaction.create({
    data: {
      transactionCode,
      propertyId,
      buyerLeadId: input.buyerLeadId || null,
      sellerLeadId: input.sellerLeadId || null,
      transactionAmount: BigInt(Math.round(transactionAmount)),
      commissionType,
      commissionRate,
      commissionPayer: ['BUYER', 'SELLER', 'BOTH'].includes(input.commissionPayer) ? input.commissionPayer : 'BOTH',
      agreedCommission: BigInt(Math.round(agreedCommission)),
      status,
      closedAt: status === 'COMPLETED' ? new Date() : null,
      notes: cleanString(input.notes || '', 1500) || null,
      commissions: {
        create: {
          agentProfileId: input.agentProfileId || null,
          agreedAmount: BigInt(Math.round(agreedCommission)),
          amountReceived: BigInt(0),
          outstandingAmount: BigInt(Math.round(agreedCommission)),
          status: 'PENDING',
        },
      },
    },
  });

  if (status === 'COMPLETED') {
    await prisma.property.update({
      where: { id: propertyId },
      data: { listingStatus: 'SOLD', isPublished: false },
    });
  }

  await recordAudit({
    actorUserId: adminUser.id,
    actorRole: adminUser.role,
    action: 'TRANSACTION_CREATED',
    entityType: 'Transaction',
    entityId: created.id,
    metadataJson: { transactionCode, status, agreedCommission },
  });

  return created;
}

export async function updateTransactionAndCommission(transactionId, input, adminUser) {
  const existing = await prisma.transaction.findUnique({
    where: { id: transactionId },
    include: { commissions: true },
  });
  if (!existing || existing.deletedAt) {
    const err = new Error('Transaction not found');
    err.statusCode = 404;
    throw err;
  }

  const nextStatus =
    input.status && ['NEGOTIATION', 'PENDING_COMPLETION', 'COMPLETED', 'CANCELLED'].includes(input.status)
      ? input.status
      : existing.status;

  await prisma.transaction.update({
    where: { id: existing.id },
    data: {
      status: nextStatus,
      closedAt: nextStatus === 'COMPLETED' && !existing.closedAt ? new Date() : undefined,
      notes: input.notes !== undefined ? cleanString(input.notes, 1500) || null : undefined,
    },
  });

  if (nextStatus === 'COMPLETED') {
    await prisma.property.update({
      where: { id: existing.propertyId },
      data: { listingStatus: 'SOLD', isPublished: false },
    });
  }

  if (input.commissionId && existing.commissions.some((c) => c.id === input.commissionId)) {
    const targetComm = existing.commissions.find((c) => c.id === input.commissionId);
    const agreedAmount =
      input.agreedAmount !== undefined ? cleanOptionalNumber(input.agreedAmount) ?? Number(targetComm.agreedAmount) : Number(targetComm.agreedAmount);
    const amountReceived =
      input.amountReceived !== undefined
        ? cleanOptionalNumber(input.amountReceived) ?? Number(targetComm.amountReceived)
        : Number(targetComm.amountReceived);
    const outstandingAmount = Math.max(0, Math.round(agreedAmount - amountReceived));
    const commStatus = amountReceived <= 0 ? 'PENDING' : outstandingAmount === 0 ? 'PAID' : 'PARTIAL';

    await prisma.commission.update({
      where: { id: targetComm.id },
      data: {
        agreedAmount: BigInt(Math.round(agreedAmount)),
        amountReceived: BigInt(Math.round(amountReceived)),
        outstandingAmount: BigInt(outstandingAmount),
        paymentDate: input.paymentDate ? new Date(input.paymentDate) : undefined,
        paymentReference: input.paymentReference !== undefined ? cleanString(input.paymentReference, 120) || null : undefined,
        adjustmentReason: input.adjustmentReason !== undefined ? cleanString(input.adjustmentReason, 300) || null : undefined,
        status: commStatus,
      },
    });
  }

  await recordAudit({
    actorUserId: adminUser.id,
    actorRole: adminUser.role,
    action: 'TRANSACTION_UPDATED',
    entityType: 'Transaction',
    entityId: existing.id,
    metadataJson: { transactionCode: existing.transactionCode, status: nextStatus },
  });

  return { updated: true };
}

// ============================================================================
// WEBSITE CONTENT, CONTACT ENQUIRIES & AUDIT LOGS
// ============================================================================

export async function listContactEnquiries() {
  return prisma.contactEnquiry.findMany({ orderBy: { createdAt: 'desc' }, take: 50 });
}

export async function getWebsiteContentAdmin() {
  const rows = await prisma.websiteContent.findMany({ orderBy: { contentKey: 'asc' } });
  return rows.map((r) => ({
    id: r.id,
    contentKey: r.contentKey,
    contentType: r.contentType,
    title: r.title,
    dataJson: r.dataJson,
    isPublished: r.isPublished,
    updatedAt: r.updatedAt.toISOString(),
  }));
}

export async function upsertWebsiteContentAdmin(contentKey, input, adminUser) {
  const saved = await prisma.websiteContent.upsert({
    where: { contentKey },
    create: {
      contentKey,
      contentType: cleanString(input.contentType || 'SETTINGS', 40),
      title: cleanString(input.title || contentKey, 150),
      dataJson: input.dataJson || {},
      isPublished: input.isPublished !== false,
      updatedById: adminUser.id,
    },
    update: {
      title: input.title !== undefined ? cleanString(input.title, 150) : undefined,
      dataJson: input.dataJson !== undefined ? input.dataJson : undefined,
      isPublished: input.isPublished !== undefined ? Boolean(input.isPublished) : undefined,
      updatedById: adminUser.id,
    },
  });

  await recordAudit({
    actorUserId: adminUser.id,
    actorRole: adminUser.role,
    action: 'WEBSITE_CONTENT_UPDATED',
    entityType: 'WebsiteContent',
    entityId: saved.id,
    metadataJson: { contentKey },
  });

  return saved;
}

export async function listAuditLogs(limit = 60) {
  const logs = await prisma.auditLog.findMany({
    include: { actorUser: { select: { name: true, email: true } } },
    orderBy: { createdAt: 'desc' },
    take: Math.min(200, Number(limit) || 60),
  });

  return logs.map((l) => ({
    id: l.id,
    actorName: l.actorUser?.name || 'System / Public',
    actorEmail: l.actorUser?.email || '',
    actorRole: l.actorRole || '',
    action: l.action,
    entityType: l.entityType,
    entityId: l.entityId,
    metadataJson: l.metadataJson,
    createdAt: l.createdAt.toISOString(),
  }));
}
