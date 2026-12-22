import { prisma } from '../lib/prisma.js';
import { cleanOptionalNumber, cleanString, isValidPhone, normalizePhone } from '../lib/validation.js';
import { upsertContactRecord } from './crmService.js';
import { recordAudit } from './adminPropertyService.js';
import { hashPassword } from '../lib/auth.js';

function csvEscape(value) {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function listTeamUsers() {
  const users = await prisma.user.findMany({
    where: {
      deletedAt: null,
      role: { code: { in: ['ADMIN', 'SALES_EXECUTIVE'] } },
    },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      status: true,
      role: { select: { code: true, name: true } },
    },
    orderBy: { name: 'asc' },
  });
  return users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone || '',
    status: u.status,
    role: u.role.code,
    roleName: u.role.name,
  }));
}

export async function createSalesExecutive(input, adminUser) {
  const name = cleanString(input.name, 120);
  const email = cleanString(input.email, 150).toLowerCase();
  const phone = normalizePhone(input.phone || '');
  const password = typeof input.password === 'string' ? input.password : '';

  if (!name || !email || !isValidPhone(phone) || password.length < 8) {
    const err = new Error('Provide valid name, email, phone, and password (min 8 chars).');
    err.statusCode = 400;
    throw err;
  }

  const existing = await prisma.user.findFirst({ where: { OR: [{ email }, { phone }] } });
  if (existing) {
    const err = new Error('A user with this email or phone already exists.');
    err.statusCode = 409;
    throw err;
  }

  const role = await prisma.role.findUnique({ where: { code: 'SALES_EXECUTIVE' } });
  const created = await prisma.user.create({
    data: {
      roleId: role.id,
      name,
      email,
      phone,
      passwordHash: hashPassword(password),
      status: 'ACTIVE',
      profile: { create: { whatsappNumber: phone, preferredContactMethod: 'Phone Call' } },
    },
  });

  await recordAudit({
    actorUserId: adminUser.id,
    actorRole: adminUser.role,
    action: 'SALES_EXECUTIVE_CREATED',
    entityType: 'User',
    entityId: created.id,
    metadataJson: { email },
  });

  return { id: created.id, name: created.name, email: created.email, phone: created.phone };
}

export async function listBuyerLeads(filters = {}, scopedAssigneeId = null) {
  const { q = '', status = '', priority = '', source = '', assignedToId = '' } = filters;
  const where = { deletedAt: null };
  if (scopedAssigneeId) where.assignedToId = scopedAssigneeId;
  else if (assignedToId) where.assignedToId = assignedToId;

  if (status) where.status = status;
  if (priority) where.priority = priority;
  if (source) where.source = source;
  if (q.trim()) {
    const kw = q.trim();
    where.OR = [
      { leadCode: { contains: kw, mode: 'insensitive' } },
      { preferredLocation: { contains: kw, mode: 'insensitive' } },
      { contact: { is: { fullName: { contains: kw, mode: 'insensitive' } } } },
      { contact: { is: { phone: { contains: kw } } } },
    ];
  }

  const leads = await prisma.buyerLead.findMany({
    where,
    include: {
      contact: {
        include: {
          sellerLeads: { select: { id: true, sellerCode: true, status: true } },
        },
      },
      interestedProperty: { select: { id: true, propertyCode: true, title: true } },
      preferredCategory: { select: { id: true, name: true } },
      assignedTo: { select: { id: true, name: true } },
      activities: {
        include: { createdBy: { select: { name: true } } },
        orderBy: { createdAt: 'desc' },
        take: 15,
      },
    },
    orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }],
  });

  return leads.map((l) => ({
    id: l.id,
    leadCode: l.leadCode,
    contactId: l.contactId,
    name: l.contact.fullName,
    phone: l.contact.phone,
    email: l.contact.email || '',
    source: l.source,
    interestedPropertyId: l.interestedPropertyId,
    interestedPropertyCode: l.interestedProperty?.propertyCode || null,
    interestedPropertyTitle: l.interestedProperty?.title || null,
    preferredCategoryId: l.preferredCategoryId,
    preferredCategoryName: l.preferredCategory?.name || '',
    minBudget: l.minBudget !== null ? Number(l.minBudget) : null,
    maxBudget: l.maxBudget !== null ? Number(l.maxBudget) : null,
    preferredLocation: l.preferredLocation || '',
    purchasePurpose: l.purchasePurpose || '',
    purchaseTimeline: l.purchaseTimeline || '',
    priority: l.priority,
    status: l.status,
    nextFollowUpAt: l.nextFollowUpAt ? l.nextFollowUpAt.toISOString().slice(0, 10) : '',
    assignedToId: l.assignedToId || '',
    assignedToName: l.assignedTo?.name || 'Unassigned',
    linkedSellerLeads: l.contact.sellerLeads,
    activities: l.activities.map((a) => ({
      id: a.id,
      activityType: a.activityType,
      summary: a.summary,
      details: a.details || '',
      actorName: a.createdBy?.name || 'System',
      createdAt: a.createdAt.toISOString(),
    })),
    createdAt: l.createdAt.toISOString(),
  }));
}

