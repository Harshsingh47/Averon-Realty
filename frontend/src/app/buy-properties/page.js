import PropertyExplorer from '@/components/PropertyExplorer';
import { fetchPublicProperties } from '@/lib/api';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Buy Properties in Himachal Pradesh, Chandigarh, Mohali & Panchkula',
  description:
    'Search and filter verified agricultural land, residential plots, luxury villas, cottages, hotels, resorts, and commercial properties for sale with AVERON Property Consultants.',
  alternates: { canonical: '/buy-properties' },
};

export default async function BuyPropertiesPage({ searchParams }) {
  const resolved = (await searchParams) || {};
  const data = await fetchPublicProperties({ ...resolved, limit: 50 });

  return (
    <PropertyExplorer
      initialProperties={data.items}
      initialTotal={data.total}
      initialSearchParams={resolved}
      pageTitle="Buy Verified Properties"
      pageSubtitle="Explore curated land, residential plots, mountain villas, cottages, hospitality assets, and commercial holdings across Himachal Pradesh and Chandigarh Tricity."
    />
  );
}
