import { createAsyncThunk } from '@reduxjs/toolkit';

import type { RootState } from '@/lib/app/store';
import type { CourierShiftStatus, CourierViehicleType } from '@/lib/entity/user';
import { setCourierPresence } from '@/lib/entity/user';
import { fetchProfile } from '@/lib/entity/user/model/thunks';

import {
  getMyShiftsRequest,
  sendHeartbeatRequest,
  updateMyShiftStatusRequest,
  updateMyVehicleTypeRequest,
} from '../api';
import type {
  CourierPresenceView,
  CourierShiftView,
  HeartbeatResponse,
} from './types';

export const updateMyShiftStatus = createAsyncThunk<
  CourierPresenceView,
  CourierShiftStatus,
  { state: RootState }
>(
  'courierPresence/updateMyShiftStatus',
  async (shiftStatus, { dispatch, rejectWithValue }) => {
    try {
      const presence = await updateMyShiftStatusRequest({ shiftStatus });
      dispatch(setCourierPresence(presence));
      await dispatch(fetchProfile());
      return presence;
    } catch (error) {
      console.error(error);
      return rejectWithValue('Не удалось обновить статус смены');
    }
  },
);

export const updateMyVehicleType = createAsyncThunk<
  CourierPresenceView,
  CourierViehicleType,
  { state: RootState }
>(
  'courierPresence/updateMyVehicleType',
  async (vehicleType, { dispatch, rejectWithValue }) => {
    try {
      const presence = await updateMyVehicleTypeRequest({ vehicleType });
      dispatch(setCourierPresence(presence));
      return presence;
    } catch (error) {
      console.error(error);
      return rejectWithValue('Не удалось обновить тип транспорта');
    }
  },
);

export const fetchMyShifts = createAsyncThunk<
  CourierShiftView[],
  void,
  { state: RootState }
>('courierPresence/fetchMyShifts', async (_, { rejectWithValue }) => {
  try {
    return await getMyShiftsRequest();
  } catch (error) {
    console.error(error);
    return rejectWithValue('Не удалось загрузить смены');
  }
});

export const sendHeartbeat = createAsyncThunk<
  HeartbeatResponse,
  void,
  { state: RootState }
>('courierPresence/sendHeartbeat', async (_, { rejectWithValue }) => {
  try {
    return await sendHeartbeatRequest();
  } catch (error) {
    console.error(error);
    return rejectWithValue('Не удалось отправить heartbeat');
  }
});
