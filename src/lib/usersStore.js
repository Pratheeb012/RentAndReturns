import { createId, safeReadStorage, safeWriteStorage } from './marketplaceConstants.js';

const USERS_KEY = 'rr_marketplace_users';
const SESSION_KEY = 'rr_marketplace_session';

export const SEED_USERS = [
  {
    id: 'USR-LENDER-1',
    name: 'Arjun Mehta',
    email: 'arjun.lender@demo.rentreturn',
    mobile: '98765 43210',
    role: 'lender',
    createdAt: '2026-10-10T09:00:00.000Z',
    accountStatus: 'Active',
  },
  {
    id: 'USR-LENDER-2',
    name: 'Sneha Iyer',
    email: 'sneha.lender@demo.rentreturn',
    mobile: '98450 11223',
    role: 'lender',
    createdAt: '2026-10-14T11:30:00.000Z',
    accountStatus: 'Active',
  },
  {
    id: 'USR-RENTER-1',
    name: 'Priya Nair',
    email: 'priya.renter@demo.rentreturn',
    mobile: '91234 56789',
    role: 'renter',
    createdAt: '2026-10-18T14:15:00.000Z',
    accountStatus: 'Active',
  },
];

function ensureUsersSeeded() {
  const existing = safeReadStorage(USERS_KEY, null);
  if (!Array.isArray(existing) || existing.length === 0) {
    safeWriteStorage(USERS_KEY, SEED_USERS);
    return SEED_USERS;
  }
  return existing;
}

export function getUsers() {
  return ensureUsersSeeded();
}

export function getUserById(userId) {
  if (!userId) return null;
  return getUsers().find((u) => u.id === userId) || null;
}

export function getCurrentSessionUser() {
  const session = safeReadStorage(SESSION_KEY, null);
  if (!session?.userId) return null;
  const user = getUserById(session.userId);
  if (!user || user.accountStatus === 'Suspended') {
    window.localStorage.removeItem(SESSION_KEY);
    return null;
  }
  return user;
}

export function registerDemoUser({ name, email, mobile, role }) {
  const users = getUsers();
  const normalizedEmail = email.trim().toLowerCase();

  const existing = users.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (existing) {
    throw new Error('An account with this email already exists. Please log in instead.');
  }

  const newUser = {
    id: createId('USR'),
    name: name.trim(),
    email: normalizedEmail,
    mobile: mobile.trim(),
    role: role === 'lender' ? 'lender' : 'renter',
    createdAt: new Date().toISOString(),
    accountStatus: 'Active',
  };

  safeWriteStorage(USERS_KEY, [newUser, ...users]);
  safeWriteStorage(SESSION_KEY, { userId: newUser.id });
  return newUser;
}

export function loginDemoUser({ email, role }) {
  const users = getUsers();
  const normalizedEmail = email.trim().toLowerCase();
  const user = users.find((u) => u.email.toLowerCase() === normalizedEmail);

  if (!user) {
    throw new Error('No demo account found for that email. Register or select a demo account.');
  }
  if (role && user.role !== role) {
    throw new Error(`This account is registered as a ${user.role}. Please select the ${user.role} role.`);
  }
  if (user.accountStatus === 'Suspended') {
    throw new Error('This demo account is currently suspended by Admin.');
  }

  safeWriteStorage(SESSION_KEY, { userId: user.id });
  return user;
}

export function loginAsSeedUser(userId) {
  const user = getUserById(userId);
  if (!user) throw new Error('Demo user not found.');
  if (user.accountStatus === 'Suspended') {
    throw new Error('This demo account is currently suspended.');
  }
  safeWriteStorage(SESSION_KEY, { userId: user.id });
  return user;
}

export function logoutDemoUser() {
  window.localStorage.removeItem(SESSION_KEY);
}

export function updateUserAccountStatus(userId, accountStatus) {
  const users = getUsers();
  let updatedUser = null;
  const next = users.map((u) => {
    if (u.id === userId) {
      updatedUser = { ...u, accountStatus };
      return updatedUser;
    }
    return u;
  });
  if (updatedUser) {
    safeWriteStorage(USERS_KEY, next);
  }
  return updatedUser;
}

export function updateUserProfile(userId, { name, mobile }) {
  const users = getUsers();
  let updatedUser = null;
  const next = users.map((u) => {
    if (u.id === userId) {
      updatedUser = { ...u, name: name.trim(), mobile: mobile.trim() };
      return updatedUser;
    }
    return u;
  });
  if (updatedUser) {
    safeWriteStorage(USERS_KEY, next);
  }
  return updatedUser;
}

export function resetUsersSeed() {
  safeWriteStorage(USERS_KEY, SEED_USERS);
  window.localStorage.removeItem(SESSION_KEY);
}

