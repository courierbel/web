import type { Metadata } from 'next';

import { DeliveryHistoryPage } from '@/lib/page/delivery-history';

export const metadata: Metadata = {
  title: 'История доставок | Spryfin',
};

export default function Page() {
  return <DeliveryHistoryPage />;
}
