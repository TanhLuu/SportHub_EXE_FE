export type VenueSubscriptionPlan = "Basic" | "Premium";

export interface VenueResponse {
  id: string;
  name: string;
  address: string;
  phone: string;
  ownerName: string;
  status: string;
  isActive: boolean;
  primaryManagerId: string | null;
  primaryManagerName?: string;
  createdAt: string;
  updatedAt: string;
  subscription?: {
    plan: VenueSubscriptionPlan;
    status: string;
    endDate: string;
  } | null;
}

export interface RegisterVenueRequest {
  name: string;
  address: string;
  phone: string;
  ownerName: string;
  managerEmail: string;
  managerFullName: string;
}

export interface UpdateVenueRequest {
  name?: string;
  address?: string;
  phone?: string;
  ownerName?: string;
}