export async function createBuyerLeadAdmin(input, actorUser) {
  const name = cleanString(input.name, 120);
  const phone = normalizePhone(input.phone || '');
  if (!name || !isValidPhone(phone)) {
    const err = new Error('Buyer name and valid phone number are required.');
    err.statusCode = 400;
    throw err;
  }

  const contact = await upsertContactRecord({
    fullName: name,
    phone,
    email: input.email || '',
    city: input.preferredLocation || '',
  });

  const leadCode = `AVR-BUY-${Math.floor(1000 + Math.random() * 9000)}${String(Date.now()).slice(-2)}`;
  const minBudget = cleanOptionalNumber(input.minBudget);
  const maxBudget = cleanOptionalNumber(input.maxBudget);

  const created = await prisma.buyerLead.create({
    data: {
      leadCode,
      contactId: contact.id,
      source: input.source || 'DIRECT',
      interestedPropertyId: input.interestedPropertyId || null,
      preferredCategoryId: input.preferredCategoryId || null,
      minBudget: minBudget !== null ? BigInt(Math.round(minBudget)) : null,
      maxBudget: maxBudget !== null ? BigInt(Math.round(maxBudget)) : null,
      preferredLocation: cleanString(input.preferredLocation || '', 150) || null,
      purchasePurpose: cleanString(input.purchasePurpose || '', 120) || null,
      purchaseTimeline: cleanString(input.purchaseTimeline || '', 120) || null,
      priority: input.priority || 'MEDIUM',
      status: input.status || 'NEW',
      assignedToId: input.assignedToId || null,
      nextFollowUpAt: input.nextFollowUpAt ? new Date(input.nextFollowUpAt) : null,
      activities: {
        create: {
          leadType: 'BUYER',
          activityType: 'SYSTEM',
          summary: `Buyer lead ${leadCode} created by ${actorUser.name}`,
          createdById: actorUser.id,
        },
      },
    },
  });

  await recordAudit({
    actorUserId: actorUser.id,
    actorRole: actorUser.role,
    action: 'BUYER_LEAD_CREATED',
    entityType: 'BuyerLead',
    entityId: created.id,
    metadataJson: { leadCode },
  });

  return created;
}

export async function updateBuyerLead(leadId, input, actorUser, scopedAssigneeId = null) {
  const existing = await prisma.buyerLead.findUnique({ where: { id: leadId } });
  if (!existing || existing.deletedAt || (scopedAssigneeId && existing.assignedToId !== scopedAssigneeId)) {
    const err = new Error('Buyer lead not found');
    err.statusCode = 404;
    throw err;
  }

  const nextAssigned = input.assignedToId !== undefined && !scopedAssigneeId ? input.assignedToId || null : existing.assignedToId;
  const updated = await prisma.buyerLead.update({
    where: { id: existing.id },
    data: {
      status: input.status || undefined,
      priority: input.priority || undefined,
      assignedToId: nextAssigned,
      preferredLocation: input.preferredLocation !== undefined ? cleanString(input.preferredLocation, 150) || null : undefined,
      purchasePurpose: input.purchasePurpose !== undefined ? cleanString(input.purchasePurpose, 120) || null : undefined,
      purchaseTimeline: input.purchaseTimeline !== undefined ? cleanString(input.purchaseTimeline, 120) || null : undefined,
      nextFollowUpAt: input.nextFollowUpAt !== undefined ? (input.nextFollowUpAt ? new Date(input.nextFollowUpAt) : null) : undefined,
    },
  });

  if (input.assignedToId !== undefined && nextAssigned && nextAssigned !== existing.assignedToId) {
    await prisma.leadAssignment.create({
      data: {
        leadType: 'BUYER',
        buyerLeadId: existing.id,
        assignedToId: nextAssigned,
        assignedById: actorUser.id,
      },
    });
  }

  if (input.status && input.status !== existing.status) {
    await prisma.leadActivity.create({
      data: {
        leadType: 'BUYER',
        buyerLeadId: existing.id,
        activityType: 'STATUS_CHANGE',
        summary: `Status updated from ${existing.status} to ${input.status}`,
        createdById: actorUser.id,
      },
    });
  }

  await recordAudit({
    actorUserId: actorUser.id,
    actorRole: actorUser.role,
    action: 'BUYER_LEAD_UPDATED',
    entityType: 'BuyerLead',
    entityId: existing.id,
    metadataJson: { status: updated.status, priority: updated.priority, assignedToId: updated.assignedToId },
  });

  return updated;
}

