export interface AiInsightResponse {
  venueId: string;
  summary: string;
  trend: string;
  recommendation: string;
  estimatedNextPeriodRevenue: number;
}

export interface AiProviderSettingsResponse {
  providerName: string;
  model: string;
  baseUrl: string;
  isEnabled: boolean;
  isConfigured: boolean;
  maskedApiKey: string | null;
  updatedByUserId: string | null;
  updatedAt: string | null;
}

export interface UpdateAiProviderSettingsRequest {
  apiKey: string;
  model?: string;
  baseUrl?: string;
  isEnabled?: boolean;
}
