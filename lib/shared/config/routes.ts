export const ROUTES = {
  login: '/login',
  home: '/',
  dashboard: '/dashboard',
  delivery: (id: number | string) => `/dashboard/${id}`,
  history: '/history',
  tracking: '/tracking',
  publicTrack: (token: string) => `/track/${token}`,
  couriers: '/couriers',
  courier: (userId: number | string) => `/couriers/${userId}`,
  customers: '/customers',
  customer: (userId: number | string) => `/customers/${userId}`,
  analytics: '/analytics',
  transactions: '/transactions',
  profile: '/profile',
  settings: '/settings',
  shifts: '/shifts',
  shift: (
    id: number | string,
    params?: { startAt?: string; endAt?: string | null },
  ) => {
    const search = new URLSearchParams();
    if (params?.startAt) {
      search.set('startAt', params.startAt);
    }
    if (params?.endAt) {
      search.set('endAt', params.endAt);
    }
    const query = search.toString();
    return query ? `/shifts/${id}?${query}` : `/shifts/${id}`;
  },
  routeIntro: '/route/intro',
  routePickup: '/route/pickup',
  routeDelivery: '/route/delivery',
  routePackage: '/route/package',
  routeReview: '/route/review',
  routeConfirm: '/route/confirm',
  routeSuccess: (id: number | string, options?: { edited?: boolean }) =>
    options?.edited ? `/route/success?id=${id}&edited=1` : `/route/success?id=${id}`,
  routeNew: '/delivery/new',
} as const;
