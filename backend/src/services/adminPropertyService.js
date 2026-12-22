import { prisma } from '../lib/prisma.js';
import { cleanOptionalNumber, cleanString } from '../lib/validation.js';
import { queueAndSendEmail } from './emailService.js';
import { estimateSqFt } from './propertyService.js';

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 70);
}

async function nextPropertyCode() {
  const count = await prisma.property.count();
  const suffix = 1001 + count + Math.floor(Math.random() * 50);
  return `AVR-PROP-${suffix}`;
}

export async function recordAudit({ actorUserId, actorRole, action, entityType, entityId, metadataJson = null, ipAddress = null }) {
  return prisma.auditLog.create({
    data: {
      actorUserId: actorUserId || null,
      actorRole: actorRole || 'ADMIN',
      action,
      entityType,
      entityId: String(entityId),
      metadataJson,
      ipAddress,
    },
  });
}

export async function getAdminOverview() {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [
    totalProperties,
    publishedProperties,
    pendingSubmissions,
    approvedSubmissions,
    rejectedSubmissions,
    buyerEnquiries,
    sellerEnquiries,
    hotLeads,
    upcomingSiteVisits,
    closedTransactions,
    commissionAgg,
    monthlyLeads,
    monthlySubmissions,
    monthlyTransactions,
    recentVisits,
  ] = await Promise.all([
    prisma.property.count({ where: { deletedAt: null } }),
    prisma.property.count({ where: { deletedAt: null, isPublished: true } }),
    prisma.propertySubmission.count({ where: { submissionStatus: { in: ['SUBMITTED', 'UNDER_REVIEW', 'INFO_REQUIRED'] } } }),
    prisma.propertySubmission.count({ where: { submissionStatus: 'APPROVED' } }),
    prisma.propertySubmission.count({ where: { submissionStatus: 'REJECTED' } }),
    prisma.buyerLead.count({ where: { deletedAt: null } }),
    prisma.sellerLead.count({ where: { deletedAt: null } }),
    prisma.buyerLead.count({ where: { deletedAt: null, priority: 'HOT', status: { notIn: ['CLOSED', 'LOST'] } } }),
    prisma.siteVisit.count({ where: { status: { in: ['SCHEDULED', 'CONFIRMED', 'RESCHEDULED'] }, scheduledDate: { gte: new Date(now.setHours(0, 0, 0, 0)) } } }),
    prisma.transaction.count({ where: { deletedAt: null, status: 'COMPLETED' } }),
    prisma.commission.aggregate({
      _sum: { agreedAmount: true, amountReceived: true, outstandingAmount: true },
    }),
    prisma.buyerLead.count({ where: { deletedAt: null, createdAt: { gte: startOfMonth } } }),
    prisma.propertySubmission.count({ where: { createdAt: { gte: startOfMonth } } }),
    prisma.transaction.count({ where: { deletedAt: null, createdAt: { gte: startOfMonth } } }),
    prisma.siteVisit.findMany({
      where: { status: { in: ['SCHEDULED', 'CONFIRMED', 'RESCHEDULED'] } },
      include: {
        buyerLead: { include: { contact: { select: { fullName: true, phone: true } } } },
        property: { select: { propertyCode: true, title: true, city: true } },
        assignedRep: { select: { name: true } },
      },
      orderBy: { scheduledDate: 'asc' },
      take: 6,
    }),
  ]);

  return {
    metrics: {
      totalProperties,
      publishedProperties,
      pendingSubmissions,
      approvedListings: approvedSubmissions,
      rejectedListings: rejectedSubmissions,
      buyerEnquiries,
      sellerEnquiries,
      hotLeads,
      upcomingSiteVisits,
      closedTransactions,
      totalAgreedCommission: Number(commissionAgg._sum.agreedAmount || 0),
      totalCommissionReceived: Number(commissionAgg._sum.amountReceived || 0),
      totalCommissionOutstanding: Number(commissionAgg._sum.outstandingAmount || 0),
    },
    monthlyStats: {
      monthLabel: new Date().toLocaleString('en-IN', { month: 'long', year: 'numeric' }),
      newBuyerEnquiries: monthlyLeads,
      newSubmissions: monthlySubmissions,
      transactionsCreated: monthlyTransactions,
    },
    upcomingVisits: recentVisits.map((v) => ({
      id: v.id,
      visitCode: v.visitCode,
      scheduledDate: v.scheduledDate.toISOString().slice(0, 10),
      scheduledTime: v.scheduledTime,
      status: v.status,
      buyerName: v.buyerLead?.contact?.fullName || '',
      buyerPhone: v.buyerLead?.contact?.phone || '',
      propertyCode: v.property?.propertyCode || '',
      propertyTitle: v.property?.title || '',
      city: v.property?.city || '',
      assignedRep: v.assignedRep?.name || 'Unassigned',
    })),
  };
}

