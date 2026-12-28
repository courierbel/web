'use client';

import { ArrowLeft } from 'lucide-react';
import { usePathname } from 'next/navigation';

import { IconButton } from '@/lib/shared/ui/button';

import { resolveWizardStep, WIZARD_TOTAL_STEPS } from './wizard-steps';

export function WizardHeader() {
  const pathname = usePathname();
  const step = resolveWizardStep(pathname);

  // Success screen (and unknown paths) have no wizard chrome.
  if (!step) {
    return null;
  }

  const progress = Math.round((step.number / WIZARD_TOTAL_STEPS) * 100);

  return (
    <header className="space-y-3">
      <div className="flex items-center gap-3">
        <IconButton href={step.backHref} aria-label="Назад" size="md">
          <ArrowLeft className="size-4" />
        </IconButton>
        <div className="min-w-0 flex-1 text-xs font-bold tracking-label text-gray-500 uppercase">
          {step.number > 0
            ? `Шаг ${step.number} из ${WIZARD_TOTAL_STEPS}`
            : 'Подготовка'}
        </div>
      </div>
      <div
        role="progressbar"
        aria-label="Прогресс создания маршрута"
        aria-valuemin={0}
        aria-valuemax={WIZARD_TOTAL_STEPS}
        aria-valuenow={step.number}
        className="h-1 overflow-hidden rounded-full bg-gray-200"
      >
        <div
          className="h-full rounded-full bg-primary transition-[width]"
          style={{ width: `${progress}%` }}
        />
      </div>
    </header>
  );
}
