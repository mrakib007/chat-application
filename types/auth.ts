export type AuthUser = {
  id: string;
  name: string;
  phone: string;
  createdAt?: string;
  [key: string]: unknown;
};

export type LoginRequest = {
  phone: string;
  name: string;
};

export type AuthSession = {
  token: string;
  user: AuthUser | null;
};
