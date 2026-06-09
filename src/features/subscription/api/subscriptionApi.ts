import axiosAuth from "../../../shared/api/axiosAuth";
import type {
  SubscriptionResponse,
  SubscriptionHistoryItem,
  AssignSubscriptionRequest,
  UpdateSubscriptionRequest,
} from "../types/subscription.types";

export const subscriptionApi = {
  getCurrent: (venueId: string): Promise<SubscriptionResponse> => {
    return axiosAuth.get<SubscriptionResponse>(`/subscriptions/venues/${venueId}/current`).then((r) => r.data);
  },

  getHistory: (venueId: string): Promise<SubscriptionHistoryItem[]> => {
    return axiosAuth.get<SubscriptionHistoryItem[]>(`/subscriptions/venues/${venueId}/history`).then((r) => r.data);
  },

  assign: (venueId: string, data: AssignSubscriptionRequest): Promise<SubscriptionResponse> => {
    return axiosAuth.post<SubscriptionResponse>(`/subscriptions/venues/${venueId}`, data).then((r) => r.data);
  },

  update: (subscriptionId: string, data: UpdateSubscriptionRequest): Promise<SubscriptionResponse> => {
    return axiosAuth.put<SubscriptionResponse>(`/subscriptions/${subscriptionId}`, data).then((r) => r.data);
  },
};
