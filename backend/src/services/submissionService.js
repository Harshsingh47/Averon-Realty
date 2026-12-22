import { prisma } from '../lib/prisma.js';
import { upsertContactRecord } from './crmService.js';
import { queueAndSendEmail } from './emailService.js';
import { getPublicSiteSettings } from './whatsappService.js';
import { cleanOptionalNumber, cleanString, isValidEmail, isValidPhone, normalizePhone } from '../lib/validation.js';

function generateRef(prefix) {
  const digits = Math.floor(1000 + Math.random() * 9000);
  const tail = String(Date.now()).slice(-2);
  return `${prefix}-${digits}${tail}`;
}

function buildMediaCreates(input) {
  const items = [];
  const photos = Array.isArray(input.photos) ? input.photos : [];
  const videos = Array.isArray(input.videos) ? input.videos : [];
  const drone = Array.isArray(input.droneFootage) ? input.droneFootage : [];

  photos.forEach((m, idx) => {
    if (m?.url) {
      items.push({
        mediaType: 'IMAGE',
        url: cleanString(m.url, 500),
        storageKey: m.storageKey ? cleanString(m.storageKey, 300) : null,
        isPrimary: idx === 0,
        sortOrder: idx,
      });
    }
  });

  videos.forEach((m, idx) => {
    if (m?.url) {
      items.push({
        mediaType: 'VIDEO',
        url: cleanString(m.url, 500),
        storageKey: m.storageKey ? cleanString(m.storageKey, 300) : null,
        isPrimary: false,
        sortOrder: photos.length + idx,
      });
    }
  });

  drone.forEach((m, idx) => {
    if (m?.url) {
      items.push({
        mediaType: 'DRONE',
        url: cleanString(m.url, 500),
        storageKey: m.storageKey ? cleanString(m.storageKey, 300) : null,
        isPrimary: false,
        sortOrder: photos.length + videos.length + idx,
      });
    }
  });

  return items;
}

function buildDocumentCreates(input, submitterUserId) {
  const docs = Array.isArray(input.supportingDocs) ? input.supportingDocs : [];
  return docs
    .filter((d) => d?.storageKey && d?.originalFileName)
    .map((d) => ({
      documentType: ['JAMABANDI', 'REGISTRY', 'TATIMA', 'AUTHORIZATION_LETTER', 'ID_PROOF', 'OTHER'].includes(
        d.documentType
      )
        ? d.documentType
        : 'OTHER',
      storageKey: cleanString(d.storageKey, 300),
      originalFileName: cleanString(d.originalFileName, 200),
      mimeType: cleanString(d.mimeType || 'application/octet-stream', 100),
      fileSize: Number(d.fileSize) || 0,
      isPublic: false,
      uploadedById: submitterUserId,
    }));
}

