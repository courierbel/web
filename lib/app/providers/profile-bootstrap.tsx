'use client';

import { useEffect, type ReactNode } from 'react';

import { useAppDispatch, useAppSelector } from '@/lib/app/store/hooks';
import { selectIsAuthenticated } from '@/lib/entity/auth';
import { fetchProfile } from '@/lib/entity/user';

type ProfileBootstrapProps = {
  children: ReactNode;
};

export function ProfileBootstrap({ children }: ProfileBootstrapProps) {
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchProfile());
    }
  }, [dispatch, isAuthenticated]);

  return children;
}
