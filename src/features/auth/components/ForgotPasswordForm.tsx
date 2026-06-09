// src/features/auth/components/ForgotPasswordForm.tsx
import { authApi } from "../api/authApi";
import { useFormState } from "../hooks/useFormState";
import { AlertMessage, FormButton, EmailInput } from "./form";

interface Props {
  onBackToLogin: () => void;
}

export default function ForgotPasswordForm({ onBackToLogin }: Props) {
  const { values, loading, success, message, setFieldValue, setLoading, setSuccess, setMessage } = 
    useFormState({ email: "" });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setSuccess(false);

    try {
      const res = await authApi.forgotPassword(values.email);
      setSuccess(true);
      setMessage(res.data.message || "Link đặt lại mật khẩu đã được gửi đến email của bạn.");
      setFieldValue("email", "");
    } catch {
      setSuccess(true);
      setMessage("Nếu email tồn tại trong hệ thống, link reset mật khẩu đã được gửi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      {/* HEADER */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-slate-900 dark:text-slate-100 mb-2">
          Quên mật khẩu? 
        </h1>
        <p className="text-slate-600 dark:text-slate-300 text-sm">
          Đừng lo lắng! Chúng tôi sẽ giúp bạn khôi phục tài khoản
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {/* SUCCESS MESSAGE */}
        {success && message && (
          <AlertMessage
            type="success"
            title="Email đã được gửi!"
            message={
              <>
                <p>{message}</p>
                <p className="text-xs mt-2">
                  💡 Kiểm tra cả thư mục spam nếu không thấy email.
                </p>
              </>
            }
          />
        )}

        {/* INFO BOX */}
        {!success && (
          <AlertMessage
            type="info"
            title="Làm thế nào để đặt lại mật khẩu?"
            message={
              <ul className="text-xs space-y-1">
                <li>• Nhập email đã đăng ký tài khoản</li>
                <li>• Chúng tôi sẽ gửi link đặt lại mật khẩu</li>
                <li>• Click vào link trong email để tạo mật khẩu mới</li>
              </ul>
            }
          />
        )}

        {/* EMAIL FIELD */}
        <EmailInput
          label="Email đã đăng ký"
          value={values.email}
          onChange={(value) => setFieldValue("email", value)}
          required
          disabled={loading}
        />

        {/* SUBMIT BUTTON */}
        <FormButton
          type="submit"
          variant="secondary"
          loading={loading}
          disabled={!values.email}
          fullWidth
          loadingText="Đang gửi email..."
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          }
        >
          Gửi link đặt lại mật khẩu
        </FormButton>
      </form>

      {/* DIVIDER */}
      <div className="mt-8 flex items-center gap-4">
        <div className="flex-1 h-px bg-slate-300 dark:bg-slate-600"></div>
        <span className="text-xs text-slate-600 dark:text-slate-300 uppercase tracking-wider font-medium">Hoặc</span>
        <div className="flex-1 h-px bg-slate-300 dark:bg-slate-600"></div>
      </div>

      {/* BACK TO LOGIN LINK */}
      <div className="mt-8 text-center">
        <p className="text-sm text-slate-700 dark:text-slate-300 mb-3">
          Nhớ mật khẩu rồi?
        </p>
        <FormButton
          variant="outline"
          onClick={onBackToLogin}
          disabled={loading}
          fullWidth
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 17l-5-5m0 0l5-5m-5 5h12" />
            </svg>
          }
        >
          Quay lại đăng nhập
        </FormButton>
      </div>
    </div>
  );
}