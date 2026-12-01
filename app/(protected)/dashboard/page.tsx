import type { Metadata } from 'next';

import { DashboardPage } from '@/lib/page/dashboard';

export const metadata: Metadata = {
  title: 'Dashboard | Spryfin',
};

export default function Page() {
  return <DashboardPage />;
}
