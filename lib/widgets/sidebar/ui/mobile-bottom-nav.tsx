'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { Ellipsis, LogOut } from 'lucide-react';

import { useAppDispatch, useAppSelector } from '@/lib/app/store/hooks';
import { clearCredentials } from '@/lib/entity/auth';
import { clearProfile } from '@/lib/entity/user';
import { ROUTES } from '@/lib/shared/config/routes';
import { Modal } from '@/lib/shared/ui';

import {
  getCourierMobileNavExtraHrefs,
  isNavItemActive,
} from '../lib/is-nav-item-active';
import { useMobileBottomNavItems } from '../lib/use-sidebar-nav-items';

const PRIMARY_LIMIT = 5;

export function MobileBottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const role = useAppSelector((state) => state.user.profile?.role);
  const navItems = useMobileBottomNavItems();
  const [moreOpen, setMoreOpen] = useState(false);

  if (navItems.length === 0) {
    return null;
  }

  const needsMore = navItems.length > PRIMARY_LIMIT;
  const primaryItems = needsMore ? navItems.slice(0, 4) : navItems;
  const overflowItems = needsMore ? navItems.slice(4) : [];
  const moreActive =
    needsMore && overflowItems.some((item) => isNavItemActive(pathname, item.href));

  const handleLogout = () => {
    setMoreOpen(false);
    dispatch(clearCredentials());
    dispatch(clearProfile());
    router.replace(ROUTES.login);
  };

  return (
    <>
      <nav
        aria-label="Основная навигация"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[1000] bg-linear-to-b from-page/0 to-page px-6 pt-12 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden"
      >
        <div className="pointer-events-auto flex items-center rounded-full bg-background px-2 py-1.5 shadow-raised">
          {primaryItems.map(({ label, href, icon: Icon }) => {
            const extraHrefs =
              role === 'COURIER' ? getCourierMobileNavExtraHrefs(href) : [];
            const isActive = isNavItemActive(pathname, href, extraHrefs);

            return (
              <Link
                key={href}
                aria-current={isActive ? 'page' : undefined}
                aria-label={label}
                className={`flex h-12 min-w-0 flex-1 items-center justify-center rounded-full transition-colors ${
                  isActive ? 'text-primary' : 'text-gray-500'
                }`}
                href={href}
              >
                <Icon className="size-6 shrink-0" strokeWidth={isActive ? 2.25 : 2} />
              </Link>
            );
          })}

          {needsMore ? (
            <button
              aria-expanded={moreOpen}
              aria-haspopup="dialog"
              aria-label="Ещё"
              className={`flex h-12 min-w-0 flex-1 items-center justify-center rounded-full transition-colors ${
                moreActive || moreOpen ? 'text-primary' : 'text-gray-500'
              }`}
              onClick={() => setMoreOpen(true)}
              type="button"
            >
              <Ellipsis className="size-6 shrink-0" strokeWidth={moreActive || moreOpen ? 2.25 : 2} />
            </button>
          ) : null}
        </div>
      </nav>

      <Modal open={moreOpen} onClose={() => setMoreOpen(false)} title="Меню" mobile="sheet">
        <div className="flex flex-col gap-1">
          {overflowItems.map(({ label, href, icon: Icon }) => {
            const isActive = isNavItemActive(pathname, href);

            return (
              <Link
                key={href}
                aria-current={isActive ? 'page' : undefined}
                className={`flex items-center gap-3 rounded-control px-3 py-3 text-sm font-normal transition-colors ${
                  isActive
                    ? 'bg-primary-tint text-primary'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
                href={href}
                onClick={() => setMoreOpen(false)}
              >
                <Icon className="size-5 shrink-0" strokeWidth={isActive ? 2.25 : 2} />
                {label}
              </Link>
            );
          })}

          <button
            className="mt-2 flex items-center gap-3 rounded-control px-3 py-3 text-sm font-normal text-gray-700 transition-colors hover:bg-gray-50"
            onClick={handleLogout}
            type="button"
          >
            <LogOut className="size-5 shrink-0" strokeWidth={2} />
            Выйти
          </button>
        </div>
      </Modal>
    </>
  );
}
