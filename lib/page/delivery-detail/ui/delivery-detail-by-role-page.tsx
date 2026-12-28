'use client';

import { Suspense } from 'react';

import { useAppSelector } from '@/lib/app/store/hooks';
import { CourierDeliveryDetailPage } from '@/lib/page/courier-delivery-detail';
import { CustomerDeliveryDetailPage } from '@/lib/page/customer-delivery-detail';
import { Skeleton } from '@/lib/shared/ui/skeleton';
import { PageState } from '@/lib/shared/ui/state';

import { DeliveryDetailPage } from './delivery-detail-page';

function DeliveryDetailByRoleContent() {
  const profile = useAppSelector((state) => state.user.profile);

  if (!profile) {
    return (
      <div
        aria-busy="true"
        aria-label="Загрузка"
        className="flex h-full flex-col gap-4 px-4 py-4"
      >
        <Skeleton className="h-10 w-40" />
        <Skeleton className="h-12 w-full rounded-card" />
        <Skeleton className="h-64 w-full rounded-card-lg" />
      </div>
    );
  }

  if (profile.role === 'CUSTOMER') {
    return <CustomerDeliveryDetailPage />;
  }

  if (profile.role === 'ADMIN') {
    return <DeliveryDetailPage />;
  }

  if (profile.role === 'COURIER') {
    return <CourierDeliveryDetailPage />;
  }

  return (
    <PageState className="md:px-6">Просмотр доставки недоступен для вашей роли</PageState>
  );
}

export function DeliveryDetailByRolePage() {
  return (
    <Suspense
      fallback={
        <div
          aria-busy="true"
          aria-label="Загрузка"
          className="flex h-full flex-col gap-4 px-4 py-4"
        >
          <Skeleton className="h-10 w-40" />
          <Skeleton className="h-12 w-full rounded-card" />
          <Skeleton className="h-64 w-full rounded-card-lg" />
        </div>
      }
    >
      <DeliveryDetailByRoleContent />
    </Suspense>
  );
}
