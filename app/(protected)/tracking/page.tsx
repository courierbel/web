import type { Metadata } from 'next';

import { TrackingPage } from '@/lib/page/tracking';

export const metadata: Metadata = {
  title: 'Карта',
};

export default function Page() {
  return <TrackingPage />;
}
