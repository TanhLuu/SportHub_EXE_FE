// src/shared/components/form/PasswordRequirements.tsx
interface PasswordRequirement {
  id: string;
  label: string;
  met: boolean;
  color: string;
}

interface PasswordRequirementsProps {
  requirements: PasswordRequirement[];
  metCount: number;
  totalCount: number;
  isValid: boolean;
  showProgress?: boolean;
}

export default function PasswordRequirements({
  requirements,
  metCount,
  totalCount,
  isValid,
  showProgress = true,
}: PasswordRequirementsProps) {
  return (
    <div className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 border-2 border-slate-200 dark:border-slate-700 rounded-xl p-4 shadow-inner">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
          <svg
            className="w-4 h-4 text-blue-600 dark:text-blue-400"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
              clipRule="evenodd"
            />
          </svg>
          Yêu cầu mật khẩu:
        </p>
        {showProgress && metCount > 0 && (
          <span
            className={`text-xs font-bold px-2 py-1 rounded-full transition-all duration-300 ${
              isValid
                ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300"
                : "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400"
            }`}
          >
            {metCount}/{totalCount}
          </span>
        )}
      </div>
      <ul className="space-y-2.5">
        {requirements.map((req) => (
          <li
            key={req.id}
            className="flex items-center gap-3 text-xs transition-all duration-300 transform hover:translate-x-1"
          >
            {req.met ? (
              <svg
                className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 animate-[scaleIn_0.3s_ease-out]"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
            ) : (
              <svg
                className="w-5 h-5 text-slate-300 dark:text-slate-600 flex-shrink-0"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
            )}
            <span
              className={`font-medium transition-colors ${
                req.met ? req.color : "text-slate-500 dark:text-slate-500"
              }`}
            >
              {req.label}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
