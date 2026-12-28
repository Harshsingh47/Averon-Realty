export function parseAllowedOrigins() {
  const raw = [
    process.env.FRONTEND_URL || 'http://localhost:3000',
    process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || 'https://www.averonestates.in',
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'http://127.0.0.1:3099',
  ]
    .flatMap((entry) => String(entry).split(','))
    .map((u) => u.trim())
    .filter(Boolean)
    .map((u) => {
      try {
        return new URL(u).origin;
      } catch {
        return null;
      }
    })
    .filter(Boolean);

  return new Set(raw);
}

export const BACKEND_CONFIG = {
  port: Number(process.env.PORT) || 4000,
  frontendUrl: (process.env.FRONTEND_URL || 'http://localhost:3000').split(',')[0].trim(),
  siteUrl: process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || 'https://www.averonestates.in',
  whatsappNumber: process.env.WHATSAPP_NUMBER || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919418923918',
  officialEmail: process.env.OFFICIAL_EMAIL || process.env.NEXT_PUBLIC_OFFICIAL_EMAIL || 'averon.estate@gmail.com',
};

export function buildWhatsAppUrl({ propertyTitle, propertyId, propertyUrl, customMessage }) {
  const number = BACKEND_CONFIG.whatsappNumber.replace(/[^\d]/g, '');
  const lines = [
    'Hello AVERON Property Consultants,',
    propertyTitle ? `Property: ${propertyTitle}` : null,
    propertyId ? `Property ID: ${propertyId}` : null,
    propertyUrl ? `Link: ${propertyUrl}` : null,
    customMessage ? `Enquiry: ${customMessage}` : 'I would like to know more details and discuss next steps.',
  ].filter(Boolean);

  return `https://wa.me/${number}?text=${encodeURIComponent(lines.join('\n'))}`;
}
