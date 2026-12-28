export function formatIndianCurrency(amount, priceOnRequest = false) {
  if (priceOnRequest || amount === null || amount === undefined || Number.isNaN(Number(amount))) {
    return 'Price on Request';
  }
  const num = Number(amount);
  if (num >= 10000000) {
    const crores = num / 10000000;
    return `₹${Number.isInteger(crores) ? crores : crores.toFixed(2).replace(/\.?0+$/, '')} Cr`;
  }
  if (num >= 100000) {
    const lakhs = num / 100000;
    return `₹${Number.isInteger(lakhs) ? lakhs : lakhs.toFixed(2).replace(/\.?0+$/, '')} Lakh`;
  }
  return `₹${num.toLocaleString('en-IN')}`;
}

export function formatArea(value, unit) {
  if (!value || Number(value) <= 0) return 'Area on Request';
  return `${value} ${unit || ''}`.trim();
}

export function generateSubmissionReference() {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `AVR-SUB-${randomDigits}`;
}
