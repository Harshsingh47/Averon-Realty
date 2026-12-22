export function cleanString(val, maxLength = 500) {
  if (typeof val !== 'string') return '';
  return val
    .replace(/<\s*\/?\s*script[^>]*>/gi, '')
    .replace(/\u0000/g, '')
    .trim()
    .slice(0, maxLength);
}

export function cleanOptionalNumber(val) {
  if (val === '' || val === null || val === undefined) return null;
  const num = Number(val);
  return Number.isFinite(num) && num >= 0 ? num : null;
}

export function normalizePhone(phone) {
  if (typeof phone !== 'string') return '';
  return phone.replace(/[^\d+]/g, '').trim();
}

export function isValidEmail(email) {
  if (typeof email !== 'string') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isValidPhone(phone) {
  const digits = normalizePhone(phone).replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}
