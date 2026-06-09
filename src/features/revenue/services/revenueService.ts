import axiosAuth from "../../../shared/api/axiosAuth";
import { getVenueIdFromToken } from "../../../shared/utils/jwt";
import type { RevenuePeriod, RevenueSummaryResponse } from "../types/revenue.types";

export const revenueService = {
  /** GET /api/revenue?period=week&date=2026-03-12 */
  getSummary(
    period: RevenuePeriod,
    date?: string   // "yyyy-MM-dd", nếu không có thì BE dùng ngày hôm nay
  ): Promise<RevenueSummaryResponse> {
    const params: Record<string, string> = { period };
    const venueId = getVenueIdFromToken();
    if (venueId) params.venueId = venueId;
    if (date) params.date = date;
    return axiosAuth
      .get<RevenueSummaryResponse>("/revenue", { params })
      .then((r) => r.data);
  },
};
