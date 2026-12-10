import { useEffect, useState } from 'react';
import { AuthContext } from './AuthContextValue';
import api from '../services/api';

const authKeys = ['mini_ecommerce_access', 'mini_ecommerce_refresh', 'mini_ecommerce_user'];

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('mini_ecommerce_access')));

  useEffect(() => {
    let active = true;
    let requestId = 0;
    const syncSession = async () => {
      const currentRequestId = ++requestId;
      if (!localStorage.getItem('mini_ecommerce_access')) {
        setUser(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const { data } = await api.get('/auth/me');
        if (!active || currentRequestId !== requestId) return;
        setUser(data.data.user);
        localStorage.setItem('mini_ecommerce_user', JSON.stringify(data.data.user));
      } catch (error) {
        if (!active || currentRequestId !== requestId) return;
        if (error.response?.status === 401) {
          authKeys.forEach((key) => localStorage.removeItem(key));
        }
        setUser(null);
      } finally {
        if (active && currentRequestId === requestId) setLoading(false);
      }
    };
    const handleStorage = (event) => {
      if (event.key !== authKeys[0] && event.key !== null) return;
      void syncSession();
    };

    window.addEventListener('storage', handleStorage);
    if (localStorage.getItem('mini_ecommerce_access')) {
      void syncSession();
    } else {
      authKeys.forEach((key) => localStorage.removeItem(key));
    }

    return () => {
      active = false;
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const login = async (values) => {
    const { data } = await api.post('/auth/login', values);
    localStorage.setItem('mini_ecommerce_access', data.data.accessToken);
    localStorage.setItem('mini_ecommerce_refresh', data.data.refreshToken);
    localStorage.setItem('mini_ecommerce_user', JSON.stringify(data.data.user));
    setUser(data.data.user);
    return data.data.user;
  };

  const register = async (values) => {
    const { data } = await api.post('/auth/register', values);
    localStorage.setItem('mini_ecommerce_access', data.data.accessToken);
    localStorage.setItem('mini_ecommerce_refresh', data.data.refreshToken);
    localStorage.setItem('mini_ecommerce_user', JSON.stringify(data.data.user));
    setUser(data.data.user);
  };

  const logout = () => {
    authKeys.forEach((key) => localStorage.removeItem(key));
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, loading, login, register, logout }}>{children}</AuthContext.Provider>;
}
