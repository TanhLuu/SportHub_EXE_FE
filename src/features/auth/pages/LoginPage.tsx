// src/features/auth/pages/LoginPage.tsx
import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import LoginForm from "../components/LoginForm";
import ForgotPasswordForm from "../components/ForgotPasswordForm";
import { venueApi } from "../../venue/api/venueApi";
import type { RegisterVenueRequest } from "../../venue/types/venue.types";
import { BuildingStorefrontIcon, ExclamationTriangleIcon, CheckCircleIcon, ArrowPathIcon } from "@heroicons/react/24/outline";
import { getErrorMessage } from "../../../shared/utils/errors";

type AuthView = "login" | "forgot" | "register";

export default function LoginPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const mode = searchParams.get("mode");
  const view: AuthView = mode === "register" || mode === "forgot" ? mode : "login";
  const setView = (next: AuthView) =>
    setSearchParams(next === "login" ? {} : { mode: next }, { replace: true });

  const [regLoading, setRegLoading] = useState(false);
  const [regError, setRegError] = useState("");
  const [regSuccess, setRegSuccess] = useState("");
  const [regForm, setRegForm] = useState<RegisterVenueRequest>({
    name: "",
    address: "",
    phone: "",
    ownerName: "",
    managerEmail: "",
    managerFullName: "",
  });

  const handleRegChange = (field: keyof RegisterVenueRequest) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setRegForm((f) => ({ ...f, [field]: e.target.value }));
  };

  const handleRegSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError("");
    setRegSuccess("");

    if (!regForm.name || !regForm.address || !regForm.phone || !regForm.ownerName || !regForm.managerEmail || !regForm.managerFullName) {
      setRegError("Vui lòng điền đầy đủ thông tin.");
      return;
    }

    setRegLoading(true);
    try {
      await venueApi.register(regForm);
      setRegSuccess("Đăng ký thành công! Vui lòng đợi SuperAdmin phê duyệt.");
      setTimeout(() => setView("login"), 2500);
    } catch (err) {
      setRegError(getErrorMessage(err, "Đăng ký thất bại. Vui lòng thử lại."));
    } finally {
      setRegLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen relative overflow-hidden flex flex-col"
      style={{ background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)", color: "white" }}
    >
      <style>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }}></div>
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 bg-white/10 rounded-full animate-bounce"
            style={{
              top: `${15 + i * 12}%`,
              left: `${8 + i * 15}%`,
              animationDuration: `${3 + i * 0.7}s`,
              animationDelay: `${i * 0.3}s`,
            }}
          />
        ))}
      </div>

      {/* Header */}
      <div className="relative z-10 p-4">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-600/50 bg-slate-800/50 backdrop-blur-sm px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-700/70 transition-all duration-200"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Về trang chủ
        </button>
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 pb-4">
        <div className="max-w-6xl w-full">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">

            {/* LEFT SIDE - HERO */}
            <div className="hidden lg:flex flex-col items-center justify-center space-y-6">
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl blur opacity-25 group-hover:opacity-40 transition duration-1000"></div>
                <div className="relative w-full max-w-md h-52 rounded-2xl shadow-2xl overflow-hidden" style={{ background: "linear-gradient(135deg, #1e3a5f, #0f2744)" }}>
                  <svg viewBox="0 0 400 200" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
                    <defs>
                      <linearGradient id="arenaGrad2" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" style={{ stopColor: '#0EA5E9', stopOpacity: 1 }} />
                        <stop offset="100%" style={{ stopColor: '#1E293B', stopOpacity: 1 }} />
                      </linearGradient>
                      <linearGradient id="courtGrad2" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" style={{ stopColor: '#16A34A', stopOpacity: 1 }} />
                        <stop offset="100%" style={{ stopColor: '#15803D', stopOpacity: 1 }} />
                      </linearGradient>
                    </defs>
                    <rect width="400" height="200" fill="url(#arenaGrad2)" />
                    <rect x="26" y="40" width="348" height="130" rx="14" fill="url(#courtGrad2)" />
                    <rect x="70" y="55" width="260" height="100" fill="none" stroke="#DCFCE7" strokeWidth="3" />
                    <line x1="200" y1="55" x2="200" y2="155" stroke="#DCFCE7" strokeWidth="2" />
                    <line x1="70" y1="105" x2="330" y2="105" stroke="#DCFCE7" strokeWidth="2" />
                    <rect x="196" y="55" width="8" height="100" fill="#CBD5E1" opacity="0.85" />
                    <ellipse cx="124" cy="85" rx="10" ry="14" fill="none" stroke="#FDE047" strokeWidth="2" />
                    <line x1="124" y1="98" x2="124" y2="115" stroke="#FDE047" strokeWidth="2" />
                    <circle cx="260" cy="130" r="8" fill="#F97316" />
                    <circle cx="240" cy="90" r="7" fill="#A3E635" />
                  </svg>
                </div>
              </div>

              <div className="text-center space-y-2 max-w-md">
                <h2 className="text-2xl font-bold text-slate-100">HubSport Manager</h2>
                <p className="text-slate-300 text-sm">
                  Nền tảng quản lý sân thể thao đa môn với thiết bị IoT và báo cáo doanh thu theo thời gian thực.
                </p>
              </div>

              <div className="flex items-center gap-6 pt-2">
                {[
                  { icon: "M5 13l4 4L19 7", label: "An toàn" },
                  { icon: "M13 10V3L4 14h7v7l9-11h-7z", label: "Nhanh chóng" },
                  { icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z", label: "Dễ dùng" },
                ].map(({ icon, label }, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-blue-900/40 flex items-center justify-center">
                      <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={icon} />
                      </svg>
                    </div>
                    <span className="text-xs font-medium text-slate-200">{label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* RIGHT SIDE - AUTH FORMS */}
            <div className="flex justify-center">
              <div className="w-full max-w-md relative">
                <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-2xl blur-xl opacity-20"></div>

                <div
                  className="relative rounded-2xl border border-slate-700/50 p-6 sm:p-8 backdrop-blur-xl hide-scrollbar"
                  style={{ background: "rgba(30, 41, 59, 0.85)", boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.6)", overflowY: "hidden" }}
                >
                  {/* VIEW TABS */}
                  <div className="flex items-center gap-1 p-1 rounded-xl mb-5" style={{ background: "rgba(51, 65, 85, 0.5)" }}>
                    {[
                      { key: "login", label: "Đăng nhập" },
                      { key: "register", label: "Đăng ký" },
                    ].map(({ key, label }) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setView(key as AuthView)}
                        className={`flex-1 py-2 px-4 rounded-lg text-sm font-semibold transition-all duration-300 ${
                          view === key ? "text-white shadow-lg" : "text-slate-400 hover:text-slate-200"
                        }`}
                        style={view === key ? { background: "linear-gradient(135deg, #3b82f6, #6366f1)" } : {}}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  {/* FORMS */}
                  <div className="transition-all duration-500">
                    {view === "login" && (
                      <LoginForm onForgotPassword={() => setView("forgot")} />
                    )}

                    {view === "forgot" && (
                      <ForgotPasswordForm onBackToLogin={() => setView("login")} />
                    )}

                    {view === "register" && (
                      <RegisterFormCompact
                        form={regForm}
                        loading={regLoading}
                        error={regError}
                        success={regSuccess}
                        onChange={handleRegChange}
                        onSubmit={handleRegSubmit}
                        onBackToLogin={() => setView("login")}
                      />
                    )}
                  </div>
                </div>

                {/* Decorative */}
                <svg viewBox="0 0 91 91" className="absolute -top-6 -left-6 w-14 h-14 text-yellow-300 fill-current opacity-20 animate-pulse">
                  <g fillRule="nonzero">
                    {[...Array(4)].map((_, y) =>
                      [...Array(4)].map((_, x) => (
                        <circle key={`tl-${x}-${y}`} cx={3 + x * 22} cy={3 + y * 22} r="3" />
                      ))
                    )}
                  </g>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 text-center pb-3">
        <p className="text-xs text-slate-500">© 2026 HubSport Manager Platform</p>
      </div>
    </div>
  );
}

// Compact Register Form
interface RegisterFormCompactProps {
  form: RegisterVenueRequest;
  loading: boolean;
  error: string;
  success: string;
  onChange: (field: keyof RegisterVenueRequest) => (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: React.FormEvent) => void;
  onBackToLogin: () => void;
}

function RegisterFormCompact({ form, loading, error, success, onChange, onSubmit, onBackToLogin }: RegisterFormCompactProps) {
  return (
    <div className="w-full">
      <div className="mb-4 text-center">
        <h1 className="text-xl font-bold text-slate-100 mb-1">Đăng ký quán mới</h1>
        <p className="text-slate-400 text-xs">Quản lý sân thể thao trên SportHub</p>
      </div>

      {error && (
        <div className="mb-3 bg-red-900/20 border border-red-800 rounded-lg p-3 flex items-start gap-2">
          <ExclamationTriangleIcon className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-red-200">{error}</p>
        </div>
      )}
      {success && (
        <div className="mb-3 bg-emerald-900/20 border border-emerald-800 rounded-lg p-3 flex items-start gap-2">
          <CheckCircleIcon className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-emerald-200 font-semibold">{success}</p>
        </div>
      )}

      <form onSubmit={onSubmit} noValidate className="space-y-3">
        <div className="bg-slate-700/30 rounded-xl p-3 space-y-3">
          <h3 className="text-xs font-bold text-indigo-300 uppercase tracking-wider flex items-center gap-1.5">
            <BuildingStorefrontIcon className="w-3.5 h-3.5" />
            Thông tin quán
          </h3>

          <div className="grid grid-cols-2 gap-2">
            {[
              { label: "Tên quán", field: "name" as const, placeholder: "Quán Bida ABC" },
              { label: "Số điện thoại", field: "phone" as const, placeholder: "0901234567", type: "tel" as const },
            ].map(({ label, field, placeholder, type }) => (
              <div key={field}>
                <label className="block text-xs font-medium text-slate-300 mb-1">{label} *</label>
                <input
                  type={type || "text"}
                  value={form[field]}
                  onChange={onChange(field)}
                  placeholder={placeholder}
                  className="w-full px-3 py-2 rounded-lg border border-slate-600 bg-slate-800/50 text-white placeholder-slate-500 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                  disabled={loading}
                />
              </div>
            ))}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Địa chỉ *</label>
            <input
              type="text"
              value={form.address}
              onChange={onChange("address")}
              placeholder="123 Đường ABC, Quận 1, TP.HCM"
              className="w-full px-3 py-2 rounded-lg border border-slate-600 bg-slate-800/50 text-white placeholder-slate-500 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Tên chủ quán *</label>
            <input
              type="text"
              value={form.ownerName}
              onChange={onChange("ownerName")}
              placeholder="Nguyễn Văn A"
              className="w-full px-3 py-2 rounded-lg border border-slate-600 bg-slate-800/50 text-white placeholder-slate-500 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              disabled={loading}
            />
          </div>
        </div>

        <div className="bg-slate-700/30 rounded-xl p-3 space-y-3">
          <h3 className="text-xs font-bold text-indigo-300 uppercase tracking-wider">Tài khoản Manager</h3>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Họ tên Manager *</label>
            <input
              type="text"
              value={form.managerFullName}
              onChange={onChange("managerFullName")}
              placeholder="Nguyễn Văn B"
              className="w-full px-3 py-2 rounded-lg border border-slate-600 bg-slate-800/50 text-white placeholder-slate-500 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Email Manager *</label>
            <input
              type="email"
              value={form.managerEmail}
              onChange={onChange("managerEmail")}
              placeholder="manager@example.com"
              className="w-full px-3 py-2 rounded-lg border border-slate-600 bg-slate-800/50 text-white placeholder-slate-500 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              disabled={loading}
            />
          </div>
        </div>

        <div className="bg-indigo-900/20 rounded-lg p-2 border border-indigo-800/30">
          <p className="text-xs text-indigo-200">
            * Mật khẩu sẽ gửi qua email. Tài khoản kích hoạt sau khi SuperAdmin phê duyệt.
          </p>
        </div>

        <button
          type="submit"
          disabled={loading || !form.name || !form.address || !form.phone || !form.ownerName || !form.managerEmail || !form.managerFullName}
          className="w-full py-2.5 rounded-xl font-bold text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 text-sm"
          style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)" }}
        >
          {loading ? (
            <>
              <ArrowPathIcon className="w-4 h-4 animate-spin" />
              Đang đăng ký...
            </>
          ) : (
            <>
              <BuildingStorefrontIcon className="w-4 h-4" />
              Đăng ký ngay
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onBackToLogin}
          className="w-full text-center text-xs text-slate-400 hover:text-slate-200 transition-colors py-1"
        >
          Đã có tài khoản? <span className="text-indigo-300 font-semibold">Đăng nhập</span>
        </button>
      </form>
    </div>
  );
}
