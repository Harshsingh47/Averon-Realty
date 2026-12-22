import { prisma } from '../lib/prisma.js';
import { BACKEND_CONFIG } from '../lib/config.js';

export async function getPublicSiteSettings() {
  try {
    const row = await prisma.websiteContent.findUnique({
      where: { contentKey: 'whatsapp_settings' },
    });
    const data = row?.isPublished ? row.dataJson || {} : {};
    return {
      whatsappNumber: String(data.whatsappNumber || BACKEND_CONFIG.whatsappNumber).replace(/[^\d]/g, ''),
      officialEmail: String(data.officialEmail || BACKEND_CONFIG.officialEmail),
    };
  } catch {
    return {
      whatsappNumber: BACKEND_CONFIG.whatsappNumber.replace(/[^\d]/g, ''),
      officialEmail: BACKEND_CONFIG.officialEmail,
    };
  }
}

export async function buildConfiguredWhatsAppUrl({ propertyTitle, propertyId, propertyUrl, customMessage }) {
  const settings = await getPublicSiteSettings();
  const number = settings.whatsappNumber;
  const lines = [
    'Hello AVERON Property Consultants,',
    propertyTitle ? `Property: ${propertyTitle}` : null,
    propertyId ? `Property ID: ${propertyId}` : null,
    propertyUrl ? `Link: ${propertyUrl}` : null,
    customMessage ? `Enquiry: ${customMessage}` : 'I would like to know more details and discuss next steps.',
  ].filter(Boolean);

  return `https://wa.me/${number}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function isWhatsAppApiConfigured() {
  return Boolean(process.env.WHATSAPP_API_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID);
}

/**
 * Dispatches a WhatsApp Business Cloud API message if configured.
 * Strictly avoids setting PROVIDER_CONFIRMED until Meta's delivery webhook confirms it.
 */
export async function queueAndSendWhatsApp({ recipientUserId = null, recipientPhone, templateKey, text, payload = {} }) {
  if (!recipientPhone) return null;
  const cleanPhone = String(recipientPhone).replace(/[^\d]/g, '');

  const record = await prisma.notification.create({
    data: {
      recipientUserId,
      recipientPhone: cleanPhone,
      channel: 'WHATSAPP',
      templateKey,
      subject: `WhatsApp: ${templateKey}`,
      payloadJson: payload,
      deliveryStatus: 'QUEUED',
    },
  });

  if (!isWhatsAppApiConfigured()) {
    return record;
  }

  try {
    const endpoint = `https://graph.facebook.com/v21.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.WHATSAPP_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: cleanPhone,
        type: 'text',
        text: { body: text },
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error?.message || `WhatsApp API HTTP ${res.status}`);
    }

    const msgId = data.messages?.[0]?.id || null;
    return await prisma.notification.update({
      where: { id: record.id },
      data: {
        deliveryStatus: 'SENT', // Accepted by Meta API; awaiting webhook for PROVIDER_CONFIRMED
        providerMessageId: msgId,
        sentAt: new Date(),
      },
    });
  } catch (err) {
    return await prisma.notification.update({
      where: { id: record.id },
      data: {
        deliveryStatus: 'FAILED',
        errorMessage: String(err.message || 'WhatsApp dispatch failed').slice(0, 500),
      },
    });
  }
}

export async function processWhatsAppWebhookPayload(body) {
  const entries = Array.isArray(body?.entry) ? body.entry : [];
  let updatedCount = 0;

  for (const entry of entries) {
    const changes = Array.isArray(entry.changes) ? entry.changes : [];
    for (const change of changes) {
      const statuses = Array.isArray(change?.value?.statuses) ? change.value.statuses : [];
      for (const statusObj of statuses) {
        if (!statusObj.id) continue;
        const deliveryStatus =
          statusObj.status === 'delivered' || statusObj.status === 'read'
            ? 'PROVIDER_CONFIRMED'
            : statusObj.status === 'failed'
              ? 'FAILED'
              : null;
        if (!deliveryStatus) continue;

        const res = await prisma.notification.updateMany({
          where: { providerMessageId: statusObj.id },
          data: {
            deliveryStatus,
            errorMessage:
              deliveryStatus === 'FAILED'
                ? JSON.stringify(statusObj.errors || 'Provider delivery failed').slice(0, 500)
                : null,
          },
        });
        updatedCount += res.count;
      }
    }
  }

  return { updatedCount };
}
