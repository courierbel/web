import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import {
  fetchCourierByUserId,
  fetchCouriers,
  fetchCustomerByUserId,
  fetchCustomers,
  fetchProfile,
} from './thunks';
import type {
  CourierPresence,
  CourierShiftStatus,
  CourierViehicleType,
  UserListsState,
  UserProfile,
} from './types';

type CourierPresencePatch = {
  shiftStatus: CourierShiftStatus;
  vehicleType: CourierViehicleType;
  lastSeenAt: string | null;
  id?: number;
  courierId?: number;
};

const initialState: UserListsState & { profile: UserProfile | null } = {
  profile: null,
  couriers: null,
  couriersStatus: 'idle',
  couriersError: null,
  customers: null,
  customersStatus: 'idle',
  customersError: null,
  currentCourier: null,
  courierDetailStatus: 'idle',
  courierDetailError: null,
  currentCustomer: null,
  customerDetailStatus: 'idle',
  customerDetailError: null,
};

export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setProfile(state, action: PayloadAction<UserProfile>) {
      state.profile = action.payload;
    },
    clearProfile(state) {
      state.profile = null;
    },
    clearCouriers(state) {
      state.couriers = null;
      state.couriersStatus = 'idle';
      state.couriersError = null;
    },
    clearCustomers(state) {
      state.customers = null;
      state.customersStatus = 'idle';
      state.customersError = null;
    },
    clearCurrentCourier(state) {
      state.currentCourier = null;
      state.courierDetailStatus = 'idle';
      state.courierDetailError = null;
    },
    clearCurrentCustomer(state) {
      state.currentCustomer = null;
      state.customerDetailStatus = 'idle';
      state.customerDetailError = null;
    },
    setCurrentCustomerBalance(state, action: PayloadAction<number>) {
      if (state.currentCustomer) {
        state.currentCustomer.balance = action.payload;
      }
    },
    setCourierPresence(state, action: PayloadAction<CourierPresencePatch>) {
      if (state.profile?.role !== 'COURIER') {
        return;
      }

      const current = state.profile.courier.courierPresence;
      const next: CourierPresence = {
        id: action.payload.id ?? current.id,
        shiftStatus: action.payload.shiftStatus,
        vehicleType: action.payload.vehicleType,
        lastSeenAt: action.payload.lastSeenAt,
        courierId: action.payload.courierId ?? current.courierId,
      };

      state.profile.courier.courierPresence = next;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProfile.fulfilled, (state, action) => {
        state.profile = action.payload;
      })
      .addCase(fetchCouriers.pending, (state) => {
        state.couriersStatus = 'loading';
        state.couriersError = null;
      })
      .addCase(fetchCouriers.fulfilled, (state, action) => {
        state.couriersStatus = 'succeeded';
        state.couriers = action.payload;
        state.couriersError = null;
      })
      .addCase(fetchCouriers.rejected, (state, action) => {
        state.couriersStatus = 'failed';
        state.couriersError = (action.payload as string) ?? 'Не удалось загрузить курьеров';
      })
      .addCase(fetchCustomers.pending, (state) => {
        state.customersStatus = 'loading';
        state.customersError = null;
      })
      .addCase(fetchCustomers.fulfilled, (state, action) => {
        state.customersStatus = 'succeeded';
        state.customers = action.payload;
        state.customersError = null;
      })
      .addCase(fetchCustomers.rejected, (state, action) => {
        state.customersStatus = 'failed';
        state.customersError = (action.payload as string) ?? 'Не удалось загрузить клиентов';
      })
      .addCase(fetchCourierByUserId.pending, (state) => {
        state.courierDetailStatus = 'loading';
        state.courierDetailError = null;
      })
      .addCase(fetchCourierByUserId.fulfilled, (state, action) => {
        state.courierDetailStatus = 'succeeded';
        state.currentCourier = action.payload;
        state.courierDetailError = null;
      })
      .addCase(fetchCourierByUserId.rejected, (state, action) => {
        state.courierDetailStatus = 'failed';
        state.courierDetailError =
          (action.payload as string) ?? 'Не удалось загрузить курьера';
      })
      .addCase(fetchCustomerByUserId.pending, (state) => {
        state.customerDetailStatus = 'loading';
        state.customerDetailError = null;
      })
      .addCase(fetchCustomerByUserId.fulfilled, (state, action) => {
        state.customerDetailStatus = 'succeeded';
        state.currentCustomer = action.payload;
        state.customerDetailError = null;
      })
      .addCase(fetchCustomerByUserId.rejected, (state, action) => {
        state.customerDetailStatus = 'failed';
        state.customerDetailError =
          (action.payload as string) ?? 'Не удалось загрузить клиента';
      });
  },
});

export const {
  setProfile,
  clearProfile,
  clearCouriers,
  clearCustomers,
  clearCurrentCourier,
  clearCurrentCustomer,
  setCurrentCustomerBalance,
  setCourierPresence,
} = userSlice.actions;
export const userReducer = userSlice.reducer;
