import { notFound } from 'next/navigation';
import PropertyDetailClient from '@/components/PropertyDetailClient';
import { SITE_CONFIG } from '@/lib/config';
import { fetchPublicPropertyBySlug } from '@/lib/api';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const result = await fetchPublicPropertyBySlug(slug);

  if (!result?.property) {
    return { title: 'Property Not Found' };
  }

  const { property } = result;
  return {
    title: `${property.title} (${property.id})`,
    description: `${property.category} for sale in ${property.locality}, ${property.city}, ${property.district}. Area: ${property.areaValue} ${property.areaUnit}. Enquire through AVERON Property Consultants.`,
    alternates: {
      canonical: `${SITE_CONFIG.siteUrl}/property/${property.slug}`,
    },
    openGraph: {
      title: property.title,
      description: property.description.slice(0, 160),
      images: property.images?.[0] ? [{ url: property.images[0] }] : [],
    },
  };
}

export default async function PropertyDetailPage({ params }) {
  const { slug } = await params;
  const result = await fetchPublicPropertyBySlug(slug);

  if (!result?.property) {
    notFound();
  }

  const property = result.property;
  const listingJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name: property.title,
    description: property.description,
    url: `${SITE_CONFIG.siteUrl}/property/${property.slug}`,
    datePosted: property.publishedAt || undefined,
    address: {
      '@type': 'PostalAddress',
      addressLocality: property.city,
      addressRegion: property.state,
      addressCountry: 'IN',
    },
    offers: !property.priceOnRequest && property.askingPrice
      ? {
          '@type': 'Offer',
          price: property.askingPrice,
          priceCurrency: 'INR',
          availability: property.status === 'Available' ? 'https://schema.org/InStock' : 'https://schema.org/LimitedAvailability',
        }
      : undefined,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(listingJsonLd) }}
      />
      <PropertyDetailClient property={property} similarProperties={result.similarProperties} />
    </>
  );
}
