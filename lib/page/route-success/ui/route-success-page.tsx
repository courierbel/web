'use client';

import { useSearchParams } from 'next/navigation';
import { CheckCircle2 } from 'lucide-react';

import { ROUTES } from '@/lib/shared/config/routes';
import { Button } from '@/lib/shared/ui/button';

export function RouteSuccessPage() {
  const searchParams = useSearchParams();
  const routeId = searchParams.get('id') ?? '—';
  const isEdited = searchParams.get('edited') === '1';

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 py-16 text-center">
      <div className="flex size-18 items-center justify-center rounded-full bg-success-tint text-success">
        <CheckCircle2 className="size-10" />
      </div>
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">
          {isEdited ? 'Изменения сохранены' : 'Доставка создана'}
        </h1>
        <p className="text-base text-gray-500">
          {isEdited
            ? 'Маршрут обновлён. Можно вернуться к заказу и проверить детали.'
            : 'Маршрут отправлен. Курьер появится, как только примет заказ.'}
        </p>
        <div className="inline-flex rounded-control bg-gray-100 px-4 py-2 text-base font-bold text-gray-900">
          № {routeId}
        </div>
      </div>
      <div className="flex w-full max-w-sm flex-col gap-2">
        <Button
          size="lg"
          href={routeId !== '—' ? ROUTES.delivery(routeId) : ROUTES.dashboard}
        >
          Открыть заказ
        </Button>
        <Button variant="secondary" href={ROUTES.dashboard}>
          На главную
        </Button>
      </div>
    </div>
  );
}
