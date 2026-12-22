import { prisma } from '../lib/prisma.js';
import { BACKEND_CONFIG } from '../lib/config.js';
import { cleanOptionalNumber, cleanString } from '../lib/validation.js';
import { toPublicPropertyDTO } from './propertyService.js';

function serializeSubmission(sub) {
  return {
    id: sub.id,
    referenceCode: sub.referenceCode,
    submitterType: sub.submitterType,
    title: sub.title,
    category: sub.category?.name || '',
    description: sub.description || '',
    state: sub.state,
    district: sub.district,
    cityTehsil: sub.cityTehsil,
    villageLocality: sub.villageLocality || '',
    areaValue: Number(sub.areaValue),
    areaUnit: sub.areaUnit,
    expectedPrice: sub.expectedPrice !== null ? Number(sub.expectedPrice) : null,
    isNegotiable: Boolean(sub.isNegotiable),
    roadAccess: sub.roadAccess || '',
    roadWidth: sub.roadWidth || '',
    waterAvailability: sub.waterAvailability || '',
    electricityAvailability: sub.electricityAvailability || '',
    terrain: sub.terrain || '',
    boundaryStatus: sub.boundaryStatus || '',
    nearbyFacilities: sub.nearbyFacilities || '',
    submissionStatus: sub.submissionStatus,
    adminFeedback: sub.adminFeedback || '',
    approvedPropertyCode: sub.approvedProperty?.propertyCode || null,
    approvedPropertySlug: sub.approvedProperty?.slug || null,
    isApprovedPublished: Boolean(sub.approvedProperty?.isPublished),
    media: (sub.media || []).map((m) => ({
      id: m.id,
      mediaType: m.mediaType,
      url: m.url,
      isPrimary: m.isPrimary,
    })),
    documentsCount: sub.documents?.length || 0,
    createdAt: sub.createdAt.toISOString(),
    updatedAt: sub.updatedAt.toISOString(),
  };
}

