import { prisma } from '../lib/prisma.js';

const LISTING_STATUS_LABELS = {
  AVAILABLE: 'Available',
  UNDER_NEGOTIATION: 'Under Negotiation',
  SOLD: 'Sold',
  ARCHIVED: 'Archived',
};

const AREA_TO_SQFT_FACTORS = {
  Bigha: 8073,
  Biswa: 403.65,
  Kanal: 4500,
  Marla: 225,
  'Sq Ft': 1,
  'Sq Yards': 9,
  Acre: 43560,
};

export function estimateSqFt(areaValue, areaUnit) {
  const num = Number(areaValue);
  if (!Number.isFinite(num) || num <= 0) return 0;
  const factor = AREA_TO_SQFT_FACTORS[areaUnit] || 1;
  return Math.round(num * factor);
}

/**
 * Strict Public DTO projection: NEVER returns privateAddress, exact coordinates,
 * ownerNamePrivate, ownerPhonePrivate, ownerEmailPrivate, or internalRemarks.
 */
export function toPublicPropertyDTO(record) {
  const images = (record.media || [])
    .filter((m) => m.mediaType === 'IMAGE')
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((m) => m.url);

  const hasVideoWalkthrough = (record.media || []).some(
    (m) => m.mediaType === 'VIDEO' || m.mediaType === 'DRONE'
  );

  return {
    id: record.propertyCode,
    dbId: record.id,
    slug: record.slug,
    title: record.title,
    category: record.category?.name || '',
    categorySlug: record.category?.slug || '',
    categoryGroup: record.category?.groupSlug || '',
    state: record.state,
    district: record.district,
    city: record.city,
    locality: record.locality,
    approximateAreaLabel: record.approximateAreaLabel || `${record.locality}, ${record.city}`,
    showMapPublicly: Boolean(record.showMapPublicly),
    publicLatitude: record.showMapPublicly ? record.publicLatitude : null,
    publicLongitude: record.showMapPublicly ? record.publicLongitude : null,
    areaValue: Number(record.areaValue),
    areaUnit: record.areaUnit,
    areaSqFtApprox: record.areaSqFtApprox ? Number(record.areaSqFtApprox) : estimateSqFt(record.areaValue, record.areaUnit),
    askingPrice: record.askingPrice !== null && record.askingPrice !== undefined ? Number(record.askingPrice) : null,
    priceOnRequest: Boolean(record.priceOnRequest),
    isNegotiable: Boolean(record.isNegotiable),
    roadAccess: record.roadAccess || '',
    roadWidth: record.roadWidth || '',
    waterFacility: record.waterFacility || '',
    electricityFacility: record.electricityFacility || '',
    terrain: record.terrain || '',
    boundaryStatus: record.boundaryStatus || '',
    nearbyLandmarks: record.nearbyLandmarks || '',
    status: LISTING_STATUS_LABELS[record.listingStatus] || 'Available',
    verificationBadge: record.verification?.publicBadgeLabel || 'Listing Info Reviewed',
    documentReviewStatus: record.verification?.documentReviewStatus || 'Reviewed by AVERON',
    isFeatured: Boolean(record.isFeatured),
    publishedAt: record.publishedAt ? record.publishedAt.toISOString().slice(0, 10) : '',
    images: images.length > 0 ? images : ['/images/land-solan.jpg'],
    hasVideoWalkthrough,
    features: record.features || [],
    description: record.description,
  };
}

const PUBLIC_PROPERTY_SELECT = {
  id: true,
  propertyCode: true,
  slug: true,
  title: true,
  state: true,
  district: true,
  city: true,
  locality: true,
  approximateAreaLabel: true,
  showMapPublicly: true,
  publicLatitude: true,
  publicLongitude: true,
  areaValue: true,
  areaUnit: true,
  areaSqFtApprox: true,
  askingPrice: true,
  priceOnRequest: true,
  isNegotiable: true,
  roadAccess: true,
  roadWidth: true,
  waterFacility: true,
  electricityFacility: true,
  terrain: true,
  boundaryStatus: true,
  nearbyLandmarks: true,
  listingStatus: true,
  isFeatured: true,
  publishedAt: true,
  features: true,
  description: true,
  category: {
    select: {
      name: true,
      slug: true,
      groupSlug: true,
    },
  },
  media: {
    select: {
      mediaType: true,
      url: true,
      sortOrder: true,
      isPrimary: true,
    },
    orderBy: { sortOrder: 'asc' },
  },
  verification: {
    select: {
      publicBadgeLabel: true,
      documentReviewStatus: true,
    },
  },
};

