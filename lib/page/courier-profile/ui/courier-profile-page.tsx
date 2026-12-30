'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CalendarClock,
  ChevronRight,
  History,
  LogOut,
  Wallet,
} from 'lucide-react';

import { useAppDispatch, useAppSelector } from '@/lib/app/store/hooks';
import { clearCredentials } from '@/lib/entity/auth';
import { formatRoutePrice } from '@/lib/entity/route';
import {
  clearProfile,
  getCourierCompensationLabel,
  getCourierShiftBadgeTone,
  getCourierShiftLabel,
} from '@/lib/entity/user';
import { CourierShiftControls } from '@/lib/features/courier-shift-control';
import { ThemePreferenceControl } from '@/lib/features/theme-preference';
import { ROUTES } from '@/lib/shared/config/routes';
import { formatPhone } from '@/lib/shared/lib/format-phone';
import { Badge } from '@/lib/shared/ui/badge';
import { Button } from '@/lib/shared/ui/button';
import { Card } from '@/lib/shared/ui/card';
import { PageContainer } from '@/lib/shared/ui/layout';
import { Skeleton } from '@/lib/shared/ui/skeleton';
import { PageState } from '@/lib/shared/ui/state';

const PROFILE_LINKS = [
  { href: ROUTES.history, label: 'История доставок', icon: History },
  { href: ROUTES.shifts, label: 'Мои смены', icon: CalendarClock },
  { href: ROUTES.transactions, label: 'Транзакции', icon: Wallet },
] as const;

export function CourierProfilePage() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const profile = useAppSelector((state) => state.user.profile);

  if (!profile) {
    return (
      <div className="h-full min-h-0 overflow-y-auto">
        <PageContainer className="flex flex-col gap-4 py-4">
          <div aria-busy="true" aria-label="Загрузка" className="flex flex-col gap-4">
            <Skeleton className="h-6 w-24" />
            <Card>
              <Skeleton className="h-5 w-40" />
              <Skeleton className="mt-2 h-4 w-36" />
              <Skeleton className="mt-2 h-4 w-44" />
            </Card>
            <Card>
              <Skeleton className="h-3 w-16" />
              <Skeleton className="mt-2 h-8 w-28" />
              <Skeleton className="mt-3 h-4 w-40" />
            </Card>
            <div className="overflow-hidden rounded-card border border-border bg-background shadow-card">
              <div className="px-4 py-3.5">
                <Skeleton className="h-4 w-40" />
              </div>
              <div className="border-t border-gray-100 px-4 py-3.5">
                <Skeleton className="h-4 w-28" />
              </div>
              <div className="border-t border-gray-100 px-4 py-3.5">
                <Skeleton className="h-4 w-32" />
              </div>
            </div>
            <Skeleton className="h-10 w-40" />
            <Skeleton className="h-10 w-full" />
          </div>
        </PageContainer>
      </div>
    );
  }

  if (profile.role !== 'COURIER') {
    return (
      <PageState>Страница профиля доступна только курьерам.</PageState>
    );
  }

  const { courier } = profile;
  const shiftStatus = courier.courierPresence.shiftStatus;

  const handleLogout = () => {
    dispatch(clearCredentials());
    dispatch(clearProfile());
    router.replace(ROUTES.login);
  };

  return (
    <div className="h-full min-h-0 overflow-y-auto">
      <PageContainer className="flex flex-col gap-4 py-4">
        <h1 className="text-lg font-bold text-gray-900">Профиль</h1>

        <Card>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-bold text-gray-900">
              {courier.title || `Курьер #${courier.id}`}
            </h2>
            <Badge tone={getCourierShiftBadgeTone(shiftStatus)}>
              {getCourierShiftLabel(shiftStatus)}
            </Badge>
          </div>

          <p className="mt-2 text-sm text-gray-500">
            {formatPhone(profile.phone) || profile.phone}
          </p>
          <p className="mt-1 text-sm text-gray-500">
            Тип расчёта · {getCourierCompensationLabel(courier.compensationType)}
          </p>
        </Card>

        <Card>
          <p className="text-xs text-gray-400">Баланс</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">
            {formatRoutePrice(profile.balance)}
          </p>
          <Link
            className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline"
            href={ROUTES.transactions}
          >
            История транзакций
            <ChevronRight className="size-4 shrink-0" />
          </Link>
        </Card>

        <nav
          aria-label="Разделы профиля"
          className="overflow-hidden rounded-card border border-border bg-background shadow-card"
        >
          {PROFILE_LINKS.map(({ href, label, icon: Icon }, index) => (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-4 py-3.5 text-sm font-bold text-gray-900 transition hover:bg-gray-50 ${
                index > 0 ? 'border-t border-gray-100' : ''
              }`}
            >
              <Icon className="size-4 shrink-0 text-primary" />
              <span className="min-w-0 flex-1">{label}</span>
              <ChevronRight className="size-4 shrink-0 text-gray-400" />
            </Link>
          ))}
        </nav>

        <Card>
          <p className="text-xs font-bold tracking-label text-gray-500 uppercase">
            Оформление
          </p>
          <ThemePreferenceControl className="mt-3" />
        </Card>

        <CourierShiftControls mode="end" />

        <Button
          type="button"
          variant="danger"
          size="md"
          className="inline-flex items-center justify-center gap-2"
          onClick={handleLogout}
        >
          <LogOut className="size-4" />
          Выйти из аккаунта
        </Button>
      </PageContainer>
    </div>
  );
}
