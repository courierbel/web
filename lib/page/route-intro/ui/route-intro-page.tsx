'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Check,
  CreditCard,
  MapPin,
  Package,
  Route,
  Undo2,
} from 'lucide-react';

import { useAppDispatch, useAppSelector } from '@/lib/app/store/hooks';
import { createDraft, formatRoutePrice } from '@/lib/entity/route';
import { setSkipRouteIntro } from '@/lib/features/start-route';
import { ROUTES } from '@/lib/shared/config/routes';
import { Button } from '@/lib/shared/ui/button';
import { SectionTitle } from '@/lib/shared/ui/card';
import { StickyFooter } from '@/lib/shared/ui/layout';
import { WizardTitle } from '@/lib/widgets/route-wizard-ui';

const STEPS = [
  { number: '01', title: 'Детали забора', description: 'Адрес, телефон и окно времени' },
  { number: '02', title: 'Детали доставки', description: 'Получатель и точка на карте' },
  { number: '03', title: 'Состав посылки', description: 'Перечислите содержимое и стоимость' },
  { number: '04', title: 'Организация', description: 'Проверьте заказ и добавьте новые точки' },
  { number: '05', title: 'Подтверждение', description: 'Проверьте стоимость и запустите процесс' },
] as const;

const RULES = [
  {
    icon: MapPin,
    title: 'Один забор на маршрут',
    description: 'Все доставки начинаются из одной точки забора.',
  },
  {
    icon: Package,
    title: 'До 3 доставок',
    description: 'Каждая доставка независима и имеет своего получателя.',
  },
  {
    icon: CreditCard,
    title: 'Требуется баланс',
    description: 'Средств должно хватить на полную стоимость маршрута.',
  },
  {
    icon: Undo2,
    title: 'Данные сохраняются',
    description: 'Можете вернуться назад — черновик не потеряется.',
  },
] as const;

const CHECKLIST = [
  'Адрес забора компании',
  'Данные всех получателей',
  'Оценка содержимого посылок',
];

export function RouteIntroPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const profile = useAppSelector((state) => state.user.profile);
  const balance = profile?.balance ?? 0;
  const isAdmin = profile?.role === 'ADMIN';
  const [dontShowAgain, setDontShowAgain] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isAdmin) {
      router.replace(ROUTES.dashboard);
    }
  }, [isAdmin, router]);

  const onStart = async () => {
    setErrorMessage(null);
    setIsLoading(true);
    try {
      if (dontShowAgain) {
        setSkipRouteIntro(true);
      }
      const result = await dispatch(createDraft());
      if (createDraft.rejected.match(result)) {
        throw new Error(
          (result.payload as string) ?? 'Не удалось создать черновик. Попробуйте ещё раз.',
        );
      }
      router.replace(ROUTES.routePickup);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Не удалось создать черновик. Попробуйте ещё раз.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-1 flex-col gap-6">
      <WizardTitle
        badge="Новый маршрут"
        badgeIcon={Route}
        description="Настройте один забор и отправьте до трёх отдельных посылок в рамках одного маршрута."
      >
        Создание маршрута
      </WizardTitle>

      <section className="space-y-2">
        <SectionTitle>Как это работает</SectionTitle>
        <div className="space-y-2">
          {STEPS.map((step) => (
            <div
              key={step.number}
              className="flex items-center gap-3 rounded-control border border-gray-200 bg-background p-3"
            >
              <div className="flex size-11 shrink-0 items-center justify-center rounded-control bg-gray-100 text-sm font-bold text-gray-500">
                {step.number}
              </div>
              <div>
                <div className="text-base font-bold text-gray-900">{step.title}</div>
                <div className="text-sm text-gray-500">{step.description}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-2">
        <SectionTitle>Правила</SectionTitle>
        <div className="space-y-3 rounded-card border border-gray-200 bg-background p-4">
          {RULES.map((rule) => {
            const Icon = rule.icon;
            return (
              <div key={rule.title} className="flex gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-control bg-primary-tint text-primary">
                  <Icon className="size-4" />
                </div>
                <div>
                  <div className="text-base font-bold text-gray-900">{rule.title}</div>
                  <div className="text-sm text-gray-500">{rule.description}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="space-y-4 rounded-card bg-midnight p-4 text-white">
        <div className="text-xs font-bold tracking-label text-white/60 uppercase">
          Перед стартом
        </div>
        <div>
          <div className="text-sm text-white/70">Доступный баланс</div>
          <div className="text-3xl font-bold">{formatRoutePrice(balance)}</div>
        </div>
        <div className="space-y-2">
          <div className="text-xs font-bold tracking-label text-white/60 uppercase">
            Подготовьте
          </div>
          {CHECKLIST.map((item) => (
            <div key={item} className="flex items-center gap-2">
              <div className="flex size-5.5 items-center justify-center rounded-full bg-success text-xs text-white">
                <Check className="size-3" />
              </div>
              <span className="text-sm">{item}</span>
            </div>
          ))}
        </div>
      </section>

      <StickyFooter>
        <label className="flex items-center justify-between gap-3">
          <span className="text-base text-gray-900">Больше не показывать</span>
          <input
            type="checkbox"
            className="size-5 accent-primary"
            checked={dontShowAgain}
            onChange={(event) => setDontShowAgain(event.target.checked)}
          />
        </label>

        {errorMessage ? (
          <p className="text-center text-sm text-error" role="alert">
            {errorMessage}
          </p>
        ) : null}

        <Button size="lg" disabled={isLoading} onClick={() => void onStart()}>
          {isLoading ? (
            'Создаём…'
          ) : (
            <>
              Начать новый маршрут
              <ArrowRight className="size-4" />
            </>
          )}
        </Button>
      </StickyFooter>
    </div>
  );
}
