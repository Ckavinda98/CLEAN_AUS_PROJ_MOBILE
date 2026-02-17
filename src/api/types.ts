export interface LoginResponse {
  token: string;
  email: string;
  role: string;
  userId: string;
}

export interface UserMe {
  id: string;
  email: string;
  role: string;
  clientId?: string;
  businessName?: string;
  contactName?: string;
}

export interface Branch {
  id: string;
  address: string;
  subType?: string;
  isActive: boolean;
  createdAt: string;
}

export interface Package {
  id: string;
  name: string;
  description?: string;
  priceMonthly: number;
  perksJson?: string;
  sortOrder: number;
}

export interface EmergencyRequest {
  id: string;
  branchId: string;
  branchAddress?: string;
  description: string;
  serviceType: string;
  parkingOption: string;
  status: string;
  eta?: string | null;
  completedAt?: string | null;
  createdAt: string;
}

export interface PricingResult {
  branchCount: number;
  estimatedMonthly: number;
  currency: string;
}
