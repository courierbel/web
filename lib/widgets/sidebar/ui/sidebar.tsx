'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LogOut, Truck } from 'lucide-react';

import { useAppDispatch, useAppSelector } from '@/lib/app/store/hooks';
import { clearCredentials } from '@/lib/entity/auth';
import { clearProfile } from '@/lib/entity/user';
import type { UserProfile } from '@/lib/entity/user';
import { ROUTES } from '@/lib/shared/config/routes';
import { IconButton } from '@/lib/shared/ui';

import { isNavItemActive } from '../lib/is-nav-item-active';
import { useSidebarNavItems } from '../lib/use-sidebar-nav-items';
import { ROLE_LABELS } from '../model/nav-items';

type SidebarProps = {
  className?: string;
  onNavigate?: () => void;
};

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

export function Sidebar({ className, onNavigate }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const profile = useAppSelector((state) => state.user.profile);
  const navItems = useSidebarNavItems();

  const handleLogout = () => {
    dispatch(clearCredentials());
    dispatch(clearProfile());
    onNavigate?.();
    router.replace(ROUTES.login);
  };

  return (
    <aside
      className={`flex h-full w-64 shrink-0 flex-col border-r border-gray-200 bg-background px-4 py-6 ${className ?? ''}`}
    >
      <div className="mb-8 flex items-center gap-3 px-2">
        <div className="flex size-10 items-center justify-center rounded-xl bg-primary">
          <Truck className="size-5 text-white" strokeWidth={2.25} />
        </div>
        <span className="text-xl font-bold tracking-tight text-heading">Курьеръ</span>
      </div>

      <nav className="flex flex-1 flex-col gap-1">
        {navItems.map(({ label, href, icon: Icon }) => {
          const isActive = isNavItemActive(pathname, href);

          return (
            <Link
              key={href}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-normal transition-colors ${
                isActive
                  ? 'bg-primary-tint text-primary'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-heading'
              }`}
              href={href}
              onClick={onNavigate}
            >
              <Icon className="size-5 shrink-0" strokeWidth={isActive ? 2.25 : 2} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex items-center gap-3 border-t border-gray-100 pt-4">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gray-200 text-sm font-bold text-gray-600">
          {getProfileInitials(profile)}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-gray-900">{getProfileName(profile)}</p>
          <p className="truncate text-xs text-gray-500">
            {profile ? ROLE_LABELS[profile.role] : '—'}
          </p>
        </div>

        <IconButton
          aria-label="Выйти"
          className="border-0 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          onClick={handleLogout}
        >
          <LogOut className="size-4" />
        </IconButton>
      </div>
    </aside>
  );
}
