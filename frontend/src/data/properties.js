export const PROPERTY_CATEGORIES = [
  { slug: 'agricultural-land', name: 'Agricultural Land', group: 'land-and-plots' },
  { slug: 'residential-plots', name: 'Residential Plots', group: 'land-and-plots' },
  { slug: 'villas', name: 'Villas', group: 'villas-and-cottages' },
  { slug: 'cottages', name: 'Cottages', group: 'villas-and-cottages' },
  { slug: 'independent-houses', name: 'Independent Houses', group: 'residential' },
  { slug: 'apartments', name: 'Apartments', group: 'residential' },
  { slug: 'hotels', name: 'Hotels', group: 'hotels-and-resorts' },
  { slug: 'resorts', name: 'Resorts', group: 'hotels-and-resorts' },
  { slug: 'commercial-properties', name: 'Commercial Properties', group: 'commercial' },
  { slug: 'orchards-and-estates', name: 'Orchards and Estates', group: 'agricultural' },
];

export const CATEGORY_GROUPS = [
  {
    slug: 'land-and-plots',
    title: 'Land and Plots',
    route: '/land-and-plots',
    description: 'Clear-frontage hillside land parcels, residential plots, and scenic development tracts across Himachal and Tricity.',
    image: '/images/land-solan.jpg',
    categories: ['Agricultural Land', 'Residential Plots', 'Orchards and Estates'],
  },
  {
    slug: 'villas-and-cottages',
    title: 'Villas and Cottages',
    route: '/villas-and-cottages',
    description: 'Private stone-and-timber mountain villas and pine-ridge cottages curated for discerning homeowners.',
    image: '/images/villa-kasauli.jpg',
    categories: ['Villas', 'Cottages'],
  },
  {
    slug: 'hotels-and-resorts',
    title: 'Hotels and Resorts',
    route: '/hotels-and-resorts',
    description: 'Operational boutique hotels, mountain resorts, and hospitality land assets across Himachal tourist circuits.',
    image: '/images/resort-shimla.jpg',
    categories: ['Hotels', 'Resorts'],
  },
  {
    slug: 'residential',
    title: 'Residential',
    route: '/residential-properties',
    description: 'Independent houses, planned sector residences, and modern apartments in Chandigarh, Mohali, Panchkula, and Himachal.',
    image: '/images/residential-chandigarh.jpg',
    categories: ['Independent Houses', 'Apartments', 'Residential Plots'],
  },
  {
    slug: 'commercial',
    title: 'Commercial',
    route: '/commercial-properties',
    description: 'High-visibility showrooms, office complexes, and commercial holdings in Tricity and emerging hill towns.',
    image: '/images/commercial-mohali.jpg',
    categories: ['Commercial Properties'],
  },
  {
    slug: 'agricultural',
    title: 'Agricultural Properties',
    route: '/land-and-plots?category=Agricultural+Land',
    description: 'Fertile agricultural land, terraced farms, and mature apple orchard estates in Himachal Pradesh.',
    image: '/images/orchard-himachal.jpg',
    categories: ['Agricultural Land', 'Orchards and Estates'],
  },
];

export const AREA_UNITS = ['Bigha', 'Biswa', 'Kanal', 'Marla', 'Sq Ft', 'Sq Yards', 'Acre'];

export const HIMACHAL_DISTRICTS = [
  'Bilaspur',
  'Chamba',
  'Hamirpur',
  'Kangra',
  'Kinnaur',
  'Kullu',
  'Lahaul and Spiti',
  'Mandi',
  'Shimla',
  'Sirmaur',
  'Solan',
  'Una',
];

export const TRICITY_DISTRICTS = [
  { label: 'Chandigarh', value: 'Chandigarh' },
  { label: 'Mohali (SAS Nagar)', value: 'Mohali' },
  { label: 'Panchkula', value: 'Panchkula' },
];

export const LOCATION_OPTION_GROUPS = [
  {
    label: 'Himachal Pradesh Districts',
    options: HIMACHAL_DISTRICTS.map((d) => ({ label: d, value: d })),
  },
  {
    label: 'Chandigarh Tricity',
    options: TRICITY_DISTRICTS,
  },
];

