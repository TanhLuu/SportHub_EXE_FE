import { useState, useEffect } from "react";
import { ClockIcon, CheckCircleIcon, ExclamationTriangleIcon, ArrowPathIcon, TrashIcon, EyeIcon } from "@heroicons/react/24/outline";
import { DashboardLayout } from "../../../shared/components";
import { shiftApi, StaffOption } from "../api/shiftApi";
import type { ShiftResponse, CreateShiftRequest } from "../types/shift.types";
import { decodeToken, getRoleFromPayload } from "../../../shared/utils/jwt";

function fmt(iso: string) {
  return new Date(iso).toLocaleDateString("vi-VN", { day: "2-digit", month: "long", year: "numeric" });
}

function fmtTime(isoOrTime: string) {
  // Nếu là ISO DateTime (2026-06-07T08:00:00Z) -> lấy HH:mm
  if (isoOrTime.includes("T")) {
    const d = new Date(isoOrTime);
    return d.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", hour12: false });
  }
  // Nếu đã là HH:mm string
  return isoOrTime;
}

export default function ShiftManagementPage() {
  const [loading, setLoading] = useState(true);
  const [shifts, setShifts] = useState<ShiftResponse[]>([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [creating, setCreating] = useState(false);
  const [checkingIn, setCheckingIn] = useState<string | null>(null);
  const [venueId, setVenueId] = useState("");
  const [staffs, setStaffs] = useState<StaffOption[]>([]);
  const [loadingStaffs, setLoadingStaffs] = useState(false);
  const [selectedShift, setSelectedShift] = useState<ShiftResponse | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [deletingShift, setDeletingShift] = useState<string | null>(null);

  const token = localStorage.getItem("accessToken");
  const user = token ? decodeToken(token) : null;
  const role = getRoleFromPayload(user);
  const userId = user?.sub as string;
  const defaultVenueId = (user?.venueId as string) || "";
  const isManager = role === "SuperAdmin" || role === "Manager";
  const isStaff = role === "Staff";

  useEffect(() => {
    if (defaultVenueId) {
      setVenueId(defaultVenueId);
      if (isStaff) {
        loadMyShifts(defaultVenueId, userId);
      } else {
        loadShifts(defaultVenueId);
        loadStaffs();
      }
    } else if (isStaff && userId) {
      loadMyShifts("", userId);
    } else {
      setLoading(false);
    }
  }, []);

  const loadStaffs = async () => {
    setLoadingStaffs(true);
    try {
      const data = await shiftApi.getStaffs();
      setStaffs(data);
    } catch {
      // ignore - manager may not have access
    } finally {
      setLoadingStaffs(false);
    }
  };

  const loadShifts = async (vid: string) => {
    setLoading(true);
    setError("");
    try {
      const data = await shiftApi.getByVenue(vid);
      setShifts(data);
    } catch (err: any) {
      setError("Không thể tải danh sách ca làm.");
    } finally {
      setLoading(false);
    }
  };

  const loadMyShifts = async (vid: string, uid: string) => {
    setLoading(true);
    setError("");
    try {
      const data = await shiftApi.getMyShifts(uid);
      setShifts(data);
    } catch (err: any) {
      setError("Không thể tải danh sách ca làm của bạn.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    if (venueId.trim()) {
      if (isStaff) {
        loadMyShifts(venueId.trim(), userId);
      } else {
        loadShifts(venueId.trim());
      }
    }
  };

  const handleCheckIn = async (shiftId: string) => {
    setCheckingIn(shiftId);
    setError("");
    setSuccess("");
    try {
      await shiftApi.checkIn(shiftId);
      setSuccess("Check-in thành công!");
      if (isStaff) {
        loadMyShifts(venueId, userId);
      } else {
        loadShifts(venueId);
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || "Check-in thất bại.");
    } finally {
      setCheckingIn(null);
    }
  };

  const handleDeleteShift = async (shiftId: string) => {
    if (!confirm("Bạn có chắc muốn xóa ca làm này?")) return;
    setDeletingShift(shiftId);
    setError("");
    try {
      await shiftApi.delete(shiftId);
      setSuccess("Xóa ca thành công!");
      loadShifts(venueId);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Xóa ca thất bại.");
    } finally {
      setDeletingShift(null);
    }
  };

  const handleViewDetail = (shift: ShiftResponse) => {
    setSelectedShift(shift);
    setShowDetailModal(true);
  };

  const handleCreateShift = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const staffUserId = (form.elements.namedItem("staffUserId") as HTMLSelectElement).value;
    const data: CreateShiftRequest = {
      name: (form.elements.namedItem("name") as HTMLInputElement).value,
      shiftDate: (form.elements.namedItem("shiftDate") as HTMLInputElement).value,
      startTime: (form.elements.namedItem("startTime") as HTMLInputElement).value,
      endTime: (form.elements.namedItem("endTime") as HTMLInputElement).value,
      staffUserId: staffUserId || undefined,
    };

    setCreating(true);
    setError("");
    setSuccess("");
    try {
      await shiftApi.create(data);
      setSuccess("Tạo ca thành công!");
      form.reset();
      loadShifts(venueId);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Tạo ca thất bại.");
    } finally {
      setCreating(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <ClockIcon className="w-7 h-7 text-emerald-600" />
            {isStaff ? "Ca Làm Của Tôi" : "Quản Lý Ca Làm"}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {isStaff ? "Xem và check-in ca làm việc của bạn." : "Tạo ca làm việc và quản lý cho nhân viên."}
          </p>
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

        {/* Venue ID Search - Only for SuperAdmin */}
        {isManager && (role === "SuperAdmin") && (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <label className="block text-sm font-semibold text-slate-700 mb-2">Venue ID</label>
            <div className="flex gap-3">
              <input
                type="text"
                value={venueId}
                onChange={(e) => setVenueId(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                placeholder="Nhập Venue ID"
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button onClick={handleSearch} className="px-5 py-2.5 rounded-xl text-sm font-bold text-white" style={{ background: "linear-gradient(135deg,#2563eb,#1d4ed8)" }}>
                Tìm kiếm
              </button>
            </div>
          </div>
        )}

        {/* Create Shift Form - Only for Manager/SuperAdmin */}
        {isManager && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">Tạo ca mới</h3>
            <form onSubmit={handleCreateShift} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Tên ca *</label>
                <select
                  name="name"
                  required
                  defaultValue="Sáng"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Sáng">Ca Sáng</option>
                  <option value="Chiều">Ca Chiều</option>
                  <option value="Tối">Ca Tối</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Nhân viên</label>
                <select
                  name="staffUserId"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">— Không chọn —</option>
                  {staffs.map((s) => (
                    <option key={s.id} value={s.id}>{s.fullName}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Ngày *</label>
                <input name="shiftDate" type="date" required className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Bắt đầu *</label>
                <input name="startTime" type="time" required className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Kết thúc *</label>
                <input name="endTime" type="time" required className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={creating}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-50 transition-all"
                  style={{ background: "linear-gradient(135deg,#059669,#047857)" }}
                >
                  {creating && <ArrowPathIcon className="w-4 h-4 animate-spin" />}
                  {creating ? "Đang tạo..." : "Tạo ca"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Shift List */}
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <ArrowPathIcon className="w-8 h-8 text-blue-500 animate-spin" />
          </div>
        ) : shifts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <ClockIcon className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm text-slate-500">{isStaff ? "Bạn chưa có ca làm nào." : "Chưa có ca làm nào."}</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <table className="min-w-full divide-y divide-slate-100">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-5 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Ca</th>
                  <th className="px-5 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Ngày</th>
                  <th className="px-5 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Giờ</th>
                  <th className="px-5 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Trạng thái</th>
                  <th className="px-5 py-3 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {shifts.map((shift) => (
                  <tr key={shift.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3.5">
                      <p className="text-sm font-semibold text-slate-800">{shift.name}</p>
                      <p className="text-xs text-slate-400">{shift.staffUserName || "—"}</p>
                    </td>
                    <td className="px-5 py-3.5 text-sm text-slate-600">{fmt(shift.shiftDate)}</td>
                    <td className="px-5 py-3.5 text-sm text-slate-600">{fmtTime(shift.startTime as string)} — {fmtTime(shift.endTime as string)}</td>
                    <td className="px-5 py-3.5">
                      <span
                        className="text-xs font-bold px-2.5 py-1 rounded-full"
                        style={{
                          background: shift.isCheckedIn ? "#dcfce7" : "#fef9c3",
                          color: shift.isCheckedIn ? "#166534" : "#92400e",
                        }}
                      >
                        {shift.isCheckedIn ? "Đã check-in" : "Chưa check-in"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {/* Nút xem chi tiết - cho tất cả */}
                        <button
                          onClick={() => handleViewDetail(shift)}
                          className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 transition-all"
                          title="Xem chi tiết"
                        >
                          <EyeIcon className="w-4 h-4" />
                        </button>

                        {/* Nút check-in - CHỈ cho Staff */}
                        {isStaff && !shift.isCheckedIn && (
                          <button
                            type="button"
                            onClick={() => handleCheckIn(shift.id)}
                            disabled={checkingIn === shift.id}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-md hover:shadow-lg disabled:opacity-50 transition-all border-2 border-blue-700"
                          >
                            {checkingIn === shift.id ? <ArrowPathIcon className="w-3.5 h-3.5 animate-spin" /> : <CheckCircleIcon className="w-3.5 h-3.5" />}
                            Check-in
                          </button>
                        )}

                        {/* Nút xóa - CHỈ cho Manager/SuperAdmin */}
                        {isManager && (
                          <button
                            onClick={() => handleDeleteShift(shift.id)}
                            disabled={deletingShift === shift.id}
                            className="p-2 rounded-lg text-red-500 hover:bg-red-50 disabled:opacity-50 transition-all"
                            title="Xóa"
                          >
                            {deletingShift === shift.id ? <ArrowPathIcon className="w-4 h-4 animate-spin" /> : <TrashIcon className="w-4 h-4" />}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {showDetailModal && selectedShift && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Chi tiết ca làm</h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-slate-500">Tên ca:</span>
                <span className="text-sm font-semibold text-slate-900">{selectedShift.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-slate-500">Nhân viên:</span>
                <span className="text-sm font-semibold text-slate-900">{selectedShift.staffUserName || "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-slate-500">Ngày:</span>
                <span className="text-sm font-semibold text-slate-900">{fmt(selectedShift.shiftDate)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-slate-500">Giờ:</span>
                <span className="text-sm font-semibold text-slate-900">{fmtTime(selectedShift.startTime as string)} — {fmtTime(selectedShift.endTime as string)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-slate-500">Trạng thái:</span>
                <span
                  className="text-xs font-bold px-2.5 py-1 rounded-full"
                  style={{
                    background: selectedShift.isCheckedIn ? "#dcfce7" : "#fef9c3",
                    color: selectedShift.isCheckedIn ? "#166534" : "#92400e",
                  }}
                >
                  {selectedShift.isCheckedIn ? "Đã check-in" : "Chưa check-in"}
                </span>
              </div>
            </div>
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowDetailModal(false)}
                className="px-4 py-2 text-sm font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-all"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
