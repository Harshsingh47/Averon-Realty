import PropertyExplorer from '@/components/PropertyExplorer';
import { fetchPublicProperties } from '@/lib/api';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Residential Properties for Sale in Chandigarh, Mohali, Panchkula & HP',
  description:
    'Explore independent houses, kothis, apartments, and residential plots for sale across Chandigarh, Panchkula, Mohali, and Himachal Pradesh.',
  alternates: { canonical: '/residential-properties' },
};

export default async function ResidentialPropertiesPage({ searchParams }) {
  const resolved = (await searchParams) || {};
  const data = await fetchPublicProperties({ ...resolved, group: 'residential', limit: 50 });

  return (
    <PropertyExplorer
      initialProperties={data.items}
      initialTotal={data.total}
      initialSearchParams={resolved}
      lockedGroup="residential"
      pageTitle="Residential Properties"
      pageSubtitle="Independent houses, planned sector residences, apartments, and residential plots across Chandigarh Tricity and Himachal Pradesh."
    />
  );
}
