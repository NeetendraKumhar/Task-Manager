import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { getErrorMessage, SESSION_EXPIRED_EVENT, tokenStorage } from '../services/api.js';
import * as authService from '../services/authService.js';
import { AuthContext } from './authContext.js';

const guest = (extra) => ({ status: 'guest', user: null, ...extra });

export default function AuthProvider({ children }) {
  // status: loading | authenticated | guest | error
  const [session, setSession] = useState(() =>
    tokenStorage.get() ? { status: 'loading', user: null } : guest()
  );

  // Persistent login: if a token is saved, ask the server who it belongs to
  const restoreSession = useCallback(() => {
    const token = tokenStorage.get();
    if (!token) return;

    authService
      .getCurrentUser()
      .then((user) => {
        if (tokenStorage.get() === token) setSession({ status: 'authenticated', user });
      })
      .catch((error) => {
        if (error.response?.status === 401) setSession(guest());
        // Keep the token if the server is only temporarily unreachable
        else setSession({ status: 'error', user: null, message: getErrorMessage(error) });
      });
  }, []);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  useEffect(() => {
    const handleExpired = () => {
      setSession(guest());
      toast.error('Your session has ended. Please log in again.', { id: 'session' });
    };
    // Keeps several open tabs in step with each other
    const handleStorage = (event) => {
      if (event.key !== tokenStorage.key && event.key !== null) return;
      if (tokenStorage.get()) {
        setSession({ status: 'loading', user: null });
        restoreSession();
      } else {
        setSession(guest({ signedOut: true }));
      }
    };

    window.addEventListener(SESSION_EXPIRED_EVENT, handleExpired);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(SESSION_EXPIRED_EVENT, handleExpired);
      window.removeEventListener('storage', handleStorage);
    };
  }, [restoreSession]);

  const startSession = useCallback(({ token, user }) => {
    tokenStorage.set(token);
    setSession({ status: 'authenticated', user });
    return user;
  }, []);

  const value = useMemo(
    () => ({
      ...session,
      login: async (credentials) => startSession(await authService.login(credentials)),
      register: async (details) => startSession(await authService.register(details)),
      logout: () => {
        tokenStorage.clear();
        setSession(guest({ signedOut: true }));
        toast.success('You have been logged out.', { id: 'session' });
      },
      retry: () => {
        setSession(tokenStorage.get() ? { status: 'loading', user: null } : guest());
        restoreSession();
      },
    }),
    [session, startSession, restoreSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
