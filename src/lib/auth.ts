import { apiClient } from './api';
import { Role } from '../types';

export type KycVerificationStatus = 'UNSUBMITTED' | 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED';

export interface BackendUser {
  id: string;
  phone: string;
  fullName: string;
  nationalId?: string;
  address?: string;
  deliveryHub?: string;
  kraPin?: string;
  kycApproved: boolean;
  kycStatus?: KycVerificationStatus;
  kycRejectionReason?: string;
  role: 'CUSTOMER' | 'EXPORTER' | 'SHIPPING_PARTNER' | 'CLEARING_AGENT' | 'ADMIN' | 'USER';
  createdAt?: string;
}

export interface KycFilePayload {
  fileName: string;
  mimeType: string;
  fileBase64: string;
}

export interface KycDocumentMeta {
  id: string;
  ownerId: string;
  documentType: 'KYC_ID_FRONT' | 'KYC_ID_BACK' | 'KYC_SELFIE' | string;
  fileName?: string;
  mimeType?: string;
  fileSizeBytes?: number;
  sha256?: string;
  status: 'PENDING' | 'VERIFIED' | 'REJECTED';
  rejectionReason?: string;
  createdAt: string;
}

export interface SubmitKycPayload {
  fullName: string;
  nationalId: string;
  phone: string;
  address: string;
  deliveryHub?: string;
  consentAccepted: boolean;
  idFront: KycFilePayload;
  idBack: KycFilePayload;
  selfie: KycFilePayload;
}

export interface KycQueueItem {
  user: BackendUser;
  documents: KycDocumentMeta[];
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

/**
 * Compresses large phone camera images client-side (<= 1400px JPEG) or encodes PDFs safely as base64.
 */
export async function prepareKycFile(file: File): Promise<KycFilePayload> {
  const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'application/pdf'];
  if (!allowed.includes(file.type)) {
    throw new Error('Please upload a JPEG, PNG, WEBP image or PDF document.');
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('Selected file is too large (max 10 MB before compression).');
  }

  if (file.type === 'application/pdf') {
    const base64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Failed to read PDF file.'));
      reader.readAsDataURL(file);
    });
    return {
      fileName: file.name,
      mimeType: 'application/pdf',
      fileBase64: base64.split(',')[1] || base64,
    };
  }

  // Compress camera images cleanly so phone photos upload reliably
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 1400;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas compression unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.src = String(reader.result || '');
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

  return {
    fileName: file.name.replace(/\.[^.]+$/, '.jpg'),
    mimeType: 'image/jpeg',
    fileBase64: dataUrl.split(',')[1] || dataUrl,
  };
}

export async function submitKycPacket(
  payload: SubmitKycPayload,
): Promise<{ user: BackendUser; documents: KycDocumentMeta[] }> {
  const response = await apiClient.post<{ user: BackendUser; documents: KycDocumentMeta[] }>(
    '/users/kyc/submit',
    payload,
  );
  if (response.data?.user) {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(response.data.user));
  }
  return response.data;
}

export async function fetchMyKycDocuments(): Promise<KycDocumentMeta[]> {
  const response = await apiClient.get<KycDocumentMeta[]>('/users/kyc/documents');
  return response.data;
}

export async function fetchKycQueue(): Promise<KycQueueItem[]> {
  const response = await apiClient.get<KycQueueItem[]>('/users/kyc/queue');
  return response.data;
}

export async function reviewUserKyc(
  userId: string,
  kycApproved: boolean,
  rejectionReason?: string,
): Promise<BackendUser> {
  const response = await apiClient.patch<BackendUser>(`/users/${userId}/kyc`, {
    kycApproved,
    rejectionReason,
  });
  return response.data;
}

export async function fetchKycDocumentObjectUrl(docId: string): Promise<string> {
  const response = await apiClient.get(`/users/kyc/documents/${docId}/file`, {
    responseType: 'blob',
  });
  return URL.createObjectURL(response.data);
}
