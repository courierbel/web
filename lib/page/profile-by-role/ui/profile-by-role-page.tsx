'use client';

import { useAppSelector } from '@/lib/app/store/hooks';
import { CourierProfilePage } from '@/lib/page/courier-profile';
import { CustomerProfilePage } from '@/lib/page/customer-profile';
import { PageState } from '@/lib/shared/ui/state';

export function ProfileByRolePage() {
  const profile = useAppSelector((state) => state.user.profile);

  if (!profile) {
    return <PageState>Загрузка профиля...</PageState>;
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
