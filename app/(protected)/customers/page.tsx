import type { Metadata } from 'next';

import { CustomersPage } from '@/lib/page/customers';

export const metadata: Metadata = {
  title: 'Клиенты | Spryfin',
};

export default function Page() {
  return <CustomersPage />;
}
