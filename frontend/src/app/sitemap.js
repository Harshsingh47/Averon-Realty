import { SITE_CONFIG } from '@/lib/config';
import { fetchPublicProperties } from '@/lib/api';

export const dynamic = 'force-dynamic';

export default async function sitemap() {
  const staticRoutes = [
    '',
    '/buy-properties',
    '/land-and-plots',
    '/villas-and-cottages',
    '/hotels-and-resorts',
    '/commercial-properties',
    '/residential-properties',
    '/list-your-property',
    '/land-converter',
    '/about',
    '/contact',
    '/privacy-policy',
    '/terms-and-conditions',
  ].map((route) => ({
    url: `${SITE_CONFIG.siteUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: route === '' ? 1.0 : 0.8,
  }));

  const locationRoutes = SITE_CONFIG.featuredLocations.map((loc) => ({
    url: `${SITE_CONFIG.siteUrl}/locations/${loc.slug}`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: 0.85,
  }));

  let propertyRoutes = [];
  try {
    const data = await fetchPublicProperties({ limit: 100 });
    propertyRoutes = (data.items || []).map((p) => ({
      url: `${SITE_CONFIG.siteUrl}/property/${p.slug}`,
      lastModified: p.publishedAt ? new Date(p.publishedAt) : new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    }));
  } catch {
    propertyRoutes = [];
  }

  return [...staticRoutes, ...locationRoutes, ...propertyRoutes];
}
