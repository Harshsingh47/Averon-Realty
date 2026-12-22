import PropertyExplorer from '@/components/PropertyExplorer';
import { fetchPublicProperties } from '@/lib/api';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Villas and Cottages for Sale in Kasauli, Chail & Himachal Pradesh',
  description:
    'Discover private stone-and-timber mountain villas and cedar cottages for sale in Kasauli, Chail, Solan, and Shimla with AVERON.',
  alternates: { canonical: '/villas-and-cottages' },
};

export default async function VillasAndCottagesPage({ searchParams }) {
  const resolved = (await searchParams) || {};
  const data = await fetchPublicProperties({ ...resolved, group: 'villas-and-cottages', limit: 50 });

  return (
    <PropertyExplorer
      initialProperties={data.items}
      initialTotal={data.total}
      initialSearchParams={resolved}
      lockedGroup="villas-and-cottages"
      pageTitle="Villas and Mountain Cottages"
      pageSubtitle="Curated private mountain villas and timber-and-stone cottages across Kasauli, Chail, Solan, and Shimla."
    />
  );
}
