import { useState, useEffect, useCallback } from "react";
import {
  TrendingUp, BarChart2, TableIcon, RefreshCw, Calendar,
} from "lucide-react";
import { DashboardLayout } from "../../../shared/components";
import { revenueService } from "../services/revenueService";
import type { RevenuePeriod, RevenueSummaryResponse } from "../types/revenue.types";

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatCurrencyFull(n: number): string {
  return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(n);
}

function formatCurrencyCompact(n: number): string {
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)}B`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`;
  return `${Math.round(n)}`;
}

function maxOf(arr: number[]): number {
  return arr.length === 0 ? 1 : Math.max(...arr, 1);
}

// ─── Sub-components ───────────────────────────────────────────────────────────
function SummaryCard({
  icon, label, value, color, bg, sub,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: string;
  bg: string;
  sub?: string;
}) {
  return (
    <div style={{
      background: "#fff", borderRadius: 12, padding: "18px 20px",
      border: "1px solid #e2e8f0", flex: 1, minWidth: 160,
    }}>
      <div className="flex items-center gap-3 mb-3">
        <div style={{ width: 36, height: 36, borderRadius: 10, background: bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {icon}
        </div>
        <span style={{ fontSize: "0.8125rem", color: "#64748b", fontWeight: 500 }}>{label}</span>
      </div>
      <p style={{ fontSize: "1.375rem", fontWeight: 800, color, lineHeight: 1.2 }}>{value}</p>
      {sub && <p style={{ fontSize: "0.75rem", color: "#94a3b8", marginTop: 4 }}>{sub}</p>}
    </div>
  );
}

// Bar chart (billiard table revenue only)
function RevenueBarChart({ data }: { data: RevenueSummaryResponse["breakdown"] }) {
  const items = data;
  const maxVal = maxOf(items.map((d) => d.total));
  const chartHeight = 220;
  const barWidth = items.length > 20 ? 18 : 28;
  const gap = items.length > 20 ? 6 : 10;
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((p) => ({
    value: p * maxVal,
    top: chartHeight - p * chartHeight,
  }));

  if (items.length === 0) {
    return <EmptyChart message="Không có doanh thu trong kỳ này" />;
  }

  return (
    <div style={{ overflowX: "auto", paddingBottom: 4 }}>
      <div style={{
        position: "relative",
        minWidth: items.length * (barWidth + gap) + 90,
        paddingLeft: 48,
      }}>
        <div style={{ position: "relative", height: chartHeight }}>
          {yTicks.map((tick) => (
            <div key={tick.top} style={{ position: "absolute", insetInline: 0, top: tick.top }}>
              <div style={{ position: "absolute", left: -44, top: -8, fontSize: "0.65rem", color: "#94a3b8", width: 40, textAlign: "right" }}>
                {formatCurrencyCompact(tick.value)}
              </div>
              <div style={{ height: 1, background: "#e2e8f0", opacity: tick.value === 0 ? 1 : 0.75 }} />
            </div>
          ))}

          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "flex-end", gap }}>
            {items.map((item, i) => {
              const h = maxVal > 0 ? (item.total / maxVal) * chartHeight : 0;
              const isHigh = item.total >= maxVal * 0.8;
              const isMid = item.total >= maxVal * 0.45;
              const color = isHigh
                ? "linear-gradient(180deg, #6366f1 0%, #4f46e5 100%)"
                : isMid
                  ? "linear-gradient(180deg, #60a5fa 0%, #3b82f6 100%)"
                  : "linear-gradient(180deg, #a5b4fc 0%, #818cf8 100%)";

              return (
                <div
                  key={i}
                  style={{ width: barWidth, flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "center" }}
                  title={`${item.label}\nDoanh thu: ${formatCurrencyFull(item.total)}`}
                >
                  <div style={{ height: chartHeight, width: "100%", display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
                    <div
                      style={{
                        width: "100%",
                        height: Math.max(h, item.total > 0 ? 4 : 0),
                        borderRadius: 6,
                        background: color,
                        boxShadow: "0 2px 8px rgba(99,102,241,0.25)",
                        transition: "height 0.35s ease",
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ display: "flex", gap, marginTop: 8 }}>
          {items.map((item, i) => (
            <div key={i} style={{ width: barWidth, flexShrink: 0, textAlign: "center" }}>
              <span style={{ fontSize: items.length > 14 ? "0.58rem" : "0.64rem", color: "#94a3b8", whiteSpace: "nowrap" }}>
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Peak hours horizontal bar chart
function PeakHoursChart({ data }: { data: RevenueSummaryResponse["peakHours"] }) {
  if (data.length === 0) return <EmptyChart message="Không có dữ liệu khung giờ trong kỳ này" />;

  const maxCount = maxOf(data.map((d) => d.sessionCount));
  const sorted = [...data]
    .sort((a, b) => b.sessionCount - a.sessionCount || a.hour - b.hour)
    .slice(0, 10);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {sorted.map((item) => {
        const pct = (item.sessionCount / maxCount) * 100;
        const isHigh = pct >= 80;
        const isMid = pct >= 50;
        const color = isHigh ? "#ef4444" : isMid ? "#f59e0b" : "#22c55e";
        return (
          <div key={item.hour} style={{ display: "grid", gridTemplateColumns: "56px 1fr auto auto", gap: 10, alignItems: "center" }}>
            <span style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: 700, textAlign: "right" }}>{item.label}</span>
            <div style={{ position: "relative", height: 22, background: "#f1f5f9", borderRadius: 999, overflow: "hidden", border: "1px solid #e2e8f0" }}>
              <div
                style={{
                  height: "100%",
                  width: `${pct}%`,
                  background: `linear-gradient(90deg, ${color}, ${color}cc)`,
                  borderRadius: 999,
                  transition: "width 0.4s ease",
                  minWidth: 6,
                }}
              />
            </div>
            <span style={{ fontSize: "0.72rem", color: "#475569", fontWeight: 700, width: 34, textAlign: "right" }}>
              {item.sessionCount}
            </span>
            <span style={{ fontSize: "0.7rem", color: "#94a3b8", width: 64, textAlign: "right" }}>
              {formatCurrencyCompact(item.revenue)}
            </span>
          </div>
        );
      })}

      <div style={{ display: "flex", gap: 14, alignItems: "center", marginTop: 6, flexWrap: "wrap" }}>
        <span style={{ fontSize: "0.7rem", color: "#94a3b8" }}>
          Mức bận:
        </span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.7rem", color: "#64748b" }}>
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#ef4444" }} /> Rất đông
        </span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.7rem", color: "#64748b" }}>
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#f59e0b" }} /> Đông
        </span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.7rem", color: "#64748b" }}>
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#22c55e" }} /> Bình thường
        </span>
      </div>
    </div>
  );
}

function EmptyChart({ message }: { message: string }) {
  return (
    <div style={{ textAlign: "center", padding: "30px 0", color: "#cbd5e1", fontSize: "0.8125rem" }}>
      {message}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
const PERIODS: { value: RevenuePeriod; label: string }[] = [
  { value: "day",   label: "Hôm nay" },
  { value: "week",  label: "Tuần này" },
  { value: "month", label: "Tháng này" },
  { value: "year",  label: "Năm nay" },
];

export default function RevenueManagementPage() {
  const [period, setPeriod]       = useState<RevenuePeriod>("week");
  const [data, setData]           = useState<RevenueSummaryResponse | null>(null);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState<string | null>(null);

  const load = useCallback(async (p: RevenuePeriod) => {
    setLoading(true);
    setError(null);
    try {
      const result = await revenueService.getSummary(p);
      setData(result);
    } catch {
      setError("Không thể tải dữ liệu doanh thu. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(period); }, [period, load]);

  // ── Render ─────────────────────────────────────────────────────────────────
  const card = (
    title: string,
    content: React.ReactNode,
    extra?: React.ReactNode
  ) => (
    <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #e2e8f0", overflow: "hidden" }}>
      <div style={{
        padding: "14px 20px", borderBottom: "1px solid #f1f5f9",
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <h3 style={{ fontSize: "0.9rem", fontWeight: 700, color: "#1e293b" }}>{title}</h3>
        {extra}
      </div>
      <div style={{ padding: "16px 20px" }}>{content}</div>
    </div>
  );

  return (
    <DashboardLayout>
      <div className="p-6" style={{ maxWidth: 1200 }}>

        {/* ── Header ── */}
        <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
          <div>
            <h1 style={{ fontSize: "1.375rem", fontWeight: 700, color: "#1e293b" }}>
              Quản lý Doanh thu
            </h1>
            <p style={{ fontSize: "0.8125rem", color: "#94a3b8", marginTop: 2 }}>
              {data ? (
                <>Từ {new Date(data.startDate).toLocaleDateString("vi-VN")} đến {new Date(data.endDate).toLocaleDateString("vi-VN")}</>
              ) : "Thống kê doanh thu bàn bida"}
            </p>
          </div>
          <button
            onClick={() => load(period)}
            style={{
              display: "flex", alignItems: "center", gap: 4, padding: "6px 12px",
              borderRadius: 8, border: "1px solid #e2e8f0", background: "#f8fafc",
              cursor: "pointer", fontSize: "0.8125rem", color: "#64748b",
            }}
          >
            <RefreshCw size={13} /> Làm mới
          </button>
        </div>

        {/* ── Period tabs ── */}
        <div className="flex gap-2 mb-5" style={{ flexWrap: "wrap" }}>
          {PERIODS.map((p) => (
            <button
              key={p.value}
              onClick={() => setPeriod(p.value)}
              style={{
                padding: "7px 18px", borderRadius: 8,
                fontSize: "0.8125rem", fontWeight: 600, cursor: "pointer",
                border: period === p.value ? "none" : "1px solid #e2e8f0",
                background: period === p.value ? "#6366f1" : "#f8fafc",
                color: period === p.value ? "#fff" : "#64748b",
                transition: "all 0.15s",
              }}
            >
              <Calendar size={12} style={{ display: "inline", marginRight: 5 }} />
              {p.label}
            </button>
          ))}
        </div>

        {/* ── Loading / Error ── */}
        {loading && (
          <div style={{ textAlign: "center", padding: "80px 0", color: "#94a3b8" }}>
            Đang tải dữ liệu...
          </div>
        )}
        {error && !loading && (
          <div style={{ textAlign: "center", padding: "40px 0", color: "#dc2626" }}>{error}</div>
        )}

        {!loading && !error && data && (
          <>
            {/* ── Summary cards ── */}
            <div className="flex flex-wrap gap-4 mb-5">
              <SummaryCard
                icon={<TrendingUp size={18} color="#6366f1" />}
                label="Tổng doanh thu"
                value={formatCurrencyFull(data.totalRevenue)}
                color="#1e293b"
                bg="#eef2ff"
                sub={`${
                  period === "day"
                    ? "hôm nay"
                    : period === "week"
                      ? "tuần này"
                      : period === "month"
                        ? "tháng này"
                        : "năm nay"
                }`}
              />
              <SummaryCard
                icon={<TableIcon size={18} color="#22c55e" />}
                label="Bàn Bida"
                value={formatCurrencyFull(data.tableRevenue)}
                color="#15803d"
                bg="#dcfce7"
                sub={data.totalRevenue > 0 ? `${Math.round((data.tableRevenue / data.totalRevenue) * 100)}% tổng doanh thu` : undefined}
              />
              <SummaryCard
                icon={<BarChart2 size={18} color="#8b5cf6" />}
                label="Số khung giờ bận"
                value={`${data.peakHours.length} khung`}
                color="#6d28d9"
                bg="#ede9fe"
                sub={data.peakHours.length > 0 ? `Bận nhất: ${data.peakHours.reduce((a, b) => a.sessionCount > b.sessionCount ? a : b).label}` : "Chưa có phiên chơi"}
              />
            </div>

            {/* ── Revenue trend ── */}
            <div className="mb-4">
              {card(
                "Doanh thu theo thời gian",
                <RevenueBarChart data={data.breakdown} />,
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1.5" style={{ fontSize: "0.75rem", color: "#64748b" }}>
                    <span style={{ width: 10, height: 10, borderRadius: 2, background: "#6366f1", display: "inline-block" }} />
                    Bàn Bida
                  </span>
                </div>
              )}
            </div>

            {/* ── Peak hours ── */}
            {card(
              "Khung giờ khách chơi nhiều nhất",
              <PeakHoursChart data={data.peakHours} />,
              <span style={{ fontSize: "0.75rem", color: "#94a3b8" }}>Top 10 khung giờ theo lượt bắt đầu phiên</span>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
