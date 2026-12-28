'use client';

import { CourierHeartbeat } from '@/lib/features/courier-heartbeat';
import { CourierMobileHeader } from '@/lib/widgets/courier-home';
import { Header } from '@/lib/widgets/header';
import { MobileBottomNav, Sidebar } from '@/lib/widgets/sidebar';

type ProtectedLayoutProps = {
  children: React.ReactNode;
};

export function ProtectedLayout({ children }: ProtectedLayoutProps) {
  return (
    <div className="flex h-dvh overflow-hidden bg-page">
      <CourierHeartbeat />
      <div className="hidden h-full md:flex">
        <Sidebar />
      </div>

      <div className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <Header />
        <CourierMobileHeader />
        <main className="relative min-h-0 flex-1 overflow-hidden max-md:[&_.overflow-y-auto]:pb-mobile-nav-clearance">
          {children}
        </main>
        <MobileBottomNav />
      </div>
    </div>
  );
}
