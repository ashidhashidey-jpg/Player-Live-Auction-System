import { Bell, CheckCheck } from 'lucide-react';
import Card from '../../components/common/Card';
import EmptyState from '../../components/common/EmptyState';
import { useNotificationContext } from '../../context/NotificationContext';
import { timeAgo } from '../../utils/formatters';

const NotificationsPage = () => {
  const { notifications, unreadCount, markAsRead, markAllAsRead, loading } = useNotificationContext();

  return (
    <Card>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold text-ink">All notifications</h2>
        {unreadCount > 0 && (
          <button onClick={markAllAsRead} className="flex items-center gap-1.5 text-sm font-semibold text-primary-600 hover:underline">
            <CheckCheck className="h-4 w-4" /> Mark all as read
          </button>
        )}
      </div>

      {!loading && notifications.length === 0 && (
        <EmptyState icon={Bell} title="You're all caught up" description="New notifications will appear here." />
      )}

      <div className="space-y-2">
        {notifications.map((n) => (
          <button
            key={n._id}
            onClick={() => !n.isRead && markAsRead(n._id)}
            className={`w-full rounded-xl border p-4 text-left transition-colors ${n.isRead ? 'border-primary-100 bg-white' : 'border-primary-200 bg-primary-50/60 hover:bg-primary-50'}`}
          >
            <div className="flex items-start justify-between gap-2">
              <p className="font-semibold text-ink">{n.title}</p>
              <span className="whitespace-nowrap text-xs text-ink-faint">{timeAgo(n.createdAt)}</span>
            </div>
            <p className="mt-1 text-sm text-ink-soft">{n.message}</p>
          </button>
        ))}
      </div>
    </Card>
  );
};

export default NotificationsPage;
