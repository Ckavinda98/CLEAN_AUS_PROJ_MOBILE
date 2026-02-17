import { api } from './client';
import type { EmergencyRequest } from './types';

export async function getAdminRequests(
  token: string,
  status?: string
): Promise<EmergencyRequest[]> {
  const q = status ? `?status=${encodeURIComponent(status)}` : '';
  return api<EmergencyRequest[]>(`/api/admin/requests${q}`, { token });
}

export async function getAdminRequest(token: string, id: string): Promise<EmergencyRequest> {
  return api<EmergencyRequest>(`/api/admin/requests/${id}`, { token });
}

export async function updateEta(
  token: string,
  id: string,
  eta: string | null
): Promise<void> {
  return api<void>(`/api/admin/requests/${id}/eta`, {
    method: 'PATCH',
    token,
    body: JSON.stringify({ eta }),
  });
}

export async function completeRequest(token: string, id: string): Promise<void> {
  return api<void>(`/api/admin/requests/${id}/complete`, {
    method: 'PATCH',
    token,
  });
}
