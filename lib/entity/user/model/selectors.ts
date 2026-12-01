import type { RootState } from '@/lib/app/store';

export const selectCouriers = (state: RootState) => state.user.couriers;
export const selectCouriersStatus = (state: RootState) => state.user.couriersStatus;
export const selectCouriersError = (state: RootState) => state.user.couriersError;

export const selectCustomers = (state: RootState) => state.user.customers;
export const selectCustomersStatus = (state: RootState) => state.user.customersStatus;
export const selectCustomersError = (state: RootState) => state.user.customersError;

export const selectCurrentCourier = (state: RootState) => state.user.currentCourier;
export const selectCourierDetailStatus = (state: RootState) => state.user.courierDetailStatus;
export const selectCourierDetailError = (state: RootState) => state.user.courierDetailError;

export const selectCurrentCustomer = (state: RootState) => state.user.currentCustomer;
export const selectCustomerDetailStatus = (state: RootState) =>
  state.user.customerDetailStatus;
export const selectCustomerDetailError = (state: RootState) => state.user.customerDetailError;
