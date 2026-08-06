"use client";

import { useState, useEffect, useCallback } from "react";
import { Bell } from "lucide-react";
import { otSchedulingService } from "@/services/otSchedulingService";
import { useOtStore } from "@/store/otStore";

export function OtNotificationBell() {
  const role = useOtStore((s) => s.role) ?? "OT Coordinator";
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchNotifications = useCallback(async () => {
    try {
      const data = await otSchedulingService.getNotifications(role);
      setNotifications(data?.notifications ?? []);
      setUnreadCount(data?.unreadCount ?? 0);
    } catch (err) {
      console.error("Failed to load notifications:", err);
    }
  }, [role]);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 10000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  const markRead = async (id: string) => {
    try {
      await otSchedulingService.markNotificationRead(id);
      await fetchNotifications();
    } catch (err) {
      console.error("Failed to mark read:", err);
    }
  };

  const markAllRead = async () => {
    try {
      await otSchedulingService.markAllNotificationsRead(role);
      await fetchNotifications();
    } catch (err) {
      console.error("Failed to mark all read:", err);
    }
  };

  return (
    <div className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="relative rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50"
        aria-label="Notifications"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-9 z-50 w-80 rounded-xl border border-slate-200 bg-white p-3 shadow-xl">
          <div className="mb-2 flex items-center justify-between border-b pb-2">
            <h4 className="text-xs font-bold text-slate-900">Notifications ({unreadCount} unread)</h4>
            {unreadCount > 0 && (
              <button type="button" onClick={markAllRead} className="text-[11px] font-medium text-[#0e3293] hover:underline">
                Mark all read
              </button>
            )}
          </div>
          <div className="max-h-80 space-y-2 overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="py-4 text-center text-xs text-slate-400">No notifications</p>
            ) : (
              notifications.map((n) => (
                <div
                  key={n._id || n.id}
                  className={`rounded-lg border p-2 text-xs ${n.read ? "bg-slate-50 border-slate-100" : "bg-blue-50/60 border-blue-200"}`}
                >
                  <div className="flex items-start justify-between gap-1">
                    <span className={`rounded px-1.5 py-0.5 text-[9px] font-bold uppercase ${n.severity === "critical" ? "bg-red-100 text-red-700" : n.severity === "warning" ? "bg-amber-100 text-amber-700" : "bg-blue-100 text-blue-700"}`}>
                      {n.severity}
                    </span>
                    {!n.read && (
                      <button type="button" onClick={() => markRead(n._id || n.id)} className="text-[10px] text-blue-600 hover:underline">
                        Mark read
                      </button>
                    )}
                  </div>
                  <p className="mt-1 font-medium text-slate-800">{n.message}</p>
                  <p className="mt-1 text-[10px] text-slate-400">{new Date(n.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}