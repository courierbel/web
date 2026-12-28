import type { Metadata } from 'next';

import { ProfileByRolePage } from '@/lib/page/profile-by-role';

export const metadata: Metadata = {
  title: 'Профиль | Spryfin',
};

export default function Page() {
  return <ProfileByRolePage />;
}