export async function listAdminProperties(filters = {}) {
  const { q = '', status = '', published = '' } = filters;
  const where = { deletedAt: null };
  if (q.trim()) {
    const kw = q.trim();
    where.OR = [
      { title: { contains: kw, mode: 'insensitive' } },
      { propertyCode: { contains: kw, mode: 'insensitive' } },
      { city: { contains: kw, mode: 'insensitive' } },
      { district: { contains: kw, mode: 'insensitive' } },
    ];
  }
  if (status) where.listingStatus = status;
  if (published === 'true') where.isPublished = true;
  if (published === 'false') where.isPublished = false;

  const items = await prisma.property.findMany({
    where,
    include: {
      category: { select: { id: true, name: true, slug: true } },
      media: { orderBy: { sortOrder: 'asc' } },
      verification: true,
    },
    orderBy: { createdAt: 'desc' },
  });

  return items.map((p) => ({
    id: p.id,
    propertyCode: p.propertyCode,
    slug: p.slug,
    title: p.title,
    categoryId: p.categoryId,
    categoryName: p.category?.name || '',
    state: p.state,
    district: p.district,
    city: p.city,
    locality: p.locality,
    approximateAreaLabel: p.approximateAreaLabel || '',
    areaValue: Number(p.areaValue),
    areaUnit: p.areaUnit,
    askingPrice: p.askingPrice !== null ? Number(p.askingPrice) : null,
    priceOnRequest: p.priceOnRequest,
    isNegotiable: p.isNegotiable,
    roadAccess: p.roadAccess || '',
    roadWidth: p.roadWidth || '',
    waterFacility: p.waterFacility || '',
    electricityFacility: p.electricityFacility || '',
    terrain: p.terrain || '',
    boundaryStatus: p.boundaryStatus || '',
    nearbyLandmarks: p.nearbyLandmarks || '',
    features: p.features || [],
    description: p.description,
    listingStatus: p.listingStatus,
    isFeatured: p.isFeatured,
    isPublished: p.isPublished,
    publishedAt: p.publishedAt ? p.publishedAt.toISOString() : null,
    // Admin private fields
    privateAddress: p.privateAddress || '',
    ownerNamePrivate: p.ownerNamePrivate || '',
    ownerPhonePrivate: p.ownerPhonePrivate || '',
    ownerEmailPrivate: p.ownerEmailPrivate || '',
    internalRemarks: p.internalRemarks || '',
    verificationStatus: p.verification?.verificationStatus || 'PENDING',
    publicBadgeLabel: p.verification?.publicBadgeLabel || 'Listing Info Reviewed',
    documentReviewStatus: p.verification?.documentReviewStatus || '',
    media: p.media.map((m) => ({ id: m.id, mediaType: m.mediaType, url: m.url, isPrimary: m.isPrimary })),
    createdAt: p.createdAt.toISOString(),
  }));
}

