import { BACKEND_CONFIG } from './config.js';

function wrapAveronLayout({ title, eyebrow, bodyHtml }) {
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>${title}</title></head>
<body style="margin:0;padding:0;background-color:#FBF9F5;font-family:Arial,Helvetica,sans-serif;color:#1E2220;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FBF9F5;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#ffffff;border:1px solid #E2DDD2;border-radius:8px;overflow:hidden;">
          <tr>
            <td style="background-color:#133126;padding:24px 32px;border-bottom:3px solid #C5A059;">
              <div style="font-family:Georgia,serif;font-size:24px;letter-spacing:4px;color:#FBF9F5;font-weight:bold;">AVERON</div>
              <div style="font-size:11px;letter-spacing:2px;color:#C5A059;text-transform:uppercase;margin-top:4px;">Property Consultants</div>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 32px;">
              <div style="font-size:11px;font-weight:bold;letter-spacing:1.6px;text-transform:uppercase;color:#A6823F;margin-bottom:8px;">${eyebrow}</div>
              <h1 style="font-family:Georgia,serif;font-size:22px;color:#133126;margin:0 0 16px 0;">${title}</h1>
              <div style="font-size:14px;line-height:1.65;color:#1E2220;">${bodyHtml}</div>
            </td>
          </tr>
          <tr>
            <td style="background-color:#F4F1EA;padding:18px 32px;border-top:1px solid #E2DDD2;font-size:12px;color:#5C635F;">
              AVERON Property Consultants · Himachal Pradesh · Chandigarh · Mohali · Panchkula<br/>
              Official Desk: ${BACKEND_CONFIG.officialEmail}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function renderEmailTemplate(templateKey, payload = {}) {
  switch (templateKey) {
    case 'NEW_PROPERTY_SUBMISSION':
      return {
        subject: `New Property Submission ${payload.referenceCode || ''} — AVERON`,
        html: wrapAveronLayout({
          eyebrow: 'Property Submission Queue',
          title: `Submission Received: ${payload.referenceCode || ''}`,
          bodyHtml: `
            <p>A new property submission has entered the AVERON review queue (pending approval; not published).</p>
            <p><strong>Submitter:</strong> ${payload.submitterName || ''} (${payload.submitterType || ''})<br/>
            <strong>Category:</strong> ${payload.category || ''}<br/>
            <strong>Location:</strong> ${payload.location || ''}<br/>
            <strong>Seller Lead Ref:</strong> ${payload.sellerCode || ''}</p>
          `,
        }),
      };

    case 'SUBMISSION_APPROVED':
      return {
        subject: `Property Submission Approved (${payload.referenceCode || ''}) — AVERON`,
        html: wrapAveronLayout({
          eyebrow: 'Submission Update',
          title: `Your Submission ${payload.referenceCode || ''} Has Been Approved`,
          bodyHtml: `
            <p>AVERON Property Consultants has reviewed and approved your property submission.</p>
            <p><strong>Publication Status:</strong> ${payload.publishNow ? 'Published on AVERON Website' : 'Approved and staged for publication'}</p>
            ${payload.adminFeedback ? `<p><strong>Advisory Note:</strong> ${payload.adminFeedback}</p>` : ''}
            <p>All buyer enquiries will be coordinated centrally by AVERON without exposing your personal contact details.</p>
          `,
        }),
      };

    case 'SUBMISSION_REJECTED':
      return {
        subject: `Property Submission Update (${payload.referenceCode || ''}) — AVERON`,
        html: wrapAveronLayout({
          eyebrow: 'Submission Update',
          title: `Update on Submission ${payload.referenceCode || ''}`,
          bodyHtml: `
            <p>Thank you for submitting your property to AVERON. After review, we are unable to proceed with listing this submission at this time.</p>
            ${payload.adminFeedback ? `<p><strong>Reviewer Note:</strong> ${payload.adminFeedback}</p>` : ''}
          `,
        }),
      };

    case 'SUBMISSION_INFO_REQUIRED':
      return {
        subject: `Additional Information Requested (${payload.referenceCode || ''}) — AVERON`,
        html: wrapAveronLayout({
          eyebrow: 'Action Required',
          title: `Information Requested for ${payload.referenceCode || ''}`,
          bodyHtml: `
            <p>Our review team requires additional details before approving your property submission.</p>
            ${payload.adminFeedback ? `<p><strong>Requested Details:</strong> ${payload.adminFeedback}</p>` : ''}
            <p>Please sign in to your AVERON Owner/Agent dashboard to update and resubmit your listing.</p>
          `,
        }),
      };

    case 'NEW_BUYER_ENQUIRY':
      return {
        subject: `New Buyer Enquiry ${payload.leadCode || ''} — AVERON CRM`,
        html: wrapAveronLayout({
          eyebrow: 'Buyer CRM Alert',
          title: `New Buyer Enquiry: ${payload.leadCode || ''}`,
          bodyHtml: `
            <p><strong>Buyer:</strong> ${payload.buyerName || ''} (${payload.buyerPhone || ''})<br/>
            <strong>Channel:</strong> ${payload.channel || 'FORM'}<br/>
            <strong>Property:</strong> ${payload.propertyCode ? `${payload.propertyCode} — ${payload.propertyTitle}` : 'General Requirement'}</p>
          `,
        }),
      };

    case 'NEW_SELLER_ENQUIRY':
    case 'NEW_CONTACT_ENQUIRY':
      return {
        subject: `New Advisory Enquiry (${payload.interest || 'Contact'}) — AVERON`,
        html: wrapAveronLayout({
          eyebrow: 'Advisory Desk',
          title: `New Enquiry from ${payload.name || 'Visitor'}`,
          bodyHtml: `
            <p><strong>Name:</strong> ${payload.name || ''}<br/>
            <strong>Phone:</strong> ${payload.phone || ''}<br/>
            <strong>Interest:</strong> ${payload.interest || ''}<br/>
            <strong>Preferred Market:</strong> ${payload.location || 'Not specified'}</p>
          `,
        }),
      };

    case 'NEW_AGENT_REGISTRATION':
      return {
        subject: `New Agent Registration: ${payload.name || ''} — AVERON`,
        html: wrapAveronLayout({
          eyebrow: 'Broker & Agent Onboarding',
          title: 'New Agent / Broker Pending Review',
          bodyHtml: `
            <p>A new authorized agent/broker account has registered and is awaiting approval in the Admin Console.</p>
            <p><strong>Name:</strong> ${payload.name || ''}<br/>
            <strong>Agency:</strong> ${payload.agencyName || 'Independent'}<br/>
            <strong>Email:</strong> ${payload.email || ''}<br/>
            <strong>Phone:</strong> ${payload.phone || ''}</p>
          `,
        }),
      };

    case 'SITE_VISIT_SCHEDULED':
      return {
        subject: `Site Visit Scheduled (${payload.visitCode || ''}) — AVERON`,
        html: wrapAveronLayout({
          eyebrow: 'Site Visit Coordination',
          title: `Site Visit Confirmed: ${payload.visitCode || ''}`,
          bodyHtml: `
            <p>Your accompanied site visit with AVERON Property Consultants has been scheduled.</p>
            <p><strong>Property:</strong> ${payload.propertyCode || ''}<br/>
            <strong>Date:</strong> ${payload.scheduledDate || ''}<br/>
            <strong>Time:</strong> ${payload.scheduledTime || ''}</p>
          `,
        }),
      };

    case 'FOLLOW_UP_REMINDER':
      return {
        subject: `CRM Follow-Up Reminder (${payload.leadCode || payload.sellerCode || ''}) — AVERON`,
        html: wrapAveronLayout({
          eyebrow: 'CRM Follow-Up Reminder',
          title: `Follow-Up Due: ${payload.leadCode || payload.sellerCode || ''}`,
          bodyHtml: `
            <p>A scheduled CRM follow-up is due today or overdue.</p>
            <p><strong>Contact:</strong> ${payload.contactName || ''} (${payload.contactPhone || ''})<br/>
            <strong>Due Date:</strong> ${payload.dueDate || ''}<br/>
            <strong>Status:</strong> ${payload.status || ''}</p>
          `,
        }),
      };

    default:
      return {
        subject: payload.subject || 'AVERON Property Consultants Notification',
        html: wrapAveronLayout({
          eyebrow: 'AVERON Notification',
          title: payload.subject || 'Notification',
          bodyHtml: `<p>${payload.message || 'You have a new update from AVERON Property Consultants.'}</p>`,
        }),
      };
  }
}
