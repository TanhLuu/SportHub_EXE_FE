export type SubscriptionPlan = "Basic" | "Premium";
export type SubscriptionStatus = "Active" | "Expired" | "PendingApproval" | "Cancelled";

export interface SubscriptionResponse {
  id: string;
  venueId: string;
  plan: SubscriptionPlan;
  status: SubscriptionStatus;
  startDate: string;
  endDate: string;
  autoRenew: boolean;
  approvedBySuperAdminId: string | null;
  approvedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SubscriptionHistoryItem {
  id: string;
  venueId: string;
  plan: SubscriptionPlan;
  status: SubscriptionStatus;
  startDate: string;
  endDate: string;
  autoRenew: boolean;
  approvedBySuperAdminId: string | null;
  approvedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AssignSubscriptionRequest {
  plan: SubscriptionPlan;
  startDate: string;
  endDate: string;
  autoRenew?: boolean;
}

export interface UpdateSubscriptionRequest {
  plan?: SubscriptionPlan;
  autoRenew?: boolean;
  endDate?: string;
}
