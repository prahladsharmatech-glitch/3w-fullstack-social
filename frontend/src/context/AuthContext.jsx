import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import {
  clearAuthStorage,
  getStoredToken,
  getStoredUser,
  setStoredToken,
  setStoredUser,
} from '../utils/storage';
import {
  getCurrentUserRequest,
  loginRequest,
  logoutRequest,
  signupRequest,
} from '../services/authService';
import { getEntityId } from '../services/api';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => getStoredToken());
  const [user, setUser] = useState(() => getStoredUser());
  const [initializing, setInitializing] = useState(() => Boolean(getStoredToken()));

  const clearSession = useCallback(() => {
    clearAuthStorage();
    setToken(null);
    setUser(null);
  }, []);

  // Listen for global 401 unauthorized events from Axios interceptor
  useEffect(() => {
    const handleUnauthorized = () => {
      clearSession();
    };
    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, [clearSession]);

  // Verify stored token against /auth/me on initial mount
  useEffect(() => {
    let active = true;
    const storedToken = getStoredToken();
    if (!storedToken) {
      setInitializing(false);
      return undefined;
    }

    (async () => {
      try {
        const freshUser = await getCurrentUserRequest();
        if (!active) return;
        if (freshUser && typeof freshUser === 'object') {
          const normalized = {
            ...freshUser,
            id: getEntityId(freshUser),
            fullName: freshUser.fullName || freshUser.name || '',
          };
          setUser(normalized);
          setStoredUser(normalized);
        }
      } catch (err) {
        if (!active) return;
        // Clear session only if token is explicitly rejected (401)
        if (err?.status === 401) {
          clearSession();
        }
      } finally {
        if (active) setInitializing(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [clearSession]);

  const login = useCallback(async ({ email, password }) => {
    const { token: nextToken, user: nextUser } = await loginRequest({ email, password });
    if (!nextToken) {
      throw new Error('Server did not return an authentication token.');
    }
    const normalized = {
      ...nextUser,
      id: getEntityId(nextUser),
      fullName: nextUser?.fullName || nextUser?.name || '',
    };
    setStoredToken(nextToken);
    setStoredUser(normalized);
    setToken(nextToken);
    setUser(normalized);
    return normalized;
  }, []);

  const signup = useCallback(async ({ fullName, username, email, password, profileImage = '' }) => {
    const { token: nextToken, user: nextUser } = await signupRequest({
      fullName,
      username,
      email,
      password,
      profileImage,
    });
    if (!nextToken) {
      throw new Error('Account created, but no authentication token was returned.');
    }
    const normalized = {
      ...nextUser,
      id: getEntityId(nextUser),
      fullName: nextUser?.fullName || nextUser?.name || fullName,
    };
    setStoredToken(nextToken);
    setStoredUser(normalized);
    setToken(nextToken);
    setUser(normalized);
    return normalized;
  }, []);

  const logout = useCallback(async () => {
    await logoutRequest();
    clearSession();
  }, [clearSession]);

  const updateUser = useCallback((nextUser) => {
    if (!nextUser) return;
    setUser((prev) => {
      const merged = {
        ...prev,
        ...nextUser,
        id: getEntityId(nextUser) || getEntityId(prev),
        fullName: nextUser.fullName || nextUser.name || prev?.fullName || '',
      };
      setStoredUser(merged);
      return merged;
    });
  }, []);

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token && user),
      initializing,
      login,
      signup,
      logout,
      updateUser,
    }),
    [token, user, initializing, login, signup, logout, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
