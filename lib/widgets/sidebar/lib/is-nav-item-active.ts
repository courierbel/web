import { ROUTES } from '@/lib/shared/config/routes';

const COURIER_PROFILE_SECTION_HREFS = [
  ROUTES.profile,
  ROUTES.history,
  ROUTES.shifts,
  ROUTES.transactions,
] as const;

function matchesHref(pathname: string, href: string): boolean {
  if (href === ROUTES.home) {
    return pathname === ROUTES.home;
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export function isNavItemActive(
  pathname: string,
  href: string,
  extraHrefs: readonly string[] = [],
): boolean {
  return [href, ...extraHrefs].some((itemHref) => matchesHref(pathname, itemHref));
}

export function getCourierMobileNavExtraHrefs(href: string): readonly string[] {
  if (href === ROUTES.profile) {
    return COURIER_PROFILE_SECTION_HREFS.filter((itemHref) => itemHref !== href);
  }

  return [];
}
