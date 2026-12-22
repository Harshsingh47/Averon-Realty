import PropertyExplorer from '@/components/PropertyExplorer';
import { fetchPublicProperties } from '@/lib/api';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Land and Plots for Sale in Solan, Shimla & Himachal Pradesh',
  description:
    'Browse verified hillside land parcels, agricultural land, apple orchards, and residential plots for sale in Solan, Shimla, Kasauli, and Tricity.',
  alternates: { canonical: '/land-and-plots' },
};

export default async function LandAndPlotsPage({ searchParams }) {
  const resolved = (await searchParams) || {};
  const data = await fetchPublicProperties({ ...resolved, group: 'land-and-plots', limit: 50 });

  return (
    <PropertyExplorer
      initialProperties={data.items}
      initialTotal={data.total}
      initialSearchParams={resolved}
      lockedGroup="land-and-plots"
      pageTitle="Land, Plots & Agricultural Estates"
      pageSubtitle="Reviewed hillside parcels, residential plots, agricultural land, and mature orchard estates across Solan, Shimla, and neighbouring markets."
    />
  );
}
