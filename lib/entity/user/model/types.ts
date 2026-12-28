export type UserRole = 'COURIER' | 'CUSTOMER' | 'ADMIN' | 'MODERATOR';

export type UserProfileBase = {
  id: number;
  phone: string;
  role: UserRole;
  balance: number;
};

export type UserProfile =
  | (UserProfileBase & {
      role: 'COURIER';
      courier: CourierProfile;
    })
  | (UserProfileBase & {
      role: 'CUSTOMER';
      customer: CustomerProfile;
    })
  | (UserProfileBase & {
      role: 'ADMIN';
    })
  | (UserProfileBase & {
      role: 'MODERATOR';
    });

export type CourierShiftStatus = 'OFFLINE' | 'ONLINE' | 'BREAK';
export type CourierViehicleType = 'CAR' | 'BIKE' | 'FOOT';
export type CourierCompensationType = 'PERCENT' | 'SALARY';

export type CourierPresence = {
  id: number;
  shiftStatus: CourierShiftStatus;
  vehicleType: CourierViehicleType;
  lastSeenAt: string | null;
  /** Присутствует в admin/list ответах; в `/users/me` обычно отсутствует. */
  courierId?: number;
};

type CourierShift = {
  id: number;
  startAt: string; // ISO-8601
  endAt: string | null; // null — смена ещё открыта
};

export type CourierProfile = {
  id: number;
  title: string;
  compensationType?: CourierCompensationType;
  courierPresence: CourierPresence;
  lastShift: CourierShift | null;
  inProgressRouteIds: number[];
};

/** Saved sender address from `GET /customer/me/sender-data`. */
export type CustomerSenderData = {
  id: number;
  displayName: string | null;
  isDefault: boolean;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  phone: string | null;
  entrance: string | null;
  floor: string | null;
  flat: string | null;
  customerId: number;
};

export type CustomerSenderDataInput = {
  displayName?: string | null;
  isDefault?: boolean;
  address?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  phone?: string | null;
  entrance?: string | null;
  floor?: string | null;
  flat?: string | null;
};

export type CustomerLegalData = {
  id: number;
  organizationName: string | null;
  unp: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  postcode: string | null;
  responsiblePerson: string | null;
  basedOn: string | null;
  currentAccount: string | null;
  bankName: string | null;
  bankBin: string | null;
  bankAddress: string | null;
  bankPostcode: string | null;
  customerId: number;
};

export type CustomerLegalDataInput = {
  organizationName?: string;
  unp?: string;
  address?: string;
  phone?: string;
  email?: string;
  postcode?: string;
  responsiblePerson?: string;
  basedOn?: string;
  currentAccount?: string;
  bankName?: string;
  bankBin?: string;
  bankAddress?: string;
  bankPostcode?: string;
};

export type CustomerProfile = {
  id: number;
  title: string;
  legalData?: CustomerLegalData | null;
};

export type PublicUser = {
  id: number;
  phone: string;
  role: UserRole;
  balance: number;
  createdAt?: string;
  updatedAt?: string;
  courier?: CourierProfile;
  customer?: CustomerProfile;
};

export type PaginatedUsers = {
  items: PublicUser[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type ListUsersParams = {
  page?: number;
  limit?: number;
};

export type UserListStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

export type UserListsState = {
  couriers: PaginatedUsers | null;
  couriersStatus: UserListStatus;
  couriersError: string | null;
  customers: PaginatedUsers | null;
  customersStatus: UserListStatus;
  customersError: string | null;
  currentCourier: PublicUser | null;
  courierDetailStatus: UserListStatus;
  courierDetailError: string | null;
  currentCustomer: PublicUser | null;
  customerDetailStatus: UserListStatus;
  customerDetailError: string | null;
};
