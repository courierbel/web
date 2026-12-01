'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LogOut, Truck } from 'lucide-react';

import { useAppDispatch, useAppSelector } from '@/lib/app/store/hooks';
import { clearCredentials } from '@/lib/entity/auth';
import { clearProfile } from '@/lib/entity/user';
import type { UserProfile } from '@/lib/entity/user';
import { ROUTES } from '@/lib/shared/config/routes';

import { ROLE_LABELS, SIDEBAR_NAV_ITEMS } from '../model/nav-items';

function getProfileName(profile: UserProfile | null) {
  if (!profile) {
    return 'Пользователь';
  }

  if (profile.role === 'COURIER') {
    return profile.courier.title || profile.phone;
  }

  if (profile.role === 'CUSTOMER') {
    return profile.customer.title || profile.phone;
  }

  return profile.phone;
}

function getProfileInitials(profile: UserProfile | null) {
  const name = getProfileName(profile);
  const parts = name.split(/\s+/).filter(Boolean);

  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }

  return name.slice(0, 2).toUpperCase();
}

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const profile = useAppSelector((state) => state.user.profile);

  const handleLogout = () => {
    dispatch(clearCredentials());
    dispatch(clearProfile());
    router.replace(ROUTES.login);
  };

  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col border-r border-gray-200 bg-white px-4 py-6">
      <div className="mb-8 flex items-center gap-3 px-2">
        <div className="flex size-10 items-center justify-center rounded-xl bg-blue-600">
          <Truck className="size-5 text-white" strokeWidth={2.25} />
        </div>
        <span className="text-xl font-bold tracking-tight text-gray-900">Курьеръ</span>
      </div>

      <nav className="flex flex-1 flex-col gap-1">
        {SIDEBAR_NAV_ITEMS.map(({ label, href, icon: Icon }) => {
          const isActive = pathname === href || pathname.startsWith(`${href}/`);

          return (
            <Link
              key={href}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
              }`}
              href={href}
            >
              <Icon className="size-5 shrink-0" strokeWidth={isActive ? 2.25 : 2} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex items-center gap-3 border-t border-gray-100 pt-4">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gray-200 text-sm font-semibold text-gray-600">
          {getProfileInitials(profile)}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-gray-900">{getProfileName(profile)}</p>
          <p className="truncate text-xs text-gray-500">
            {profile ? ROLE_LABELS[profile.role] : '—'}
          </p>
        </div>

        <button
          aria-label="Выйти"
          className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
          onClick={handleLogout}
          type="button"
        >
          <LogOut className="size-4" />
        </button>
      </div>
    </aside>
  );
}
