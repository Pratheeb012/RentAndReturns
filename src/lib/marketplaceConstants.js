export const APPROVED_CATEGORIES = [
  'Vehicles',
  'Electronics & Gadgets',
  'Fashion & Cosmetics',
];

export const PRICING_UNITS = [
  { value: 'hour', label: 'Hour' },
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
];

export const PRODUCT_CONDITIONS = [
  'Like New',
  'Excellent',
  'Good',
  'Fair',
];

export const LISTING_STATUSES = [
  'Published',
  'Pending',
  'Inactive',
  'Removed',
];

export const REQUEST_STATUSES = [
  'Pending',
  'Accepted',
  'Rejected',
  'Cancelled',
  'Completed',
];

export function createId(prefix) {
  const timePart = Date.now().toString(36).toUpperCase().slice(-5);
  const randomPart = Math.random().toString(36).toUpperCase().slice(2, 6);
  return `${prefix}-${timePart}-${randomPart}`;
}

export function safeReadStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export function safeWriteStorage(key, value) {
  window.localStorage.setItem(key, JSON.stringify(value));
}

