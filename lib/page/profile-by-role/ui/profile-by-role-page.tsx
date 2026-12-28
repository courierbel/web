'use client';

import { useAppSelector } from '@/lib/app/store/hooks';
import { CourierProfilePage } from '@/lib/page/courier-profile';
import { CustomerProfilePage } from '@/lib/page/customer-profile';
import { Skeleton } from '@/lib/shared/ui/skeleton';
import { PageState } from '@/lib/shared/ui/state';

export function ProfileByRolePage() {
  const profile = useAppSelector((state) => state.user.profile);

  if (!profile) {
    return (
      <div
        aria-busy="true"
        aria-label="Загрузка"
        className="flex h-full flex-col gap-4 px-4 py-4"
      >
        <Skeleton className="h-6 w-24" />
        <Skeleton className="h-24 w-full rounded-card" />
        <Skeleton className="h-24 w-full rounded-card" />
        <Skeleton className="h-36 w-full rounded-card" />
      </div>
    );
  }

  if (profile.role === 'CUSTOMER') {
    return <CustomerProfilePage />;
  }

  if (profile.role === 'COURIER') {
    return <CourierProfilePage />;
  }

  return (
    <PageState>Страница профиля недоступна для вашей роли.</PageState>
  );
}