export async function createPropertySubmission(input, submitterUserId = null) {
  const submitterType = ['INDIVIDUAL_OWNER', 'AUTHORIZED_AGENT', 'BUILDER_DEVELOPER'].includes(input.submitterType)
    ? input.submitterType
    : 'INDIVIDUAL_OWNER';

  const submitterName = cleanString(input.fullName, 120);
  const submitterPhone = normalizePhone(input.mobileNumber || '');
  const submitterWhatsapp = normalizePhone(input.whatsappNumber || '') || submitterPhone;
  const submitterEmail = cleanString(input.email || '', 150).toLowerCase();
  const preferredContact = cleanString(input.preferredContact || 'WhatsApp', 40);

  const title = cleanString(input.title, 200);
  const categoryName = cleanString(input.category, 100);
  const description = cleanString(input.description || '', 4000);
  const state = cleanString(input.state || 'Himachal Pradesh', 80);
  const district = cleanString(input.district, 80);
  const cityTehsil = cleanString(input.cityTehsil, 80);
  const villageLocality = cleanString(input.villageLocality || '', 120);
  const privateAddress = cleanString(input.privateAddress || '', 300);
  const mapCoordinates = cleanString(input.mapCoordinates || '', 100);
  const areaValue = cleanOptionalNumber(input.areaValue);
  const areaUnit = cleanString(input.areaUnit || 'Bigha', 40);
  const expectedPrice = cleanOptionalNumber(input.expectedPrice);
  const isNegotiable = input.isNegotiable !== 'No' && input.isNegotiable !== false;

  if (!submitterName || !isValidPhone(submitterPhone) || !isValidEmail(submitterEmail)) {
    const err = new Error('Please provide valid submitter name, mobile number, and email address.');
    err.statusCode = 400;
    throw err;
  }

  if (!title || !categoryName || !district || !cityTehsil || !areaValue) {
    const err = new Error('Please complete property title, category, district, city/tehsil, and area.');
    err.statusCode = 400;
    throw err;
  }

  if (
    !input.ownershipDeclaration ||
    !input.contactConsent ||
    !input.marketingPermission ||
    !input.listingTermsAgreed ||
    !input.privacyConsent
  ) {
    const err = new Error('All ownership, marketing, terms, and privacy declarations must be accepted.');
    err.statusCode = 400;
    throw err;
  }

  const category = await prisma.propertyCategory.findFirst({
    where: {
      OR: [{ name: { equals: categoryName, mode: 'insensitive' } }, { slug: categoryName }],
    },
  });

  if (!category) {
    const err = new Error('Selected property category was not found.');
    err.statusCode = 400;
    throw err;
  }

  const now = new Date();
  const referenceCode = generateRef('AVR-SUB');
  const sellerCode = generateRef('AVR-SEL');
  const mediaCreates = buildMediaCreates(input);
  const docCreates = buildDocumentCreates(input, submitterUserId);

  const contact = await upsertContactRecord({
    fullName: submitterName,
    phone: submitterPhone,
    whatsappNumber: submitterWhatsapp,
    email: submitterEmail,
    city: cityTehsil,
  });

  const result = await prisma.$transaction(async (tx) => {
    const submission = await tx.propertySubmission.create({
      data: {
        referenceCode,
        submitterUserId,
        submitterType,
        submitterName,
        submitterPhone,
        submitterWhatsapp,
        submitterEmail,
        preferredContact,
        title,
        categoryId: category.id,
        description: description || null,
        state,
        district,
        cityTehsil,
        villageLocality: villageLocality || null,
        privateAddress: privateAddress || null,
        mapCoordinates: mapCoordinates || null,
        areaValue,
        areaUnit,
        expectedPrice: expectedPrice !== null ? BigInt(Math.round(expectedPrice)) : null,
        isNegotiable,
        roadAccess: cleanString(input.roadAccess || '', 120) || null,
        roadWidth: cleanString(input.roadWidth || '', 120) || null,
        waterAvailability: cleanString(input.waterAvailability || '', 120) || null,
        electricityAvailability: cleanString(input.electricityAvailability || '', 120) || null,
        terrain: cleanString(input.terrain || '', 150) || null,
        boundaryStatus: cleanString(input.boundaryStatus || '', 120) || null,
        nearbyFacilities: cleanString(input.nearbyFacilities || '', 500) || null,
        ownershipDeclaredAt: now,
        contactConsentAt: now,
        marketingConsentAt: now,
        termsAcceptedAt: now,
        privacyAcceptedAt: now,
        submissionStatus: 'SUBMITTED',
        media: mediaCreates.length > 0 ? { create: mediaCreates } : undefined,
        documents: docCreates.length > 0 ? { create: docCreates } : undefined,
      },
    });

    const sellerLead = await tx.sellerLead.create({
      data: {
        sellerCode,
        contactId: contact.id,
        submissionId: submission.id,
        categoryId: category.id,
        propertySummary: `${title} (${areaValue} ${areaUnit})`,
        expectedPrice: expectedPrice !== null ? BigInt(Math.round(expectedPrice)) : null,
        location: [villageLocality, cityTehsil, district].filter(Boolean).join(', '),
        source: 'PROPERTY_SUBMISSION',
        listingPermissionStatus: 'Declared Pending Review',
        commissionAgreementStatus: 'Pending',
        status: 'NEW',
        activities: {
          create: {
            leadType: 'SELLER',
            activityType: 'SYSTEM',
            summary: `Property submission ${referenceCode} received (${submitterType})`,
            details: 'Pending AVERON review queue. Never auto-published.',
          },
        },
      },
    });

    await tx.auditLog.create({
      data: {
        actorUserId: submitterUserId,
        actorRole: submitterUserId ? 'SUBMITTER' : 'PUBLIC_VISITOR',
        action: 'SUBMISSION_CREATED',
        entityType: 'PropertySubmission',
        entityId: submission.id,
        metadataJson: {
          referenceCode,
          sellerCode,
          status: 'SUBMITTED',
          mediaCount: mediaCreates.length,
          docCount: docCreates.length,
        },
      },
    });

    return { submission, sellerLead };
  });

  const settings = await getPublicSiteSettings();
  await queueAndSendEmail({
    recipientEmail: settings.officialEmail,
    templateKey: 'NEW_PROPERTY_SUBMISSION',
    subject: `New Property Submission ${referenceCode}: ${title}`,
    payload: {
      referenceCode,
      sellerCode,
      submitterName,
      submitterType,
      category: category.name,
      location: `${cityTehsil}, ${district}`,
    },
  });

  return {
    referenceCode: result.submission.referenceCode,
    sellerCode: result.sellerLead.sellerCode,
    submissionStatus: result.submission.submissionStatus,
  };
}
