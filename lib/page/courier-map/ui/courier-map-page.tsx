'use client';

import { useCallback, useEffect, useState } from 'react';

import { useAppDispatch, useAppSelector } from '@/lib/app/store/hooks';
import {
  fetchCourierAvailableRoutes,
  fetchCourierInProgressRoutes,
  selectCourierAvailableRoutes,
  selectCourierInProgressRoutes,
} from '@/lib/entity/route';
import { PageState } from '@/lib/shared/ui/state';
import {
  CourierOrdersMap,
  type CourierMapLayer,
} from '@/lib/widgets/courier-orders-map';

const REFRESH_INTERVAL_MS = 15_000;

export function CourierMapPage() {
  const dispatch = useAppDispatch();
  const profile = useAppSelector((state) => state.user.profile);
  const availableRoutes = useAppSelector(selectCourierAvailableRoutes);
  const inProgressRoutes = useAppSelector(selectCourierInProgressRoutes);
  const [layer, setLayer] = useState<CourierMapLayer>('all');

  const isCourier = profile?.role === 'COURIER';

  const refreshRoutes = useCallback(() => {
    void dispatch(fetchCourierAvailableRoutes());
    void dispatch(fetchCourierInProgressRoutes());
  }, [dispatch]);

  useEffect(() => {
    if (!isCourier) {
      return;
    }

    refreshRoutes();

    const onFocus = () => {
      refreshRoutes();
    };

    window.addEventListener('focus', onFocus);
    const intervalId = window.setInterval(refreshRoutes, REFRESH_INTERVAL_MS);

    return () => {
      window.removeEventListener('focus', onFocus);
      window.clearInterval(intervalId);
    };
  }, [isCourier, refreshRoutes]);

  if (!profile) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-gray-500">
        Загрузка...
      </div>
    );
  }

  if (!isCourier) {
    return <PageState>Страница доступна только курьерам.</PageState>;
  }

  return (
    <div className="h-full min-h-0 w-full overflow-hidden">
      <CourierOrdersMap
        availableRoutes={availableRoutes}
        inProgressRoutes={inProgressRoutes}
        layer={layer}
        onLayerChange={setLayer}
      />
    </div>
  );
}
