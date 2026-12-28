import type { Metadata } from 'next';

import { PageContainer, PageToolbar } from '@/lib/shared/ui';

export const metadata: Metadata = {
  title: 'Аналитика | Spryfin',
};

export default function Page() {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <PageToolbar title="Аналитика" />
      <PageContainer>{null}</PageContainer>
    </div>
  );
}
