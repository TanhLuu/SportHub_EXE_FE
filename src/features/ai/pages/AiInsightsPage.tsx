import { useState, useCallback, useEffect } from "react";
import { SparklesIcon, ArrowPathIcon, ExclamationTriangleIcon, LockClosedIcon, StarIcon } from "@heroicons/react/24/outline";
import { DashboardLayout } from "../../../shared/components";
import { aiApi, AiHistoryEntry } from "../api/aiApi";
import type { AiInsightResponse } from "../types/ai.types";
import { decodeToken, getAccessToken, getVenueIdFromToken } from "../../../shared/utils/jwt";

function formatVnd(value: number): string {
  return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(value);
}

function formatDate(dateStr: string): string {
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(dateStr));
}

export default function AiInsightsPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<AiInsightResponse | null>(null);
  const [venueInput, setVenueInput] = useState("");
  const [history, setHistory] = useState<AiHistoryEntry[]>([]);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [filterFromDate, setFilterFromDate] = useState("");
  const [filterToDate, setFilterToDate] = useState("");
  const [premiumRequired, setPremiumRequired] = useState(false);

  const token = getAccessToken();
  const payload = token ? decodeToken(token) : null;
  const role = payload?.role;
  const venueId = getVenueIdFromToken();
  const isManager = role === "Manager";
  const isSuperAdmin = role === "SuperAdmin";

  // Check Premium status on mount
  useEffect(() => {
    const checkPremium = async () => {
      if (!venueId && !isSuperAdmin) return;

      const targetId = venueId || venueInput.trim();
      if (!targetId) return;

      try {
        await aiApi.getVenueInsights(targetId, undefined, undefined);
      } catch (err: any) {
        const status = err?.response?.status;
        const msg = err?.response?.data?.message || err?.message || "";
        if (status === 401 || status === 403 || msg.includes("Premium") || msg.includes("premium")) {
          setPremiumRequired(true);
        }
      }
    };

    checkPremium();
  }, []);

  const fetchHistory = useCallback(async (vid: string) => {
    setHistoryLoading(true);
    try {
      const data = await aiApi.getVenueAiHistory(vid, filterFromDate || undefined, filterToDate || undefined);
      setHistory(data);
      setHistoryLoaded(true);
    } catch {
      setHistory([]);
    } finally {
      setHistoryLoading(false);
    }
  }, [filterFromDate, filterToDate]);

  const handleAnalyze = async (vid?: string) => {
    const targetId = vid || venueInput.trim();
    if (!targetId) {
      setError("Không xác định được Venue ID. Vui lòng đăng nhập lại.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await aiApi.getVenueInsights(targetId, filterFromDate || undefined, filterToDate || undefined);
      setData(result);
      await fetchHistory(targetId);
    } catch (err: any) {
      const status = err?.response?.status;
      const msg = err?.response?.data?.message || err?.message || "Không thể lấy insights. Vui lòng thử lại.";

      if (status === 401 || status === 403 || msg.includes("Premium") || msg.includes("premium")) {
        setPremiumRequired(true);
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleToggleHistory = async () => {
    if (!showHistory) {
      const vid = venueId || venueInput.trim();
      if (vid) await fetchHistory(vid);
    }
    setShowHistory((v) => !v);
  };

  const handleViewHistory = (entry: AiHistoryEntry) => {
    setData({
      summary: entry.summary,
      trend: entry.trend,
      recommendation: entry.recommendation,
      estimatedNextPeriodRevenue: entry.estimatedNextPeriodRevenue,
    });
    setVenueInput(entry.venueId);
    setShowHistory(false);
  };

  const PremiumGate = () => (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden text-center">
        <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 px-8 py-10">
          <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg">
            <StarIcon className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-2xl font-extrabold text-white mb-2">Nâng cấp Premium</h2>
          <p className="text-slate-300 text-sm leading-relaxed">
            AI Business Insights là tính năng cao cấp dành cho các gói <span className="text-amber-400 font-semibold">Premium</span>.
          </p>
        </div>

        <div className="px-8 py-8">
          <p className="text-sm text-slate-500 mb-4">Liên hệ Admin để được nâng cấp gói:</p>
          <a
            href="https://zalo.me/0974480027"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 px-6 py-3 rounded-2xl bg-blue-500 hover:bg-blue-600 text-white font-bold text-base transition-all shadow-md hover:shadow-lg"
          >
            <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-4h2v2h-2zm1-10c-1.66 0-3 1.34-3 3h2c0-.55.45-1 1-1s1 .45 1 1h2c0-1.66-1.34-3-3-3z"/>
            </svg>
            Zalo: 0974480027
          </a>
        </div>
      </div>
    </div>
  );

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Premium Gate */}
        {premiumRequired && <PremiumGate />}

        {!premiumRequired && (
          <>
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                  <SparklesIcon className="w-7 h-7 text-amber-500" />
                  AI Business Insights
                </h1>
                <p className="text-sm text-slate-500 mt-1">
                  Phân tích dữ liệu kinh doanh quán bida và đưa ra khuyến nghị thông minh.
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleToggleHistory}
                  disabled={historyLoading}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 border border-slate-300 hover:bg-slate-50 transition-all disabled:opacity-50"
                >
                  {historyLoading ? (
                    <ArrowPathIcon className="w-4 h-4 animate-spin" />
                  ) : (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  )}
                  Lịch sử {historyLoaded && `(${history.length})`}
                </button>
                {isManager && venueId && (
                  <button
                    onClick={() => handleAnalyze(venueId)}
                    disabled={loading}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-white transition-all disabled:opacity-50"
                    style={{ background: loading ? "#9ca3af" : "linear-gradient(135deg,#f59e0b,#d97706)" }}
                  >
                    {loading ? <ArrowPathIcon className="w-4 h-4 animate-spin" /> : <SparklesIcon className="w-4 h-4" />}
                    {loading ? "Đang phân tích..." : "Phân tích"}
                  </button>
                )}
              </div>
            </div>

            {/* SuperAdmin: cho phép nhập Venue ID + bộ lọc ngày */}
            {isSuperAdmin && (
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
                <div className="flex items-end gap-3">
                  <div className="flex-1">
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Venue ID</label>
                    <input
                      type="text"
                      value={venueInput}
                      onChange={(e) => setVenueInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleAnalyze()}
                      placeholder="Nhập Venue ID"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Từ ngày</label>
                    <input
                      type="date"
                      value={filterFromDate}
                      onChange={(e) => setFilterFromDate(e.target.value)}
                      className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Đến ngày</label>
                    <input
                      type="date"
                      value={filterToDate}
                      onChange={(e) => setFilterToDate(e.target.value)}
                      className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <button
                    onClick={() => handleAnalyze()}
                    disabled={loading}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white transition-all disabled:opacity-50"
                    style={{ background: loading ? "#9ca3af" : "linear-gradient(135deg,#f59e0b,#d97706)" }}
                  >
                    {loading ? <ArrowPathIcon className="w-4 h-4 animate-spin" /> : <SparklesIcon className="w-4 h-4" />}
                    {loading ? "Đang phân tích..." : "Phân tích"}
                  </button>
                </div>
              </div>
            )}

            {/* Manager: bộ lọc ngày */}
            {isManager && (
              <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-end gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Từ ngày</label>
                  <input
                    type="date"
                    value={filterFromDate}
                    onChange={(e) => setFilterFromDate(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Đến ngày</label>
                  <input
                    type="date"
                    value={filterToDate}
                    onChange={(e) => setFilterToDate(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <button
                  onClick={() => handleAnalyze(venueId)}
                  disabled={loading}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-white transition-all disabled:opacity-50"
                  style={{ background: loading ? "#9ca3af" : "linear-gradient(135deg,#f59e0b,#d97706)" }}
                >
                  {loading ? <ArrowPathIcon className="w-4 h-4 animate-spin" /> : <SparklesIcon className="w-4 h-4" />}
                  {loading ? "Đang phân tích..." : "Phân tích"}
                </button>
              </div>
            )}

            {/* Error */}
            {error && error !== "PREMIUM_REQUIRED" && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
                <ExclamationTriangleIcon className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            {/* History Panel */}
            {showHistory && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200 bg-slate-50">
                  <h3 className="text-sm font-bold text-slate-700">Lịch sử phân tích {historyLoaded && `(${history.length})`}</h3>
                  <button onClick={() => setShowHistory(false)} className="text-xs text-slate-400 hover:text-slate-600 font-medium px-2 py-1 rounded-lg hover:bg-slate-100 transition-colors">
                    Đóng
                  </button>
                </div>

                {/* Date Filters */}
                <div className="flex items-center gap-3 px-5 py-3 border-b border-slate-100 bg-slate-50">
                  <span className="text-xs text-slate-500 font-medium">Từ ngày</span>
                  <input
                    type="date"
                    value={filterFromDate}
                    onChange={(e) => setFilterFromDate(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <span className="text-xs text-slate-500 font-medium">Đến ngày</span>
                  <input
                    type="date"
                    value={filterToDate}
                    onChange={(e) => setFilterToDate(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    onClick={() => {
                      const vid = venueId || venueInput.trim();
                      if (vid) fetchHistory(vid);
                    }}
                    disabled={historyLoading}
                    className="px-3 py-1.5 rounded-lg bg-blue-600 text-xs text-white font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50"
                  >
                    Lọc
                  </button>
                  {(filterFromDate || filterToDate) && (
                    <button
                      onClick={() => {
                        setFilterFromDate("");
                        setFilterToDate("");
                        const vid = venueId || venueInput.trim();
                        if (vid) fetchHistory(vid);
                      }}
                      className="text-xs text-slate-400 hover:text-slate-600"
                    >
                      Xóa lọc
                    </button>
                  )}
                </div>
                {!historyLoaded && historyLoading && (
                  <div className="p-8 text-center text-sm text-slate-400">Đang tải lịch sử...</div>
                )}
                {historyLoaded && history.length === 0 && (
                  <div className="p-8 text-center text-sm text-slate-400">Chưa có lịch sử phân tích nào.</div>
                )}
                {historyLoaded && history.length > 0 && (
                  <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                    {history.map((entry) => (
                      <button
                        key={entry.id}
                        onClick={() => handleViewHistory(entry)}
                        className="w-full text-left px-5 py-3 hover:bg-slate-50 transition-colors"
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-mono text-slate-400">{entry.venueId.slice(0, 8)}...</span>
                          <span className="text-xs text-slate-400">{formatDate(entry.analyzedAt)}</span>
                        </div>
                        <p className="text-sm text-slate-700 line-clamp-1">{entry.summary}</p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Results */}
            {data && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in duration-300">
                {/* Summary */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm md:col-span-2">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-2 h-2 rounded-full bg-blue-500" />
                    <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Tóm tắt</h3>
                  </div>
                  <p className="text-base text-slate-800 leading-relaxed">{data.summary}</p>
                </div>

                {/* Trend */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-2 h-2 rounded-full bg-emerald-500" />
                    <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Xu hướng</h3>
                  </div>
                  <p className="text-base text-slate-800 leading-relaxed">{data.trend}</p>
                </div>

                {/* Recommendation */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-2 h-2 rounded-full bg-amber-500" />
                    <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Khuyến nghị</h3>
                  </div>
                  <p className="text-base text-slate-800 leading-relaxed">{data.recommendation}</p>
                </div>

                {/* Estimated Revenue */}
                <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl p-6 shadow-sm md:col-span-2 text-white">
                  <h3 className="text-sm font-bold text-blue-100 uppercase tracking-wider mb-2">Ước tính doanh thu kỳ tới</h3>
                  <p className="text-3xl font-extrabold">{formatVnd(data.estimatedNextPeriodRevenue)}</p>
                  <p className="text-xs text-blue-200 mt-1">Dựa trên dữ liệu 30 phiên gần nhất</p>
                </div>
              </div>
            )}

            {/* Empty State */}
            {!data && !error && !loading && (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-sm">
                <SparklesIcon className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <h3 className="text-base font-bold text-slate-600 mb-1">Chưa có dữ liệu phân tích</h3>
                <p className="text-sm text-slate-400">Nhấn "Phân tích" để nhận AI insights.</p>
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
