import { api } from './client';
import type { Branch } from './types';

export async function getBranches(token: string): Promise<Branch[]> {
  return api<Branch[]>('/api/clients/me/branches', { token });
}

export async function createBranch(
  token: string,
  data: { address: string; subType?: string }
): Promise<Branch> {
  return api<Branch>('/api/clients/me/branches', {
    method: 'POST',
    token,
    body: JSON.stringify(data),
  });
}

export async function updateBranch(
  token: string,
  id: string,
  data: { address?: string; subType?: string; isActive?: boolean }
): Promise<Branch> {
  return api<Branch>(`/api/clients/me/branches/${id}`, {
    method: 'PUT',
    token,
    body: JSON.stringify(data),
  });
}

export async function deleteBranch(token: string, id: string): Promise<void> {
  return api<void>(`/api/clients/me/branches/${id}`, { method: 'DELETE', token });
}
