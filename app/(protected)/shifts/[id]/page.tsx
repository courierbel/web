import type { Metadata } from 'next';
import { Suspense } from 'react';

import { CourierShiftDetailsPage } from '@/lib/page/courier-shifts';
import { PageState } from '@/lib/shared/ui/state';

export const metadata: Metadata = {
  title: 'Смена | Spryfin',
};

export default function Page() {
  return (
    <Suspense fallback={<PageState>Загрузка...</PageState>}>
      <CourierShiftDetailsPage />
    </Suspense>
  );
}
