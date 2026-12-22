import PartnerPortalDashboard from '@/components/PartnerPortalDashboard';

export const metadata = {
  title: 'Property Owner Dashboard',
  robots: { index: false, follow: false },
};

export default function OwnerDashboardPage() {
  return <PartnerPortalDashboard mode="owner" />;
}
