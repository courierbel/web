'use client';

import { Check, CreditCard, Info, MapPin, Package, Route, Undo2, X } from 'lucide-react';

import { IconButton } from '@/lib/shared/ui/button';

type IntroCardProps = {
  onDismiss: () => void;
};

const STEPS = [
  { title: 'Забор', description: 'Адрес и окно времени' },
  { title: 'Доставка', description: 'Получатель и состав' },
  { title: 'Подтверждение', description: 'Оплата и запуск' },
] as const;

const RULES = [
  { icon: MapPin, text: 'Один забор на маршрут' },
  { icon: Package, text: 'До 3-х доставок за раз' },
  { icon: CreditCard, text: 'Нужен достаточный баланс' },
  { icon: Undo2, text: 'Черновик сохраняется' },
] as const;

export function IntroCard({ onDismiss }: IntroCardProps) {
  return (
    <section className="relative overflow-hidden rounded-card-lg border border-gray-200 bg-background p-5">
      <div className="flex items-start gap-4">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-control bg-primary-tint text-primary">
          <Route className="size-5" />
        </div>
        <div className="min-w-0 flex-1 space-y-4">
          <div className="space-y-1">
            <h2 className="text-lg font-bold tracking-tight text-gray-900">
              Создание маршрута
            </h2>
            <p className="text-sm text-gray-500">
              Настройте один забор и до трёх доставок — заполните секции ниже по порядку.
            </p>
          </div>

          <div className="grid gap-2 sm:grid-cols-3">
            {STEPS.map((step, index) => (
              <div
                key={step.title}
                className="flex items-center gap-3 rounded-control bg-gray-50 px-3 py-2"
              >
                <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-background text-xs font-bold text-primary">
                  {index + 1}
                </div>
                <div className="min-w-0">
                  <div className="truncate text-sm font-bold text-gray-900">
                    {step.title}
                  </div>
                  <div className="truncate text-xs text-gray-500">
                    {step.description}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <ul className="grid gap-x-4 gap-y-1 text-sm text-gray-500 sm:grid-cols-2">
            {RULES.map((rule) => {
              const Icon = rule.icon;
              return (
                <li key={rule.text} className="flex items-center gap-2">
                  <Check className="size-3.5 shrink-0 text-success" />
                  <Icon className="size-3.5 shrink-0 text-gray-400" />
                  <span className="truncate">{rule.text}</span>
                </li>
              );
            })}
          </ul>

          <p className="flex items-center gap-1.5 text-xs text-gray-400">
            <Info className="size-3.5" />
            Данные сохраняются в черновик при переходе между секциями.
          </p>
        </div>

        <IconButton
          aria-label="Скрыть подсказку"
          onClick={onDismiss}
          className="shrink-0"
        >
          <X className="size-4" />
        </IconButton>
      </div>
    </section>
  );
}