export async function listSellerLeads(filters = {}, scopedAssigneeId = null) {
  const { q = '', status = '', priority = '' } = filters;
  const where = { deletedAt: null };
  if (scopedAssigneeId) where.assignedToId = scopedAssigneeId;
  if (status) where.status = status;
  if (priority) where.priority = priority;
  if (q.trim()) {
    const kw = q.trim();
    where.OR = [
      { sellerCode: { contains: kw, mode: 'insensitive' } },
      { propertySummary: { contains: kw, mode: 'insensitive' } },
      { location: { contains: kw, mode: 'insensitive' } },
      { contact: { is: { fullName: { contains: kw, mode: 'insensitive' } } } },
    ];
  }

  const leads = await prisma.sellerLead.findMany({
    where,
    include: {
      contact: {
        include: { buyerLeads: { select: { id: true, leadCode: true, status: true } } },
      },
      category: { select: { name: true } },
      assignedTo: { select: { id: true, name: true } },
      submission: { select: { referenceCode: true, submissionStatus: true } },
      activities: {
        include: { createdBy: { select: { name: true } } },
        orderBy: { createdAt: 'desc' },
        take: 15,
      },
    },
    orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }],
  });

  return leads.map((l) => ({
    id: l.id,
    sellerCode: l.sellerCode,
    contactId: l.contactId,
    name: l.contact.fullName,
    phone: l.contact.phone,
    email: l.contact.email || '',
    propertySummary: l.propertySummary,
    expectedPrice: l.expectedPrice !== null ? Number(l.expectedPrice) : null,
    location: l.location || '',
    categoryName: l.category?.name || '',
    source: l.source,
    listingPermissionStatus: l.listingPermissionStatus,
    commissionAgreementStatus: l.commissionAgreementStatus,
    submissionRef: l.submission?.referenceCode || null,
    submissionStatus: l.submission?.submissionStatus || null,
    priority: l.priority,
    status: l.status,
    nextFollowUpAt: l.nextFollowUpAt ? l.nextFollowUpAt.toISOString().slice(0, 10) : '',
    assignedToId: l.assignedToId || '',
    assignedToName: l.assignedTo?.name || 'Unassigned',
    linkedBuyerLeads: l.contact.buyerLeads,
    activities: l.activities.map((a) => ({
      id: a.id,
      activityType: a.activityType,
      summary: a.summary,
      details: a.details || '',
      actorName: a.createdBy?.name || 'System',
      createdAt: a.createdAt.toISOString(),
    })),
    createdAt: l.createdAt.toISOString(),
  }));
}

