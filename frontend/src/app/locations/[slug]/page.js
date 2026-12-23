import { notFound } from 'next/navigation';
import EditorialHeader from '@/components/EditorialHeader';
import PropertyExplorer from '@/components/PropertyExplorer';
import { fetchPublicProperties } from '@/lib/api';
import { SITE_CONFIG } from '@/lib/config';

export const dynamic = 'force-dynamic';

const LOCATION_SEO = {
  solan: {
    title: 'Land, Plots & Property for Sale in Solan, Himachal Pradesh',
    description:
      'Explore agricultural land, residential plots, villas, and hillside estates for sale in Solan, Chandi, Barog, and Chail with AVERON Property Consultants.',
    query: { district: 'Solan' },
  },
  kasauli: {
    title: 'Villas, Cottages & Property for Sale in Kasauli',
    description:
      'Discover luxury mountain villas, heritage cottages, and pine-ridge properties for sale in Kasauli and Dharampur with AVERON Property Consultants.',
    query: { city: 'Kasauli' },
  },
  shimla: {
    title: 'Hotels, Resorts, Orchards & Property for Sale in Shimla',
    description:
      'Browse boutique hotels, mountain resorts, apple orchards, and residential properties for sale in Shimla, Mashobra, and Kotkhai.',
    query: { district: 'Shimla' },
  },
  chandigarh: {
    title: 'Independent Houses & Commercial Property for Sale in Chandigarh',
    description:
      'Explore verified sector residences, independent kothis, and commercial holdings for sale in Chandigarh with AVERON Property Consultants.',
    query: { city: 'Chandigarh' },
  },
  mohali: {
    title: 'Commercial & Residential Property for Sale in Mohali',
    description:
      'Discover commercial showrooms, office buildings, and residential properties for sale along Aerocity and Mohali corridors.',
    query: { city: 'Mohali' },
  },
  panchkula: {
    title: 'Independent Houses, Plots & Property for Sale in Panchkula',
    description:
      'Browse spacious sector homes, foothill residences, and plots for sale in Panchkula with AVERON Property Consultants.',
    query: { city: 'Panchkula' },
  },
};

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const loc = SITE_CONFIG.featuredLocations.find((l) => l.slug === slug);
  const seo = LOCATION_SEO[slug];

  if (!loc || !seo) {
    return { title: 'Location Not Found' };
  }

  return {
    title: seo.title,
    description: seo.description,
    alternates: {
      canonical: `${SITE_CONFIG.siteUrl}/locations/${loc.slug}`,
    },
    openGraph: {
      title: seo.title,
      description: seo.description,
    },
  };
}

export default async function LocationLandingPage({ params, searchParams }) {
  const { slug } = await params;
  const resolved = (await searchParams) || {};
  const loc = SITE_CONFIG.featuredLocations.find((l) => l.slug === slug);
  const seo = LOCATION_SEO[slug];

  if (!loc || !seo) {
    notFound();
  }

  const combinedFilters = { ...seo.query, ...resolved, limit: 50 };
  const data = await fetchPublicProperties(combinedFilters);

  return (
    <div className="bg-averon-ivory">
      <EditorialHeader
        eyebrow={loc.state}
        title={seo.title}
        subtitle={loc.description}
        backHref="/buy-properties"
        backLabel="All AVERON Markets"
        maxWidth="780px"
      />

      <PropertyExplorer
        initialProperties={data.items}
        initialTotal={data.total}
        initialSearchParams={combinedFilters}
        pageTitle={`Properties in ${loc.name}`}
        pageSubtitle={loc.subtitle}
        compactHeader
      />
    </div>
  );
}
