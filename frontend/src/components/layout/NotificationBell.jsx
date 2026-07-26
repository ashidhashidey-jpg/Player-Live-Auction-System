import { useState } from 'react';
import { Bell, Check, CheckCheck } from 'lucide-react';
import Drawer from '../common/Drawer';
import EmptyState from '../common/EmptyState';
import { useNotificationContext } from '../../context/NotificationContext';
import { timeAgo } from '../../utils/formatters';

const NotificationBell = () => {
  const [open, setOpen] = useState(false);
  const { notifications, unreadCount, markAsRead, markAllAsRead, loading } = useNotificationContext();

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="relative flex h-10 w-10 items-center justify-center rounded-xl text-ink-soft hover:bg-primary-50 hover:text-primary-600"
        aria-label="Notifications"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute right-1.5 top-1.5 flex h-2.5 w-2.5 items-center justify-center rounded-full bg-pink-500 ring-2 ring-surface" />
        )}
      </button>

      <Drawer open={open} onClose={() => setOpen(false)} title="Notifications">
        {unreadCount > 0 && (
          <button
            onClick={markAllAsRead}
            className="mb-4 flex items-center gap-1.5 text-xs font-semibold text-primary-600 hover:text-primary-700"
          >
            <CheckCheck className="h-3.5 w-3.5" /> Mark all as read
          </button>
        )}

        {!loading && notifications.length === 0 && (
          <EmptyState icon={Bell} title="You're all caught up" description="New notifications will appear here." />
        )}

        <div className="space-y-2">
          {notifications.map((n) => (
            <div
              key={n._id}
              className={`rounded-xl border p-3 text-sm ${n.isRead ? 'border-primary-100 bg-white' : 'border-primary-200 bg-primary-50/60'}`}
            >
              <div className="flex items-start justify-between gap-2">
                <p className="font-semibold text-ink">{n.title}</p>
                {!n.isRead && (
                  <button onClick={() => markAsRead(n._id)} className="text-ink-faint hover:text-primary-600" aria-label="Mark as read">
                    <Check className="h-4 w-4" />
                  </button>
                )}
              </div>
              <p className="mt-1 text-ink-soft">{n.message}</p>
              <p className="mt-1.5 text-xs text-ink-faint">{timeAgo(n.createdAt)}</p>
            </div>
          ))}
        </div>
      </Drawer>
    </>
  );
};

export default NotificationBell;
