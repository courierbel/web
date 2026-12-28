import {
  CalendarClock,
  ChartLine,
  Contact,
  History,
  Home,
  Map,
  Settings,
  Truck,
  User,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react';

import type { UserRole } from '@/lib/entity/user';
import { ROUTES } from '@/lib/shared/config/routes';

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

const homeItem: NavItem = { label: 'Главная', href: ROUTES.home, icon: Home };
const deliveriesItem: NavItem = { label: 'Доставки', href: ROUTES.dashboard, icon: Truck };
const myShiftItem: NavItem = { label: 'Доставки', href: ROUTES.dashboard, icon: Truck };
const historyItem: NavItem = {
  label: 'История доставок',
  href: ROUTES.history,
  icon: History,
};
const shiftsItem: NavItem = { label: 'Смены', href: ROUTES.shifts, icon: CalendarClock };
const trackingItem: NavItem = { label: 'Карта', href: ROUTES.tracking, icon: Map };
const couriersItem: NavItem = { label: 'Курьеры', href: ROUTES.couriers, icon: Users };
const customersItem: NavItem = { label: 'Клиенты', href: ROUTES.customers, icon: Contact };
const analyticsItem: NavItem = { label: 'Аналитика', href: ROUTES.analytics, icon: ChartLine };
const transactionsItem: NavItem = {
  label: 'Транзакции',
  href: ROUTES.transactions,
  icon: Wallet,
};
const settingsItem: NavItem = { label: 'Настройки', href: ROUTES.settings, icon: Settings };
const profileItem: NavItem = { label: 'Профиль', href: ROUTES.profile, icon: User };

export const ADMIN_NAV_ITEMS: NavItem[] = [
  deliveriesItem,
  historyItem,
  trackingItem,
  couriersItem,
  customersItem,
  analyticsItem,
  transactionsItem,
  settingsItem,
];

export const MODERATOR_NAV_ITEMS: NavItem[] = [
  deliveriesItem,
  historyItem,
  trackingItem,
  couriersItem,
  customersItem,
  analyticsItem,
  transactionsItem,
  settingsItem,
];

export const COURIER_NAV_ITEMS: NavItem[] = [
  homeItem,
  myShiftItem,
  trackingItem,
  historyItem,
  shiftsItem,
  transactionsItem,
  profileItem,
];

export const COURIER_MOBILE_NAV_ITEMS: NavItem[] = [
  homeItem,
  myShiftItem,
  trackingItem,
  profileItem,
];

export const CUSTOMER_NAV_ITEMS: NavItem[] = [
  homeItem,
  deliveriesItem,
  historyItem,
  transactionsItem,
  profileItem,
];

export const NAV_ITEMS_BY_ROLE: Record<UserRole, NavItem[]> = {
  ADMIN: ADMIN_NAV_ITEMS,
  MODERATOR: MODERATOR_NAV_ITEMS,
  COURIER: COURIER_NAV_ITEMS,
  CUSTOMER: CUSTOMER_NAV_ITEMS,
};

export const ROLE_LABELS = {
  ADMIN: 'Администратор',
  MODERATOR: 'Диспетчер',
  COURIER: 'Курьер',
  CUSTOMER: 'Клиент',
} as const;
