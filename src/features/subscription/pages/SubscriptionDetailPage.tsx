import { useState, useEffect, useCallback } from "react";
import { StarIcon, ClockIcon, CheckCircleIcon, ExclamationTriangleIcon, ArrowPathIcon } from "@heroicons/react/24/outline";
import { DashboardLayout } from "../../../shared/components";
import { subscriptionApi } from "../api/subscriptionApi";
import type { SubscriptionResponse, SubscriptionHistoryItem } from "../types/subscription.types";
import { decodeToken, getRoleFromPayload } from "../../../shared/utils/jwt";
import { getErrorMessage } from "../../../shared/utils/errors";

const PLAN_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  Basic: { bg: "#f1f5f9", text: "#475569", border: "#e2e8f0" },
  Premium: { bg: "#eff6ff", text: "#1d4ed8", border: "#bfdbfe" },
};

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  Active: { bg: "#dcfce7", text: "#166534" },
  Expired: { bg: "#fee2e2", text: "#991b1b" },
  PendingApproval: { bg: "#fef9c3", text: "#92400e" },
  Cancelled: { bg: "#f1f5f9", text: "#64748b" },
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("vi-VN", { day: "2-digit", month: "long", year: "numeric" });
}

function daysLeft(endDate: string): number {
  const diff = new Date(endDate).getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

export default function SubscriptionDetailPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [current, setCurrent] = useState<SubscriptionResponse | null>(null);
  const [history, setHistory] = useState<SubscriptionHistoryItem[]>([]);
  const [venueInput, setVenueInput] = useState("");

  const token = localStorage.getItem("accessToken");
  const user = token ? decodeToken(token) : null;
  const role = getRoleFromPayload(user);
  const defaultVenueId = (user?.venueId as string) || "";

  const loadSubscription = useCallback(async (vid: string) => {
    setLoading(true);
    setError(null);
    try {
      const [cur, hist] = await Promise.all([
        subscriptionApi.getCurrent(vid),
        subscriptionApi.getHistory(vid),
      ]);
      setCurrent(cur);
      setHistory(hist);
    } catch (err) {
      setError(getErrorMessage(err, "Không tìm thấy thông tin gói dịch vụ."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (role === "Manager" && defaultVenueId) {
      setVenueInput(defaultVenueId);
      loadSubscription(defaultVenueId);
    } else {
      setLoading(false);
    }
  }, [role, defaultVenueId, loadSubscription]);

  const handleSearch = () => {
    const vid = venueInput.trim();
    if (!vid) return;
    loadSubscription(vid);
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <ArrowPathIcon className="w-8 h-8 text-blue-500 animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  const showSearch = role === "SuperAdmin";

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <StarIcon className="w-7 h-7 text-amber-500" />
            Gói Dịch Vụ
          </h1>
          <p className="text-sm text-slate-500 mt-1">Xem chi tiết và lịch sử gói dịch vụ của quán.</p>
        </div>

        {/* Venue ID Search */}
        {showSearch && (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <label className="block text-sm font-semibold text-slate-700 mb-2">Venue ID</label>
            <div className="flex gap-3">
              <input
                type="text"
                value={venueInput}
                onChange={(e) => setVenueInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                placeholder="Nhập Venue ID"
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={handleSearch}
                className="px-5 py-2.5 rounded-xl text-sm font-bold text-white transition-all"
                style={{ background: "linear-gradient(135deg,#2563eb,#1d4ed8)" }}
              >
                Tìm kiếm
              </button>
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
            <ExclamationTriangleIcon className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* Current Subscription */}
        {current && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">Gói hiện tại</h3>
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div>
                <div
                  className="inline-block text-xs font-bold px-3 py-1.5 rounded-full mb-3"
                  style={{
                    background: PLAN_COLORS[current.plan]?.bg || "#f1f5f9",
                    color: PLAN_COLORS[current.plan]?.text || "#475569",
                    border: `1px solid ${PLAN_COLORS[current.plan]?.border || "#e2e8f0"}`,
                  }}
                >
                  {current.plan}
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  {formatDate(current.startDate)} — {formatDate(current.endDate)}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <ClockIcon className="w-4 h-4 text-slate-400" />
                  <span className="text-sm font-medium text-slate-700">
                    {daysLeft(current.endDate)} ngày còn lại
                  </span>
                </div>
              </div>
              <div className="text-right">
                <div
                  className="inline-block text-xs font-bold px-3 py-1.5 rounded-full"
                  style={{
                    background: STATUS_COLORS[current.status]?.bg || "#f1f5f9",
                    color: STATUS_COLORS[current.status]?.text || "#64748b",
                  }}
                >
                  {current.status === "Active" && <CheckCircleIcon className="w-3 h-3 inline mr-1" />}
                  {current.status}
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  {current.autoRenew ? "Tự động gia hạn" : "Không tự động gia hạn"}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* History */}
        {history.length > 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">Lịch sử gói</h3>
            <div className="space-y-3">
              {history.map((item) => (
                <div key={item.id} className="flex items-center justify-between py-3 border-b border-slate-100 last:border-0">
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className="text-xs font-bold px-2.5 py-1 rounded-full"
                        style={{
                          background: PLAN_COLORS[item.plan]?.bg || "#f1f5f9",
                          color: PLAN_COLORS[item.plan]?.text || "#475569",
                        }}
                      >
                        {item.plan}
                      </span>
                      <span className="text-xs text-slate-400">
                        {formatDate(item.startDate)} — {formatDate(item.endDate)}
                      </span>
                    </div>
                  </div>
                  <span
                    className="text-xs font-semibold px-2.5 py-1 rounded-full"
                    style={{
                      background: STATUS_COLORS[item.status]?.bg || "#f1f5f9",
                      color: STATUS_COLORS[item.status]?.text || "#64748b",
                    }}
                  >
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
