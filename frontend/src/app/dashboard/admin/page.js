import AdminDashboardShell from '@/components/admin/AdminDashboardShell';

export const metadata = {
  title: 'Admin Operations Console',
  robots: { index: false, follow: false },
};

export default function AdminDashboardPage() {
  return <AdminDashboardShell />;
}
