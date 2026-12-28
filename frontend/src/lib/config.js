export const SITE_CONFIG = {
  brandName: 'AVERON',
  businessName: 'AVERON Property Consultants',
  tagline: 'Find the Right Property. Make the Right Move.',
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://www.averonestates.in',
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919418923918',
  officialEmail: process.env.NEXT_PUBLIC_OFFICIAL_EMAIL || 'averon.estate@gmail.com',
  officePhoneDisplay: process.env.NEXT_PUBLIC_OFFICE_PHONE_DISPLAY || '+91 94189 23918',
  markets: ['Himachal Pradesh', 'Chandigarh', 'Mohali', 'Panchkula'],
  featuredLocations: [
    {
      name: 'Solan',
      state: 'Himachal Pradesh',
      slug: 'solan',
      image: '/images/land-solan.jpg',
      subtitle: 'Hillside Land, Plots & Pine Estates',
      description: 'Strategic hill corridor linking Chandigarh to Shimla with clear-frontage plots, agricultural parcels, and residential villas.',
    },
    {
      name: 'Kasauli',
      state: 'Himachal Pradesh',
      slug: 'kasauli',
      image: '/images/villa-kasauli.jpg',
      subtitle: 'Heritage Cottages & Luxury Villas',
      description: 'Sought-after pine ridge sanctuary offering private villas, boutique cottages, and panoramic valley estates.',
    },
    {
      name: 'Shimla',
      state: 'Himachal Pradesh',
      slug: 'shimla',
      image: '/images/resort-shimla.jpg',
      subtitle: 'Resorts, Orchards & Mountain Homes',
      description: 'Established hospitality assets, heritage estates, and high-altitude apple orchards across the Shimla belt.',
    },
    {
      name: 'Chandigarh',
      state: 'Union Territory',
      slug: 'chandigarh',
      image: '/images/residential-chandigarh.jpg',
      subtitle: 'Sector Residences & Prime Commercial',
      description: 'Planned urban sectors featuring independent kothis, modern residences, and institutional commercial holdings.',
    },
    {
      name: 'Mohali',
      state: 'Punjab',
      slug: 'mohali',
      image: '/images/commercial-mohali.jpg',
      subtitle: 'IT Corridor Commercial & Residential',
      description: 'High-growth Tricity hub with modern office complexes, showrooms, plots, and residential developments.',
    },
    {
      name: 'Panchkula',
      state: 'Haryana',
      slug: 'panchkula',
      image: '/images/panchkula-foothills.jpg',
      subtitle: 'Foothill Residences & Plots',
      description: 'Tranquil Shivalik foothill sectors offering spacious independent houses, plots, and commercial avenues.',
    },
  ],
};

export function buildWhatsAppUrl({ numberOverride, propertyTitle, propertyId, propertyUrl, customMessage }) {
  const number = String(numberOverride || SITE_CONFIG.whatsappNumber).replace(/[^\d]/g, '');
  const lines = [
    'Hello AVERON Property Consultants,',
    propertyTitle ? `Property: ${propertyTitle}` : null,
    propertyId ? `Property ID: ${propertyId}` : null,
    propertyUrl ? `Link: ${propertyUrl}` : null,
    customMessage ? `Enquiry: ${customMessage}` : 'I would like to know more details and discuss next steps.',
  ].filter(Boolean);

  return `https://wa.me/${number}?text=${encodeURIComponent(lines.join('\n'))}`;
}