export async function getPublicProperties(filters = {}) {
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
    page = 1,
    limit = 50,
  } = filters;

  const where = {
    isPublished: true,
    deletedAt: null,
    listingStatus: { in: ['AVAILABLE', 'UNDER_NEGOTIATION'] },
  };

  if (q && q.trim()) {
    const keyword = q.trim();
    where.OR = [
      { title: { contains: keyword, mode: 'insensitive' } },
      { city: { contains: keyword, mode: 'insensitive' } },
      { district: { contains: keyword, mode: 'insensitive' } },
      { locality: { contains: keyword, mode: 'insensitive' } },
      { propertyCode: { contains: keyword, mode: 'insensitive' } },
      { category: { name: { contains: keyword, mode: 'insensitive' } } },
    ];
  }

  if (category) {
    where.category = { is: { name: { equals: category, mode: 'insensitive' } } };
  } else if (group) {
    if (group === 'land-and-plots') {
      where.category = { is: { name: { in: ['Agricultural Land', 'Residential Plots', 'Orchards and Estates'] } } };
    } else if (group === 'residential') {
      where.category = { is: { name: { in: ['Independent Houses', 'Apartments', 'Residential Plots'] } } };
    } else {
      where.category = { is: { groupSlug: group } };
    }
  }

  if (district) where.district = { contains: district, mode: 'insensitive' };
  if (city) where.city = { contains: city, mode: 'insensitive' };
  if (locality) where.locality = { contains: locality, mode: 'insensitive' };

  if (minPrice !== '' && !Number.isNaN(Number(minPrice))) {
    where.priceOnRequest = false;
    where.askingPrice = { ...(where.askingPrice || {}), gte: BigInt(Math.round(Number(minPrice))) };
  }
  if (maxPrice !== '' && !Number.isNaN(Number(maxPrice))) {
    where.priceOnRequest = false;
    where.askingPrice = { ...(where.askingPrice || {}), lte: BigInt(Math.round(Number(maxPrice))) };
  }

  if (areaUnit) {
    where.areaUnit = { equals: areaUnit, mode: 'insensitive' };
    if (minArea !== '' && !Number.isNaN(Number(minArea))) {
      where.areaValue = { ...(where.areaValue || {}), gte: Number(minArea) };
    }
    if (maxArea !== '' && !Number.isNaN(Number(maxArea))) {
      where.areaValue = { ...(where.areaValue || {}), lte: Number(maxArea) };
    }
  } else {
    if (minArea !== '' && !Number.isNaN(Number(minArea))) {
      where.areaSqFtApprox = { ...(where.areaSqFtApprox || {}), gte: Number(minArea) };
    }
    if (maxArea !== '' && !Number.isNaN(Number(maxArea))) {
      where.areaSqFtApprox = { ...(where.areaSqFtApprox || {}), lte: Number(maxArea) };
    }
  }

  if (roadAccess === 'yes') where.roadAccess = { not: null };
  if (waterFacility === 'yes') where.waterFacility = { not: null };
  if (electricityFacility === 'yes') where.electricityFacility = { not: null };

  if (status) {
    if (status.toLowerCase() === 'available') where.listingStatus = 'AVAILABLE';
    else if (status.toLowerCase() === 'under negotiation') where.listingStatus = 'UNDER_NEGOTIATION';
  }

  if (featured === 'true') where.isFeatured = true;

  let orderBy = [{ publishedAt: 'desc' }, { createdAt: 'desc' }];
  switch (sort) {
    case 'price_asc':
      orderBy = [{ priceOnRequest: 'asc' }, { askingPrice: 'asc' }];
      break;
    case 'price_desc':
      orderBy = [{ priceOnRequest: 'asc' }, { askingPrice: 'desc' }];
      break;
    case 'area_desc':
      orderBy = [{ areaSqFtApprox: 'desc' }];
      break;
    case 'featured':
      orderBy = [{ isFeatured: 'desc' }, { publishedAt: 'desc' }];
      break;
    default:
      break;
  }

  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 50));
  const safePage = Math.max(1, Number(page) || 1);
  const skip = (safePage - 1) * safeLimit;

  const [total, records] = await Promise.all([
    prisma.property.count({ where }),
    prisma.property.findMany({
      where,
      select: PUBLIC_PROPERTY_SELECT,
      orderBy,
      skip,
      take: safeLimit,
    }),
  ]);

  return {
    items: records.map(toPublicPropertyDTO),
    total,
    page: safePage,
    limit: safeLimit,
    totalPages: Math.ceil(total / safeLimit),
  };
}

export async function getPublicPropertyBySlug(slug) {
  const record = await prisma.property.findFirst({
    where: { slug, isPublished: true, deletedAt: null },
    select: PUBLIC_PROPERTY_SELECT,
  });

  if (!record) return null;

  const property = toPublicPropertyDTO(record);
  const categoryRecord = await prisma.propertyCategory.findUnique({
    where: { slug: record.category.slug },
    select: { id: true },
  });

  const similarRecords = await prisma.property.findMany({
    where: {
      isPublished: true,
      deletedAt: null,
      id: { not: record.id },
      OR: [
        categoryRecord ? { categoryId: categoryRecord.id } : undefined,
        { district: record.district },
      ].filter(Boolean),
    },
    select: PUBLIC_PROPERTY_SELECT,
    orderBy: { publishedAt: 'desc' },
    take: 3,
  });

  return {
    property,
    similarProperties: similarRecords.map(toPublicPropertyDTO),
  };
}

export async function getPublishedTestimonials() {
  const content = await prisma.websiteContent.findUnique({
    where: { contentKey: 'testimonials' },
  });
  if (!content || !content.isPublished) return [];
  const items = content.dataJson?.items;
  return Array.isArray(items) ? items : [];
}
