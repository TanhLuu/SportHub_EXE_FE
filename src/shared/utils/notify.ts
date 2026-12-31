import { getErrorMessage } from "./errors";

export type Notification = { id: number; message: string };

type Listener = (notification: Notification) => void;

const listeners = new Set<Listener>();
let nextId = 1;

export const subscribeToNotifications = (listener: Listener) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** Shows why an action failed, for places that have no room for an error message of their own. */
export const notifyError = (
  error: unknown,
  fallback = "Thao tác thất bại. Vui lòng thử lại."
) => {
  const notification = { id: nextId++, message: getErrorMessage(error, fallback) };
  listeners.forEach((listener) => listener(notification));
};
