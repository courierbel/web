'use client';

import { useCallback, useEffect, useState } from 'react';

export type DeliveriesViewMode = 'kanban' | 'table';

const STORAGE_KEY = 'spryfin:deliveries-view-mode';

function isDeliveriesViewMode(value: string | null): value is DeliveriesViewMode {
  return value === 'kanban' || value === 'table';
}

export function useDeliveriesViewMode() {
  const [viewMode, setViewModeState] = useState<DeliveriesViewMode>('kanban');

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (isDeliveriesViewMode(stored)) {
      setViewModeState(stored);
    }
  }, []);

  const setViewMode = useCallback((mode: DeliveriesViewMode) => {
    setViewModeState(mode);
    localStorage.setItem(STORAGE_KEY, mode);
  }, []);

  return { setViewMode, viewMode };
}
