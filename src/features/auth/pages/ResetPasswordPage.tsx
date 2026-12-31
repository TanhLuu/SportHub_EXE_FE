import { useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { authApi } from "../api/authApi";
import { getErrorMessage } from "../../../shared/utils/errors";

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = params.get("token");

  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!token) {
      setError("Invalid reset token");
      return;
    }

    try {
      await authApi.resetPassword(token, password);
      setMessage("Reset mật khẩu thành công. Vui lòng đăng nhập lại.");
      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      setError(getErrorMessage(err, "Reset password failed"));
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center">
      <form
        onSubmit={handleSubmit}
        className="max-w-md w-full p-6"
      >
        <h1 className="mb-8 text-3xl font-bold text-slate-900 dark:text-white">
          Reset password
        </h1>

        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="New password"
          className="w-full mb-6 border-b bg-transparent px-2 py-3
                     text-slate-900 dark:text-white
                     border-slate-300 dark:border-slate-600
                     focus:border-blue-600 outline-none"
        />

        {error && <p className="mb-4 text-sm text-red-500">{error}</p>}
        {message && <p className="mb-4 text-sm text-green-600">{message}</p>}

        <button
          className="w-full py-2 rounded-md bg-blue-600
                     text-white hover:bg-blue-700"
        >
          Reset password
        </button>
      </form>
    </div>
  );
}
