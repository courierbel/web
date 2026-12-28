import type { RootState } from '@/lib/app/store';

import {
  findDeliveryWaypointById,
  findDeliveryWaypoints,
  findPickupWaypoint,
  getDeliveryItems,
} from '../lib/draft-updaters';

export const selectDraftRoute = (state: RootState) => state.draftRoute.draft;

export const selectDraftRouteId = (state: RootState) => state.draftRoute.draft?.id ?? null;

export const selectPickupWaypoint = (state: RootState) =>
  findPickupWaypoint(state.draftRoute.draft);

export const selectPickupWaypointId = (state: RootState) =>
  findPickupWaypoint(state.draftRoute.draft)?.id ?? null;

export const selectDeliveryWaypoints = (state: RootState) =>
  findDeliveryWaypoints(state.draftRoute.draft);

export const selectActiveDeliveryWaypointId = (state: RootState) =>
  state.draftRoute.activeDeliveryWaypointId;

export const selectActiveDeliveryWaypoint = (state: RootState) =>
  findDeliveryWaypointById(state.draftRoute.draft, state.draftRoute.activeDeliveryWaypointId);

export const selectActiveDeliveryItems = (state: RootState) =>
  getDeliveryItems(
    findDeliveryWaypointById(state.draftRoute.draft, state.draftRoute.activeDeliveryWaypointId),
  );

/** 1-based index of the active DELIVERY among all deliveries, or 0 if none. */
export const selectActiveDeliveryNumber = (state: RootState) => {
  const deliveries = findDeliveryWaypoints(state.draftRoute.draft);
  const activeId = state.draftRoute.activeDeliveryWaypointId;
  if (activeId == null) {
    return 0;
  }

  const index = deliveries.findIndex((waypoint) => waypoint.id === activeId);
  return index >= 0 ? index + 1 : 0;
};

export const selectIsEditingDraft = (state: RootState) => state.draftRoute.isEditing;

export const selectDraftRouteError = (state: RootState) => state.draftRoute.error;

export const selectDraftRouteStatus = (state: RootState) => state.draftRoute.status;
