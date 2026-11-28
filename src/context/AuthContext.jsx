import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  getCurrentSessionUser,
  loginAsSeedUser,
  loginDemoUser,
  logoutDemoUser,
  registerDemoUser,
} from '../lib/usersStore';
import { getUnreadNotificationCount } from '../lib/notificationsStore';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => getCurrentSessionUser());
  const [unreadCount, setUnreadCount] = useState(() => {
    const user = getCurrentSessionUser();
    return user ? getUnreadNotificationCount(user.id) : 0;
  });

  const refreshState = useCallback(() => {
    const user = getCurrentSessionUser();
    setCurrentUser(user);
    setUnreadCount(user ? getUnreadNotificationCount(user.id) : 0);
  }, []);

  useEffect(() => {
    const onStorage = () => refreshState();
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [refreshState]);

  const register = useCallback(
    (payload) => {
      const user = registerDemoUser(payload);
      refreshState();
      return user;
    },
    [refreshState]
  );

  const login = useCallback(
    (payload) => {
      const user = loginDemoUser(payload);
      refreshState();
      return user;
    },
    [refreshState]
  );

  const loginDemoById = useCallback(
    (userId) => {
      const user = loginAsSeedUser(userId);
      refreshState();
      return user;
    },
    [refreshState]
  );

  const logout = useCallback(() => {
    logoutDemoUser();
    refreshState();
  }, [refreshState]);

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        unreadCount,
        refreshState,
        register,
        login,
        loginDemoById,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

