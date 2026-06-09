// src/shared/components/form/FormButton.tsx
import { type ReactNode } from "react";

interface FormButtonProps {
  type?: "submit" | "button" | "reset";
  variant?: "primary" | "secondary" | "outline";
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  icon?: ReactNode;
  loadingText?: string;
  children: ReactNode;
  onClick?: () => void;
}

const variantStyles = {
  primary:
    "text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:from-slate-400 disabled:to-slate-400",
  secondary:
    "text-white bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:from-slate-400 disabled:to-slate-400",
  outline:
    "text-blue-300 border-2 border-blue-300 hover:bg-blue-900/30",
};

export default function FormButton({
  type = "button",
  variant = "primary",
  loading = false,
  disabled = false,
  fullWidth = false,
  icon,
  loadingText = "Đang xử lý...",
  children,
  onClick,
}: FormButtonProps) {
  return (
    <button
      type={type}
      disabled={loading || disabled}
      onClick={onClick}
      style={{ color: variant !== 'outline' && !disabled ? 'white' : undefined }}
      className={`
        ${fullWidth ? "w-full" : ""} 
        py-3.5 px-6 rounded-xl font-semibold
        ${variantStyles[variant]}
        disabled:cursor-not-allowed disabled:opacity-60
        shadow-lg hover:shadow-xl
        transform hover:-translate-y-0.5
        transition-all duration-200
        flex items-center justify-center gap-2
      `}
    >
      {loading ? (
        <>
          <svg
            className="animate-spin h-5 w-5"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
          <span>{loadingText}</span>
        </>
      ) : (
        <>
          <span>{children}</span>
          {icon}
        </>
      )}
    </button>
  );
}
