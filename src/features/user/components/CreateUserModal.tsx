import { useState, useEffect } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { userApi } from "../api/userApi";
import { decodeToken, getRoleFromPayload } from "../../../shared/utils/jwt";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function CreateUserModal({ isOpen, onClose, onSuccess }: Props) {
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");

  const [venueName, setVenueName] = useState("");
  const [venueAddress, setVenueAddress] = useState("");
  const [venuePhone, setVenuePhone] = useState("");
  const [venueOwner, setVenueOwner] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const token = localStorage.getItem("accessToken");
  const user = token ? decodeToken(token) : null;
  const role = getRoleFromPayload(user);
  const defaultVenueId = (user?.venueId as string) || "";

  const isSuperAdmin = role === "SuperAdmin";
  const isManager = role === "Manager";

  useEffect(() => {
    if (!isOpen) {
      setEmail("");
      setFullName("");
      setVenueName("");
      setVenueAddress("");
      setVenuePhone("");
      setVenueOwner("");
      setError("");
    }
  }, [isOpen]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !fullName) return;

    setLoading(true);
    setError("");

    try {
      if (isSuperAdmin) {
        await userApi.createManagerWithVenue({
          email,
          fullName,
          venueName: venueName.trim(),
          address: venueAddress.trim() || undefined,
          phone: venuePhone.trim() || undefined,
          ownerName: venueOwner.trim() || undefined,
        });
      } else {
        if (!defaultVenueId) {
          throw new Error("Không xác định được quán của bạn.");
        }
        await userApi.createStaff({ email, fullName, venueId: defaultVenueId });
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      const message = err?.response?.data?.message || err?.message || "Tạo tài khoản thất bại. Vui lòng thử lại.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
        <div className={`h-1 ${isSuperAdmin ? "bg-gradient-to-r from-purple-500 to-indigo-600" : "bg-gradient-to-r from-blue-500 to-indigo-600"}`} />

        <div className="flex items-center justify-between p-5 border-b border-slate-200">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Tạo tài khoản {isSuperAdmin ? "Manager" : "Staff"}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">Mật khẩu sẽ được gửi qua email tự động</p>
          </div>
          <button
            onClick={onClose}
            disabled={loading}
            className="text-slate-400 hover:text-red-500 transition-colors disabled:opacity-50"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleCreate} className="p-5 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          <div>
            <label htmlFor="create-email" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Email <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              id="create-email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              placeholder={isSuperAdmin ? "manager@example.com" : "staff@example.com"}
            />
          </div>

          <div>
            <label htmlFor="create-fullName" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Họ tên <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="create-fullName"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              placeholder="Nguyễn Văn A"
            />
          </div>

          {isSuperAdmin && (
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs font-semibold text-slate-500 uppercase">Thông tin quán đi kèm</p>
              <div>
                <label htmlFor="venue-name" className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Tên quán <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="venue-name"
                  value={venueName}
                  onChange={(e) => setVenueName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Bida Pro Center"
                />
              </div>
              <div>
                <label htmlFor="venue-address" className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Địa chỉ
                </label>
                <input
                  type="text"
                  id="venue-address"
                  value={venueAddress}
                  onChange={(e) => setVenueAddress(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="123 Nguyễn Văn Linh"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="venue-phone" className="block text-sm font-semibold text-slate-700 mb-1.5">
                    SĐT quán
                  </label>
                  <input
                    type="text"
                    id="venue-phone"
                    value={venuePhone}
                    onChange={(e) => setVenuePhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="0909 xxx xxx"
                  />
                </div>
                <div>
                  <label htmlFor="venue-owner" className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Chủ sở hữu
                  </label>
                  <input
                    type="text"
                    id="venue-owner"
                    value={venueOwner}
                    onChange={(e) => setVenueOwner(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Nguyễn Văn A"
                  />
                </div>
              </div>
            </div>
          )}

          {isManager && defaultVenueId && (
            <div className="bg-blue-50 rounded-xl p-3 text-xs text-blue-700">
              <strong>Tài khoản sẽ được tạo cho quán của bạn.</strong>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold border border-slate-300 text-slate-600 hover:bg-slate-50 transition-all disabled:opacity-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={
                loading ||
                !email ||
                !fullName ||
                (isSuperAdmin && !venueName.trim())
              }
              className="flex-1 px-4 py-2.5 rounded-xl text-sm font-bold text-white transition-all disabled:opacity-50"
              style={{ background: isSuperAdmin ? "linear-gradient(135deg,#9333ea,#7c3aed)" : "linear-gradient(135deg,#2563eb,#1d4ed8)" }}
            >
              {loading ? "Đang tạo..." : `Tạo ${isSuperAdmin ? "Manager" : "Staff"}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