export async function updateSellerLead(leadId, input, actorUser, scopedAssigneeId = null) {
  const existing = await prisma.sellerLead.findUnique({ where: { id: leadId } });
  if (!existing || existing.deletedAt || (scopedAssigneeId && existing.assignedToId !== scopedAssigneeId)) {
    const err = new Error('Seller lead not found');
    err.statusCode = 404;
    throw err;
  }

  const nextAssigned = input.assignedToId !== undefined && !scopedAssigneeId ? input.assignedToId || null : existing.assignedToId;
  const updated = await prisma.sellerLead.update({
    where: { id: existing.id },
    data: {
      status: input.status || undefined,
      priority: input.priority || undefined,
      assignedToId: nextAssigned,
      listingPermissionStatus:
        input.listingPermissionStatus !== undefined ? cleanString(input.listingPermissionStatus, 80) : undefined,
      commissionAgreementStatus:
        input.commissionAgreementStatus !== undefined ? cleanString(input.commissionAgreementStatus, 80) : undefined,
      nextFollowUpAt: input.nextFollowUpAt !== undefined ? (input.nextFollowUpAt ? new Date(input.nextFollowUpAt) : null) : undefined,
    },
  });

  if (input.status && input.status !== existing.status) {
    await prisma.leadActivity.create({
      data: {
        leadType: 'SELLER',
        sellerLeadId: existing.id,
        activityType: 'STATUS_CHANGE',
        summary: `Seller status updated from ${existing.status} to ${input.status}`,
        createdById: actorUser.id,
      },
    });
  }

  await recordAudit({
    actorUserId: actorUser.id,
    actorRole: actorUser.role,
    action: 'SELLER_LEAD_UPDATED',
    entityType: 'SellerLead',
    entityId: existing.id,
    metadataJson: { status: updated.status, priority: updated.priority },
  });

  return updated;
}

export async function addLeadActivity(leadType, leadId, input, actorUser, scopedAssigneeId = null) {
  const summary = cleanString(input.summary, 300);
  if (!summary) {
    const err = new Error('Activity summary is required');
    err.statusCode = 400;
    throw err;
  }

  if (leadType === 'BUYER') {
    const lead = await prisma.buyerLead.findUnique({ where: { id: leadId } });
    if (!lead || (scopedAssigneeId && lead.assignedToId !== scopedAssigneeId)) {
      const err = new Error('Buyer lead not found');
      err.statusCode = 404;
      throw err;
    }
  } else {
    const lead = await prisma.sellerLead.findUnique({ where: { id: leadId } });
    if (!lead || (scopedAssigneeId && lead.assignedToId !== scopedAssigneeId)) {
      const err = new Error('Seller lead not found');
      err.statusCode = 404;
      throw err;
    }
  }

  const created = await prisma.leadActivity.create({
    data: {
      leadType,
      buyerLeadId: leadType === 'BUYER' ? leadId : null,
      sellerLeadId: leadType === 'SELLER' ? leadId : null,
      activityType: ['NOTE', 'CALL', 'WHATSAPP', 'EMAIL', 'PROPERTY_SHARED', 'SITE_VISIT_EVENT'].includes(input.activityType)
        ? input.activityType
        : 'NOTE',
      summary,
      details: cleanString(input.details || '', 2000) || null,
      createdById: actorUser.id,
    },
    include: { createdBy: { select: { name: true } } },
  });

  return {
    id: created.id,
    activityType: created.activityType,
    summary: created.summary,
    details: created.details || '',
    actorName: created.createdBy?.name || actorUser.name,
    createdAt: created.createdAt.toISOString(),
  };
}

export async function exportBuyerLeadsCsv() {
  const leads = await listBuyerLeads({});
  const header = ['Lead ID', 'Name', 'Phone', 'Email', 'Source', 'Interested Property', 'Location', 'Priority', 'Status', 'Assigned To', 'Next Follow-Up'];
  const rows = leads.map((l) => [
    l.leadCode,
    l.name,
    l.phone,
    l.email,
    l.source,
    l.interestedPropertyCode || '',
    l.preferredLocation,
    l.priority,
    l.status,
    l.assignedToName,
    l.nextFollowUpAt,
  ]);
  return [header, ...rows].map((row) => row.map(csvEscape).join(',')).join('\n');
}

export async function exportSellerLeadsCsv() {
  const leads = await listSellerLeads({});
  const header = ['Seller ID', 'Name', 'Phone', 'Email', 'Property Summary', 'Location', 'Expected Price', 'Permission', 'Commission Status', 'Status', 'Next Follow-Up'];
  const rows = leads.map((l) => [
    l.sellerCode,
    l.name,
    l.phone,
    l.email,
    l.propertySummary,
    l.location,
    l.expectedPrice ?? '',
    l.listingPermissionStatus,
    l.commissionAgreementStatus,
    l.status,
    l.nextFollowUpAt,
  ]);
  return [header, ...rows].map((row) => row.map(csvEscape).join(',')).join('\n');
}
