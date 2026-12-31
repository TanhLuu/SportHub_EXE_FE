// src/features/auth/components/RegisterForm.tsx
import { useState } from "react";
import { userApi } from "../../user/api/userApi";
import { getErrorMessage } from "../../../shared/utils/errors";

interface Props {
  onSwitchToLogin: () => void;
}

export default function RegisterForm({ onSwitchToLogin }: Props) {
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      // Not shown anywhere yet: the API has no public registration endpoint.
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (userApi as any).register({ email, fullName });
      setSuccess(true);
      setMessage("Tạo tài khoản thành công! Vui lòng kiểm tra email để kích hoạt tài khoản.");
      setEmail("");
      setFullName("");
    } catch (err) {
      setError(getErrorMessage(err, "Đăng ký thất bại. Vui lòng thử lại."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      {/* HEADER */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-slate-100 mb-2">
          Tạo tài khoản mới 🎉
        </h1>
        <p className="text-slate-300 text-sm">
          Đăng ký để quản lý ngay
        </p>
      </div>

      <form onSubmit={handleRegister} noValidate className="space-y-5">
        {/* SUCCESS MESSAGE */}
        {success && message && (
          <div className="bg-green-900/20 border border-green-800 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <svg className="w-6 h-6 text-green-400 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <div>
                <p className="text-sm font-medium text-green-100">
                  Đăng ký thành công!
                </p>
                <p className="text-sm text-green-200 mt-1">
                  {message}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ERROR MESSAGE */}
        {error && (
          <div className="bg-red-900/20 border border-red-800 rounded-lg p-3">
            <div className="flex items-start gap-2">
              <svg className="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <p className="text-sm text-red-200">{error}</p>
            </div>
          </div>
        )}

        {/* FULL NAME FIELD */}
        <div>
          <label 
            htmlFor="fullName"
            className="block text-sm font-medium text-slate-200 mb-2"
          >
            Họ và tên
          </label>
          <div className="relative">
            <input
              id="fullName"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Nguyễn Văn A"
              className="w-full px-4 py-3 rounded-lg border
                         bg-white
                         text-slate-900
                         border-slate-300
                         placeholder-slate-400
                         focus:ring-2 focus:ring-blue-500 focus:border-transparent
                         outline-none transition-all duration-200
                         disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={loading}
            />
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
              <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
          </div>
        </div>

        {/* EMAIL FIELD */}
        <div>
          <label 
            htmlFor="email"
            className="block text-sm font-medium text-slate-200 mb-2"
          >
            Email
          </label>
          <div className="relative">
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your.email@example.com"
              className="w-full px-4 py-3 rounded-lg border
                         bg-white
                         text-slate-900
                         border-slate-300
                         placeholder-slate-400
                         focus:ring-2 focus:ring-blue-500 focus:border-transparent
                         outline-none transition-all duration-200
                         disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={loading}
            />
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
              <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
        </div>

        {/* INFO NOTE */}
        <div className="bg-blue-900/20 border border-blue-800 rounded-lg p-3">
          <div className="flex items-start gap-2">
            <svg className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
            <p className="text-xs text-blue-200">
              Sau khi đăng ký, chúng tôi sẽ gửi email xác nhận và mật khẩu tạm thời đến địa chỉ email của bạn.
            </p>
          </div>
        </div>

        {/* SUBMIT BUTTON */}
        <button
          type="submit"
          disabled={loading || !email || !fullName}
          className="w-full py-3.5 rounded-lg font-semibold text-white
                     bg-gradient-to-r from-green-600 to-emerald-600
                     hover:from-green-700 hover:to-emerald-700
                     disabled:from-slate-400 disabled:to-slate-400
                     disabled:cursor-not-allowed
                     shadow-lg hover:shadow-xl
                     transform hover:-translate-y-0.5
                     transition-all duration-200
                     flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>Đang tạo tài khoản...</span>
            </>
          ) : (
            <>
              <span>Tạo tài khoản</span>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
            </>
          )}
        </button>
      </form>

      {/* DIVIDER */}
      <div className="mt-8 flex items-center gap-4">
        <div className="flex-1 h-px bg-slate-600"></div>
        <span className="text-xs text-slate-300 uppercase tracking-wider font-medium">Hoặc</span>
        <div className="flex-1 h-px bg-slate-600"></div>
      </div>

      {/* LOGIN LINK */}
      <div className="mt-8 text-center">
        <p className="text-sm text-slate-300 mb-3">
          Đã có tài khoản?
        </p>
        <button
          type="button"
          onClick={onSwitchToLogin}
          disabled={loading}
          className="w-full py-3 rounded-lg font-medium
                     text-blue-300
                     border-2 border-blue-300
                     hover:bg-blue-900/30
                     disabled:opacity-50 disabled:cursor-not-allowed
                     transition-all duration-200"
        >
          Đăng nhập ngay
        </button>
      </div>
    </div>
  );
}