export async function createAdminProperty(input, adminUser) {
  const title = cleanString(input.title, 200);
  const categoryId = cleanString(input.categoryId, 64);
  const district = cleanString(input.district, 80);
  const city = cleanString(input.city, 80);
  const locality = cleanString(input.locality || city, 120);
  const areaValue = cleanOptionalNumber(input.areaValue);
  const areaUnit = cleanString(input.areaUnit || 'Bigha', 40);

  if (!title || !categoryId || !district || !city || !areaValue) {
    const err = new Error('Title, category, district, city, and area are required.');
    err.statusCode = 400;
    throw err;
  }

  const propertyCode = await nextPropertyCode();
  const baseSlug = slugify(`${title}-${city}`);
  const slug = `${baseSlug}-${propertyCode.toLowerCase().slice(-4)}`;
  const askingPrice = cleanOptionalNumber(input.askingPrice);
  const priceOnRequest = Boolean(input.priceOnRequest) || askingPrice === null;
  const isPublished = Boolean(input.isPublished);
  const features = Array.isArray(input.features)
    ? input.features.map((f) => cleanString(f, 80)).filter(Boolean)
    : cleanString(input.features || '', 400)
        .split(',')
        .map((f) => f.trim())
        .filter(Boolean);

  const mediaInputs = Array.isArray(input.media) ? input.media : [];

  const created = await prisma.property.create({
    data: {
      propertyCode,
      slug,
      title,
      categoryId,
      description: cleanString(input.description || title, 4000),
      state: cleanString(input.state || 'Himachal Pradesh', 80),
      district,
      city,
      locality,
      approximateAreaLabel: cleanString(input.approximateAreaLabel || `${locality}, ${city}`, 150),
      showMapPublicly: input.showMapPublicly !== false,
      areaValue,
      areaUnit,
      areaSqFtApprox: estimateSqFt(areaValue, areaUnit),
      askingPrice: !priceOnRequest && askingPrice !== null ? BigInt(Math.round(askingPrice)) : null,
      priceOnRequest,
      isNegotiable: input.isNegotiable !== false,
      roadAccess: cleanString(input.roadAccess || '', 120) || null,
      roadWidth: cleanString(input.roadWidth || '', 120) || null,
      waterFacility: cleanString(input.waterFacility || '', 120) || null,
      electricityFacility: cleanString(input.electricityFacility || '', 120) || null,
      terrain: cleanString(input.terrain || '', 150) || null,
      boundaryStatus: cleanString(input.boundaryStatus || '', 120) || null,
      nearbyLandmarks: cleanString(input.nearbyLandmarks || '', 400) || null,
      features,
      listingStatus: ['AVAILABLE', 'UNDER_NEGOTIATION', 'SOLD', 'ARCHIVED'].includes(input.listingStatus)
        ? input.listingStatus
        : 'AVAILABLE',
      isFeatured: Boolean(input.isFeatured),
      isPublished,
      publishedAt: isPublished ? new Date() : null,
      privateAddress: cleanString(input.privateAddress || '', 300) || null,
      ownerNamePrivate: cleanString(input.ownerNamePrivate || '', 120) || null,
      ownerPhonePrivate: cleanString(input.ownerPhonePrivate || '', 30) || null,
      ownerEmailPrivate: cleanString(input.ownerEmailPrivate || '', 150) || null,
      internalRemarks: cleanString(input.internalRemarks || '', 1000) || null,
      createdById: adminUser.id,
      verification: {
        create: {
          verificationStatus: 'DETAILS_REVIEWED',
          publicBadgeLabel: cleanString(input.publicBadgeLabel || 'Listing Info Reviewed', 80),
          documentReviewStatus: cleanString(input.documentReviewStatus || 'Reviewed by AVERON', 200),
          verifiedById: adminUser.id,
          verifiedAt: new Date(),
        },
      },
      media:
        mediaInputs.length > 0
          ? {
              create: mediaInputs
                .filter((m) => m?.url)
                .map((m, idx) => ({
                  mediaType: m.mediaType || 'IMAGE',
                  url: cleanString(m.url, 500),
                  storageKey: m.storageKey ? cleanString(m.storageKey, 300) : null,
                  isPrimary: idx === 0,
                  sortOrder: idx,
                })),
            }
          : undefined,
    },
  });

  await recordAudit({
    actorUserId: adminUser.id,
    actorRole: adminUser.role,
    action: 'PROPERTY_CREATED_BY_ADMIN',
    entityType: 'Property',
    entityId: created.id,
    metadataJson: { propertyCode: created.propertyCode, isPublished },
  });

  return created;
}

