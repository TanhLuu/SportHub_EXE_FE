import { useEffect, useState } from "react";
import { subscribeToNotifications, type Notification } from "../utils/notify";

const VISIBLE_MS = 5000;

export default function Toaster() {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(
    () =>
      subscribeToNotifications((notification) => {
        setNotifications((current) => [...current, notification]);
        setTimeout(
          () => setNotifications((current) => current.filter((x) => x.id !== notification.id)),
          VISIBLE_MS
        );
      }),
    []
  );

  return (
    <div role="alert" className="fixed top-4 right-4 z-[100] space-y-2">
      {notifications.map(({ id, message }) => (
        <div key={id} className="max-w-sm rounded-lg bg-red-600 px-4 py-3 text-sm font-medium text-white shadow-lg">
          {message}
        </div>
      ))}
    </div>
  );
}
