'use client';

import { useAppSelector } from '@/lib/app/store/hooks';
import { FleetStatsPanel } from '@/lib/widgets/fleet-stats-panel';

export function Header() {
  const profile = useAppSelector((state) => state.user.profile);
  const isAdmin = profile?.role === 'ADMIN';

  if (!isAdmin) {
    return null;
  }

  return (
    <header className="sticky top-0 z-header border-b border-gray-200 bg-background px-4 pt-[max(0px,env(safe-area-inset-top))] md:px-6">
      <FleetStatsPanel />
    </header>
  );
}
