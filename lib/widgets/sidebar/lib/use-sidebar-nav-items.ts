'use client';

import { useAppSelector } from '@/lib/app/store/hooks';

import {
  COURIER_MOBILE_NAV_ITEMS,
  NAV_ITEMS_BY_ROLE,
  type NavItem,
} from '../model/nav-items';

export function useSidebarNavItems(): NavItem[] {
  const role = useAppSelector((state) => state.user.profile?.role);

  if (!role) {
    return [];
  }

  return NAV_ITEMS_BY_ROLE[role];
}

export function useMobileBottomNavItems(): NavItem[] {
  const role = useAppSelector((state) => state.user.profile?.role);

  if (!role) {
    return [];
  }

  if (role === 'COURIER') {
    return COURIER_MOBILE_NAV_ITEMS;
  }

  return NAV_ITEMS_BY_ROLE[role];
}
