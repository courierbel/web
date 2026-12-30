import type { AppDispatch } from '@/lib/app/store';
import {
  beginEditingDraft,
  canAdminEditRoute,
  fetchAdminRouteRequest,
  getRouteKanbanColumn,
  unpublishDraft,
  type Route,
} from '@/lib/entity/route';
import { ROUTES } from '@/lib/shared/config/routes';

type StartEditRouteOptions = {
  isDesktop?: boolean;
  allowAssignedCourier?: boolean;
};

/**
 * Open the wizard for an existing route.
 *
 * - Waiting routes are unpublished first, then edited as a draft.
 * - Admin may also edit assigned routes (`accepted` / `in_transit`) without
 *   unpublishing, so the courier keeps seeing the live order.
 * - Desktop: opens `/delivery/new`.
 * - Mobile: opens `/route/confirm`.
 */
export async function startEditRoute(
  route: Route,
  dispatch: AppDispatch,
  navigate: (path: string) => void,
  options: StartEditRouteOptions = {},
): Promise<void> {
  const status = getRouteKanbanColumn(route);

  if (options.allowAssignedCourier) {
    if (!canAdminEditRoute(route)) {
      throw new Error('Нельзя редактировать завершённую доставку');
    }
  } else if (status !== 'waiting' || route.courierId != null) {
    throw new Error('Нельзя редактировать маршрут: уже назначен курьер');
  }

  if (options.allowAssignedCourier && route.courierId != null) {
    const published = await fetchAdminRouteRequest(route.id);
    dispatch(beginEditingDraft(published));
    navigate(options.isDesktop ? ROUTES.routeNew : ROUTES.routeConfirm);
    return;
  }

  const result = await dispatch(unpublishDraft(route.id));
  if (unpublishDraft.rejected.match(result)) {
    throw new Error(
      (result.payload as string) ?? 'Не удалось открыть заказ на редактирование',
    );
  }
  navigate(options.isDesktop ? ROUTES.routeNew : ROUTES.routeConfirm);
}
