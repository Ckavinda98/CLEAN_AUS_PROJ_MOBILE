import { api } from './client';
import type { LoginResponse, UserMe } from './types';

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
}): Promise<LoginResponse> {
  return api<LoginResponse>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function me(token: string): Promise<UserMe> {
  return api<UserMe>('/api/auth/me', { token });
}
