import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import {
  applyDeliveryItems,
  applyDraftMutationPayment,
  applyWaypointPatch,
  createEmptyDraft,
  findDeliveryWaypoints,
  waypointFromFields,
} from '../lib/draft-updaters';
import {
  addDraftDelivery,
  addDraftPickup,
  createDraft,
  deleteDraftWaypoint,
  getDraft,
  publishDraft,
  unpublishDraft,
  updateDraftWaypoint,
  updateDraftWaypointItems,
} from './draft-thunks';
import type { DraftRouteState, Route } from './types';

const initialState: DraftRouteState = {
  draft: null,
  activeDeliveryWaypointId: null,
  isEditing: false,
  status: 'idle',
  error: null,
};

const draftRouteSlice = createSlice({
  name: 'draftRoute',
  initialState,
  reducers: {
    setDraft(state, action: PayloadAction<Route>) {
      state.draft = action.payload;
    },
    beginEditingDraft(state, action: PayloadAction<Route>) {
      state.draft = action.payload;
      state.activeDeliveryWaypointId = null;
      state.isEditing = true;
      state.status = 'succeeded';
      state.error = null;
    },
    setActiveDeliveryWaypointId(state, action: PayloadAction<number | null>) {
      state.activeDeliveryWaypointId = action.payload;
    },
    clearDraft() {
      return initialState;
    },
    clearDraftError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createDraft.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(createDraft.fulfilled, (state, { payload }) => {
        state.status = 'succeeded';
        state.draft = createEmptyDraft(payload.id);
        state.activeDeliveryWaypointId = null;
        state.isEditing = false;
        state.error = null;
      })
      .addCase(createDraft.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload as string) ?? 'Не удалось создать черновик';
      })
      .addCase(getDraft.fulfilled, (state, { payload }) => {
        state.draft = payload;
        if (
          state.activeDeliveryWaypointId != null &&
          !payload.waypoints.some(
            (waypoint) =>
              waypoint.waypointType === 'DELIVERY' &&
              waypoint.id === state.activeDeliveryWaypointId,
          )
        ) {
          state.activeDeliveryWaypointId = null;
        }
        state.status = 'succeeded';
        state.error = null;
      })
      .addCase(unpublishDraft.fulfilled, (state, { payload }) => {
        state.draft = payload;
        state.activeDeliveryWaypointId = null;
        state.isEditing = true;
        state.status = 'succeeded';
        state.error = null;
      })
      .addCase(unpublishDraft.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload as string) ?? 'Не удалось открыть заказ на редактирование';
      })
      .addCase(addDraftPickup.fulfilled, (state, action) => {
        if (!state.draft) {
          return;
        }

        const { body } = action.meta.arg;
        applyDraftMutationPayment(state.draft, action.payload);
        state.draft.waypoints.push(
          waypointFromFields(action.payload.id, state.draft.id, body, 'PICKUP'),
        );
        state.status = 'succeeded';
        state.error = null;
      })
      .addCase(addDraftPickup.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload as string) ?? 'Не удалось сохранить точку забора';
      })
      .addCase(addDraftDelivery.fulfilled, (state, action) => {
        if (!state.draft) {
          return;
        }

        const { body } = action.meta.arg;
        const { delivery, ...fields } = body;
        applyDraftMutationPayment(state.draft, action.payload);
        state.draft.waypoints.push(
          waypointFromFields(
            action.payload.id,
            state.draft.id,
            fields,
            'DELIVERY',
            delivery.items,
          ),
        );
        state.activeDeliveryWaypointId = action.payload.id;
        state.status = 'succeeded';
        state.error = null;
      })
      .addCase(addDraftDelivery.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload as string) ?? 'Не удалось сохранить точку доставки';
      })
      .addCase(updateDraftWaypoint.fulfilled, (state, action) => {
        if (!state.draft) {
          return;
        }

        const { waypointId, body } = action.meta.arg;
        applyDraftMutationPayment(state.draft, action.payload);

        const waypoint = state.draft.waypoints.find((item) => item.id === waypointId);
        if (waypoint) {
          applyWaypointPatch(waypoint, body);
        }
        state.status = 'succeeded';
        state.error = null;
      })
      .addCase(updateDraftWaypoint.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload as string) ?? 'Не удалось обновить точку';
      })
      .addCase(updateDraftWaypointItems.fulfilled, (state, action) => {
        if (!state.draft) {
          return;
        }

        const { waypointId, body } = action.meta.arg;
        applyDraftMutationPayment(state.draft, action.payload);

        const waypoint = state.draft.waypoints.find((item) => item.id === waypointId);
        if (waypoint) {
          applyDeliveryItems(waypoint, body.items);
        }
        state.status = 'succeeded';
        state.error = null;
      })
      .addCase(updateDraftWaypointItems.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload as string) ?? 'Не удалось обновить состав посылки';
      })
      .addCase(deleteDraftWaypoint.fulfilled, (state, action) => {
        if (!state.draft) {
          return;
        }

        const { waypointId } = action.meta.arg;
        applyDraftMutationPayment(state.draft, action.payload);
        state.draft.waypoints = state.draft.waypoints.filter(
          (waypoint) => waypoint.id !== waypointId,
        );

        if (state.activeDeliveryWaypointId === waypointId) {
          const remaining = findDeliveryWaypoints(state.draft);
          state.activeDeliveryWaypointId = remaining.at(-1)?.id ?? null;
        }
        state.status = 'succeeded';
        state.error = null;
      })
      .addCase(deleteDraftWaypoint.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload as string) ?? 'Не удалось удалить точку';
      })
      .addCase(publishDraft.fulfilled, () => initialState)
      .addCase(publishDraft.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload as string) ?? 'Не удалось опубликовать маршрут';
      });
  },
});

export const {
  setDraft,
  beginEditingDraft,
  setActiveDeliveryWaypointId,
  clearDraft,
  clearDraftError,
} = draftRouteSlice.actions;
export const draftRouteReducer = draftRouteSlice.reducer;
