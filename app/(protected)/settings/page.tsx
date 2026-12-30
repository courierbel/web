import type { Metadata } from 'next';

import { SettingsPage } from '@/lib/page/settings';

export const metadata: Metadata = {
  title: 'Настройки | Spryfin',
};

export default function Page() {
  return <SettingsPage />;
}
