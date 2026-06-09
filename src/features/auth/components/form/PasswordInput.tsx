// src/shared/components/form/PasswordInput.tsx
import { useState } from "react";

interface PasswordInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  showMatchIndicator?: boolean;
  isMatch?: boolean;
  focusRingColor?: string;
  hoverIconColor?: string;
}

export default function PasswordInput({
  id,
  label,
  value,
  onChange,
  placeholder = "••••••••",
  required = false,
  disabled = false,
  error,
  showMatchIndicator = false,
  isMatch,
  focusRingColor = "blue",
  hoverIconColor = "blue",
}: PasswordInputProps) {
  const [showPassword, setShowPassword] = useState(false);

  const getBorderColor = () => {
    if (error) return "border-red-500 dark:border-red-400";
    if (showMatchIndicator && value) {
      if (isMatch) return "border-green-500 dark:border-green-400";
      return "border-red-500 dark:border-red-400";
    }
    return "border-slate-200 dark:border-slate-700";
  };

  const getFocusRingColor = () => {
    if (error) return "focus:ring-red-500/20 focus:border-red-500";
    if (showMatchIndicator && value) {
      if (isMatch)
        return "focus:ring-green-500/20 focus:border-green-500";
      return "focus:ring-red-500/20 focus:border-red-500";
    }
    return `focus:ring-${focusRingColor}-500/20 focus:border-${focusRingColor}-500 dark:focus:border-${focusRingColor}-400`;
  };

  const getIconColor = () => {
    if (showMatchIndicator && value) {
      if (isMatch)
        return "text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300";
      return "text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300";
    }
    return `text-slate-400 hover:text-${hoverIconColor}-600 dark:hover:text-${hoverIconColor}-400`;
  };

  return (
    <div>
      <label
        htmlFor={id}
        className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2.5"
      >
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <div className="relative group">
        <input
          id={id}
          type={showPassword ? "text" : "password"}
          required={required}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`
            w-full px-4 py-3 rounded-xl border-2
            bg-white dark:bg-slate-800
            placeholder-slate-400 dark:placeholder-slate-500
            outline-none transition-all duration-200
            disabled:opacity-50 disabled:cursor-not-allowed
            group-hover:border-slate-300 dark:group-hover:border-slate-600
            ${getBorderColor()}
            focus:ring-4 ${getFocusRingColor()}
          `}
          disabled={disabled}
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className={`absolute inset-y-0 right-0 pr-3 flex items-center transition-colors ${getIconColor()}`}
          disabled={disabled}
        >
          {showPassword ? (
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
              />
            </svg>
          ) : (
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
              />
            </svg>
          )}
        </button>
      </div>

      {/* Match indicator */}
      {showMatchIndicator && value && (
        <div
          className={`mt-2 flex items-center gap-2 text-xs font-medium transition-all duration-200 ${
            isMatch
              ? "text-green-600 dark:text-green-400"
              : "text-red-600 dark:text-red-400"
          }`}
        >
          {isMatch ? (
            <>
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
              <span>Mật khẩu khớp!</span>
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
              <span>Mật khẩu không khớp</span>
            </>
          )}
        </div>
      )}

      {/* Error message */}
      {error && (
        <p className="mt-2 text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
              clipRule="evenodd"
            />
          </svg>
          {error}
        </p>
      )}
    </div>
  );
}
