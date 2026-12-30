import { useCallback, useEffect, useState } from 'preact/hooks';
import {
  type ApiError,
  type MeResponse,
  fetchMe,
  loginWithPassword,
  logoutSession,
  registerWithPassword,
  sanitizeNextPath,
} from '../models/authModel';

export function useAuthController() {
  const [user, setUser] = useState<MeResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const me = await fetchMe();
      setUser(me);
    } catch (err) {
      const apiErr = err as ApiError;
      if (apiErr.status === 401 || apiErr.status === 403) {
        setUser(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const login = useCallback(async (email: string, password: string) => {
    const me = await loginWithPassword(email, password);
    setUser(me);
    return me;
  }, []);

  const register = useCallback(async (email: string, password: string) => {
    const me = await registerWithPassword(email, password);
    setUser(me);
    return me;
  }, []);

  const logout = useCallback(async () => {
    await logoutSession();
    setUser(null);
  }, []);

  const resolvePostAuthRoute = useCallback((me: MeResponse, rawNext?: string | null) => {
    if (!me.role) return '/onboarding';
    return sanitizeNextPath(rawNext, '/dashboard');
  }, []);

  return {
    user,
    loading,
    refresh,
    login,
    register,
    logout,
    resolvePostAuthRoute,
  };
}
