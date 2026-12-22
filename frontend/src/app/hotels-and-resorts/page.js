import PropertyExplorer from '@/components/PropertyExplorer';
import { fetchPublicProperties } from '@/lib/api';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Hotels and Resorts for Sale in Shimla, Kasauli & Himachal Pradesh',
  description:
    'Explore operational boutique hotels, mountain resorts, and hospitality properties for sale in Shimla, Dharampur, Kasauli, and Himachal Pradesh.',
  alternates: { canonical: '/hotels-and-resorts' },
};

export default async function HotelsAndResortsPage({ searchParams }) {
  const resolved = (await searchParams) || {};
  const data = await fetchPublicProperties({ ...resolved, group: 'hotels-and-resorts', limit: 50 });

  return (
    <PropertyExplorer
      initialProperties={data.items}
      initialTotal={data.total}
      initialSearchParams={resolved}
      lockedGroup="hotels-and-resorts"
      pageTitle="Hotels and Resorts"
      pageSubtitle="Operational boutique hotels, mountain resorts, and hospitality investment holdings across premier Himachal Pradesh tourist corridors."
    />
  );
}
