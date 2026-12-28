'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

import { useAppSelector } from '@/lib/app/store/hooks';
import { CourierHomePage } from '@/lib/page/courier-home';
import { ROUTES } from '@/lib/shared/config/routes';
import { HomeDashboard } from '@/lib/widgets/home-dashboard';

export function HomePage() {
  const router = useRouter();
  const profile = useAppSelector((state) => state.user.profile);
  const isCustomer = profile?.role === 'CUSTOMER';
  const isCourier = profile?.role === 'COURIER';

  useEffect(() => {
    if (profile && !isCustomer && !isCourier) {
      router.replace(ROUTES.dashboard);
    }
  }, [profile, isCustomer, isCourier, router]);

  if (!profile) {
    return <p className="px-4 py-4 text-sm text-gray-500">Загрузка...</p>;
  }

  if (isCourier) {
    return <CourierHomePage />;
  }

  if (isCustomer) {
    return <HomeDashboard />;
  }

  return null;
}

