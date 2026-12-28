const SKIP_ROUTE_INTRO_KEY = 'route-intro-skip';

export function getSkipRouteIntro(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  return window.localStorage.getItem(SKIP_ROUTE_INTRO_KEY) === '1';
}

export function setSkipRouteIntro(skip: boolean): void {
  if (typeof window === 'undefined') {
    return;
  }
  if (skip) {
    window.localStorage.setItem(SKIP_ROUTE_INTRO_KEY, '1');
    return;
  }
  window.localStorage.removeItem(SKIP_ROUTE_INTRO_KEY);
}
