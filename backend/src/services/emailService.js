import nodemailer from 'nodemailer';
import { prisma } from '../lib/prisma.js';
import { renderEmailTemplate } from '../lib/emailTemplates.js';

function getSmtpTransporter() {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    return null;
  }
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

/**
 * Queues an email Notification in PostgreSQL and dispatches it immediately
 * if SMTP or Resend is configured. Failures never break caller transactions.
 */
export async function queueAndSendEmail({ recipientUserId = null, recipientEmail, templateKey, subject, payload = {} }) {
  if (!recipientEmail) return null;

  const rendered = renderEmailTemplate(templateKey, payload);
  const finalSubject = subject || rendered.subject;

  const record = await prisma.notification.create({
    data: {
      recipientUserId,
      recipientEmail,
      channel: 'EMAIL',
      templateKey,
      subject: finalSubject,
      payloadJson: payload,
      deliveryStatus: 'QUEUED',
    },
  });

  const provider = (process.env.EMAIL_PROVIDER || 'smtp').toLowerCase();
  const fromAddress = process.env.EMAIL_FROM || 'AVERON Property Consultants <noreply@averon.in>';

  try {
    if (provider === 'resend' && process.env.RESEND_API_KEY) {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [recipientEmail],
          subject: finalSubject,
          html: rendered.html,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || `Resend HTTP ${res.status}`);
      }
      return await prisma.notification.update({
        where: { id: record.id },
        data: {
          deliveryStatus: 'SENT',
          providerMessageId: data.id || null,
          sentAt: new Date(),
        },
      });
    }

    const transporter = getSmtpTransporter();
    if (transporter) {
      const info = await transporter.sendMail({
        from: fromAddress,
        to: recipientEmail,
        subject: finalSubject,
        html: rendered.html,
      });
      return await prisma.notification.update({
        where: { id: record.id },
        data: {
          deliveryStatus: 'SENT',
          providerMessageId: info.messageId || null,
          sentAt: new Date(),
        },
      });
    }
  } catch (err) {
    return await prisma.notification.update({
      where: { id: record.id },
      data: {
        deliveryStatus: 'FAILED',
        errorMessage: String(err.message || 'Email dispatch error').slice(0, 500),
      },
    });
  }

  // Provider not configured: remains accurately in QUEUED status (never falsely marked SENT)
  return record;
}

export async function retryQueuedEmailNotification(notificationId) {
  const existing = await prisma.notification.findUnique({ where: { id: notificationId } });
  if (!existing || existing.channel !== 'EMAIL' || !existing.recipientEmail) {
    const err = new Error('Email notification not found');
    err.statusCode = 404;
    throw err;
  }

  const rendered = renderEmailTemplate(existing.templateKey, existing.payloadJson || {});
  const fromAddress = process.env.EMAIL_FROM || 'AVERON Property Consultants <noreply@averon.in>';
  const transporter = getSmtpTransporter();

  if (process.env.EMAIL_PROVIDER === 'resend' && process.env.RESEND_API_KEY) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [existing.recipientEmail],
        subject: existing.subject || rendered.subject,
        html: rendered.html,
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Resend send failed');
    return prisma.notification.update({
      where: { id: existing.id },
      data: { deliveryStatus: 'SENT', providerMessageId: data.id || null, sentAt: new Date(), errorMessage: null },
    });
  }

  if (transporter) {
    const info = await transporter.sendMail({
      from: fromAddress,
      to: existing.recipientEmail,
      subject: existing.subject || rendered.subject,
      html: rendered.html,
    });
    return prisma.notification.update({
      where: { id: existing.id },
      data: { deliveryStatus: 'SENT', providerMessageId: info.messageId || null, sentAt: new Date(), errorMessage: null },
    });
  }

  return existing;
}
