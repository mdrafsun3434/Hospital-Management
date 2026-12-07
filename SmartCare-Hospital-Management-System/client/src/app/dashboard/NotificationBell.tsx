
'use client';

import { useEffect, useState } from 'react';
import { Bell, CheckCheck, Trash2, X } from 'lucide-react';
import { apiRequest } from '@/lib/api';

type Notification = {
  _id: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
};

export default function NotificationBell() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  async function loadNotifications() {
    if (!localStorage.getItem('smartcare_token')) return;

    try {
      const result = await apiRequest('/notifications');
      setNotifications(result.data || []);
      setUnreadCount(result.unreadCount || 0);
    } catch (error) {
      console.error('Notification load failed:', error);
    }
  }

  useEffect(() => {
    loadNotifications();

    const interval = setInterval(loadNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  async function markAsRead(id: string) {
    try {
      await apiRequest(`/notifications/${id}/read`, {
        method: 'PATCH'
      });
      await loadNotifications();
    } catch (error) {
      console.error(error);
    }
  }

  async function markAllAsRead() {
    try {
      await apiRequest('/notifications/read-all', {
        method: 'PATCH'
      });
      await loadNotifications();
    } catch (error) {
      console.error(error);
    }
  }

  async function deleteNotification(id: string) {
    try {
      await apiRequest(`/notifications/${id}`, {
        method: 'DELETE'
      });
      await loadNotifications();
    } catch (error) {
      console.error(error);
    }
  }

  async function toggleNotifications() {
    setOpen(!open);

    if (!open) {
      setLoading(true);
      await loadNotifications();
      setLoading(false);
    }
  }

  return (
    <div className="relative">
      <button
        onClick={toggleNotifications}
        className="relative flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
        aria-label="Notifications"
      >
        <Bell size={21} />

        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <button
            aria-label="Close notifications"
            className="fixed inset-0 z-40 cursor-default"
            onClick={() => setOpen(false)}
          />

          <div className="absolute right-0 z-50 mt-3 w-[340px] max-w-[calc(100vw-32px)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl sm:w-[380px]">
            <div className="flex items-center justify-between border-b border-slate-100 p-4">
              <div>
                <h3 className="font-bold text-slate-800">Notifications</h3>
                <p className="text-xs text-slate-500">
                  {unreadCount} unread notifications
                </p>
              </div>

              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    title="Mark all as read"
                    className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                  >
                    <CheckCheck size={18} />
                  </button>
                )}

                <button
                  onClick={() => setOpen(false)}
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="max-h-[400px] overflow-y-auto">
              {loading ? (
                <p className="p-8 text-center text-sm text-slate-500">
                  Loading notifications...
                </p>
              ) : notifications.length === 0 ? (
                <div className="p-10 text-center">
                  <Bell className="mx-auto mb-3 text-slate-300" size={32} />
                  <p className="font-semibold text-slate-600">
                    No notifications
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    You are all caught up!
                  </p>
                </div>
              ) : (
                notifications.map(item => (
                  <div
                    key={item._id}
                    className={`border-b border-slate-100 p-4 ${
                      item.isRead ? 'bg-white' : 'bg-blue-50/60'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${
                        item.isRead ? 'bg-slate-300' : 'bg-blue-600'
                      }`} />

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-slate-800">
                          {item.title}
                        </p>

                        <p className="mt-1 text-sm leading-5 text-slate-600">
                          {item.message}
                        </p>

                        <p className="mt-2 text-xs text-slate-400">
                          {new Date(item.createdAt).toLocaleString()}
                        </p>

                        <div className="mt-3 flex items-center gap-4">
                          {!item.isRead && (
                            <button
                              onClick={() => markAsRead(item._id)}
                              className="text-xs font-semibold text-blue-600 hover:underline"
                            >
                              Mark as read
                            </button>
                          )}

                          <button
                            onClick={() => deleteNotification(item._id)}
                            className="flex items-center gap-1 text-xs text-red-500 hover:underline"
                          >
                            <Trash2 size={13} />
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
