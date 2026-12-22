import PropertyExplorer from '@/components/PropertyExplorer';
import { fetchPublicProperties } from '@/lib/api';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Commercial Properties for Sale in Chandigarh, Mohali & Panchkula',
  description:
    'Browse commercial showrooms, office buildings, and business holdings for sale in Mohali, Chandigarh, Panchkula, and Himachal Pradesh.',
  alternates: { canonical: '/commercial-properties' },
};

export default async function CommercialPropertiesPage({ searchParams }) {
  const resolved = (await searchParams) || {};
  const data = await fetchPublicProperties({ ...resolved, group: 'commercial', limit: 50 });

  return (
    <PropertyExplorer
      initialProperties={data.items}
      initialTotal={data.total}
      initialSearchParams={resolved}
      lockedGroup="commercial"
      pageTitle="Commercial Properties"
      pageSubtitle="High-visibility commercial buildings, showrooms, and institutional holdings in Chandigarh, Mohali, Panchkula, and emerging Himachal hubs."
    />
  );
}
