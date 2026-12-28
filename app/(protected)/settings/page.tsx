import type { Metadata } from 'next';

import { PageContainer, PageToolbar } from '@/lib/shared/ui';

export const metadata: Metadata = {
  title: 'Настройки | Spryfin',
};

export default function Page() {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <PageToolbar title="Настройки" />
      <PageContainer>{null}</PageContainer>
    </div>
  );
}
