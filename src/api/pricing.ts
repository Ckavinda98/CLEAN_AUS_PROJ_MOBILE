import { api } from './client';
import type { PricingResult } from './types';

export async function getPricing(token: string, branchIds?: string): Promise<PricingResult> {
  const q = branchIds ? `?branchIds=${encodeURIComponent(branchIds)}` : '';
  return api<PricingResult>(`/api/pricing/calculate${q}`, { token });
}
