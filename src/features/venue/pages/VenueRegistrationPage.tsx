import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BuildingStorefrontIcon, ExclamationTriangleIcon, CheckCircleIcon, ArrowPathIcon } from "@heroicons/react/24/outline";
import { venueApi } from "../api/venueApi";
import type { RegisterVenueRequest } from "../types/venue.types";
import { getErrorMessage } from "../../../shared/utils/errors";

export default function VenueRegistrationPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState<RegisterVenueRequest>({
    name: "",
    address: "",
    phone: "",
    ownerName: "",
    managerEmail: "",
    managerFullName: "",
  });

  const handleChange = (field: keyof RegisterVenueRequest) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.name || !form.address || !form.phone || !form.ownerName || !form.managerEmail || !form.managerFullName) {
      setError("Vui lòng điền đầy đủ thông tin.");
      return;
    }

    setLoading(true);
    try {
      await venueApi.register(form);
      setSuccess("Đăng ký quán thành công! Vui lòng đợi SuperAdmin phê duyệt.");
      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      setError(getErrorMessage(err, "Đăng ký thất bại. Vui lòng thử lại."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: "linear-gradient(135deg, #1e3a5f, #0f2744)" }}>
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-500/20 mb-4">
            <BuildingStorefrontIcon className="w-7 h-7 text-indigo-300" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Đăng Ký Quán Bida Mới</h1>
          <p className="text-slate-300 text-sm">Điền thông tin để đăng ký quản lý quán bida trên SportHub.</p>
        </div>

        {error && (
          <div className="mb-4 bg-red-900/20 border border-red-800 rounded-xl p-4 flex items-start gap-3">
            <ExclamationTriangleIcon className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-200">{error}</p>
          </div>
        )}
        {success && (
          <div className="mb-4 bg-emerald-900/20 border border-emerald-800 rounded-xl p-4 flex items-start gap-3">
            <CheckCircleIcon className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-emerald-200 font-semibold">{success}</p>
              <p className="text-xs text-emerald-300 mt-1">Đang chuyển về trang đăng nhập...</p>
            </div>
          </div>
        )}

        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 shadow-xl space-y-5">
          <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider">Thông tin quán</h3>

          {[
            { label: "Tên quán *", field: "name" as const, placeholder: "Quán Bida Thanh Bình", type: "text" },
            { label: "Địa chỉ *", field: "address" as const, placeholder: "123 Đường ABC, Quận 1, TP.HCM", type: "text" },
            { label: "Số điện thoại *", field: "phone" as const, placeholder: "0901234567", type: "tel" },
            { label: "Tên chủ quán *", field: "ownerName" as const, placeholder: "Nguyễn Văn A", type: "text" },
          ].map(({ label, field, placeholder, type }) => (
            <div key={field}>
              <label className="block text-sm font-semibold text-slate-300 mb-1.5">{label}</label>
              <input
                type={type}
                value={form[field]}
                onChange={handleChange(field)}
                placeholder={placeholder}
                className="w-full px-4 py-2.5 rounded-xl border border-white/20 bg-white/10 text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              />
            </div>
          ))}

          <hr className="border-white/10" />

          <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider">Thông tin tài khoản Manager</h3>

          {[
            { label: "Họ tên Manager *", field: "managerFullName" as const, placeholder: "Nguyễn Văn B", type: "text" },
            { label: "Email Manager *", field: "managerEmail" as const, placeholder: "manager@example.com", type: "email" },
          ].map(({ label, field, placeholder, type }) => (
            <div key={field}>
              <label className="block text-sm font-semibold text-slate-300 mb-1.5">{label}</label>
              <input
                type={type}
                value={form[field]}
                onChange={handleChange(field)}
                placeholder={placeholder}
                className="w-full px-4 py-2.5 rounded-xl border border-white/20 bg-white/10 text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              />
            </div>
          ))}

          <div className="bg-white/5 rounded-xl p-3">
            <p className="text-xs text-slate-400">
              * Mật khẩu tạm thời sẽ được gửi qua email Manager sau khi đăng ký. Tài khoản sẽ được kích hoạt sau khi SuperAdmin phê duyệt.
            </p>
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-bold text-white disabled:opacity-50 transition-all bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg"
          >
            {loading && <ArrowPathIcon className="w-4 h-4 animate-spin" />}
            {loading ? "Đang đăng ký..." : "Đăng ký ngay"}
          </button>

          <button
            type="button"
            onClick={() => navigate("/login")}
            className="w-full text-center text-sm text-slate-300 hover:text-white transition-colors"
          >
            Đã có tài khoản? <span className="text-blue-300 font-semibold">Đăng nhập</span>
          </button>
        </div>
      </div>
    </div>
  );
}
