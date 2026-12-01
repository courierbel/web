import type { Metadata } from 'next';

import { TrackingPage } from '@/lib/page/tracking';

export const metadata: Metadata = {
  title: 'Карта курьеров | Spryfin',
};

export default function Page() {
  return <TrackingPage />;
}