export async function updateAdminProperty(propertyId, input, adminUser) {
  const existing = await prisma.property.findUnique({ where: { id: propertyId } });
  if (!existing || existing.deletedAt) {
    const err = new Error('Property not found');
    err.statusCode = 404;
    throw err;
  }

  const askingPrice = input.askingPrice !== undefined ? cleanOptionalNumber(input.askingPrice) : undefined;
  const areaValue = input.areaValue !== undefined ? cleanOptionalNumber(input.areaValue) : undefined;
  const nextPublished = input.isPublished !== undefined ? Boolean(input.isPublished) : existing.isPublished;

  const updated = await prisma.property.update({
    where: { id: existing.id },
    data: {
      title: input.title !== undefined ? cleanString(input.title, 200) : undefined,
      categoryId: input.categoryId !== undefined ? cleanString(input.categoryId, 64) : undefined,
      description: input.description !== undefined ? cleanString(input.description, 4000) : undefined,
      district: input.district !== undefined ? cleanString(input.district, 80) : undefined,
      city: input.city !== undefined ? cleanString(input.city, 80) : undefined,
      locality: input.locality !== undefined ? cleanString(input.locality, 120) : undefined,
      areaValue: areaValue ?? undefined,
      areaUnit: input.areaUnit !== undefined ? cleanString(input.areaUnit, 40) : undefined,
      askingPrice: askingPrice !== undefined ? (askingPrice === null ? null : BigInt(Math.round(askingPrice))) : undefined,
      priceOnRequest: input.priceOnRequest !== undefined ? Boolean(input.priceOnRequest) : undefined,
      isNegotiable: input.isNegotiable !== undefined ? Boolean(input.isNegotiable) : undefined,
      listingStatus:
        input.listingStatus && ['AVAILABLE', 'UNDER_NEGOTIATION', 'SOLD', 'ARCHIVED'].includes(input.listingStatus)
          ? input.listingStatus
          : undefined,
      isFeatured: input.isFeatured !== undefined ? Boolean(input.isFeatured) : undefined,
      isPublished: nextPublished,
      publishedAt: nextPublished && !existing.publishedAt ? new Date() : undefined,
      privateAddress: input.privateAddress !== undefined ? cleanString(input.privateAddress, 300) || null : undefined,
      ownerNamePrivate: input.ownerNamePrivate !== undefined ? cleanString(input.ownerNamePrivate, 120) || null : undefined,
      ownerPhonePrivate: input.ownerPhonePrivate !== undefined ? cleanString(input.ownerPhonePrivate, 30) || null : undefined,
      ownerEmailPrivate: input.ownerEmailPrivate !== undefined ? cleanString(input.ownerEmailPrivate, 150) || null : undefined,
      internalRemarks: input.internalRemarks !== undefined ? cleanString(input.internalRemarks, 1000) || null : undefined,
    },
  });

  if (input.publicBadgeLabel !== undefined || input.documentReviewStatus !== undefined) {
    await prisma.propertyVerification.upsert({
      where: { propertyId: existing.id },
      create: {
        propertyId: existing.id,
        verificationStatus: 'DETAILS_REVIEWED',
        publicBadgeLabel: cleanString(input.publicBadgeLabel || 'Listing Info Reviewed', 80),
        documentReviewStatus: cleanString(input.documentReviewStatus || 'Reviewed by AVERON', 200),
        verifiedById: adminUser.id,
        verifiedAt: new Date(),
      },
      update: {
        publicBadgeLabel: input.publicBadgeLabel !== undefined ? cleanString(input.publicBadgeLabel, 80) : undefined,
        documentReviewStatus:
          input.documentReviewStatus !== undefined ? cleanString(input.documentReviewStatus, 200) : undefined,
        verifiedById: adminUser.id,
        verifiedAt: new Date(),
      },
    });
  }

  await recordAudit({
    actorUserId: adminUser.id,
    actorRole: adminUser.role,
    action: 'PROPERTY_UPDATED',
    entityType: 'Property',
    entityId: updated.id,
    metadataJson: { propertyCode: updated.propertyCode, isPublished: updated.isPublished, listingStatus: updated.listingStatus },
  });

  return updated;
}

