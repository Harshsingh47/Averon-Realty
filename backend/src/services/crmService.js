import { prisma } from '../lib/prisma.js';
import { cleanString, isValidEmail, isValidPhone, normalizePhone } from '../lib/validation.js';
import { queueAndSendEmail } from './emailService.js';
import { buildConfiguredWhatsAppUrl, getPublicSiteSettings } from './whatsappService.js';

function buildCode(prefix) {
  const suffix = Math.floor(1000 + Math.random() * 9000);
  const tsTail = String(Date.now()).slice(-3);
  return `${prefix}-${suffix}${tsTail}`;
}

export async function upsertContactRecord({ fullName, phone, whatsappNumber, email, city }) {
  const normalizedPhone = normalizePhone(phone);
  return prisma.contactRecord.upsert({
    where: { phone: normalizedPhone },
    update: {
      fullName: cleanString(fullName, 120),
      whatsappNumber: whatsappNumber ? normalizePhone(whatsappNumber) : undefined,
      email: email && isValidEmail(email) ? email.trim().toLowerCase() : undefined,
      city: city ? cleanString(city, 80) : undefined,
    },
    create: {
      fullName: cleanString(fullName, 120),
      phone: normalizedPhone,
      whatsappNumber: whatsappNumber ? normalizePhone(whatsappNumber) : normalizedPhone,
      email: email && isValidEmail(email) ? email.trim().toLowerCase() : null,
      city: city ? cleanString(city, 80) : null,
    },
  });
}

export async function createBuyerEnquiry(input) {
  const name = cleanString(input.name, 120);
  const phone = normalizePhone(input.phone || '');
  const email = cleanString(input.email || '', 150);
  const message = cleanString(input.message || '', 1500);
  const propertyCodeOrId = cleanString(input.propertyId || '', 64);
  const channel = input.channel === 'WHATSAPP' ? 'WHATSAPP' : 'FORM';

  if (!name || !isValidPhone(phone)) {
    const err = new Error('Please provide a valid full name and phone number.');
    err.statusCode = 400;
    throw err;
  }

  if (email && !isValidEmail(email)) {
    const err = new Error('Please provide a valid email address.');
    err.statusCode = 400;
    throw err;
  }

  let property = null;
  if (propertyCodeOrId) {
    property = await prisma.property.findFirst({
      where: {
        isPublished: true,
        deletedAt: null,
        OR: [{ propertyCode: propertyCodeOrId }, { id: propertyCodeOrId }],
      },
      select: {
        id: true,
        propertyCode: true,
        slug: true,
        title: true,
        categoryId: true,
        city: true,
        district: true,
      },
    });
  }

  const contact = await upsertContactRecord({ fullName: name, phone, email });
  const leadCode = buildCode('AVR-BUY');

  const lead = await prisma.buyerLead.create({
    data: {
      leadCode,
      contactId: contact.id,
      source: channel === 'WHATSAPP' ? 'WHATSAPP' : 'WEBSITE_ENQUIRY',
      interestedPropertyId: property?.id || null,
      preferredCategoryId: property?.categoryId || null,
      preferredLocation: property ? `${property.city}, ${property.district}` : null,
      priority: channel === 'WHATSAPP' ? 'HIGH' : 'MEDIUM',
      status: 'NEW',
      activities: {
        create: {
          leadType: 'BUYER',
          activityType: channel === 'WHATSAPP' ? 'WHATSAPP' : 'EMAIL',
          summary:
            channel === 'WHATSAPP'
              ? `Buyer initiated WhatsApp enquiry${property ? ` for ${property.propertyCode}` : ''}`
              : `Website property enquiry submitted${property ? ` for ${property.propertyCode}` : ''}`,
          details: message || null,
        },
      },
    },
  });

  const settings = await getPublicSiteSettings();
  await queueAndSendEmail({
    recipientEmail: settings.officialEmail,
    templateKey: 'NEW_BUYER_ENQUIRY',
    subject: `New Buyer Enquiry ${lead.leadCode}${property ? ` - ${property.propertyCode}` : ''}`,
    payload: {
      leadCode: lead.leadCode,
      buyerName: name,
      buyerPhone: phone,
      propertyCode: property?.propertyCode || null,
      propertyTitle: property?.title || null,
      channel,
    },
  });

  const whatsappUrl = await buildConfiguredWhatsAppUrl({
    propertyTitle: property?.title,
    propertyId: property?.propertyCode,
    propertyUrl: property ? `${process.env.SITE_URL || 'https://averon.in'}/property/${property.slug}` : undefined,
    customMessage: message || `Enquiry Ref: ${lead.leadCode}`,
  });

  return {
    leadCode: lead.leadCode,
    whatsappUrl,
  };
}

export async function createContactEnquiry(input) {
  const name = cleanString(input.name, 120);
  const phone = normalizePhone(input.phone || '');
  const email = cleanString(input.email || '', 150);
  const interest = cleanString(input.interest || 'General Advisory', 100);
  const location = cleanString(input.location || '', 120);
  const message = cleanString(input.message || '', 2000);
  const sourcePage = cleanString(input.sourcePage || '/contact', 100);

  if (!name || !isValidPhone(phone) || !message) {
    const err = new Error('Please enter your name, valid phone number, and message.');
    err.statusCode = 400;
    throw err;
  }

  if (email && !isValidEmail(email)) {
    const err = new Error('Please enter a valid email address.');
    err.statusCode = 400;
    throw err;
  }

  const enquiry = await prisma.contactEnquiry.create({
    data: {
      name,
      phone,
      email: email ? email.toLowerCase() : null,
      interest,
      location: location || null,
      message,
      sourcePage,
      status: 'NEW',
    },
  });

  const settings = await getPublicSiteSettings();
  await queueAndSendEmail({
    recipientEmail: settings.officialEmail,
    templateKey: 'NEW_CONTACT_ENQUIRY',
    subject: `New Contact Enquiry: ${interest} (${name})`,
    payload: {
      enquiryId: enquiry.id,
      name,
      phone,
      interest,
      location,
    },
  });

  return {
    id: enquiry.id,
    status: enquiry.status,
  };
}
