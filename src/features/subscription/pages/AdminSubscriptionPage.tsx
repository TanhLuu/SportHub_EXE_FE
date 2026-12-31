import { useState, useEffect } from "react";
import { StarIcon, BuildingStorefrontIcon, CalendarDaysIcon, ExclamationTriangleIcon, CheckCircleIcon, ArrowPathIcon, ClockIcon } from "@heroicons/react/24/outline";
import { DashboardLayout } from "../../../shared/components";
import { subscriptionApi } from "../api/subscriptionApi";
import { venueApi } from "../../venue/api/venueApi";
import type { AssignSubscriptionRequest, SubscriptionHistoryItem } from "../types/subscription.types";
import type { VenueResponse } from "../../venue/types/venue.types";
import { getErrorMessage } from "../../../shared/utils/errors";

const PLANS = ["Basic", "Premium"] as const;

function formatDate(dateStr: string): string {
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(dateStr));
}

function getStatusBadge(status: string) {
  switch (status) {
    case "Active":
      return <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-700">Active</span>;
    case "Expired":
      return <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-700">Expired</span>;
    case "PendingApproval":
      return <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-yellow-100 text-yellow-700">Pending</span>;
    case "Cancelled":
      return <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-600">Cancelled</span>;
    default:
      return <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-600">{status}</span>;
  }
}

