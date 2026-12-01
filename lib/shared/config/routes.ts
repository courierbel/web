export const ROUTES = {
  login: '/login',
  dashboard: '/dashboard',
  delivery: (id: number | string) => `/dashboard/${id}`,
  tracking: '/tracking',
  publicTrack: (token: string) => `/track/${token}`,
  couriers: '/couriers',
  courier: (userId: number | string) => `/couriers/${userId}`,
  customers: '/customers',
  customer: (userId: number | string) => `/customers/${userId}`,
  analytics: '/analytics',
  settings: '/settings',
} as const;
