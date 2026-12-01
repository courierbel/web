import {
  ChartLine,
  Contact,
  Map,
  Settings,
  Truck,
  Users,
  type LucideIcon,
} from 'lucide-react';

import { ROUTES } from '@/lib/shared/config/routes';

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

export const SIDEBAR_NAV_ITEMS: NavItem[] = [
  { label: 'Доставки', href: ROUTES.dashboard, icon: Truck },
  { label: 'Карта', href: ROUTES.tracking, icon: Map },
  { label: 'Курьеры', href: ROUTES.couriers, icon: Users },
  { label: 'Клиенты', href: ROUTES.customers, icon: Contact },
  { label: 'Аналитика', href: ROUTES.analytics, icon: ChartLine },
  { label: 'Настройки', href: ROUTES.settings, icon: Settings },
];

export const ROLE_LABELS = {
  ADMIN: 'Администратор',
  MODERATOR: 'Диспетчер',
  COURIER: 'Курьер',
  CUSTOMER: 'Клиент',
} as const;