function getPlanBadge(plan: string) {
  const isPremium = plan === "Premium";
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${isPremium ? "bg-amber-100 text-amber-700" : "bg-slate-100 text-slate-600"}`}>
      {isPremium && <StarIcon className="w-3 h-3 inline mr-1" />}
      {plan}
    </span>
  );
}

export default function AdminSubscriptionPage() {
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [venues, setVenues] = useState<VenueResponse[]>([]);
  const [selectedVenue, setSelectedVenue] = useState<VenueResponse | null>(null);
  const [history, setHistory] = useState<SubscriptionHistoryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const [assignForm, setAssignForm] = useState<AssignSubscriptionRequest>({
    plan: "Basic",
    startDate: new Date().toISOString().split("T")[0],
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    autoRenew: true,
  });

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await venueApi.getAll();
      setVenues(Array.isArray(data) ? data.filter((v: VenueResponse) => v.status === "Approved" || v.status === "Pending") : []);
    } catch {
      setError("Không thể tải danh sách quán.");
      setVenues([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectVenue = async (venue: VenueResponse) => {
    setSelectedVenue(venue);
    setError("");
    setSuccess("");
    setHistory([]);
    try {
      const sub = await subscriptionApi.getCurrent(venue.id);
      setAssignForm((f) => ({
        ...f,
        plan: sub.plan,
        startDate: sub.startDate.split("T")[0],
        endDate: sub.endDate.split("T")[0],
        autoRenew: sub.autoRenew,
      }));
    } catch {
      setAssignForm({
        plan: "Basic",
        startDate: new Date().toISOString().split("T")[0],
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        autoRenew: true,
      });
    }

    // Load history
    setHistoryLoading(true);
    try {
      const h = await subscriptionApi.getHistory(venue.id);
      setHistory(h);
    } catch {
      setHistory([]);
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleAssign = async () => {
    if (!selectedVenue) return;
    setProcessing(true);
    setError("");
    setSuccess("");
    try {
      await subscriptionApi.assign(selectedVenue.id, assignForm);
      setSuccess(`Đã gán gói ${assignForm.plan} cho ${selectedVenue.name}!`);
      // Refresh history
      const h = await subscriptionApi.getHistory(selectedVenue.id);
      setHistory(h);
    } catch (err) {
      setError(getErrorMessage(err, "Gán gói thất bại."));
    } finally {
      setProcessing(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <StarIcon className="w-7 h-7 text-amber-500" />
            Quản Lý Gói Dịch Vụ
          </h1>
          <p className="text-sm text-slate-500 mt-1">Gán, nâng cấp hoặc thay đổi gói dịch vụ cho các quán bida.</p>
        </div>

        {/* Alerts */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
            <ExclamationTriangleIcon className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}
        {success && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-start gap-3">
            <CheckCircleIcon className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-green-700">{success}</p>
          </div>
        )}

        {/* Venue List */}
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <ArrowPathIcon className="w-8 h-8 text-blue-500 animate-spin" />
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Chọn quán</h3>
            </div>
            <div className="divide-y divide-slate-100 max-h-[300px] overflow-y-auto">
              {venues.length === 0 ? (
                <p className="text-center py-8 text-sm text-slate-400">Không có quán nào.</p>
              ) : (
                venues.map((venue) => (
                  <button
                    key={venue.id}
                    onClick={() => handleSelectVenue(venue)}
                    className={`w-full flex items-center justify-between px-5 py-3.5 text-left hover:bg-blue-50 transition-colors ${
                      selectedVenue?.id === venue.id ? "bg-blue-50" : ""
                    }`}
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{venue.name}</p>
                      <p className="text-xs text-slate-400">{venue.address}</p>
                    </div>
                    {venue.subscription && (
                      <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700">
                        <StarIcon className="w-3 h-3 inline mr-1" />
                        {venue.subscription.plan}
                      </span>
                    )}
                  </button>
                ))
              )}
            </div>
          </div>
        )}

        {/* Assign Form */}
        {selectedVenue && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5 animate-in fade-in duration-300">
            <div className="flex items-center gap-2">
              <BuildingStorefrontIcon className="w-5 h-5 text-slate-400" />
              <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">
                Gán gói cho: {selectedVenue.name}
              </h3>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Gói dịch vụ</label>
              <div className="grid grid-cols-3 gap-3">
                {PLANS.map((plan) => (
                  <button
                    key={plan}
                    onClick={() => setAssignForm((f) => ({ ...f, plan }))}
                    className="py-3 rounded-xl text-sm font-bold border-2 transition-all"
                    style={{
                      borderColor: assignForm.plan === plan ? "#2563eb" : "#e2e8f0",
                      background: assignForm.plan === plan ? "#eff6ff" : "#fff",
                      color: assignForm.plan === plan ? "#1d4ed8" : "#475569",
                    }}
                  >
                    {plan}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  <CalendarDaysIcon className="w-3.5 h-3.5 inline mr-1" />
                  Ngày bắt đầu
                </label>
                <input
                  type="date"
                  value={assignForm.startDate}
                  onChange={(e) => setAssignForm((f) => ({ ...f, startDate: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  <CalendarDaysIcon className="w-3.5 h-3.5 inline mr-1" />
                  Ngày kết thúc
                </label>
                <input
                  type="date"
                  value={assignForm.endDate}
                  onChange={(e) => setAssignForm((f) => ({ ...f, endDate: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setAssignForm((f) => ({ ...f, autoRenew: !f.autoRenew }))}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${assignForm.autoRenew ? "bg-blue-600" : "bg-slate-300"}`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${assignForm.autoRenew ? "translate-x-6" : "translate-x-1"}`} />
              </button>
              <span className="text-sm font-medium text-slate-700">Tự động gia hạn</span>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setSelectedVenue(null)}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold border border-slate-300 text-slate-600 hover:bg-slate-50 transition-all"
              >
                Hủy
              </button>
              <button
                onClick={handleAssign}
                disabled={processing}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-50 transition-all"
                style={{ background: "linear-gradient(135deg,#f59e0b,#d97706)" }}
              >
                {processing && <ArrowPathIcon className="w-4 h-4 animate-spin" />}
                {processing ? "Đang xử lý..." : "Gán gói dịch vụ"}
              </button>
            </div>
          </div>
        )}

        {/* Subscription History */}
        {selectedVenue && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 bg-slate-50 flex items-center gap-2">
              <ClockIcon className="w-4 h-4 text-slate-400" />
              <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">
                Lịch sử gói của: {selectedVenue.name}
              </h3>
            </div>

            {historyLoading ? (
              <div className="flex items-center justify-center py-8">
                <ArrowPathIcon className="w-6 h-6 text-blue-500 animate-spin" />
              </div>
            ) : history.length === 0 ? (
              <p className="text-center py-8 text-sm text-slate-400">Chưa có lịch sử gói nào.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className="px-5 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Gói</th>
                      <th className="px-5 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Trạng thái</th>
                      <th className="px-5 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Ngày bắt đầu</th>
                      <th className="px-5 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Ngày kết thúc</th>
                      <th className="px-5 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Tự động gia hạn</th>
                      <th className="px-5 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Duyệt lúc</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {history.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50">
                        <td className="px-5 py-3">{getPlanBadge(item.plan)}</td>
                        <td className="px-5 py-3">{getStatusBadge(item.status)}</td>
                        <td className="px-5 py-3 text-sm text-slate-600">{formatDate(item.startDate)}</td>
                        <td className="px-5 py-3 text-sm text-slate-600">{formatDate(item.endDate)}</td>
                        <td className="px-5 py-3">
                          {item.autoRenew ? (
                            <span className="text-xs text-green-600 font-medium">Có</span>
                          ) : (
                            <span className="text-xs text-slate-400">Không</span>
                          )}
                        </td>
                        <td className="px-5 py-3 text-sm text-slate-500">{item.approvedAt ? formatDate(item.approvedAt) : "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
