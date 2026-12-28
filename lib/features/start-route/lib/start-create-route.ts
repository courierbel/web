import { ROUTES } from '@/lib/shared/config/routes';

import { getSkipRouteIntro } from './intro-preference';

type StartCreateRouteOptions = {
  isDesktop?: boolean;
};

/**
 * Opens the create-delivery wizard.
 *
 * - Desktop (`isDesktop: true`): create the draft immediately and open the
 *   single-page accordion wizard at `/delivery/new`.
 * - Mobile (default): go through the mobile multi-page flow — intro first
 *   (unless skipped), otherwise create the draft and jump to pickup.
 */
export async function startCreateRoute(
  createDraft: () => Promise<unknown>,
  navigate: (path: string) => void,
  options: StartCreateRouteOptions = {},
): Promise<void> {
  if (options.isDesktop) {
    await createDraft();
    navigate(ROUTES.routeNew);
    return;
  }

  const skipIntro = getSkipRouteIntro();
  if (!skipIntro) {
    navigate(ROUTES.routeIntro);
    return;
  }

  await createDraft();
  navigate(ROUTES.routePickup);
}
