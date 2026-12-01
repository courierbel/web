import type { UserProfile } from '@/lib/entity/user';

export type AuthStatus = 'unknown' | 'authenticated' | 'unauthenticated';

export type AuthState = {
  status: AuthStatus;
  accessToken: string | null;
  refreshToken: string | null;
};

export type LoginRequest = {
  phone: string;
  password: string;
};

export type AuthTokens = {
  access: string;
};

export type LoginResponse = {
  user: UserProfile;
  tokens: AuthTokens;
};
