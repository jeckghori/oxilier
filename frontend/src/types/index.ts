export type Role = 'ADMIN' | 'USER' | 'STORE_OWNER';

export interface User {
  id: string;
  name: string;
  email: string;
  address: string;
  role: Role;
  rating?: number | null;
}

export interface Store {
  id: string;
  name: string;
  email?: string;
  address: string;
  rating?: number | null;
  overallRating?: number | null;
  userRating?: number | null;
  owner?: { id: string; name: string; email: string };
}

export interface Rater {
  id: string;
  name: string;
  email: string;
  address: string;
  rating: number;
  storeName?: string;
  submittedAt: string;
}

export interface DashboardStats {
  totalUsers: number;
  totalStores: number;
  totalRatings: number;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface ApiError {
  error: string;
}
