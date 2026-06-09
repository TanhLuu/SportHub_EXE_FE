export type RevenuePeriod = "day" | "week" | "month" | "year";

export interface RevenueBreakdownItem {
  label: string;
  tableRevenue: number;
  total: number;
}

export interface PeakHourItem {
  hour: number;
  label: string;         // "19:00"
  sessionCount: number;
  revenue: number;
}

export interface RevenueSummaryResponse {
  period: RevenuePeriod;
  startDate: string;     // ISO date
  endDate: string;
  totalRevenue: number;
  tableRevenue: number;
  breakdown: RevenueBreakdownItem[];
  peakHours: PeakHourItem[];
}
