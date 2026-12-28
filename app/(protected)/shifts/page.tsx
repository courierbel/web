import type { Metadata } from 'next';

import { CourierShiftsPage } from '@/lib/page/courier-shifts';

export const metadata: Metadata = {
  title: 'Смены | Spryfin',
};

export default function Page() {
  return <CourierShiftsPage />;
}