export async function archiveAdminProperty(propertyId, adminUser) {
  const existing = await prisma.property.findUnique({ where: { id: propertyId } });
  if (!existing || existing.deletedAt) {
    const err = new Error('Property not found');
    err.statusCode = 404;
    throw err;
  }

  await prisma.property.update({
    where: { id: existing.id },
    data: {
      isPublished: false,
      listingStatus: 'ARCHIVED',
      deletedAt: new Date(),
    },
  });

  await recordAudit({
    actorUserId: adminUser.id,
    actorRole: adminUser.role,
    action: 'PROPERTY_ARCHIVED',
    entityType: 'Property',
    entityId: existing.id,
    metadataJson: { propertyCode: existing.propertyCode },
  });

  return { archived: true };
}

export async function listAdminSubmissions(statusFilter = '') {
  const where = statusFilter ? { submissionStatus: statusFilter } : {};
  const subs = await prisma.propertySubmission.findMany({
    where,
    include: {
      category: { select: { id: true, name: true } },
      submitterUser: { select: { id: true, name: true, email: true, agentProfile: { select: { id: true, agencyName: true } } } },
      media: { orderBy: { sortOrder: 'asc' } },
      documents: { select: { id: true, documentType: true, originalFileName: true, mimeType: true, fileSize: true } },
      approvedProperty: { select: { id: true, propertyCode: true, slug: true, isPublished: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  return subs.map((s) => ({
    id: s.id,
    referenceCode: s.referenceCode,
    submitterType: s.submitterType,
    submitterName: s.submitterName,
    submitterPhone: s.submitterPhone,
    submitterWhatsapp: s.submitterWhatsapp || '',
    submitterEmail: s.submitterEmail,
    preferredContact: s.preferredContact,
    title: s.title,
    categoryId: s.categoryId,
    categoryName: s.category?.name || '',
    description: s.description || '',
    state: s.state,
    district: s.district,
    cityTehsil: s.cityTehsil,
    villageLocality: s.villageLocality || '',
    privateAddress: s.privateAddress || '',
    mapCoordinates: s.mapCoordinates || '',
    areaValue: Number(s.areaValue),
    areaUnit: s.areaUnit,
    expectedPrice: s.expectedPrice !== null ? Number(s.expectedPrice) : null,
    isNegotiable: s.isNegotiable,
    roadAccess: s.roadAccess || '',
    roadWidth: s.roadWidth || '',
    waterAvailability: s.waterAvailability || '',
    electricityAvailability: s.electricityAvailability || '',
    terrain: s.terrain || '',
    boundaryStatus: s.boundaryStatus || '',
    nearbyFacilities: s.nearbyFacilities || '',
    submissionStatus: s.submissionStatus,
    adminFeedback: s.adminFeedback || '',
    internalReviewNotes: s.internalReviewNotes || '',
    approvedProperty: s.approvedProperty,
    media: s.media.map((m) => ({ id: m.id, mediaType: m.mediaType, url: m.url })),
    documents: s.documents,
    createdAt: s.createdAt.toISOString(),
  }));
}

export async function decideSubmission(submissionId, input, adminUser) {
  const decision = input.decision; // UNDER_REVIEW | INFO_REQUIRED | REJECTED | APPROVED
  if (!['UNDER_REVIEW', 'INFO_REQUIRED', 'REJECTED', 'APPROVED'].includes(decision)) {
    const err = new Error('Invalid decision status');
    err.statusCode = 400;
    throw err;
  }

  const sub = await prisma.propertySubmission.findUnique({
    where: { id: submissionId },
    include: {
      media: { orderBy: { sortOrder: 'asc' } },
      documents: true,
      submitterUser: { include: { agentProfile: true } },
    },
  });

  if (!sub) {
    const err = new Error('Submission not found');
    err.statusCode = 404;
    throw err;
  }

  const adminFeedback = cleanString(input.adminFeedback || '', 1500) || null;
  const internalReviewNotes = cleanString(input.internalReviewNotes || '', 2000) || null;
  const publishNow = Boolean(input.publishNow);

  if (decision === 'APPROVED') {
    const propertyCode = sub.approvedPropertyId ? null : await nextPropertyCode();

    const result = await prisma.$transaction(async (tx) => {
      let propertyId = sub.approvedPropertyId;

      if (!propertyId) {
        const slugBase = slugify(`${sub.title}-${sub.cityTehsil}`);
        const slug = `${slugBase}-${propertyCode.toLowerCase().slice(-4)}`;
        const createdProp = await tx.property.create({
          data: {
            propertyCode,
            slug,
            title: sub.title,
            categoryId: sub.categoryId,
            description: sub.description || sub.title,
            state: sub.state,
            district: sub.district,
            city: sub.cityTehsil,
            locality: sub.villageLocality || sub.cityTehsil,
            approximateAreaLabel: `${sub.villageLocality || sub.cityTehsil}, ${sub.district}`,
            areaValue: sub.areaValue,
            areaUnit: sub.areaUnit,
            areaSqFtApprox: estimateSqFt(sub.areaValue, sub.areaUnit),
            askingPrice: sub.expectedPrice,
            priceOnRequest: sub.expectedPrice === null,
            isNegotiable: sub.isNegotiable,
            roadAccess: sub.roadAccess,
            roadWidth: sub.roadWidth,
            waterFacility: sub.waterAvailability,
            electricityFacility: sub.electricityAvailability,
            terrain: sub.terrain,
            boundaryStatus: sub.boundaryStatus,
            nearbyLandmarks: sub.nearbyFacilities,
            features: [sub.roadAccess, sub.waterAvailability, sub.electricityAvailability].filter(Boolean).slice(0, 4),
            listingStatus: 'AVAILABLE',
            isFeatured: Boolean(input.isFeatured),
            isPublished: publishNow,
            publishedAt: publishNow ? new Date() : null,
            // Strictly private owner fields stored safely
            privateAddress: sub.privateAddress,
            ownerNamePrivate: sub.submitterName,
            ownerPhonePrivate: sub.submitterPhone,
            ownerEmailPrivate: sub.submitterEmail,
            internalRemarks: internalReviewNotes,
            sourceAgentId: sub.submitterUser?.agentProfile?.id || null,
            createdById: sub.submitterUserId || adminUser.id,
            verification: {
              create: {
                verificationStatus: 'DETAILS_REVIEWED',
                publicBadgeLabel: 'Listing Info Reviewed',
                documentReviewStatus: 'Submitted Info & Documents Reviewed by AVERON',
                verifiedById: adminUser.id,
                verifiedAt: new Date(),
                internalVerificationNotes: internalReviewNotes,
              },
            },
          },
        });
        propertyId = createdProp.id;

        if (sub.media.length > 0) {
          await tx.propertyMedia.createMany({
            data: sub.media.map((m, idx) => ({
              propertyId,
              mediaType: m.mediaType,
              url: m.url,
              storageKey: m.storageKey,
              isPrimary: idx === 0,
              sortOrder: idx,
            })),
          });
        }

        if (sub.documents.length > 0) {
          await tx.propertyDocument.updateMany({
            where: { submissionId: sub.id },
            data: { propertyId },
          });
        }
      } else if (publishNow) {
        await tx.property.update({
          where: { id: propertyId },
          data: { isPublished: true, publishedAt: new Date() },
        });
      }

      const updatedSub = await tx.propertySubmission.update({
        where: { id: sub.id },
        data: {
          submissionStatus: 'APPROVED',
          adminFeedback,
          internalReviewNotes,
          reviewedById: adminUser.id,
          reviewedAt: new Date(),
          approvedPropertyId: propertyId,
        },
      });

      await tx.sellerLead.updateMany({
        where: { submissionId: sub.id },
        data: {
          listingPermissionStatus: 'Approved',
          status: 'QUALIFIED',
        },
      });

      return updatedSub;
    });

    await queueAndSendEmail({
      recipientUserId: sub.submitterUserId,
      recipientEmail: sub.submitterEmail,
      templateKey: 'SUBMISSION_APPROVED',
      subject: `AVERON Property Submission Approved (${sub.referenceCode})`,
      payload: { referenceCode: sub.referenceCode, publishNow, adminFeedback },
    });

    await recordAudit({
      actorUserId: adminUser.id,
      actorRole: adminUser.role,
      action: 'SUBMISSION_APPROVED',
      entityType: 'PropertySubmission',
      entityId: sub.id,
      metadataJson: { referenceCode: sub.referenceCode, publishNow },
    });

    return result;
  }

  const updated = await prisma.propertySubmission.update({
    where: { id: sub.id },
    data: {
      submissionStatus: decision,
      adminFeedback,
      internalReviewNotes,
      reviewedById: adminUser.id,
      reviewedAt: new Date(),
    },
  });

  if (decision === 'REJECTED' || decision === 'INFO_REQUIRED') {
    await queueAndSendEmail({
      recipientUserId: sub.submitterUserId,
      recipientEmail: sub.submitterEmail,
      templateKey: decision === 'REJECTED' ? 'SUBMISSION_REJECTED' : 'SUBMISSION_INFO_REQUIRED',
      subject:
        decision === 'REJECTED'
          ? `AVERON Submission Update (${sub.referenceCode})`
          : `Additional Information Requested (${sub.referenceCode})`,
      payload: { referenceCode: sub.referenceCode, adminFeedback },
    });
  }

  await recordAudit({
    actorUserId: adminUser.id,
    actorRole: adminUser.role,
    action: `SUBMISSION_${decision}`,
    entityType: 'PropertySubmission',
    entityId: sub.id,
    metadataJson: { referenceCode: sub.referenceCode },
  });

  return updated;
}

export async function listCategoriesAdmin() {
  return prisma.propertyCategory.findMany({ orderBy: { sortOrder: 'asc' } });
}

export async function createCategoryAdmin(input, adminUser) {
  const name = cleanString(input.name, 80);
  const groupSlug = cleanString(input.groupSlug || 'land-and-plots', 60);
  if (!name) {
    const err = new Error('Category name is required');
    err.statusCode = 400;
    throw err;
  }
  const slug = slugify(name);
  const count = await prisma.propertyCategory.count();
  const created = await prisma.propertyCategory.create({
    data: { name, slug, groupSlug, sortOrder: count + 1, isActive: true },
  });
  await recordAudit({
    actorUserId: adminUser.id,
    actorRole: adminUser.role,
    action: 'CATEGORY_CREATED',
    entityType: 'PropertyCategory',
    entityId: created.id,
    metadataJson: { name, slug },
  });
  return created;
}
