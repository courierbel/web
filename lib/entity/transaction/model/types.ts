export type TransactionType =
  | 'PAYMENT'
  | 'FREEZE'
  | 'DEPOSIT'
  | 'WITHDRAWAL'
  | 'PENALTY'
  | 'REWARD';

export type TransactionUser = {
  id: number;
  phone: string;
  role: 'COURIER' | 'CUSTOMER' | 'ADMIN' | 'MODERATOR' | 'GUEST';
  customer: { title: string | null } | null;
  courier: { title: string | null } | null;
};

export type Transaction = {
  id: number;
  type: TransactionType;
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  description: string;
  createdAt: string;
  userId: number;
  user?: TransactionUser;
};

export type ListTransactionsParams = {
  page?: number;
  limit?: number;
  type?: TransactionType;
  searchStr?: string;
  createdFrom?: string | Date;
  createdTo?: string | Date;
  userId?: number;
};

export type PaginatedTransactions = {
  items: Transaction[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type TransactionListStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

export type FetchTransactionsMode = 'replace' | 'append';

export type FetchTransactionsArg = {
  mode: FetchTransactionsMode;
  query?: ListTransactionsParams;
  scope: 'mine' | 'all';
};

export type TransactionsState = {
  items: Transaction[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  listStatus: TransactionListStatus;
  loadMoreStatus: TransactionListStatus;
  error: string | null;
  loadMoreError: string | null;
};
