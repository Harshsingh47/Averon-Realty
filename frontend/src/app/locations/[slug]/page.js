import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, MapPin } from 'lucide-react';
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
      <div className="bg-averon-atelier text-light py-5 border-bottom border-averon-gold">
        <div className="container">
          <Link
            href="/buy-properties"
            className="small text-averon-gold text-decoration-none d-inline-flex align-items-center gap-1 mb-2"
          >
            <ArrowLeft size={14} />
            <span>All AVERON Markets</span>
          </Link>
          <div className="d-flex align-items-center gap-2 small text-light text-opacity-75 mb-2">
            <MapPin size={14} className="text-averon-gold" />
            <span className="text-uppercase" style={{ letterSpacing: '0.12em', fontSize: '0.72rem' }}>{loc.state}</span>
          </div>
          <h1 className="averon-section-title text-white mb-2">{seo.title}</h1>
          <div className="averon-divider mb-3" />
          <p className="text-light text-opacity-85 mb-0" style={{ maxWidth: '760px' }}>
            {loc.description}
          </p>
        </div>
      </div>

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
