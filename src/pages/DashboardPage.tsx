import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Activity, Clock3, Cpu, Table2, TrendingUp } from "lucide-react";
import { DashboardLayout } from "../shared/components";
import { tableService } from "../features/table/services/tableService";
import type { BilliardTable, SessionResponse } from "../features/table/types/table.types";
import { revenueService } from "../features/revenue/services/revenueService";
import type { RevenueSummaryResponse } from "../features/revenue/types/revenue.types";

function formatVnd(value: number): string {
  return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(value);
}

function isSameDate(isoDate: string, target: Date): boolean {
  const d = new Date(isoDate);
  return (
    d.getFullYear() === target.getFullYear() &&
    d.getMonth() === target.getMonth() &&
    d.getDate() === target.getDate()
  );
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tables, setTables] = useState<BilliardTable[]>([]);
  const [sessions, setSessions] = useState<SessionResponse[]>([]);
  const [weekRevenue, setWeekRevenue] = useState<RevenueSummaryResponse | null>(null);

  const load = async () => {
    try {
      setLoading(true);
      setError(null);
      const [tableData, sessionData, revenueData] = await Promise.all([
        tableService.getAll(),
        tableService.getAllSessions(),
        revenueService.getSummary("week"),
      ]);
      setTables(tableData);
      setSessions(sessionData);
      setWeekRevenue(revenueData);
    } catch {
      setError("Không thể tải bảng điều khiển. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const stats = useMemo(() => {
    const today = new Date();
    const playing = tables.filter((t) => t.status === "Playing").length;
    const online = tables.filter((t) => t.device?.isOnline).length;
    const todaySessions = sessions.filter((s) => isSameDate(s.startTime, today)).length;
    const pendingPayments = sessions.filter((s) => s.status === "Completed" && s.paymentStatus === "Pending").length;

    return {
      totalTables: tables.length,
      playing,
      online,
      todaySessions,
      pendingPayments,
      weekRevenue: weekRevenue?.totalRevenue ?? 0,
    };
  }, [tables, sessions, weekRevenue]);

  const activeSessions = useMemo(
    () => sessions.filter((s) => s.status === "Active").slice(0, 6),
    [sessions]
  );

  const peakHours = useMemo(
    () => [...(weekRevenue?.peakHours ?? [])].sort((a, b) => b.sessionCount - a.sessionCount).slice(0, 3),
    [weekRevenue]
  );

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4" />
            <p className="text-sm text-slate-500">Đang tải dữ liệu...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-600">{error}</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 style={{ fontSize: "1.375rem", fontWeight: 700, color: "#1e293b" }}>Bảng Điều Khiển Vận Hành</h1>
            <p style={{ fontSize: "0.8125rem", color: "#64748b", marginTop: 2 }}>
              Theo dõi vận hành bàn bida, thiết bị IoT và doanh thu theo thời gian thực.
            </p>
          </div>
          <button
            onClick={load}
            className="px-4 py-2 rounded-lg text-sm font-semibold"
            style={{ background: "#e2e8f0", color: "#334155" }}
          >
            Làm mới
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2 text-slate-500 text-sm font-semibold"><Table2 size={16} /> Tổng bàn</div>
            <p className="mt-2 text-3xl font-bold text-slate-900">{stats.totalTables}</p>
            <p className="text-xs text-slate-500 mt-1">{stats.playing} bàn đang chơi</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2 text-slate-500 text-sm font-semibold"><Cpu size={16} /> IoT trực tuyến</div>
            <p className="mt-2 text-3xl font-bold text-emerald-600">{stats.online}</p>
            <p className="text-xs text-slate-500 mt-1">Thiết bị đang kết nối</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2 text-slate-500 text-sm font-semibold"><TrendingUp size={16} /> Doanh thu tuần</div>
            <p className="mt-2 text-2xl font-bold text-indigo-600">{formatVnd(stats.weekRevenue)}</p>
            <p className="text-xs text-slate-500 mt-1">Phiên hôm nay: {stats.todaySessions}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2 text-slate-500 text-sm font-semibold"><Activity size={16} /> Phiên đang hoạt động</div>
            <p className="mt-2 text-3xl font-bold text-amber-600">{activeSessions.length}</p>
            <button className="text-xs mt-2 text-blue-600 font-semibold" onClick={() => navigate("/sessions-history")}>Xem tất cả phiên</button>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2 text-slate-500 text-sm font-semibold"><Clock3 size={16} /> Chờ thanh toán</div>
            <p className="mt-2 text-3xl font-bold text-rose-600">{stats.pendingPayments}</p>
            <button className="text-xs mt-2 text-blue-600 font-semibold" onClick={() => navigate("/tables-management")}>Mở quản lý bàn/sân</button>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2 text-slate-500 text-sm font-semibold"><Cpu size={16} /> Thao tác IoT</div>
            <p className="mt-2 text-sm font-semibold text-slate-900">Ping và kiểm tra trạng thái thiết bị</p>
            <button className="text-xs mt-2 text-blue-600 font-semibold" onClick={() => navigate("/iot-devices")}>Mở trang IoT</button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="text-sm font-bold text-slate-800 mb-3">Phiên đang hoạt động</h2>
            {activeSessions.length === 0 ? (
              <p className="text-sm text-slate-500">Không có phiên đang hoạt động.</p>
            ) : (
              <div className="space-y-2">
                {activeSessions.map((session) => (
                  <div key={session.id} className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{session.tableName}</p>
                      <p className="text-xs text-slate-500">Bắt đầu: {new Date(session.startTime).toLocaleTimeString("vi-VN")}</p>
                    </div>
                    <span className="text-xs rounded-md px-2 py-1 bg-amber-100 text-amber-700">Đang chơi</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="text-sm font-bold text-slate-800 mb-3">Khung giờ cao điểm (tuần)</h2>
            {peakHours.length === 0 ? (
              <p className="text-sm text-slate-500">Chưa có dữ liệu.</p>
            ) : (
              <div className="space-y-2">
                {peakHours.map((item) => (
                  <div key={item.hour} className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{item.label}</p>
                      <p className="text-xs text-slate-500">{item.sessionCount} phiên</p>
                    </div>
                    <span className="text-xs font-semibold text-emerald-700">{formatVnd(item.revenue)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
