import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import authService from '../services/authService';
import { setAccessToken } from '../services/api';
import { notifyApiError, notifySuccess } from '../utils/toast';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessTokenState] = useState(null);
  const [loading, setLoading] = useState(true); // true while we check for an existing session on load

  const applySession = useCallback((sessionUser, token) => {
    setAccessToken(token);
    setAccessTokenState(token);
    setUser(sessionUser);
  }, []);

  const clearSession = useCallback(() => {
    setAccessToken(null);
    setAccessTokenState(null);
    setUser(null);
  }, []);

  // On first load, try to silently refresh — if the refresh cookie is still
  // valid, we get a new access token and fetch the current user.
  useEffect(() => {
    const bootstrap = async () => {
      try {
        const { data } = await authService.refresh();
        const token = data?.data?.accessToken;
        if (token) {
          setAccessToken(token);
          setAccessTokenState(token);
          const meRes = await authService.getMe();
          setUser(meRes.data.data);
        }
      } catch {
        clearSession();
      } finally {
        setLoading(false);
      }
    };
    bootstrap();
  }, [clearSession]);

  // If the API layer detects a fully-expired session, log the user out client-side
  useEffect(() => {
    const handler = () => clearSession();
    window.addEventListener('auction11:session-expired', handler);
    return () => window.removeEventListener('auction11:session-expired', handler);
  }, [clearSession]);

  const login = async (payload) => {
    const { data } = await authService.login(payload);
    applySession(data.data.user, data.data.accessToken);
    notifySuccess(data.message || 'Welcome back!');
    return data.data.user;
  };

  // Registration no longer logs the user in directly — the backend sends an
  // OTP and the account stays unverified until /verify-email succeeds. This
  // just kicks off that flow; the Register page navigates to /verify-email.
  const register = async (payload) => {
    const { data } = await authService.register(payload);
    notifySuccess(data.message || 'Check your email for a verification code.');
    return data.data; // { email }
  };

  const verifyEmail = async (payload) => {
    const { data } = await authService.verifyEmail(payload);
    applySession(data.data.user, data.data.accessToken);
    notifySuccess(data.message || 'Email verified — welcome!');
    return data.data.user;
  };

  const resendOtp = async (payload) => {
    const { data } = await authService.resendOtp(payload);
    notifySuccess(data.message || 'A new code is on its way.');
    return data;
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      notifyApiError(error, 'Could not reach the server, logging out locally.');
    } finally {
      clearSession();
    }
  };

  const refreshMe = async () => {
    const { data } = await authService.getMe();
    setUser(data.data);
    return data.data;
  };

  const value = {
    user,
    accessToken,
    isAuthenticated: Boolean(user),
    loading,
    login,
    register,
    verifyEmail,
    resendOtp,
    logout,
    refreshMe,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuthContext = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuthContext must be used within an AuthProvider');
  return ctx;
};

export default AuthContext;
