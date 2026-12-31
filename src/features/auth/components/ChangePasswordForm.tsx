// src/features/auth/components/ChangePasswordForm.tsx
import { useMemo } from "react";
import { authApi } from "../api/authApi";
import { useFormState } from "../hooks/useFormState";
import { usePasswordValidation } from "../hooks/usePasswordValidation";
import {
  AlertMessage,
  FormButton,
  PasswordInput,
  PasswordRequirements,
} from "./form";
import { getErrorMessage } from "../../../shared/utils/errors";

export default function ChangePasswordForm() {
  const {
    values,
    loading,
    success,
    message,
    setFieldValue,
    setLoading,
    setSuccess,
    setMessage,
    reset,
  } = useFormState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const { requirementStatus, isValid, metCount, totalCount } =
    usePasswordValidation(values.newPassword);

  const isConfirmPasswordMatch = useMemo(() => {
    if (!values.newPassword || !values.confirmPassword) return false;
    return values.newPassword === values.confirmPassword;
  }, [values.newPassword, values.confirmPassword]);

  const canSubmit = useMemo(() => {
    return (
      values.currentPassword &&
      values.newPassword &&
      values.confirmPassword &&
      isValid &&
      isConfirmPasswordMatch &&
      values.currentPassword !== values.newPassword &&
      !loading
    );
  }, [
    values.currentPassword,
    values.newPassword,
    values.confirmPassword,
    isValid,
    isConfirmPasswordMatch,
    loading,
  ]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!canSubmit) return;

    setLoading(true);
    setMessage("");
    setSuccess(false);

    try {
      await authApi.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });

      setSuccess(true);
      setMessage("Đổi mật khẩu thành công! Vui lòng đăng nhập lại.");
      reset();

      // Redirect to login after 2 seconds
      setTimeout(() => {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        window.location.href = "/login";
      }, 2000);
    } catch (err) {
      setMessage(
        getErrorMessage(err, "Đổi mật khẩu thất bại. Vui lòng kiểm tra mật khẩu hiện tại.")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-2">
          Đổi mật khẩu 
        </h1>
        <p className="text-slate-600 dark:text-slate-300 text-sm">
          Cập nhật mật khẩu của bạn để bảo vệ tài khoản
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {/* SUCCESS MESSAGE */}
        {success && message && (
          <AlertMessage type="success" message={message} />
        )}

        {/* ERROR MESSAGE */}
        {!success && message && (
          <AlertMessage type="error" message={message} />
        )}

        {/* CURRENT PASSWORD */}
        <PasswordInput
          id="currentPassword"
          label="Mật khẩu hiện tại"
          value={values.currentPassword}
          onChange={(value) => setFieldValue("currentPassword", value)}
          placeholder="Nhập mật khẩu hiện tại"
          required
          disabled={loading}
        />

        {/* NEW PASSWORD */}
        <PasswordInput
          id="newPassword"
          label="Mật khẩu mới"
          value={values.newPassword}
          onChange={(value) => setFieldValue("newPassword", value)}
          placeholder="Tạo mật khẩu mạnh"
          required
          disabled={loading}
          focusRingColor="purple"
          hoverIconColor="purple"
        />

        {/* CONFIRM PASSWORD */}
        <PasswordInput
          id="confirmPassword"
          label="Xác nhận mật khẩu mới"
          value={values.confirmPassword}
          onChange={(value) => setFieldValue("confirmPassword", value)}
          placeholder="Nhập lại mật khẩu mới"
          required
          disabled={loading}
          showMatchIndicator
          isMatch={isConfirmPasswordMatch}
        />

        {/* PASSWORD REQUIREMENTS */}
        <PasswordRequirements
          requirements={requirementStatus}
          metCount={metCount}
          totalCount={totalCount}
          isValid={isValid}
          showProgress={values.newPassword.length > 0}
        />

        {/* SUBMIT BUTTON */}
        <FormButton
          type="submit"
          variant="primary"
          loading={loading}
          disabled={!canSubmit}
          fullWidth
          loadingText="Đang xử lý..."
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          }
        >
          Đổi mật khẩu
        </FormButton>
      </form>
    </div>
  );
}
