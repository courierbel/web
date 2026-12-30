'use client';

import { ThemePreferenceControl } from '@/lib/features/theme-preference';
import { SectionCard } from '@/lib/shared/ui/card';
import { PageContainer, PageToolbar } from '@/lib/shared/ui/layout';

export function SettingsPage() {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <PageToolbar title="Настройки" />
      <PageContainer>
        <SectionCard title="Оформление">
          <p className="mb-3 text-sm text-gray-500">
            Выберите светлую, тёмную или системную тему интерфейса.
          </p>
          <ThemePreferenceControl />
        </SectionCard>
      </PageContainer>
    </div>
  );
}
