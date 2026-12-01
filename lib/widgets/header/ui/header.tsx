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
    <header className="sticky top-0 z-10 border-b border-gray-200 bg-white">
      <FleetStatsPanel />
    </header>
  );
}