export async function getPortalDashboardData(user) {
  const submissions = await prisma.propertySubmission.findMany({
    where: {
      OR: [
        { submitterUserId: user.id },
        { submitterEmail: user.email.toLowerCase() },
      ],
    },
    include: {
      category: { select: { name: true } },
      media: { orderBy: { sortOrder: 'asc' } },
      documents: { select: { id: true, documentType: true, originalFileName: true, createdAt: true } },
      approvedProperty: { select: { propertyCode: true, slug: true, isPublished: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  const publishedWhere = user.agentProfile
    ? {
        isPublished: true,
        deletedAt: null,
        OR: [
          { sourceAgentId: user.agentProfile.id },
          { createdById: user.id },
          { originSubmission: { submitterUserId: user.id } },
        ],
      }
    : {
        isPublished: true,
        deletedAt: null,
        OR: [
          { createdById: user.id },
          { originSubmission: { submitterUserId: user.id } },
        ],
      };

  const publishedProperties = await prisma.property.findMany({
    where: publishedWhere,
    include: {
      category: { select: { name: true, slug: true, groupSlug: true } },
      media: { orderBy: { sortOrder: 'asc' } },
      verification: { select: { publicBadgeLabel: true, documentReviewStatus: true } },
    },
    orderBy: { publishedAt: 'desc' },
  });

  let brokerAgreements = [];
  if (user.agentProfile) {
    const agreements = await prisma.brokerAgreement.findMany({
      where: { agentProfileId: user.agentProfile.id },
      include: { property: { select: { propertyCode: true, title: true } } },
      orderBy: { createdAt: 'desc' },
    });
    brokerAgreements = agreements.map((a) => ({
      id: a.id,
      agreementType: a.agreementType,
      commissionTerms: a.commissionTerms,
      commissionPercentage: a.commissionPercentage ? Number(a.commissionPercentage) : null,
      fixedFee: a.fixedFee !== null ? Number(a.fixedFee) : null,
      status: a.status,
      propertyCode: a.property?.propertyCode || null,
      propertyTitle: a.property?.title || 'General Mandate',
    }));
  }

  return {
    submissions: submissions.map(serializeSubmission),
    publishedProperties: publishedProperties.map(toPublicPropertyDTO),
    agentProfile: user.agentProfile
      ? {
          id: user.agentProfile.id,
          agencyName: user.agentProfile.agencyName,
          reraNumber: user.agentProfile.reraNumber,
          operatingDistricts: user.agentProfile.operatingDistricts,
          approvalStatus: user.agentProfile.approvalStatus,
        }
      : null,
    brokerAgreements,
  };
}

export async function updateReturnedSubmission(user, submissionId, input) {
  const existing = await prisma.propertySubmission.findUnique({
    where: { id: submissionId },
  });

  if (!existing || (existing.submitterUserId !== user.id && existing.submitterEmail !== user.email.toLowerCase())) {
    const err = new Error('Submission not found');
    err.statusCode = 404;
    throw err;
  }

  if (existing.submissionStatus !== 'INFO_REQUIRED') {
    const err = new Error('Only submissions marked Information Required can be edited here.');
    err.statusCode = 400;
    throw err;
  }

  const expectedPrice = cleanOptionalNumber(input.expectedPrice);
  const areaValue = cleanOptionalNumber(input.areaValue);

  const updated = await prisma.propertySubmission.update({
    where: { id: existing.id },
    data: {
      title: cleanString(input.title || existing.title, 200),
      description: cleanString(input.description ?? existing.description ?? '', 4000) || null,
      district: cleanString(input.district || existing.district, 80),
      cityTehsil: cleanString(input.cityTehsil || existing.cityTehsil, 80),
      villageLocality: cleanString(input.villageLocality ?? existing.villageLocality ?? '', 120) || null,
      areaValue: areaValue ?? existing.areaValue,
      areaUnit: cleanString(input.areaUnit || existing.areaUnit, 40),
      expectedPrice: expectedPrice !== null ? BigInt(Math.round(expectedPrice)) : existing.expectedPrice,
      roadAccess: cleanString(input.roadAccess ?? existing.roadAccess ?? '', 120) || null,
      roadWidth: cleanString(input.roadWidth ?? existing.roadWidth ?? '', 120) || null,
      waterAvailability: cleanString(input.waterAvailability ?? existing.waterAvailability ?? '', 120) || null,
      electricityAvailability:
        cleanString(input.electricityAvailability ?? existing.electricityAvailability ?? '', 120) || null,
      terrain: cleanString(input.terrain ?? existing.terrain ?? '', 150) || null,
      boundaryStatus: cleanString(input.boundaryStatus ?? existing.boundaryStatus ?? '', 120) || null,
      nearbyFacilities: cleanString(input.nearbyFacilities ?? existing.nearbyFacilities ?? '', 500) || null,
      submissionStatus: 'UNDER_REVIEW',
    },
    include: {
      category: { select: { name: true } },
      media: { orderBy: { sortOrder: 'asc' } },
      documents: { select: { id: true } },
      approvedProperty: { select: { propertyCode: true, slug: true, isPublished: true } },
    },
  });

  await prisma.auditLog.create({
    data: {
      actorUserId: user.id,
      actorRole: user.role,
      action: 'SUBMISSION_RESUBMITTED',
      entityType: 'PropertySubmission',
      entityId: updated.id,
      metadataJson: { referenceCode: updated.referenceCode, status: 'UNDER_REVIEW' },
    },
  });

  return serializeSubmission(updated);
}

export async function addMediaToSubmission(user, submissionId, mediaItems = []) {
  const existing = await prisma.propertySubmission.findUnique({
    where: { id: submissionId },
    include: { media: true },
  });

  if (!existing || (existing.submitterUserId !== user.id && existing.submitterEmail !== user.email.toLowerCase())) {
    const err = new Error('Submission not found');
    err.statusCode = 404;
    throw err;
  }

  const startOrder = existing.media.length;
  const rows = mediaItems
    .filter((m) => m?.url)
    .map((m, idx) => ({
      submissionId: existing.id,
      mediaType: ['IMAGE', 'VIDEO', 'DRONE'].includes(m.mediaType) ? m.mediaType : 'IMAGE',
      url: cleanString(m.url, 500),
      storageKey: m.storageKey ? cleanString(m.storageKey, 300) : null,
      isPrimary: startOrder === 0 && idx === 0,
      sortOrder: startOrder + idx,
    }));

  if (rows.length === 0) {
    const err = new Error('No valid media items provided');
    err.statusCode = 400;
    throw err;
  }

  await prisma.propertyMedia.createMany({ data: rows });
  await prisma.auditLog.create({
    data: {
      actorUserId: user.id,
      actorRole: user.role,
      action: 'SUBMISSION_MEDIA_ADDED',
      entityType: 'PropertySubmission',
      entityId: existing.id,
      metadataJson: { count: rows.length },
    },
  });

  return { added: rows.length };
}

export async function addMediaToPublishedProperty(user, propertyCodeOrId, mediaItems = []) {
  const property = await prisma.property.findFirst({
    where: {
      deletedAt: null,
      OR: [{ id: propertyCodeOrId }, { propertyCode: propertyCodeOrId }],
    },
    include: {
      media: true,
      originSubmission: { select: { submitterUserId: true } },
    },
  });

  const isAuthorized =
    property &&
    (property.createdById === user.id ||
      (user.agentProfile && property.sourceAgentId === user.agentProfile.id) ||
      property.originSubmission?.submitterUserId === user.id);

  if (!isAuthorized) {
    const err = new Error('Published property not found or access denied');
    err.statusCode = 404;
    throw err;
  }

  const startOrder = property.media.length;
  const rows = mediaItems
    .filter((m) => m?.url)
    .map((m, idx) => ({
      propertyId: property.id,
      mediaType: 'IMAGE',
      url: cleanString(m.url, 500),
      storageKey: m.storageKey ? cleanString(m.storageKey, 300) : null,
      isPrimary: startOrder === 0 && idx === 0,
      sortOrder: startOrder + idx,
    }));

  if (rows.length === 0) {
    const err = new Error('No valid image items provided');
    err.statusCode = 400;
    throw err;
  }

  await prisma.propertyMedia.createMany({ data: rows });
  await prisma.auditLog.create({
    data: {
      actorUserId: user.id,
      actorRole: user.role,
      action: 'PROPERTY_MEDIA_ADDED',
      entityType: 'Property',
      entityId: property.id,
      metadataJson: { propertyCode: property.propertyCode, count: rows.length },
    },
  });

  return { added: rows.length };
}

export async function requestSubmissionWithdrawal(user, submissionId, reason = '') {
  const existing = await prisma.propertySubmission.findUnique({
    where: { id: submissionId },
  });

  if (!existing || (existing.submitterUserId !== user.id && existing.submitterEmail !== user.email.toLowerCase())) {
    const err = new Error('Submission not found');
    err.statusCode = 404;
    throw err;
  }

  if (existing.submissionStatus === 'APPROVED' || existing.submissionStatus === 'WITHDRAWN') {
    const err = new Error('This submission cannot be withdrawn directly.');
    err.statusCode = 400;
    throw err;
  }

  await prisma.propertySubmission.update({
    where: { id: existing.id },
    data: { submissionStatus: 'WITHDRAWN' },
  });

  await prisma.auditLog.create({
    data: {
      actorUserId: user.id,
      actorRole: user.role,
      action: 'SUBMISSION_WITHDRAWN',
      entityType: 'PropertySubmission',
      entityId: existing.id,
      metadataJson: { referenceCode: existing.referenceCode, reason: cleanString(reason, 300) },
    },
  });

  return { status: 'WITHDRAWN' };
}

export async function requestPropertyWithdrawal(user, propertyCodeOrId, reason = '') {
  const property = await prisma.property.findFirst({
    where: {
      deletedAt: null,
      OR: [{ id: propertyCodeOrId }, { propertyCode: propertyCodeOrId }],
    },
    include: { originSubmission: { select: { submitterUserId: true } } },
  });

  const isAuthorized =
    property &&
    (property.createdById === user.id ||
      (user.agentProfile && property.sourceAgentId === user.agentProfile.id) ||
      property.originSubmission?.submitterUserId === user.id);

  if (!isAuthorized) {
    const err = new Error('Property not found or access denied');
    err.statusCode = 404;
    throw err;
  }

  const cleanReason = cleanString(reason, 400) || 'Owner/Agent requested listing withdrawal';

  await prisma.notification.create({
    data: {
      recipientEmail: BACKEND_CONFIG.officialEmail,
      channel: 'EMAIL',
      templateKey: 'WITHDRAWAL_REQUEST',
      subject: `Listing Withdrawal Requested: ${property.propertyCode}`,
      payloadJson: {
        propertyCode: property.propertyCode,
        requestedBy: user.email,
        reason: cleanReason,
      },
      deliveryStatus: 'QUEUED',
    },
  });

  await prisma.auditLog.create({
    data: {
      actorUserId: user.id,
      actorRole: user.role,
      action: 'PROPERTY_WITHDRAWAL_REQUESTED',
      entityType: 'Property',
      entityId: property.id,
      metadataJson: { propertyCode: property.propertyCode, reason: cleanReason },
    },
  });

  return { requested: true, propertyCode: property.propertyCode };
}
