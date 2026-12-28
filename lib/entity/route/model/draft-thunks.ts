import { createAsyncThunk } from '@reduxjs/toolkit';

import type { RootState } from '@/lib/app/store';

import {
  addDraftDeliveryRequest,
  addDraftPickupRequest,
  createDraftRequest,
  deleteDraftWaypointRequest,
  getDraftRequest,
  publishDraftRequest,
  unpublishDraftRequest,
  updateDraftWaypointItemsRequest,
  updateDraftWaypointRequest,
} from '../api';
import type {
  CreateDraftDeliveryBody,
  CreateDraftPickupBody,
  DraftIdResponse,
  DraftMutationResponse,
  Route,
  UpdateDraftWaypointBody,
  UpdateDraftWaypointItemsBody,
} from './types';

export const createDraft = createAsyncThunk<DraftIdResponse, void, { state: RootState }>(
  'draftRoute/createDraft',
  async (_, { rejectWithValue }) => {
    try {
      return await createDraftRequest();
    } catch (error) {
      console.error(error);
      return rejectWithValue('Не удалось создать черновик');
    }
  },
);

export const getDraft = createAsyncThunk<Route, number, { state: RootState }>(
  'draftRoute/getDraft',
  async (routeId, { rejectWithValue }) => {
    try {
      return await getDraftRequest(routeId);
    } catch (error) {
      console.error(error);
      return rejectWithValue('Не удалось загрузить черновик');
    }
  },
);

export const addDraftPickup = createAsyncThunk<
  DraftMutationResponse,
  { routeId: number; body: CreateDraftPickupBody },
  { state: RootState }
>('draftRoute/addDraftPickup', async ({ routeId, body }, { rejectWithValue }) => {
  try {
    return await addDraftPickupRequest(routeId, body);
  } catch (error) {
    console.error(error);
    return rejectWithValue('Не удалось сохранить точку забора');
  }
});

export const addDraftDelivery = createAsyncThunk<
  DraftMutationResponse,
  { routeId: number; body: CreateDraftDeliveryBody },
  { state: RootState }
>('draftRoute/addDraftDelivery', async ({ routeId, body }, { rejectWithValue }) => {
  try {
    return await addDraftDeliveryRequest(routeId, body);
  } catch (error) {
    console.error(error);
    return rejectWithValue('Не удалось сохранить точку доставки');
  }
});

export const updateDraftWaypoint = createAsyncThunk<
  DraftMutationResponse,
  { routeId: number; waypointId: number; body: UpdateDraftWaypointBody },
  { state: RootState }
>('draftRoute/updateDraftWaypoint', async ({ routeId, waypointId, body }, { rejectWithValue }) => {
  try {
    return await updateDraftWaypointRequest(routeId, waypointId, body);
  } catch (error) {
    console.error(error);
    return rejectWithValue('Не удалось обновить точку');
  }
});

export const updateDraftWaypointItems = createAsyncThunk<
  DraftMutationResponse,
  { routeId: number; waypointId: number; body: UpdateDraftWaypointItemsBody },
  { state: RootState }
>(
  'draftRoute/updateDraftWaypointItems',
  async ({ routeId, waypointId, body }, { rejectWithValue }) => {
    try {
      return await updateDraftWaypointItemsRequest(routeId, waypointId, body);
    } catch (error) {
      console.error(error);
      return rejectWithValue('Не удалось обновить состав посылки');
    }
  },
);

export const deleteDraftWaypoint = createAsyncThunk<
  DraftMutationResponse,
  { routeId: number; waypointId: number },
  { state: RootState }
>('draftRoute/deleteDraftWaypoint', async ({ routeId, waypointId }, { rejectWithValue }) => {
  try {
    return await deleteDraftWaypointRequest(routeId, waypointId);
  } catch (error) {
    console.error(error);
    return rejectWithValue('Не удалось удалить точку');
  }
});

export const publishDraft = createAsyncThunk<Route, number, { state: RootState }>(
  'draftRoute/publishDraft',
  async (routeId, { rejectWithValue }) => {
    try {
      return await publishDraftRequest(routeId);
    } catch (error) {
      console.error(error);
      return rejectWithValue('Не удалось опубликовать маршрут');
    }
  },
);

export const unpublishDraft = createAsyncThunk<Route, number, { state: RootState }>(
  'draftRoute/unpublishDraft',
  async (routeId, { rejectWithValue }) => {
    try {
      return await unpublishDraftRequest(routeId);
    } catch (error) {
      console.error(error);
      return rejectWithValue('Не удалось открыть заказ на редактирование');
    }
  },
);
