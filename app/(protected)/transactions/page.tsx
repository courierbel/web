import type { Metadata } from 'next';

import { TransactionsPage } from '@/lib/page/transactions';

export const metadata: Metadata = {
  title: 'Транзакции | Spryfin',
};

export default function Page() {
  return <TransactionsPage />;
}
