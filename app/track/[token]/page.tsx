import type { Metadata } from 'next';

import { PublicDeliveryTrackPage } from '@/lib/page/public-delivery-track';

type PageProps = {
  params: Promise<{ token: string }>;
};

export const metadata: Metadata = {
  title: 'Отслеживание доставки | Spryfin',
  description: 'Публичный трек доставки для получателя',
};

export default async function Page({ params }: PageProps) {
  const { token } = await params;

  return <PublicDeliveryTrackPage token={token} />;
}
