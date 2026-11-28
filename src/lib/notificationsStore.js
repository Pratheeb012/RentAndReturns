import { createId, safeReadStorage, safeWriteStorage } from './marketplaceConstants.js';

const NOTIFICATIONS_KEY = 'rr_marketplace_notifications';

export function getAllNotifications() {
  const list = safeReadStorage(NOTIFICATIONS_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function getNotificationsForUser(userId) {
  if (!userId) return [];
  return getAllNotifications()
    .filter((n) => n.userId === userId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export function getUnreadNotificationCount(userId) {
  return getNotificationsForUser(userId).filter((n) => !n.isRead).length;
}

export function createNotification({
  userId,
  type,
  title,
  message,
  relatedProductId = null,
  relatedRequestId = null,
}) {
  const all = getAllNotifications();
  const entry = {
    id: createId('NTF'),
    userId,
    type,
    title,
    message,
    relatedProductId,
    relatedRequestId,
    isRead: false,
    createdAt: new Date().toISOString(),
  };

  safeWriteStorage(NOTIFICATIONS_KEY, [entry, ...all]);
  return entry;
}

export function markNotificationRead(notificationId, userId) {
  const all = getAllNotifications();
  const next = all.map((n) =>
    n.id === notificationId && n.userId === userId ? { ...n, isRead: true } : n
  );
  safeWriteStorage(NOTIFICATIONS_KEY, next);
}

export function markAllNotificationsRead(userId) {
  const all = getAllNotifications();
  const next = all.map((n) => (n.userId === userId ? { ...n, isRead: true } : n));
  safeWriteStorage(NOTIFICATIONS_KEY, next);
}

export function resetNotificationsSeed() {
  safeWriteStorage(NOTIFICATIONS_KEY, []);
}

