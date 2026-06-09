// src/shared/hooks/usePasswordValidation.ts
import { useMemo } from "react";

export interface PasswordRequirement {
  id: string;
  label: string;
  test: (password: string) => boolean;
  color: string;
}

export const passwordRequirements: PasswordRequirement[] = [
  {
    id: "length",
    label: "Ít nhất 8 ký tự",
    test: (password) => password.length >= 8,
    color: "text-purple-600 dark:text-purple-400",
  },
  {
    id: "uppercase",
    label: "Ít nhất 1 chữ hoa",
    test: (password) => /[A-Z]/.test(password),
    color: "text-blue-600 dark:text-blue-400",
  },
  {
    id: "lowercase",
    label: "Ít nhất 1 chữ thường",
    test: (password) => /[a-z]/.test(password),
    color: "text-indigo-600 dark:text-indigo-400",
  },
  {
    id: "number",
    label: "Ít nhất 1 số",
    test: (password) => /[0-9]/.test(password),
    color: "text-cyan-600 dark:text-cyan-400",
  },
  {
    id: "special",
    label: "Ít nhất 1 ký tự đặc biệt (!@#$%...)",
    test: (password) => /[!@#$%^&*(),.?"{}|<>]/.test(password),
    color: "text-pink-600 dark:text-pink-400",
  },
];

export function usePasswordValidation(password: string) {
  const requirementStatus = useMemo(() => {
    return passwordRequirements.map((req) => ({
      ...req,
      met: req.test(password),
    }));
  }, [password]);

  const isValid = useMemo(() => {
    return requirementStatus.every((req) => req.met);
  }, [requirementStatus]);

  const validationErrors = useMemo(() => {
    const errors: string[] = [];
    requirementStatus.forEach((req) => {
      if (!req.met) {
        errors.push(req.label);
      }
    });
    return errors;
  }, [requirementStatus]);

  return {
    requirementStatus,
    isValid,
    validationErrors,
    metCount: requirementStatus.filter((r) => r.met).length,
    totalCount: requirementStatus.length,
  };
}
