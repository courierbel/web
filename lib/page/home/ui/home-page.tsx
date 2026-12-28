'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

import { useAppSelector } from '@/lib/app/store/hooks';
import { CourierHomePage } from '@/lib/page/courier-home';
import { ROUTES } from '@/lib/shared/config/routes';
import { Skeleton } from '@/lib/shared/ui/skeleton';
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
    return (
      <div
        aria-busy="true"
        aria-label="Загрузка"
        className="flex h-full flex-col gap-5 px-4 py-5 md:px-6"
      >
        <Skeleton className="h-24 w-full rounded-card-lg" />
        <Skeleton className="h-40 w-full rounded-card-lg" />
        <Skeleton className="h-40 w-full rounded-card-lg" />
      </div>
    );
  }

  if (isCourier) {
    return <CourierHomePage />;
  }

  if (isCustomer) {
    return <HomeDashboard />;
  }

  return null;
}

