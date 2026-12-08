import { apiClient } from './api';
import { Role } from '../types';

export interface BackendUser {
  id: string;
  phone: string;
  fullName: string;
  nationalId?: string;
  address?: string;
  deliveryHub?: string;
  kraPin?: string;
  kycApproved: boolean;
  role: 'CUSTOMER' | 'EXPORTER' | 'SHIPPING_PARTNER' | 'CLEARING_AGENT' | 'ADMIN' | 'USER';
  createdAt?: string;
}

export interface UpdateProfilePayload {
  fullName?: string;
  phone?: string;
  nationalId?: string;
  address?: string;
  deliveryHub?: string;
}

export interface LoginResponse {
  accessToken: string;
  user: BackendUser;
}

export const TOKEN_STORAGE_KEY = 'autobid_token';
export const USER_STORAGE_KEY = 'autobid_user';

/**
 * Maps backend uppercase role string to frontend Role type
 */
export function mapBackendRoleToFrontend(role: string): Role {
  switch (role) {
    case 'EXPORTER':
      return 'exporter';
    case 'SHIPPING_PARTNER':
      return 'shipping_agent';
    case 'CLEARING_AGENT':
      return 'clearing_agent';
    case 'ADMIN':
      return 'autobid_team';
    case 'CUSTOMER':
    case 'USER':
    default:
      return 'customer';
  }
}

/**
 * Maps frontend Role to backend role for querying or role-switch emulation
 */
export function mapFrontendRoleToBackend(role: Role): string {
  switch (role) {
    case 'exporter':
      return 'EXPORTER';
    case 'shipping_agent':
      return 'SHIPPING_PARTNER';
    case 'clearing_agent':
      return 'CLEARING_AGENT';
    case 'autobid_team':
      return 'ADMIN';
    case 'auction_room':
    case 'customer':
    default:
      return 'CUSTOMER';
  }
}

/**
 * Authenticates with the AutoBid NestJS backend
 */
export async function login(phone: string, password: string): Promise<LoginResponse> {
  const response = await apiClient.post<LoginResponse>('/auth/login', {
    phone,
    password,
  });

  const { accessToken, user } = response.data;

  if (accessToken) {
    localStorage.setItem(TOKEN_STORAGE_KEY, accessToken);
  }
  if (user) {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  }

  return response.data;
}

/**
 * Clears authentication session
 */
export function logout(): void {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(USER_STORAGE_KEY);
}

/**
 * Retrieves the currently persisted user
 */
export function getStoredUser(): BackendUser | null {
  const raw = localStorage.getItem(USER_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/**
 * Retrieves the current JWT token
 */
export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

/**
 * Fetches latest user profile from GET /users/me and updates local cache
 */
export async function fetchProfile(): Promise<BackendUser> {
  const response = await apiClient.get<BackendUser>('/users/me');
  if (response.data) {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(response.data));
  }
  return response.data;
}

/**
 * Updates user KYC & contact profile via PATCH /users/profile
 */
export async function updateProfile(payload: UpdateProfilePayload): Promise<BackendUser> {
  const response = await apiClient.patch<BackendUser>('/users/profile', payload);
  if (response.data) {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(response.data));
  }
  return response.data;
}
