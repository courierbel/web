import type { Metadata } from 'next';

import { CustomerDetailPage } from '@/lib/page/customer-detail';

export const metadata: Metadata = {
  title: 'Клиент | Spryfin',
};

export default function Page() {
  return <CustomerDetailPage />;
}
