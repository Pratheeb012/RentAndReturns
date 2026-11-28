import { Link } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  getNotificationsForUser,
  markAllNotificationsRead,
  markNotificationRead,
} from '../lib/notificationsStore';

export default function PortalNotifications({ role }) {
  const { currentUser, refreshState } = useAuth();
  const notifications = currentUser ? getNotificationsForUser(currentUser.id) : [];
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  function handleMarkRead(id) {
    markNotificationRead(id, currentUser.id);
    refreshState();
  }

  function handleMarkAllRead() {
    markAllNotificationsRead(currentUser.id);
    refreshState();
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-extrabold text-[#292929]">Notifications</h2>
          <p className="text-xs text-[#6C665F]">
            Simulated in-app notifications for your {role} activity ({unreadCount} unread).
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={handleMarkAllRead}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#FFE45C] px-4 py-2 text-xs font-bold text-[#292929] hover:bg-[#f4d747]"
          >
            <CheckCheck size={15} />
            Mark all as read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="rounded-3xl border border-[#EFE4D4] bg-white p-10 text-center">
          <Bell size={30} className="mx-auto text-[#E84848]" />
          <p className="mt-3 text-sm font-bold text-[#292929]">No notifications yet.</p>
          <p className="mt-1 text-xs text-[#5E5851]">
            Updates about rental requests and status changes will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((item) => (
            <div
              key={item.id}
              className={`flex flex-col justify-between gap-3 rounded-2xl border p-5 sm:flex-row sm:items-center ${
                item.isRead
                  ? 'border-[#EFE4D4] bg-white'
                  : 'border-[#E84848]/35 bg-[#FFF5E8] shadow-xs'
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  {!item.isRead && (
                    <span className="h-2 w-2 rounded-full bg-[#E84848]" aria-label="Unread" />
                  )}
                  <h3 className="font-display text-sm font-extrabold text-[#292929]">
                    {item.title}
                  </h3>
                  <span className="text-[11px] text-[#6C665F]">
                    {new Date(item.createdAt).toLocaleString()}
                  </span>
                </div>
                <p className="mt-1.5 text-sm text-[#57524C]">{item.message}</p>
                <div className="mt-2.5 flex flex-wrap gap-3 text-xs font-bold">
                  {item.relatedProductId && (
                    <Link
                      to={`/products/${item.relatedProductId}`}
                      className="text-[#E84848] hover:underline"
                    >
                      View Product →
                    </Link>
                  )}
                  <Link
                    to={role === 'lender' ? '/lender/requests' : '/renter/requests'}
                    className="text-[#292929] hover:underline"
                  >
                    Open Requests →
                  </Link>
                </div>
              </div>

              {!item.isRead && (
                <button
                  type="button"
                  onClick={() => handleMarkRead(item.id)}
                  className="shrink-0 self-start rounded-full border border-[#DCD0BC] bg-white px-3.5 py-1.5 text-xs font-bold text-[#292929] hover:border-[#292929] sm:self-auto"
                >
                  Mark as read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

