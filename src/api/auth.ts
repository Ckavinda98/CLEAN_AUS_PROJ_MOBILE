import { api } from './client';
import type { LoginResponse, UserMe } from './types';

/** Australian branch address for registration (matches UX field order). */
export interface BranchAddressInput {
  addressLine1: string;
  addressLine2?: string;
  suburb: string;
  state: string;
  postcode: string;
}

export async function login(email: string, password: string): Promise<LoginResponse> {
  return api<LoginResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function register(data: {
  email: string;
  password: string;
  businessName: string;
  contactName: string;
  phone?: string;
  branches?: BranchAddressInput[];
}): Promise<LoginResponse> {
  return api<LoginResponse>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function me(token: string): Promise<UserMe> {
  return api<UserMe>('/api/auth/me', { token });
}
