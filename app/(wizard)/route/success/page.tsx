import { Suspense } from 'react';

import { RouteSuccessPage } from '@/lib/page/route-success';

export default function Page() {
  return (
    <Suspense fallback={<div className="py-16 text-center text-sm text-gray-500">Загрузка…</div>}>
      <RouteSuccessPage />
    </Suspense>
  );
}
