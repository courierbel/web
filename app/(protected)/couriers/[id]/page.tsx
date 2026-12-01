import type { Metadata } from 'next';

import { CourierDetailPage } from '@/lib/page/courier-detail';

export const metadata: Metadata = {
  title: 'Курьер | Spryfin',
};

export default function Page() {
  return <CourierDetailPage />;
}