/**
 * Phase 1 approved & published public catalog (PublicPropertyDTO shape).
 * Strict privacy: zero owner personal phone, private email, ownership docs, or internal notes.
 * Phase 2 replaces this source with PostgreSQL + Prisma queries.
 */
export const PUBLIC_PROPERTIES = [
  {
    id: 'AVR-PROP-1001',
    slug: '2-bigha-land-chandi-solan',
    title: '2 Bigha Scenic Hillside Land in Chandi, Solan',
    category: 'Agricultural Land',
    categoryGroup: 'land-and-plots',
    state: 'Himachal Pradesh',
    district: 'Solan',
    city: 'Solan',
    locality: 'Chandi',
    areaValue: 2,
    areaUnit: 'Bigha',
    areaSqFtApprox: 16146,
    askingPrice: 12500000,
    priceOnRequest: false,
    isNegotiable: true,
    roadAccess: 'Paved Blacktop Approach',
    roadWidth: '18 ft Motorable Road',
    waterFacility: 'Natural Spring & Municipal Line Nearby',
    electricityFacility: '3-Phase Line Adjacent to Boundary',
    terrain: 'Gentle Terraced Slope with Open Valley View',
    boundaryStatus: 'Partially Demarcated',
    nearbyLandmarks: '25 mins from Solan Town, 40 mins from Kasauli',
    showMapPublicly: true,
    approximateAreaLabel: 'Chandi Belt, District Solan, HP',
    status: 'Available',
    verificationBadge: 'Listing Info Reviewed',
    documentReviewStatus: 'Owner Details & Basic Revenue Records Reviewed by AVERON',
    isFeatured: true,
    publishedAt: '2026-12-10',
    images: ['/images/land-solan.jpg', '/images/orchard-himachal.jpg', '/images/hero-himachal.jpg'],
    hasVideoWalkthrough: true,
    features: ['18 ft Road Access', 'Valley View', 'Water & Power Nearby', 'Gentle Slope'],
    description:
      'Well-positioned 2 Bigha parcel in the serene Chandi belt of Solan district. Surrounded by pine ridges and clean mountain air, the land features gentle natural terraces suited for private estate development or agricultural cultivation as per applicable Himachal Pradesh land regulations. Approachable directly via an 18 ft motorable road with electricity and water connectivity close to the boundary.',
  },
  {
    id: 'AVR-PROP-1002',
    slug: '4-bedroom-pine-ridge-villa-kasauli',
    title: '4-Bedroom Cedar & Stone Ridge Villa in Kasauli',
    category: 'Villas',
    categoryGroup: 'villas-and-cottages',
    state: 'Himachal Pradesh',
    district: 'Solan',
    city: 'Kasauli',
    locality: 'Garkhal Ridge',
    areaValue: 4200,
    areaUnit: 'Sq Ft',
    areaSqFtApprox: 4200,
    askingPrice: 46500000,
    priceOnRequest: false,
    isNegotiable: true,
    roadAccess: 'Private Paved Approach',
    roadWidth: '16 ft Concrete Road',
    waterFacility: '24x7 Borewell & Rainwater Harvesting Storage',
    electricityFacility: '3-Phase Connection with DG Backup',
    terrain: 'Elevated Pine Ridge',
    boundaryStatus: 'Complete Stone Boundary Wall & Gate',
    nearbyLandmarks: '10 mins from Kasauli Mall Road, 15 mins from Sanawar',
    showMapPublicly: true,
    approximateAreaLabel: 'Garkhal Ridge, Kasauli, HP',
    status: 'Available',
    verificationBadge: 'Site Visited & Reviewed',
    documentReviewStatus: 'Ownership & Completion Records Reviewed by AVERON',
    isFeatured: true,
    publishedAt: '2026-12-14',
    images: ['/images/villa-kasauli.jpg', '/images/cottage-chail.jpg', '/images/hero-himachal.jpg'],
    hasVideoWalkthrough: true,
    features: ['4 En-suite Bedrooms', 'Stone & Cedar Facade', 'Private Lawn', 'Valley Sunset View'],
    description:
      'Architecturally refined 4-bedroom mountain villa set along a quiet pine-lined ridge near Garkhal, Kasauli. Built in dressed Himalayan stone and seasoned cedar with expansive glass decks opening onto uninterrupted valley vistas. Includes staff quarters, dedicated parking for three vehicles, landscaped garden terraces, and full backup power.',
  },
  {
    id: 'AVR-PROP-1003',
    slug: 'boutique-24-key-hill-resort-mashobra-shimla',
    title: 'Boutique 24-Key Pine Resort Asset near Mashobra, Shimla',
    category: 'Resorts',
    categoryGroup: 'hotels-and-resorts',
    state: 'Himachal Pradesh',
    district: 'Shimla',
    city: 'Shimla',
    locality: 'Mashobra',
    areaValue: 4.5,
    areaUnit: 'Bigha',
    areaSqFtApprox: 36328,
    askingPrice: null,
    priceOnRequest: true,
    isNegotiable: true,
    roadAccess: 'Direct Highway Link Road',
    roadWidth: '22 ft Two-Lane Blacktop',
    waterFacility: 'IPH Supply + Dedicated 50,000L Storage',
    electricityFacility: 'Dedicated Transformer & 125 kVA Genset',
    terrain: 'Levelled Spur Surrounded by Deodar Forest',
    boundaryStatus: 'Fully Fenced Estate Perimeter',
    nearbyLandmarks: '20 mins from Shimla Mall Road, 35 mins from Kufri',
    showMapPublicly: true,
    approximateAreaLabel: 'Mashobra Valley, Shimla, HP',
    status: 'Available',
    verificationBadge: 'Site Visited & Reviewed',
    documentReviewStatus: 'Hospitality Licensing & Title Summary Reviewed by AVERON',
    isFeatured: true,
    publishedAt: '2026-12-12',
    images: ['/images/resort-shimla.jpg', '/images/hero-himachal.jpg', '/images/villa-kasauli.jpg'],
    hasVideoWalkthrough: true,
    features: ['24 Guest Keys', 'Restaurant & Banquet', 'Ample Parking', 'Deodar Forest Edge'],
    description:
      'Turnkey 24-key boutique mountain resort located in a tranquil deodar forest enclave near Mashobra, Shimla. Features well-appointed cottages and deluxe suites, an all-day dining pavilion, conference terrace, staff block, and surface parking for 20+ vehicles. Suitable for hospitality groups and institutional investors seeking an established Shimla circuit asset.',
  },
  {
    id: 'AVR-PROP-1004',
    slug: 'modern-1-kanal-independent-kothi-sector-9-chandigarh',
    title: '1 Kanal Contemporary Independent House in Chandigarh',
    category: 'Independent Houses',
    categoryGroup: 'residential',
    state: 'Chandigarh',
    district: 'Chandigarh',
    city: 'Chandigarh',
    locality: 'Sector 9',
    areaValue: 1,
    areaUnit: 'Kanal',
    areaSqFtApprox: 4500,
    askingPrice: 145000000,
    priceOnRequest: false,
    isNegotiable: false,
    roadAccess: 'Wide Sector Avenue',
    roadWidth: '40 ft Sector Road',
    waterFacility: 'Municipal 24x7 Supply',
    electricityFacility: '3-Phase Underground Grid',
    terrain: 'Flat Urban Sector Plot',
    boundaryStatus: 'Finished Perimeter Wall & Automated Gate',
    nearbyLandmarks: '5 mins from Sector 17 Plaza & Sukhna Lake',
    showMapPublicly: true,
    approximateAreaLabel: 'Northern Sector Belt, Chandigarh',
    status: 'Available',
    verificationBadge: 'Listing Info Reviewed',
    documentReviewStatus: 'Allotment & Conveyance Summary Reviewed by AVERON',
    isFeatured: true,
    publishedAt: '2026-12-15',
    images: ['/images/residential-chandigarh.jpg', '/images/villa-kasauli.jpg'],
    hasVideoWalkthrough: false,
    features: ['1 Kanal Corner', '5 Bedrooms + Study', 'Teak & Marble Finish', 'Landscaped Lawn'],
    description:
      'Newly built 1 Kanal modern residence in a prime northern sector of Chandigarh. Designed with clean architectural lines, double-height formal living, Italian marble flooring, custom teak joinery, elevator shaft provision, and manicured front and rear lawns.',
  },
  {
    id: 'AVR-PROP-1005',
    slug: 'commercial-showroom-office-building-aerocity-mohali',
    title: 'Corner Commercial Building on Airport Road, Mohali',
    category: 'Commercial Properties',
    categoryGroup: 'commercial',
    state: 'Punjab',
    district: 'SAS Nagar (Mohali)',
    city: 'Mohali',
    locality: 'Aerocity Corridor',
    areaValue: 400,
    areaUnit: 'Sq Yards',
    areaSqFtApprox: 3600,
    askingPrice: 68000000,
    priceOnRequest: false,
    isNegotiable: true,
    roadAccess: 'Main Commercial Boulevard',
    roadWidth: '80 ft Sector Road',
    waterFacility: 'GMADA Municipal Water',
    electricityFacility: 'Commercial 3-Phase Load Sanctioned',
    terrain: 'Level Commercial Site',
    boundaryStatus: 'Complete Commercial Plaza Frontage',
    nearbyLandmarks: '8 mins from Chandigarh International Airport',
    showMapPublicly: true,
    approximateAreaLabel: 'Aerocity Commercial Belt, Mohali',
    status: 'Available',
    verificationBadge: 'Listing Info Reviewed',
    documentReviewStatus: 'Commercial Sanction & Ownership Info Reviewed by AVERON',
    isFeatured: false,
    publishedAt: '2026-12-16',
    images: ['/images/commercial-mohali.jpg', '/images/residential-chandigarh.jpg'],
    hasVideoWalkthrough: false,
    features: ['Basement + 3 Floors', 'Glass Facade', 'Lift Installed', 'Front Visitor Parking'],
    description:
      'High-visibility corner commercial showroom and office building along the Aerocity Airport Road corridor in Mohali. Features full glazing, passenger elevator, basement utility level, and generous surface parking suitable for corporate offices, retail flagships, or healthcare clinics.',
  },
  {
    id: 'AVR-PROP-1006',
    slug: '12-bigha-apple-orchard-estate-kotkhai-shimla',
    title: '12 Bigha Mature Apple Orchard & Stone Cottage in Kotkhai',
    category: 'Orchards and Estates',
    categoryGroup: 'agricultural',
    state: 'Himachal Pradesh',
    district: 'Shimla',
    city: 'Kotkhai',
    locality: 'Kiarighat Valley',
    areaValue: 12,
    areaUnit: 'Bigha',
    areaSqFtApprox: 96876,
    askingPrice: 31000000,
    priceOnRequest: false,
    isNegotiable: true,
    roadAccess: 'Direct Pickup-Accessible Road',
    roadWidth: '14 ft Village Link Road',
    waterFacility: 'Gravity Spring Tank & Drip Irrigation',
    electricityFacility: 'Connected 3-Phase Meter',
    terrain: 'Sun-Facing South-East Orchard Slopes',
    boundaryStatus: 'Dry-Stone Wall & Wire Fencing',
    nearbyLandmarks: '15 mins from Kotkhai Market, 2 hrs from Shimla',
    showMapPublicly: false,
    approximateAreaLabel: 'Kotkhai Belt, District Shimla, HP',
    status: 'Available',
    verificationBadge: 'Site Visited & Reviewed',
    documentReviewStatus: 'Revenue Record Summary Reviewed by AVERON',
    isFeatured: false,
    publishedAt: '2026-12-17',
    images: ['/images/orchard-himachal.jpg', '/images/cottage-chail.jpg'],
    hasVideoWalkthrough: true,
    features: ['High-Density Apple Trees', '2-BR Stone Cottage', 'Drip Irrigation', 'South-East Sun'],
    description:
      'Productive 12 Bigha Himalayan apple orchard featuring established Royal Delicious and Gala plantations, a renovated 2-bedroom stone caretaker cottage, storage shed, and gravity-fed irrigation tanks. Subject to Himachal Pradesh agricultural land purchase eligibility norms.',
  },
  {
    id: 'AVR-PROP-1007',
    slug: '14-biswa-residential-plot-barog-solan',
    title: '14 Biswa Ready-to-Build Residential Plot near Barog, Solan',
    category: 'Residential Plots',
    categoryGroup: 'land-and-plots',
    state: 'Himachal Pradesh',
    district: 'Solan',
    city: 'Solan',
    locality: 'Barog Bypass',
    areaValue: 14,
    areaUnit: 'Biswa',
    areaSqFtApprox: 5650,
    askingPrice: 9200000,
    priceOnRequest: false,
    isNegotiable: true,
    roadAccess: 'Paved Approach Road',
    roadWidth: '15 ft Blacktop Road',
    waterFacility: 'IPH Pipe Line Adjacent',
    electricityFacility: 'LT Line Available at Site',
    terrain: 'Near-Flat Cut Terrace',
    boundaryStatus: 'Retaining Wall Completed on Lower Edge',
    nearbyLandmarks: '5 mins from NH-5 Barog Bypass, 12 mins from Solan',
    showMapPublicly: true,
    approximateAreaLabel: 'Barog Bypass, Solan, HP',
    status: 'Available',
    verificationBadge: 'Listing Info Reviewed',
    documentReviewStatus: 'Plot Demarcation & Ownership Info Reviewed by AVERON',
    isFeatured: false,
    publishedAt: '2026-12-18',
    images: ['/images/land-solan.jpg', '/images/cottage-chail.jpg'],
    hasVideoWalkthrough: false,
    features: ['14 Biswa Clear Plot', 'Retaining Wall Built', 'NH-5 Proximity', 'Pine Surround'],
    description:
      'Well-cut 14 Biswa residential plot off the Barog Bypass in Solan with retaining wall work already completed on the valley side. Enjoys easy connectivity to NH-5 while retaining peaceful pine-grove surroundings.',
  },
  {
    id: 'AVR-PROP-1008',
    slug: '3-bedroom-timber-cottage-chail-solan',
    title: '3-Bedroom Timber & Slate Cottage in Chail Pine Sanctuary',
    category: 'Cottages',
    categoryGroup: 'villas-and-cottages',
    state: 'Himachal Pradesh',
    district: 'Solan',
    city: 'Chail',
    locality: 'Chail Ridge',
    areaValue: 2600,
    areaUnit: 'Sq Ft',
    areaSqFtApprox: 2600,
    askingPrice: 23500000,
    priceOnRequest: false,
    isNegotiable: true,
    roadAccess: 'Metalled Approach Road',
    roadWidth: '14 ft Paved Road',
    waterFacility: 'Municipal Supply & 10,000L Reserve Tank',
    electricityFacility: 'Domestic Connection + Inverter Backup',
    terrain: 'Wooded Hillside Contour',
    boundaryStatus: 'Timber & Stone Compound Fencing',
    nearbyLandmarks: '8 mins from Chail Palace, 45 mins from Kandaghat',
    showMapPublicly: true,
    approximateAreaLabel: 'Chail Ridge, District Solan, HP',
    status: 'Available',
    verificationBadge: 'Site Visited & Reviewed',
    documentReviewStatus: 'Ownership Info & Structure Details Reviewed by AVERON',
    isFeatured: true,
    publishedAt: '2026-12-18',
    images: ['/images/cottage-chail.jpg', '/images/villa-kasauli.jpg'],
    hasVideoWalkthrough: true,
    features: ['3 Bedrooms', 'Wrap-Around Deck', 'Fireplace Lounge', 'Deodar Forest View'],
    description:
      'Charming 3-bedroom mountain cottage crafted with local slate roofing, stone masonry, and warm pinewood interiors in Chail. Features a wood-burning hearth, wrap-around timber deck, manicured sit-out, and parking for two SUVs.',
  },
  {
    id: 'AVR-PROP-1009',
    slug: '16-marla-corner-house-sector-6-panchkula',
    title: '16 Marla Foothill-Facing House in Sector 6, Panchkula',
    category: 'Independent Houses',
    categoryGroup: 'residential',
    state: 'Haryana',
    district: 'Panchkula',
    city: 'Panchkula',
    locality: 'Sector 6',
    areaValue: 16,
    areaUnit: 'Marla',
    areaSqFtApprox: 3600,
    askingPrice: 74000000,
    priceOnRequest: false,
    isNegotiable: true,
    roadAccess: 'Park-Facing Sector Road',
    roadWidth: '36 ft Paved Road',
    waterFacility: 'HSVP Municipal Supply',
    electricityFacility: '3-Phase Supply + Solar Net Metering',
    terrain: 'Level Urban Plot',
    boundaryStatus: 'Gated Perimeter',
    nearbyLandmarks: '6 mins from Mansa Devi Complex, 15 mins from Chandigarh',
    showMapPublicly: true,
    approximateAreaLabel: 'Sector 6, Panchkula, Haryana',
    status: 'Available',
    verificationBadge: 'Listing Info Reviewed',
    documentReviewStatus: 'Allotment & Title Details Reviewed by AVERON',
    isFeatured: false,
    publishedAt: '2026-12-19',
    images: ['/images/residential-chandigarh.jpg', '/images/commercial-mohali.jpg'],
    hasVideoWalkthrough: false,
    features: ['Park-Facing', 'Solar Equipped', '4 Bedrooms', 'Servant Quarter'],
    description:
      'Spacious 16 Marla independent residence in a peaceful, green sector of Panchkula with Morni foothill views from the upper terrace. Well-maintained duplex layout with sunlit bedrooms, modular kitchen, and rooftop solar installation.',
  },
  {
    id: 'AVR-PROP-1010',
    slug: '18-key-heritage-boutique-hotel-kasauli-road-dharampur',
    title: '18-Key Operational Hotel near Dharampur–Kasauli Junction',
    category: 'Hotels',
    categoryGroup: 'hotels-and-resorts',
    state: 'Himachal Pradesh',
    district: 'Solan',
    city: 'Dharampur',
    locality: 'Kasauli Road',
    areaValue: 1.8,
    areaUnit: 'Bigha',
    areaSqFtApprox: 14531,
    askingPrice: 54000000,
    priceOnRequest: false,
    isNegotiable: true,
    roadAccess: 'Direct Highway Frontage',
    roadWidth: '30 ft Link Highway',
    waterFacility: 'Borewell + Municipal Backup',
    electricityFacility: 'Commercial 3-Phase + Genset',
    terrain: 'Easy Highway-Levelled Approach',
    boundaryStatus: 'Complete Compound & Parking Forecourt',
    nearbyLandmarks: '2 mins from NH-5 Dharampur, 20 mins to Kasauli',
    showMapPublicly: true,
    approximateAreaLabel: 'Kasauli Road, Dharampur, Solan, HP',
    status: 'Under Negotiation',
    verificationBadge: 'Site Visited & Reviewed',
    documentReviewStatus: 'Tourism Registration & Title Info Reviewed by AVERON',
    isFeatured: false,
    publishedAt: '2026-12-11',
    images: ['/images/resort-shimla.jpg', '/images/commercial-mohali.jpg'],
    hasVideoWalkthrough: true,
    features: ['18 Rooms', 'NH-5 Connectivity', 'Rooftop Dining', '15 Car Parking'],
    description:
      'Well-located 18-room hotel situated just off the Dharampur–Kasauli road with strong year-round tourist transit visibility. Includes reception lobby, rooftop café deck, commercial kitchen, and dedicated surface parking.',
  },
];

