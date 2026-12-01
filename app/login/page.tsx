import type { Metadata } from 'next';

import { LoginPage } from '@/lib/page/login';

export const metadata: Metadata = {
  title: 'Вход | Spryfin',
};

export default function Page() {
  return <LoginPage />;
}
