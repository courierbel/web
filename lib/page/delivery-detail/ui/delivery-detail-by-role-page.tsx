'use client';

import { Suspense } from 'react';

import { useAppSelector } from '@/lib/app/store/hooks';
import { CourierDeliveryDetailPage } from '@/lib/page/courier-delivery-detail';
import { CustomerDeliveryDetailPage } from '@/lib/page/customer-delivery-detail';
import { PageState } from '@/lib/shared/ui/state';

import { DeliveryDetailPage } from './delivery-detail-page';

function DeliveryDetailByRoleContent() {
  const profile = useAppSelector((state) => state.user.profile);

  if (!profile) {
    return <PageState className="md:px-6">Загрузка...</PageState>;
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
    <Suspense fallback={<PageState className="md:px-6">Загрузка...</PageState>}>
      <DeliveryDetailByRoleContent />
    </Suspense>
  );
}
