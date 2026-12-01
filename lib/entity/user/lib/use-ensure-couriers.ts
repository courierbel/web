'use client';

import { useEffect } from 'react';

import { useAppDispatch, useAppSelector } from '@/lib/app/store/hooks';

import { selectCouriersStatus } from '../model/selectors';
import { fetchCouriers } from '../model/thunks';
import type { ListUsersParams } from '../model/types';

const DEFAULT_PARAMS: ListUsersParams = { page: 1, limit: 100 };

/** Loads couriers once; skips if already loading/succeeded. */
export function useEnsureCouriers(params: ListUsersParams = DEFAULT_PARAMS) {
  const dispatch = useAppDispatch();
  const couriersStatus = useAppSelector(selectCouriersStatus);

  useEffect(() => {
    if (couriersStatus === 'idle' || couriersStatus === 'failed') {
      dispatch(fetchCouriers(params));
    }
  }, [couriersStatus, dispatch, params.limit, params.page]);
}
