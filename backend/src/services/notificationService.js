import { prisma } from '../lib/prisma.js';
import { queueAndSendEmail, retryQueuedEmailNotification } from './emailService.js';
import { getPublicSiteSettings } from './whatsappService.js';
import { recordAudit } from './adminPropertyService.js';

export async function listNotificationsAdmin(limit = 60) {
  const rows = await prisma.notification.findMany({
    orderBy: { createdAt: 'desc' },
    take: Math.min(200, Number(limit) || 60),
  });
  return rows.map((n) => ({
    id: n.id,
    channel: n.channel,
    templateKey: n.templateKey,
    recipientEmail: n.recipientEmail || '',
    recipientPhone: n.recipientPhone || '',
    subject: n.subject || '',
    deliveryStatus: n.deliveryStatus,
    providerMessageId: n.providerMessageId || '',
    errorMessage: n.errorMessage || '',
    sentAt: n.sentAt ? n.sentAt.toISOString() : '',
    createdAt: n.createdAt.toISOString(),
  }));
}

export async function retryNotificationAdmin(notificationId) {
  return retryQueuedEmailNotification(notificationId);
}

export async function triggerFollowUpReminders(adminUser) {
  const endOfToday = new Date();
  endOfToday.setHours(23, 59, 59, 999);
  const settings = await getPublicSiteSettings();

  const [dueBuyers, dueSellers] = await Promise.all([
    prisma.buyerLead.findMany({
      where: {
        deletedAt: null,
        status: { notIn: ['CLOSED', 'LOST'] },
        nextFollowUpAt: { lte: endOfToday },
      },
      include: {
        contact: { select: { fullName: true, phone: true } },
        assignedTo: { select: { id: true, email: true } },
      },
    }),
    prisma.sellerLead.findMany({
      where: {
        deletedAt: null,
        status: { notIn: ['CLOSED', 'LOST'] },
        nextFollowUpAt: { lte: endOfToday },
      },
      include: {
        contact: { select: { fullName: true, phone: true } },
        assignedTo: { select: { id: true, email: true } },
      },
    }),
  ]);

  let sentCount = 0;

  for (const lead of dueBuyers) {
    await queueAndSendEmail({
      recipientUserId: lead.assignedTo?.id || null,
      recipientEmail: lead.assignedTo?.email || settings.officialEmail,
      templateKey: 'FOLLOW_UP_REMINDER',
      payload: {
        leadCode: lead.leadCode,
        contactName: lead.contact.fullName,
        contactPhone: lead.contact.phone,
        dueDate: lead.nextFollowUpAt?.toISOString().slice(0, 10),
        status: lead.status,
      },
    });
    sentCount += 1;
  }

  for (const lead of dueSellers) {
    await queueAndSendEmail({
      recipientUserId: lead.assignedTo?.id || null,
      recipientEmail: lead.assignedTo?.email || settings.officialEmail,
      templateKey: 'FOLLOW_UP_REMINDER',
      payload: {
        sellerCode: lead.sellerCode,
        contactName: lead.contact.fullName,
        contactPhone: lead.contact.phone,
        dueDate: lead.nextFollowUpAt?.toISOString().slice(0, 10),
        status: lead.status,
      },
    });
    sentCount += 1;
  }

  await recordAudit({
    actorUserId: adminUser.id,
    actorRole: adminUser.role,
    action: 'FOLLOW_UP_REMINDERS_TRIGGERED',
    entityType: 'Notification',
    entityId: 'FOLLOW_UP_BATCH',
    metadataJson: { dueBuyers: dueBuyers.length, dueSellers: dueSellers.length, queuedOrSent: sentCount },
  });

  return {
    dueBuyers: dueBuyers.length,
    dueSellers: dueSellers.length,
    totalProcessed: sentCount,
  };
}
