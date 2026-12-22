'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { getDashboardPathForRole, useAuth } from '@/components/AuthProvider';

export default function DashboardIndexPage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    router.replace(getDashboardPathForRole(user.role));
  }, [loading, user, router]);

  return (
    <div className="py-5 text-center bg-averon-ivory">
      <Loader2 size={24} className="text-averon-green" />
    </div>
  );
}
