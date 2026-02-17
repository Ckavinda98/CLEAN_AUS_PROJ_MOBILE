import { api } from './client';
import type { EmergencyRequest } from './types';

export async function getMyRequests(token: string): Promise<EmergencyRequest[]> {
  return api<EmergencyRequest[]>('/api/requests/me', { token });
}

export async function createRequest(
  token: string,
  data: {
    branchId: string;
    description: string;
    serviceType: string;
    parkingOption: string;
  }
): Promise<EmergencyRequest> {
  return api<EmergencyRequest>('/api/requests', {
    method: 'POST',
    token,
    body: JSON.stringify(data),
  });
}
