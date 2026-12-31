import { useState, useEffect, useCallback } from "react";
import { BuildingStorefrontIcon, PencilIcon, ExclamationTriangleIcon, CheckCircleIcon, ArrowPathIcon } from "@heroicons/react/24/outline";
import { DashboardLayout } from "../../../shared/components";
import { venueApi } from "../api/venueApi";
import type { VenueResponse, UpdateVenueRequest } from "../types/venue.types";
import { decodeToken, getRoleFromPayload } from "../../../shared/utils/jwt";
import { getErrorMessage } from "../../../shared/utils/errors";

export default function VenueProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [venue, setVenue] = useState<VenueResponse | null>(null);
  const [venueId, setVenueId] = useState("");
  const [editing, setEditing] = useState(false);

  const [form, setForm] = useState<UpdateVenueRequest>({});

  const token = localStorage.getItem("accessToken");
  const user = token ? decodeToken(token) : null;
  const role = getRoleFromPayload(user);
  const defaultVenueId = (user?.venueId as string) || "";

  const loadVenue = useCallback(async (vid: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await venueApi.getDetail(vid);
      setVenue(data);
      setForm({
        name: data.name,
        address: data.address,
        phone: data.phone,
        ownerName: data.ownerName,
      });
    } catch {
      setError("Không tìm thấy thông tin quán.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (role === "Manager" && defaultVenueId) {
      setVenueId(defaultVenueId);
      loadVenue(defaultVenueId);
    } else {
      setLoading(false);
    }
  }, [role, defaultVenueId, loadVenue]);

  const handleSave = async () => {
    if (!venueId) return;
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const updated = await venueApi.update(venueId, form);
      setVenue(updated);
      setEditing(false);
      setSuccess("Cập nhật thông tin quán thành công!");
    } catch (err) {
      setError(getErrorMessage(err, "Cập nhật thất bại."));
    } finally {
      setSaving(false);
    }
  };

  const handleSearch = () => {
    if (!venueId.trim()) return;
    loadVenue(venueId);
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

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <BuildingStorefrontIcon className="w-7 h-7 text-indigo-600" />
            Thông Tin Quán
          </h1>
          <p className="text-sm text-slate-500 mt-1">Xem và cập nhật thông tin quán bida của bạn.</p>
        </div>

        {/* Search (SuperAdmin only) */}
        {role === "SuperAdmin" && (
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

        {/* Venue Details */}
        {venue && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Chi tiết</h3>
              {(role === "SuperAdmin" || role === "Manager") && !editing && (
                <button
                  onClick={() => setEditing(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-blue-600 border border-blue-200 bg-blue-50 hover:bg-blue-100 transition-all"
                >
                  <PencilIcon className="w-3.5 h-3.5" />
                  Chỉnh sửa
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4">
              {([
                { label: "Tên quán", key: "name" },
                { label: "Địa chỉ", key: "address" },
                { label: "Số điện thoại", key: "phone" },
                { label: "Tên chủ quán", key: "ownerName" },
              ] as const).map(({ label, key }) => (
                <div key={key}>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">{label}</label>
                  {editing ? (
                    <input
                      type="text"
                      value={form[key] || ""}
                      onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  ) : (
                    <p className="text-sm font-medium text-slate-800">{venue[key] || "—"}</p>
                  )}
                </div>
              ))}
            </div>

            {editing && (
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => { setEditing(false); setForm({ name: venue.name, address: venue.address, phone: venue.phone, ownerName: venue.ownerName }); }}
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold border border-slate-300 text-slate-600 hover:bg-slate-50"
                >
                  Hủy
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-50"
                  style={{ background: "linear-gradient(135deg,#2563eb,#1d4ed8)" }}
                >
                  {saving && <ArrowPathIcon className="w-4 h-4 animate-spin" />}
                  {saving ? "Đang lưu..." : "Lưu thay đổi"}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