export const TESTIMONIALS_CONFIG = [
  // Intentionally empty in Phase 1: Section 4 & Section 6 state:
  // "Display only genuine customer testimonials added by admin."
  // "Avoid: Fake testimonials. Fabricated ratings or statistics."
  // Admin CMS in Phase 4 populates verified testimonials here.
];

export function filterProperties(properties, filters = {}) {
  const {
    q = '',
    category = '',
    group = '',
    district = '',
    city = '',
    locality = '',
    minPrice = '',
    maxPrice = '',
    minArea = '',
    maxArea = '',
    areaUnit = '',
    roadAccess = '',
    waterFacility = '',
    electricityFacility = '',
    status = '',
    featured = '',
    sort = 'recent',
  } = filters;

  let result = [...properties];

  if (q) {
    const query = q.toLowerCase().trim();
    result = result.filter(
      (p) =>
        p.title.toLowerCase().includes(query) ||
        p.city.toLowerCase().includes(query) ||
        p.district.toLowerCase().includes(query) ||
        p.locality.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query) ||
        p.id.toLowerCase().includes(query)
    );
  }

  if (group) {
    const groupObj = CATEGORY_GROUPS.find((g) => g.slug === group);
    if (groupObj) {
      result = result.filter((p) => groupObj.categories.includes(p.category));
    }
  }

  if (category) {
    result = result.filter((p) => p.category.toLowerCase() === category.toLowerCase());
  }

  if (district) {
    result = result.filter((p) => p.district.toLowerCase().includes(district.toLowerCase()));
  }

  if (city) {
    result = result.filter((p) => p.city.toLowerCase().includes(city.toLowerCase()));
  }

  if (locality) {
    result = result.filter((p) => p.locality.toLowerCase().includes(locality.toLowerCase()));
  }

  if (minPrice !== '' && !Number.isNaN(Number(minPrice))) {
    const minP = Number(minPrice);
    result = result.filter((p) => !p.priceOnRequest && p.askingPrice >= minP);
  }

  if (maxPrice !== '' && !Number.isNaN(Number(maxPrice))) {
    const maxP = Number(maxPrice);
    result = result.filter((p) => !p.priceOnRequest && p.askingPrice <= maxP);
  }

  if (areaUnit) {
    result = result.filter((p) => p.areaUnit.toLowerCase() === areaUnit.toLowerCase());
  }

  if (minArea !== '' && !Number.isNaN(Number(minArea))) {
    const minA = Number(minArea);
    result = result.filter((p) => (areaUnit ? p.areaValue >= minA : p.areaSqFtApprox >= minA));
  }

  if (maxArea !== '' && !Number.isNaN(Number(maxArea))) {
    const maxA = Number(maxArea);
    result = result.filter((p) => (areaUnit ? p.areaValue <= maxA : p.areaSqFtApprox <= maxA));
  }

  if (roadAccess === 'yes') {
    result = result.filter((p) => Boolean(p.roadAccess));
  }

  if (waterFacility === 'yes') {
    result = result.filter((p) => Boolean(p.waterFacility));
  }

  if (electricityFacility === 'yes') {
    result = result.filter((p) => Boolean(p.electricityFacility));
  }

  if (status) {
    result = result.filter((p) => p.status.toLowerCase() === status.toLowerCase());
  }

  if (featured === 'true') {
    result = result.filter((p) => p.isFeatured);
  }

  switch (sort) {
    case 'price_asc':
      result.sort((a, b) => (a.askingPrice ?? Number.MAX_SAFE_INTEGER) - (b.askingPrice ?? Number.MAX_SAFE_INTEGER));
      break;
    case 'price_desc':
      result.sort((a, b) => (b.askingPrice ?? -1) - (a.askingPrice ?? -1));
      break;
    case 'area_desc':
      result.sort((a, b) => b.areaSqFtApprox - a.areaSqFtApprox);
      break;
    case 'featured':
      result.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
      break;
    case 'recent':
    default:
      result.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
      break;
  }

  return result;
}
