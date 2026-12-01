import type { Metadata } from 'next';

import { CouriersPage } from '@/lib/page/couriers';

export const metadata: Metadata = {
  title: 'Курьеры | Spryfin',
};

export default function Page() {
  return <CouriersPage />;
}
