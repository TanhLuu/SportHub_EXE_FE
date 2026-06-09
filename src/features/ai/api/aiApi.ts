import axiosAuth from "../../../shared/api/axiosAuth";
import type {
  AiInsightResponse,
  AiProviderSettingsResponse,
  UpdateAiProviderSettingsRequest,
} from "../types/ai.types";

export const aiApi = {
  getVenueInsights: (venueId: string, fromDate?: string, toDate?: string): Promise<AiInsightResponse> => {
    const params = new URLSearchParams();
    if (fromDate) params.append("fromDate", fromDate);
    if (toDate) params.append("toDate", toDate);
    const qs = params.toString();
    return axiosAuth.get<AiInsightResponse>(`/ai/venues/${venueId}/insights${qs ? `?${qs}` : ""}`).then((r) => r.data);
  },

  getVenueAiHistory: (venueId: string, fromDate?: string, toDate?: string) => {
    const params = new URLSearchParams();
    if (fromDate) params.append("fromDate", fromDate);
    if (toDate) params.append("toDate", toDate);
    const qs = params.toString();
    return axiosAuth.get(`/ai/venues/${venueId}/history${qs ? `?${qs}` : ""}`).then((r) => r.data as AiHistoryEntry[]);
  },

  getAiSettings: (): Promise<AiProviderSettingsResponse> => {
    return axiosAuth.get<AiProviderSettingsResponse>("/admin/ai/settings").then((r) => r.data);
  },

  updateAiSettings: (data: UpdateAiProviderSettingsRequest): Promise<AiProviderSettingsResponse> => {
    return axiosAuth.put<AiProviderSettingsResponse>("/admin/ai/settings", data).then((r) => r.data);
  },
};

export interface AiHistoryEntry {
  id: string;
  venueId: string;
  analyzedByUserId: string;
  summary: string;
  trend: string;
  recommendation: string;
  estimatedNextPeriodRevenue: number;
  analyzedAt: string;
}
