'use client';

import { usePathname } from 'next/navigation';

import { useAppSelector } from '@/lib/app/store/hooks';
import { CourierShiftControls } from '@/lib/features/courier-shift-control';
import { ROUTES } from '@/lib/shared/config/routes';

import { CourierHomeIdentity } from './courier-home-identity';
import { CourierMobileHeaderSkeleton } from './courier-home-skeletons';

const COURIER_TAB_PATHS = [ROUTES.home, ROUTES.dashboard, ROUTES.profile] as const;

function isCourierTabPath(pathname: string): boolean {
  return COURIER_TAB_PATHS.some((path) => pathname === path);
}

export function CourierMobileHeader() {
  const pathname = usePathname();
  const profile = useAppSelector((state) => state.user.profile);

  if (!isCourierTabPath(pathname)) {
    return null;
  }

  if (!profile) {
    return <CourierMobileHeaderSkeleton />;
  }

  if (profile.role !== 'COURIER') {
    return null;
  }

  const shiftStatus = profile.courier.courierPresence.shiftStatus;
  const isOnShift = shiftStatus === 'ONLINE' || shiftStatus === 'BREAK';

  return (
    <header className="shrink-0 border-b border-gray-200 bg-page px-4 pt-[max(12px,env(safe-area-inset-top))] pb-3 md:hidden">
      <CourierHomeIdentity
        actions={
          isOnShift ? <CourierShiftControls mode="break-toggle" /> : null
        }
        compact
        shiftStatus={shiftStatus}
        title={profile.courier.title}
      />
    </header>
  );
}
