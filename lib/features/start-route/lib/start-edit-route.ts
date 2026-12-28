import type { AppDispatch } from '@/lib/app/store';
import { unpublishDraft, type Route } from '@/lib/entity/route';
import { ROUTES } from '@/lib/shared/config/routes';

type StartEditRouteOptions = {
  isDesktop?: boolean;
};

/**
 * Unpublish a waiting route and open the wizard.
 *
 * - Desktop: opens `/delivery/new` (single-page accordion) with the summary
 *   section pre-expanded.
 * - Mobile: opens `/route/confirm` (multi-page wizard).
 *
 * Editing is blocked if a courier is already assigned.
 */
export async function startEditRoute(
  route: Pick<Route, 'id' | 'courierId'>,
  dispatch: AppDispatch,
  navigate: (path: string) => void,
  options: StartEditRouteOptions = {},
): Promise<void> {
  if (route.courierId != null) {
    throw new Error('Нельзя редактировать маршрут: уже назначен курьер');
  }

  const result = await dispatch(unpublishDraft(route.id));
  if (unpublishDraft.rejected.match(result)) {
    throw new Error(
      (result.payload as string) ?? 'Не удалось открыть заказ на редактирование',
    );
  }
  navigate(options.isDesktop ? ROUTES.routeNew : ROUTES.routeConfirm);
}
