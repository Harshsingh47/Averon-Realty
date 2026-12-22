import PartnerPortalDashboard from '@/components/PartnerPortalDashboard';

export const metadata = {
  title: 'Authorized Agent & Broker Dashboard',
  robots: { index: false, follow: false },
};

export default function AgentDashboardPage() {
  return <PartnerPortalDashboard mode="agent" />;
}
