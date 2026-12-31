// src/shared/hooks/useFormState.ts
import { useState } from "react";

interface UseFormStateReturn<T> {
  values: T;
  errors: Record<string, string>;
  loading: boolean;
  success: boolean;
  message: string;
  setFieldValue: <K extends keyof T>(field: K, value: T[K]) => void;
  setError: (field: string, message: string) => void;
  setErrors: (errors: Record<string, string>) => void;
  clearErrors: () => void;
  setLoading: (loading: boolean) => void;
  setSuccess: (success: boolean) => void;
  setMessage: (message: string) => void;
  reset: () => void;
}

export function useFormState<T extends object>(
  initialValues: T
): UseFormStateReturn<T> {
  const [values, setValues] = useState<T>(initialValues);
  const [errors, setErrorsState] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [message, setMessage] = useState("");

  const setFieldValue = <K extends keyof T>(field: K, value: T[K]) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    // Clear error for this field when value changes
    if (errors[field as string]) {
      setErrorsState((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field as string];
        return newErrors;
      });
    }
  };

  const setError = (field: string, errorMessage: string) => {
    setErrorsState((prev) => ({ ...prev, [field]: errorMessage }));
  };

  const setErrors = (newErrors: Record<string, string>) => {
    setErrorsState(newErrors);
  };

  const clearErrors = () => {
    setErrorsState({});
  };

  const reset = () => {
    setValues(initialValues);
    setErrorsState({});
    setLoading(false);
    setSuccess(false);
    setMessage("");
  };

  return {
    values,
    errors,
    loading,
    success,
    message,
    setFieldValue,
    setError,
    setErrors,
    clearErrors,
    setLoading,
    setSuccess,
    setMessage,
    reset,
  };
}
