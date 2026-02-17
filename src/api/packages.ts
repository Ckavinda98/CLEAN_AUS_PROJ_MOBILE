import { api } from './client';
import type { Package } from './types';

export async function getPackages(): Promise<Package[]> {
  return api<Package[]>('/api/packages');
}
